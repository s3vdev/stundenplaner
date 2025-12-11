export interface TimeEntry {
  id: string;
  date: string; // Format: YYYY-MM-DD
  startTime: string; // Format: HH:mm
  endTime: string; // Format: HH:mm
  breakDuration: number; // in minutes
  totalHours: number; // calculated total hours
  notes?: string;
}

