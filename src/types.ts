export interface Person {
  id: string;
  name: string;
  email: string;
}

export interface Meeting {
  id: string;
  title: string;
  startTime: Date;
  attendees: string[]; // Stores Person IDs
}