import { v4 as uuidv4 } from 'uuid';
import type { Person, Meeting } from './types';

class SchedulingService {
  private persons: Map<string, Person> = new Map();
  private meetings: Map<string, Meeting> = new Map();

  createPerson(name: string, email: string): Person | null {
    if (this.persons.has(email)) {
      return null;
    }
    const newPerson: Person = { id: uuidv4(), name, email };
    this.persons.set(email, newPerson);
    return newPerson;
  }

  createMeeting(title: string, startTime: Date, attendeeEmails: string[]): Meeting | null {
    const oneHourInMs = 60 * 60 * 1000;
    const now = new Date();
    
     // Adjusted Check: Prevent scheduling in the past by comparing only date and hour
    const nowHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours());
    const meetingHour = new Date(startTime.getFullYear(), startTime.getMonth(), startTime.getDate(), startTime.getHours());
    
    if (meetingHour.getTime() < nowHour.getTime()) {
      console.error('Cannot schedule meeting in the past');
      return null;
    }

    // Check 2: Ensure start time is on the hour
    if (startTime.getUTCMinutes() !== 0 || startTime.getUTCSeconds() !== 0 || startTime.getUTCMilliseconds() !== 0) {
      console.error('Meeting start time must be on the hour');
      return null;

    }

    const attendees: string[] = [];
    for (const email of attendeeEmails) {
      const person = this.persons.get(email);
      if (!person) {
        console.error(`Person not found: ${email}`);
        return null;
      }
      attendees.push(person.id);
    }

    // Check 3: Check for conflicts
    const meetingEndTime = new Date(startTime.getTime() + oneHourInMs);
    const hasConflict = [...this.meetings.values()].some(meeting => {
      const existingMeetingEndTime = new Date(meeting.startTime.getTime() + oneHourInMs);
      const isOverlapping = (
        (startTime.getTime() < existingMeetingEndTime.getTime() && meetingEndTime.getTime() > meeting.startTime.getTime())
      );
      const hasSharedAttendee = attendees.some(attendeeId => meeting.attendees.includes(attendeeId));
      return isOverlapping && hasSharedAttendee;
    });

    if (hasConflict) {
      console.error('Meeting conflicts with existing meetings');
      return null;
    }

    const newMeeting: Meeting = {
      id: uuidv4(),
      title,
      startTime,
      attendees,
    };
    this.meetings.set(newMeeting.id, newMeeting);
    return newMeeting;
  }

  getPersonSchedule(personEmail: string): Meeting[] {
    const person = this.persons.get(personEmail);
    if (!person) {
      return [];
    }
    const now = new Date();
    return [...this.meetings.values()]
      .filter(m => m.attendees.includes(person.id) && m.startTime.getTime() >= now.getTime())
      .sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
  }

  suggestAvailableSlots(attendeeEmails: string[], searchStartDate: Date, numberOfSuggestions: number): Date[] {
    const availableSlots: Date[] = [];
    const now = new Date();
    let currentSearchDate = new Date(Math.max(searchStartDate.getTime(), now.getTime()));
    currentSearchDate.setMinutes(0, 0, 0);

    const attendeeIds = attendeeEmails.map(email => this.persons.get(email)?.id).filter(id => id !== undefined) as string[];

    while (availableSlots.length < numberOfSuggestions) {
      const potentialSlotEndTime = new Date(currentSearchDate.getTime() + 60 * 60 * 1000);
      let isSlotAvailable = true;

      for (const meeting of this.meetings.values()) {
        const meetingEndTime = new Date(meeting.startTime.getTime() + 60 * 60 * 1000);
        const hasSharedAttendee = attendeeIds.some(attendeeId => meeting.attendees.includes(attendeeId));
        const isOverlapping = (
          (currentSearchDate.getTime() < meetingEndTime.getTime() && potentialSlotEndTime.getTime() > meeting.startTime.getTime())
        );
        if (isOverlapping && hasSharedAttendee) {
          isSlotAvailable = false;
          break;
        }
      }

      if (isSlotAvailable) {
        availableSlots.push(new Date(currentSearchDate));
      }

      currentSearchDate.setHours(currentSearchDate.getHours() + 1);
    }
    return availableSlots;
  }
}

export const schedulingService = new SchedulingService();