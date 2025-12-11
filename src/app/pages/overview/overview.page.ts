import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { StorageService } from '../../services/storage.service';
import { ExportService } from '../../services/export.service';
import { TimeEntry } from '../../models/time-entry.model';
import { ExportPopoverComponent } from '../../components/export-popover/export-popover.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-overview',
  templateUrl: 'overview.page.html',
  styleUrls: ['overview.page.scss'],
})
export class OverviewPage implements OnInit {
  allEntries: TimeEntry[] = [];
  filteredEntries: TimeEntry[] = [];
  totalHours: number = 0;
  
  // Chart configurations
  barChartType: ChartType = 'bar';
  pieChartType: ChartType = 'pie';
  
  barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };
  
  pieChartData: ChartData<'pie'> = {
    labels: [],
    datasets: []
  };
  
  barChartOptions: ChartConfiguration['options'] = {};
  pieChartOptions: ChartConfiguration['options'] = {};
  
  periodLabel: string = 'Alle';

  selectedPeriod: 'all' | 'week' | 'month' | 'year' = 'all';
  
  // Filter selections
  selectedYear: number | null = null;
  selectedMonth: number | null = null;
  selectedWeek: number | null = null;
  
  // Available options from database
  availableYears: number[] = [];
  availableMonths: { year: number; month: number; label: string }[] = [];
  availableWeeks: { year: number; week: number; label: string }[] = [];

  constructor(
    private router: Router,
    private storageService: StorageService,
    private exportService: ExportService,
    private popoverController: PopoverController,
    private cdr: ChangeDetectorRef
  ) {
    this.initializeChartOptions();
  }
  
  private initializeChartOptions() {
    this.barChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: '#ffffff'
          }
        },
        title: {
          display: true,
          text: 'Stunden pro Tag',
          color: '#ffffff'
        }
      },
      scales: {
        x: {
          ticks: {
            color: '#ffffff'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: '#ffffff',
            callback: function(value: any) {
              return value + 'h';
            }
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        }
      }
    };
    
    this.pieChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            color: '#ffffff'
          }
        },
        title: {
          display: true,
          text: 'Verteilung nach Wochentagen',
          color: '#ffffff'
        }
      }
    };
  }

  ngOnInit() {
    this.loadData();
  }

  ionViewWillEnter() {
    this.loadData();
  }

  loadData() {
    this.allEntries = this.storageService.getAllEntries();
    this.updateAvailableOptions();
    this.applyFilter();
    this.updateCharts();
  }
  
  updateAvailableOptions() {
    // Extract available years
    const years = new Set<number>();
    const months = new Map<string, { year: number; month: number }>();
    const weeks = new Map<string, { year: number; week: number }>();
    
    this.allEntries.forEach(entry => {
      const date = new Date(entry.date);
      const year = date.getFullYear();
      years.add(year);
      
      // Add month
      const monthKey = `${year}-${date.getMonth() + 1}`;
      if (!months.has(monthKey)) {
        months.set(monthKey, { year, month: date.getMonth() + 1 });
      }
      
      // Add week
      const week = this.getWeekNumber(date);
      const weekKey = `${year}-${week}`;
      if (!weeks.has(weekKey)) {
        weeks.set(weekKey, { year, week });
      }
    });
    
    // Sort and set available years
    this.availableYears = Array.from(years).sort((a, b) => b - a);
    
    // Sort and set available months
    this.availableMonths = Array.from(months.values())
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
      })
      .map(({ year, month }) => ({
        year,
        month,
        label: new Date(year, month - 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })
      }));
    
    // Sort and set available weeks
    this.availableWeeks = Array.from(weeks.values())
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.week - a.week;
      })
      .map(({ year, week }) => ({
        year,
        week,
        label: `KW ${week}/${year}`
      }));
    
    // Set default selections
    if (this.availableYears.length > 0 && !this.selectedYear) {
      this.selectedYear = this.availableYears[0];
    }
    if (this.availableMonths.length > 0 && this.selectedMonth === null) {
      this.selectedMonth = 0; // Index
    }
    if (this.availableWeeks.length > 0 && this.selectedWeek === null) {
      this.selectedWeek = 0; // Index
    }
  }

  applyFilter() {
    switch (this.selectedPeriod) {
      case 'week':
        if (this.selectedWeek !== null && this.availableWeeks[this.selectedWeek]) {
          const weekData = this.availableWeeks[this.selectedWeek];
          this.filteredEntries = this.storageService.getEntriesByWeek(weekData.year, weekData.week);
          this.periodLabel = weekData.label;
        } else {
          this.filteredEntries = [];
          this.periodLabel = 'Woche';
        }
        break;
      case 'month':
        if (this.selectedMonth !== null && this.availableMonths[this.selectedMonth]) {
          const monthData = this.availableMonths[this.selectedMonth];
          this.filteredEntries = this.storageService.getEntriesByMonth(monthData.year, monthData.month);
          this.periodLabel = monthData.label;
        } else {
          this.filteredEntries = [];
          this.periodLabel = 'Monat';
        }
        break;
      case 'year':
        if (this.selectedYear !== null) {
          this.filteredEntries = this.storageService.getEntriesByYear(this.selectedYear);
          this.periodLabel = this.selectedYear.toString();
        } else {
          this.filteredEntries = [];
          this.periodLabel = 'Jahr';
        }
        break;
      default:
        this.filteredEntries = [...this.allEntries];
        this.periodLabel = 'Alle';
    }
    
    // Sort by date (newest first)
    this.filteredEntries.sort((a, b) => {
      if (a.date === b.date) {
        return b.startTime.localeCompare(a.startTime);
      }
      return b.date.localeCompare(a.date);
    });
    
    this.totalHours = this.storageService.calculateTotalHours(this.filteredEntries);
  }

  updateCharts() {
    // Update chart titles based on selected period
    const barTitle = this.selectedPeriod === 'all' ? 'Stunden pro Tag' : 
                     this.selectedPeriod === 'week' ? `Stunden pro Tag - ${this.periodLabel}` :
                     this.selectedPeriod === 'month' ? `Stunden pro Tag - ${this.periodLabel}` :
                     `Stunden pro Tag - ${this.periodLabel}`;
    
    const pieTitle = this.selectedPeriod === 'all' ? 'Verteilung nach Wochentagen' :
                     this.selectedPeriod === 'week' ? `Verteilung nach Wochentagen - ${this.periodLabel}` :
                     this.selectedPeriod === 'month' ? `Verteilung nach Wochentagen - ${this.periodLabel}` :
                     `Verteilung nach Wochentagen - ${this.periodLabel}`;
    
    // Update bar chart options with new title - create new object to trigger change detection
    this.barChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: '#ffffff'
          }
        },
        title: {
          display: true,
          text: barTitle,
          color: '#ffffff'
        }
      },
      scales: {
        x: {
          ticks: {
            color: '#ffffff'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: '#ffffff',
            callback: function(value: any) {
              return value + 'h';
            }
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        }
      }
    };
    
    // Update pie chart options with new title - create new object to trigger change detection
    this.pieChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            color: '#ffffff'
          }
        },
        title: {
          display: true,
          text: pieTitle,
          color: '#ffffff'
        }
      }
    };
    
    // Bar Chart - Hours per day
    const entriesByDate = this.groupEntriesByDate(this.filteredEntries);
    const dates = Object.keys(entriesByDate).sort();
    const hours = dates.map(date => {
      const entries = entriesByDate[date];
      return this.storageService.calculateTotalHours(entries);
    });
    
    // Create completely new object to trigger change detection
    this.barChartData = {
      labels: dates.map(d => this.formatDateDisplay(d)),
      datasets: [{
        label: 'Stunden',
        data: hours,
        backgroundColor: 'rgba(0, 212, 255, 0.6)',
        borderColor: 'rgba(0, 212, 255, 1)',
        borderWidth: 2
      }]
    };
    
    // Pie Chart - Distribution by weekday
    const weekdayData = this.getWeekdayDistribution(this.filteredEntries);
    // Create completely new object to trigger change detection
    this.pieChartData = {
      labels: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
      datasets: [{
        data: weekdayData,
        backgroundColor: [
          'rgba(0, 212, 255, 0.8)',
          'rgba(0, 180, 216, 0.8)',
          'rgba(0, 150, 199, 0.8)',
          'rgba(0, 119, 182, 0.8)',
          'rgba(15, 52, 96, 0.8)',
          'rgba(22, 33, 62, 0.8)',
          'rgba(26, 26, 46, 0.8)'
        ]
      }]
    };
    
    // Force change detection
    this.cdr.detectChanges();
  }

  groupEntriesByDate(entries: TimeEntry[]): { [key: string]: TimeEntry[] } {
    const grouped: { [key: string]: TimeEntry[] } = {};
    entries.forEach(entry => {
      if (!grouped[entry.date]) {
        grouped[entry.date] = [];
      }
      grouped[entry.date].push(entry);
    });
    return grouped;
  }

  getWeekdayDistribution(entries: TimeEntry[]): number[] {
    const distribution = [0, 0, 0, 0, 0, 0, 0];
    entries.forEach(entry => {
      const date = new Date(entry.date);
      const weekday = (date.getDay() + 6) % 7; // Monday = 0
      distribution[weekday] += entry.totalHours;
    });
    return distribution;
  }

  formatDateDisplay(dateStr: string): string {
    const date = new Date(dateStr);
    const day = date.getDate();
    const month = date.getMonth() + 1;
    return `${day}.${month}`;
  }

  getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }

  async onPeriodChange() {
    if (this.selectedPeriod === 'all') {
      this.applyFilter();
      this.updateCharts();
      this.cdr.detectChanges();
      return;
    }
    
    // Small delay to ensure segment change is processed
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Show SweetAlert for selection
    try {
      if (this.selectedPeriod === 'year') {
        await this.selectYear();
      } else if (this.selectedPeriod === 'month') {
        await this.selectMonth();
      } else if (this.selectedPeriod === 'week') {
        await this.selectWeek();
      }
    } catch (error) {
      console.error('Error in period selection:', error);
      // Reset to 'all' if there's an error
      this.selectedPeriod = 'all';
      this.applyFilter();
      this.updateCharts();
      this.cdr.detectChanges();
    }
  }
  
  async selectYear() {
    if (this.availableYears.length === 0) {
      await Swal.fire({
        icon: 'info',
        title: 'Keine Daten',
        text: 'Keine Einträge für Jahre vorhanden.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK',
        background: '#1a1a2e',
        color: '#ffffff'
      });
      this.selectedPeriod = 'all';
      return;
    }
    
    const inputOptions = this.availableYears.reduce((acc, year) => {
      acc[year.toString()] = year.toString();
      return acc;
    }, {} as { [key: string]: string });
    
    const { value: selectedYearStr } = await Swal.fire({
      title: 'Jahr wählen',
      input: 'select',
      inputOptions: inputOptions,
      inputValue: this.selectedYear?.toString() || this.availableYears[0].toString(),
      showCancelButton: true,
      confirmButtonColor: '#00d4ff',
      cancelButtonColor: '#92949c',
      confirmButtonText: 'Auswählen',
      cancelButtonText: 'Abbrechen',
      background: '#1a1a2e',
      color: '#ffffff',
      customClass: {
        popup: 'swal2-popup-select',
        input: 'swal2-select-custom'
      },
      inputValidator: (value) => {
        if (!value) {
          return 'Bitte wählen Sie ein Jahr aus';
        }
        return null;
      }
    });
    
    if (selectedYearStr) {
      this.selectedYear = parseInt(selectedYearStr, 10);
      this.applyFilter();
      this.updateCharts();
      this.cdr.detectChanges();
    } else {
      this.selectedPeriod = 'all';
      this.applyFilter();
      this.updateCharts();
      this.cdr.detectChanges();
    }
  }
  
  async selectMonth() {
    if (this.availableMonths.length === 0) {
      await Swal.fire({
        icon: 'info',
        title: 'Keine Daten',
        text: 'Keine Einträge für Monate vorhanden.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK',
        background: '#1a1a2e',
        color: '#ffffff'
      });
      this.selectedPeriod = 'all';
      return;
    }
    
    const inputOptions = this.availableMonths.reduce((acc, month, index) => {
      acc[index.toString()] = month.label;
      return acc;
    }, {} as { [key: string]: string });
    
    const { value: selectedIndexStr } = await Swal.fire({
      title: 'Monat wählen',
      input: 'select',
      inputOptions: inputOptions,
      inputValue: this.selectedMonth?.toString() || '0',
      showCancelButton: true,
      confirmButtonColor: '#00d4ff',
      cancelButtonColor: '#92949c',
      confirmButtonText: 'Auswählen',
      cancelButtonText: 'Abbrechen',
      background: '#1a1a2e',
      color: '#ffffff',
      customClass: {
        popup: 'swal2-popup-select',
        input: 'swal2-select-custom'
      },
      inputValidator: (value) => {
        if (value === null || value === undefined || value === '') {
          return 'Bitte wählen Sie einen Monat aus';
        }
        return null;
      }
    });
    
    if (selectedIndexStr !== null && selectedIndexStr !== undefined) {
      this.selectedMonth = parseInt(selectedIndexStr, 10);
      this.applyFilter();
      this.updateCharts();
      this.cdr.detectChanges();
    } else {
      this.selectedPeriod = 'all';
      this.applyFilter();
      this.updateCharts();
      this.cdr.detectChanges();
    }
  }
  
  async selectWeek() {
    if (this.availableWeeks.length === 0) {
      await Swal.fire({
        icon: 'info',
        title: 'Keine Daten',
        text: 'Keine Einträge für Wochen vorhanden.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK',
        background: '#1a1a2e',
        color: '#ffffff'
      });
      this.selectedPeriod = 'all';
      return;
    }
    
    const inputOptions = this.availableWeeks.reduce((acc, week, index) => {
      acc[index.toString()] = week.label;
      return acc;
    }, {} as { [key: string]: string });
    
    const { value: selectedIndexStr } = await Swal.fire({
      title: 'Woche wählen',
      input: 'select',
      inputOptions: inputOptions,
      inputValue: this.selectedWeek?.toString() || '0',
      showCancelButton: true,
      confirmButtonColor: '#00d4ff',
      cancelButtonColor: '#92949c',
      confirmButtonText: 'Auswählen',
      cancelButtonText: 'Abbrechen',
      background: '#1a1a2e',
      color: '#ffffff',
      customClass: {
        popup: 'swal2-popup-select',
        input: 'swal2-select-custom'
      },
      inputValidator: (value) => {
        if (value === null || value === undefined || value === '') {
          return 'Bitte wählen Sie eine Woche aus';
        }
        return null;
      }
    });
    
    if (selectedIndexStr !== null && selectedIndexStr !== undefined) {
      this.selectedWeek = parseInt(selectedIndexStr, 10);
      this.applyFilter();
      this.updateCharts();
      this.cdr.detectChanges();
    } else {
      this.selectedPeriod = 'all';
      this.applyFilter();
      this.updateCharts();
      this.cdr.detectChanges();
    }
  }

  async showExportOptions(ev: any) {
    const popover = await this.popoverController.create({
      component: ExportPopoverComponent,
      event: ev,
      translucent: true,
      cssClass: 'export-popover-custom',
      showBackdrop: true
    });
    
    popover.onDidDismiss().then((data) => {
      if (data.data) {
        // Ignore period from popover - always use current filter selection
        this.handleExport(data.data.format);
      }
    });
    
    return await popover.present();
  }

  async handleExport(format: 'csv' | 'json' | 'pdf') {
    try {
      // Always use the currently filtered entries and period label from the UI
      // This respects the selected filter (all, week, month, year) from the segment selector
      const entries = this.filteredEntries;
      const periodLabel = this.periodLabel;
      
      console.log('Exporting:', {
        format,
        entriesCount: entries.length,
        periodLabel,
        selectedPeriod: this.selectedPeriod
      });
      
      if (entries.length === 0) {
        await Swal.fire({
          icon: 'info',
          title: 'Keine Daten',
          text: 'Keine Einträge zum Exportieren vorhanden.',
          confirmButtonColor: '#00d4ff',
          confirmButtonText: 'OK',
          background: '#1a1a2e',
          color: '#ffffff'
        });
        return;
      }
      
      if (format === 'pdf') {
        await this.exportService.exportToPDF(entries, periodLabel);
      } else if (format === 'csv') {
        const csvContent = this.exportService.exportToCSV(entries);
        const filename = `stunden_${periodLabel.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
        this.downloadFile(csvContent, filename, 'text/csv');
      } else if (format === 'json') {
        const jsonContent = this.exportService.exportToJSON(entries);
        const filename = `stunden_${periodLabel.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
        this.downloadFile(jsonContent, filename, 'application/json');
      }
    } catch (error) {
      console.error('Export error:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Export-Fehler',
        text: 'Beim Exportieren ist ein Fehler aufgetreten.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK',
        background: '#1a1a2e',
        color: '#ffffff'
      });
    }
  }
  
  private downloadFile(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  navigateToEntry(entryId?: string) {
    if (entryId) {
      this.router.navigate(['/entry', entryId]);
    } else {
      this.router.navigate(['/entry']);
    }
  }

  async deleteEntry(entry: TimeEntry, event: Event) {
    event.stopPropagation();
    
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Eintrag löschen?',
      html: `Möchten Sie den Eintrag vom <strong>${this.formatDateDisplay(entry.date)}</strong> wirklich löschen?`,
      showCancelButton: true,
      confirmButtonColor: '#eb445a',
      cancelButtonColor: '#92949c',
      confirmButtonText: 'Löschen',
      cancelButtonText: 'Abbrechen'
    });

    if (result.isConfirmed) {
      this.storageService.deleteEntry(entry.id);
      await Swal.fire({
        icon: 'success',
        title: 'Gelöscht',
        text: 'Der Eintrag wurde erfolgreich gelöscht.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK'
      });
      this.loadData();
    }
  }

  formatTime(hours: number): string {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  }

  formatFullDate(dateStr: string): string {
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('de-DE', options);
  }
}

