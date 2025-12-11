import { Injectable } from '@angular/core';
import { TimeEntry } from '../models/time-entry.model';
import { StorageService } from './storage.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class ExportService {
  constructor(private storageService: StorageService) {}

  // Export entries as CSV
  exportToCSV(entries: TimeEntry[]): string {
    const headers = ['Datum', 'Startzeit', 'Endzeit', 'Pause (Min)', 'Stunden', 'Notizen'];
    const rows = entries.map(entry => [
      entry.date,
      entry.startTime,
      entry.endTime,
      entry.breakDuration.toString(),
      entry.totalHours.toFixed(2),
      entry.notes || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csvContent;
  }

  // Export entries as JSON
  exportToJSON(entries: TimeEntry[]): string {
    return this.storageService.exportEntries(entries);
  }

  // Download file
  downloadFile(content: string, filename: string, mimeType: string): void {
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

  // Export entries as PDF
  async exportToPDF(entries: TimeEntry[], periodLabel: string = ''): Promise<void> {
    try {
      // Dynamic import for jsPDF - use string-based import to avoid compile-time resolution
      let jsPDF: any;
      let jsPDFModule: any;
      
      try {
        // Dynamic import for jsPDF - use direct import() call
        // @ts-ignore - Dynamic import for optional dependency
        jsPDFModule = await import('jspdf');
      } catch (importError) {
        console.error('jsPDF import error:', importError);
        await Swal.fire({
          icon: 'warning',
          title: 'PDF-Export nicht verfügbar',
          html: 'Bitte installieren Sie jsPDF:<br><br><code>npm install jspdf@2.5.1 --save --legacy-peer-deps</code><br><br>Danach starten Sie den Server neu.',
          confirmButtonColor: '#00d4ff',
          confirmButtonText: 'OK'
        });
        return;
      }
      
      // Handle different export formats
      if (jsPDFModule.default) {
        jsPDF = jsPDFModule.default;
      } else if (jsPDFModule.jsPDF) {
        jsPDF = jsPDFModule.jsPDF;
      } else {
        jsPDF = jsPDFModule;
      }
      
      if (!jsPDF) {
        throw new Error('jsPDF konnte nicht initialisiert werden');
      }
      
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      let yPos = margin;
      
      // White background (for printing)
      // No background fill - default white
      
      // Header
      doc.setFontSize(20);
      doc.setTextColor(0, 212, 255); // Cyan
      doc.text('Stundenplaner - Zeiterfassung', margin, yPos);
      yPos += 10;
      
      if (periodLabel) {
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0); // Black
        doc.text(`Zeitraum: ${periodLabel}`, margin, yPos);
        yPos += 8;
      }
      
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100); // Gray
      doc.text(`Erstellt am: ${new Date().toLocaleDateString('de-DE')}`, margin, yPos);
      yPos += 15;
      
      // Summary
      const totalHours = this.storageService.calculateTotalHours(entries);
      const h = Math.floor(totalHours);
      const m = Math.round((totalHours - h) * 60);
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0); // Black
      doc.text(`Gesamtstunden: ${h}h ${m}m (${totalHours.toFixed(2)} Stunden)`, margin, yPos);
      yPos += 15;
      
      // Table Header - Cyan background (new color, not green)
      doc.setFillColor(0, 212, 255); // Cyan
      doc.rect(margin, yPos, pageWidth - 2 * margin, 10, 'F');
      doc.setTextColor(255, 255, 255); // White text
      doc.setFontSize(10);
      doc.setFont(undefined, 'bold');
      
      const colWidths = [30, 25, 25, 20, 25, pageWidth - 2 * margin - 125];
      const headers = ['Datum', 'Start', 'Ende', 'Pause', 'Stunden', 'Notizen'];
      let xPos = margin;
      
      headers.forEach((header, index) => {
        doc.text(header, xPos + 2, yPos + 7);
        xPos += colWidths[index];
      });
      
      yPos += 12;
      doc.setTextColor(0, 0, 0); // Black text for rows
      doc.setFont(undefined, 'normal');
    
    // Table Rows
    entries.forEach((entry, index) => {
      if (yPos > pageHeight - 30) {
        doc.addPage();
        // White background for new page (default)
        yPos = margin;
        
        // Header on new page
        doc.setFillColor(0, 212, 255); // Cyan
        doc.rect(margin, yPos, pageWidth - 2 * margin, 10, 'F');
        doc.setTextColor(255, 255, 255); // White
        doc.setFont(undefined, 'bold');
        xPos = margin;
        headers.forEach((header, idx) => {
          doc.text(header, xPos + 2, yPos + 7);
          xPos += colWidths[idx];
        });
        yPos += 12;
        doc.setTextColor(0, 0, 0); // Black text for rows
        doc.setFont(undefined, 'normal');
      }
      
      // Alternate row color - light gray for even rows (for readability)
      if (index % 2 === 0) {
        doc.setFillColor(245, 245, 245); // Light gray
        doc.rect(margin, yPos - 5, pageWidth - 2 * margin, 8, 'F');
      }
      
      xPos = margin;
      const date = new Date(entry.date);
      const dateStr = date.toLocaleDateString('de-DE', { 
        weekday: 'short', 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      });
      
      const rowData = [
        dateStr,
        entry.startTime,
        entry.endTime,
        `${entry.breakDuration} Min`,
        `${entry.totalHours.toFixed(2)}h`,
        entry.notes || '-'
      ];
      
      rowData.forEach((data, idx) => {
        doc.text(data.substring(0, colWidths[idx] / 3), xPos + 2, yPos);
        xPos += colWidths[idx];
      });
      
      yPos += 8;
    });
    
    // Footer
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150); // Gray
      doc.text(
        `Seite ${i} von ${totalPages}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
    }
    
      // Download
      const filename = `stunden_${periodLabel || 'alle'}_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      await Swal.fire({
        icon: 'error',
        title: 'Fehler',
        text: 'Fehler beim Erstellen der PDF-Datei. Bitte versuchen Sie es erneut.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK'
      });
    }
  }

  // Export by period
  async exportByPeriod(period: 'day' | 'week' | 'month' | 'year', date: Date, format: 'csv' | 'json' | 'pdf' = 'csv'): Promise<void> {
    let entries: TimeEntry[] = [];
    let filename = '';

    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    switch (period) {
      case 'day':
        entries = this.storageService.getEntriesByDateRange(
          this.formatDate(date),
          this.formatDate(date)
        );
        filename = `stunden_${this.formatDate(date)}.${format}`;
        break;

      case 'week':
        const week = this.getWeekNumber(date);
        entries = this.storageService.getEntriesByWeek(year, week);
        filename = `stunden_woche_${year}_${week}.${format}`;
        break;

      case 'month':
        entries = this.storageService.getEntriesByMonth(year, month);
        filename = `stunden_${year}_${month.toString().padStart(2, '0')}.${format}`;
        break;

      case 'year':
        entries = this.storageService.getEntriesByYear(year);
        filename = `stunden_${year}.${format}`;
        break;
    }

    if (entries.length === 0) {
      await Swal.fire({
        icon: 'info',
        title: 'Keine Einträge',
        text: 'Keine Einträge für den gewählten Zeitraum gefunden.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK'
      });
      return;
    }

    if (format === 'pdf') {
      const periodLabel = this.getPeriodLabel(period, date);
      await this.exportToPDF(entries, periodLabel);
      return;
    }

    const content = format === 'csv' 
      ? this.exportToCSV(entries)
      : this.exportToJSON(entries);

    const mimeType = format === 'csv' ? 'text/csv' : 'application/json';
    this.downloadFile(content, filename, mimeType);
  }

  // Export all entries
  async exportAll(format: 'csv' | 'json' | 'pdf' = 'csv'): Promise<void> {
    const entries = this.storageService.getAllEntries();
    
    if (entries.length === 0) {
      await Swal.fire({
        icon: 'info',
        title: 'Keine Einträge',
        text: 'Keine Einträge vorhanden.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK'
      });
      return;
    }

    if (format === 'pdf') {
      await this.exportToPDF(entries, 'Alle Einträge');
      return;
    }

    const content = format === 'csv'
      ? this.exportToCSV(entries)
      : this.exportToJSON(entries);

    const filename = `stunden_alle_${new Date().toISOString().split('T')[0]}.${format}`;
    const mimeType = format === 'csv' ? 'text/csv' : 'application/json';
    this.downloadFile(content, filename, mimeType);
  }
  
  private getPeriodLabel(period: 'day' | 'week' | 'month' | 'year', date: Date): string {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    switch (period) {
      case 'day':
        return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
      case 'week':
        const week = this.getWeekNumber(date);
        return `Woche ${week}/${year}`;
      case 'month':
        return date.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
      case 'year':
        return year.toString();
      default:
        return '';
    }
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }
}

