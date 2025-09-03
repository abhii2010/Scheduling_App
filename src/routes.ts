import { Router } from 'express';
import type { Request, Response } from 'express';
import { schedulingService } from './schedulingService.js';

const router = Router();

// 1) Create persons
router.post('/persons', (req: Request, res: Response) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }
  const person = schedulingService.createPerson(name, email);
  if (!person) {
    return res.status(409).json({ error: 'Email already in use' });
  }
  res.status(201).json(person);
});

// 2) Create meetings
router.post('/meetings', (req: Request, res: Response) => {
  const { title, startTime, attendeeEmails } = req.body;
  if (!title || !startTime || !attendeeEmails || !Array.isArray(attendeeEmails)) {
    return res.status(400).json({ error: 'Title, startTime, and attendeeEmails are required' });
  }
  const meeting = schedulingService.createMeeting(title, new Date(startTime), attendeeEmails);
  if (!meeting) {
    return res.status(409).json({ error: 'Could not create meeting due to conflicts, invalid time, or past date' });
  }
  res.status(201).json(meeting);
});

// 4) Show the schedule for a given person
router.get('/persons/:email/schedule', (req: Request, res: Response) => {
  const { email } = req.params;
  if (!email) {
    return res.status(400).json({ error: 'Email parameter is required' });
  }
  const schedule = schedulingService.getPersonSchedule(email);
  res.json(schedule);
});

// 5) Suggest available timeslots
router.post('/meetings/suggest-slots', (req: Request, res: Response) => {
  const { attendeeEmails, searchStartDate, numberOfSuggestions } = req.body;
  if (!attendeeEmails || !Array.isArray(attendeeEmails) || !searchStartDate) {
    return res.status(400).json({ error: 'attendeeEmails and searchStartDate are required' });
  }
  const slots = schedulingService.suggestAvailableSlots(
    attendeeEmails,
    new Date(searchStartDate),
    numberOfSuggestions || 5
  );
  res.json(slots);
});

export default router;