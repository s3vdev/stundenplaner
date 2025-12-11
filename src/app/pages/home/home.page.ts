import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import { TimeEntry } from '../../models/time-entry.model';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements OnInit {
  todayEntries: TimeEntry[] = [];
  totalHoursToday: number = 0;
  totalHoursThisWeek: number = 0;
  totalHoursThisMonth: number = 0;

  constructor(
    private router: Router,
    private storageService: StorageService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  ionViewWillEnter() {
    this.loadData();
  }

  loadData() {
    const today = new Date();
    const todayStr = this.formatDate(today);
    
    // Today's entries
    this.todayEntries = this.storageService.getEntriesByDateRange(todayStr, todayStr);
    this.totalHoursToday = this.storageService.calculateTotalHours(this.todayEntries);

    // This week
    const week = this.getWeekNumber(today);
    const weekEntries = this.storageService.getEntriesByWeek(today.getFullYear(), week);
    this.totalHoursThisWeek = this.storageService.calculateTotalHours(weekEntries);

    // This month
    const monthEntries = this.storageService.getEntriesByMonth(
      today.getFullYear(),
      today.getMonth() + 1
    );
    this.totalHoursThisMonth = this.storageService.calculateTotalHours(monthEntries);
  }

  navigateToEntry(entryId?: string) {
    if (entryId) {
      this.router.navigate(['/entry', entryId]);
    } else {
      this.router.navigate(['/entry']);
    }
  }

  navigateToOverview() {
    this.router.navigate(['/overview']);
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }

  formatTime(hours: number): string {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  }
}

