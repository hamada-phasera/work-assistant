export interface Participant {
  name: string;
  email?: string;
}

export interface ScheduleEntry {
  id: string;
  title: string;
  participants: Participant[];
  start: string; // ISO
  end: string; // ISO
  createdAt: string;
  notes?: string;
}

