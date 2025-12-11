import { Injectable } from '@angular/core';
import { TimeEntry } from '../models/time-entry.model';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly STORAGE_KEY = 'time_entries';

  constructor() {}

  // Get all entries
  getAllEntries(): TimeEntry[] {
    const entriesJson = localStorage.getItem(this.STORAGE_KEY);
    if (!entriesJson) {
      return [];
    }
    try {
      return JSON.parse(entriesJson);
    } catch (error) {
      console.error('Error parsing entries from localStorage:', error);
      return [];
    }
  }

  // Get entry by ID
  getEntryById(id: string): TimeEntry | null {
    const entries = this.getAllEntries();
    return entries.find(entry => entry.id === id) || null;
  }

  // Save entry (create or update)
  saveEntry(entry: TimeEntry): void {
    const entries = this.getAllEntries();
    const index = entries.findIndex(e => e.id === entry.id);
    
    if (index >= 0) {
      entries[index] = entry;
    } else {
      entries.push(entry);
    }
    
    this.saveAllEntries(entries);
  }

  // Delete entry
  deleteEntry(id: string): boolean {
    const entries = this.getAllEntries();
    const filtered = entries.filter(e => e.id !== id);
    
    if (filtered.length !== entries.length) {
      this.saveAllEntries(filtered);
      return true;
    }
    return false;
  }

  // Get entries by date range
  getEntriesByDateRange(startDate: string, endDate: string): TimeEntry[] {
    const entries = this.getAllEntries();
    return entries.filter(entry => {
      return entry.date >= startDate && entry.date <= endDate;
    });
  }

  // Get entries by month
  getEntriesByMonth(year: number, month: number): TimeEntry[] {
    const entries = this.getAllEntries();
    const monthStr = month.toString().padStart(2, '0');
    const prefix = `${year}-${monthStr}`;
    return entries.filter(entry => entry.date.startsWith(prefix));
  }

  // Get entries by year
  getEntriesByYear(year: number): TimeEntry[] {
    const entries = this.getAllEntries();
    return entries.filter(entry => entry.date.startsWith(year.toString()));
  }

  // Get entries for a specific week
  getEntriesByWeek(year: number, week: number): TimeEntry[] {
    const entries = this.getAllEntries();
    const weekStart = this.getWeekStartDate(year, week);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    const startDateStr = this.formatDate(weekStart);
    const endDateStr = this.formatDate(weekEnd);
    
    return this.getEntriesByDateRange(startDateStr, endDateStr);
  }

  // Calculate total hours for entries
  calculateTotalHours(entries: TimeEntry[]): number {
    return entries.reduce((total, entry) => total + entry.totalHours, 0);
  }

  // Export entries to JSON
  exportEntries(entries: TimeEntry[]): string {
    return JSON.stringify(entries, null, 2);
  }

  // Clear all entries
  clearAllEntries(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  // Private helper methods
  private saveAllEntries(entries: TimeEntry[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Error saving entries to localStorage:', error);
      throw new Error('Fehler beim Speichern der Daten');
    }
  }

  private getWeekStartDate(year: number, week: number): Date {
    const simple = new Date(year, 0, 1 + (week - 1) * 7);
    const dow = simple.getDay();
    const ISOweekStart = simple;
    if (dow <= 4) {
      ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
    } else {
      ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
    }
    return ISOweekStart;
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

