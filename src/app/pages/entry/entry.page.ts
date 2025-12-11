import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalController } from '@ionic/angular';
import { StorageService } from '../../services/storage.service';
import { TimeEntry } from '../../models/time-entry.model';
import { DatePickerComponent } from '../../components/date-picker/date-picker.component';
import { TimePickerComponent } from '../../components/time-picker/time-picker.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-entry',
  templateUrl: 'entry.page.html',
  styleUrls: ['entry.page.scss'],
})
export class EntryPage implements OnInit {
  entryId: string | null = null;
  isEditMode: boolean = false;
  
  date: string = '';
  startTime: string = '';
  endTime: string = '';
  breakDuration: number = 30;
  notes: string = '';
  
  calculatedHours: number = 0; // Arbeitszeit (Zeit minus Pause)
  totalTimeHours: number = 0; // Gesamtzeit (Start bis Ende)
  
  // Store original values to detect changes
  private originalDate: string = '';
  private originalStartTime: string = '';
  private originalEndTime: string = '';
  private originalBreakDuration: number = 0;
  private originalNotes: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private storageService: StorageService,
    private modalController: ModalController
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.entryId = id;
      this.isEditMode = true;
      this.loadEntry();
    } else {
      // Set default values for new entry
      const now = new Date();
      this.date = this.formatDate(now);
      this.startTime = '08:00';
      this.endTime = '17:00';
      this.breakDuration = 30;
      this.saveOriginalValues();
    }
    this.calculateHours();
  }
  
  private saveOriginalValues() {
    this.originalDate = this.date;
    this.originalStartTime = this.startTime;
    this.originalEndTime = this.endTime;
    this.originalBreakDuration = this.breakDuration;
    this.originalNotes = this.notes;
  }
  
  private hasChanges(): boolean {
    return this.date !== this.originalDate ||
           this.startTime !== this.originalStartTime ||
           this.endTime !== this.originalEndTime ||
           this.breakDuration !== this.originalBreakDuration ||
           this.notes !== this.originalNotes;
  }

  loadEntry() {
    if (!this.entryId) return;
    
    const entry = this.storageService.getEntryById(this.entryId);
    if (entry) {
      this.date = entry.date;
      this.startTime = entry.startTime;
      this.endTime = entry.endTime;
      this.breakDuration = entry.breakDuration;
      this.notes = entry.notes || '';
      this.saveOriginalValues();
      this.calculateHours();
    }
  }

  calculateHours() {
    if (!this.startTime || !this.endTime) {
      this.calculatedHours = 0;
      this.totalTimeHours = 0;
      return;
    }

    const start = this.parseTime(this.startTime);
    const end = this.parseTime(this.endTime);
    
    if (start && end && end > start) {
      const diffMinutes = (end - start) / (1000 * 60);
      // Gesamtzeit von Start bis Ende (ohne Pause)
      this.totalTimeHours = diffMinutes / 60;
      // Arbeitszeit (Gesamtzeit minus Pause)
      const totalMinutes = diffMinutes - this.breakDuration;
      this.calculatedHours = Math.max(0, totalMinutes / 60);
    } else {
      this.calculatedHours = 0;
      this.totalTimeHours = 0;
    }
  }

  parseTime(timeStr: string): number | null {
    const [hours, minutes] = timeStr.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes)) return null;
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date.getTime();
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  async saveEntry() {
    // Clean up any existing SweetAlert overlays first
    this.cleanupSweetAlert();
    
    if (!this.date || !this.startTime || !this.endTime) {
      await Swal.fire({
        icon: 'error',
        title: 'Fehler',
        text: 'Bitte füllen Sie alle Pflichtfelder aus.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK',
        didClose: () => {
          this.cleanupSweetAlert();
        }
      });
      return;
    }

    const start = this.parseTime(this.startTime);
    const end = this.parseTime(this.endTime);
    
    if (!start || !end || end <= start) {
      await Swal.fire({
        icon: 'error',
        title: 'Fehler',
        text: 'Die Endzeit muss nach der Startzeit liegen.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK',
        didClose: () => {
          this.cleanupSweetAlert();
        }
      });
      return;
    }

    const entry: TimeEntry = {
      id: this.entryId || this.generateId(),
      date: this.date,
      startTime: this.startTime,
      endTime: this.endTime,
      breakDuration: this.breakDuration,
      totalHours: this.calculatedHours,
      notes: this.notes
    };

    // Show loading indicator
    Swal.fire({
      title: 'Wird gespeichert...',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
    
    // Small delay to show loading
    await new Promise(resolve => setTimeout(resolve, 300));
    
    this.storageService.saveEntry(entry);
    this.saveOriginalValues(); // Update original values after saving
    
    // Remove any blur effects
    this.removeBlurFromContent();
    
    // Close loading and show success message
    await Swal.fire({
      icon: 'success',
      title: 'Erfolg',
      text: this.isEditMode ? 'Eintrag wurde aktualisiert.' : 'Eintrag wurde gespeichert.',
      confirmButtonColor: '#00d4ff',
      confirmButtonText: 'OK',
      timer: 2000,
      showConfirmButton: true,
      allowOutsideClick: true,
      allowEscapeKey: true
    });
    
    // Clean up completely before navigation
    this.cleanupSweetAlert();
    
    // Small delay to ensure cleanup is complete
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Navigate to home
    await this.router.navigate(['/home']);
  }

  async deleteEntry() {
    if (!this.entryId || !this.isEditMode) return;

    const result = await Swal.fire({
      icon: 'warning',
      title: 'Eintrag löschen?',
      text: 'Möchten Sie diesen Eintrag wirklich löschen?',
      showCancelButton: true,
      confirmButtonColor: '#eb445a',
      cancelButtonColor: '#92949c',
      confirmButtonText: 'Löschen',
      cancelButtonText: 'Abbrechen',
      allowOutsideClick: true,
      allowEscapeKey: true,
      didClose: () => {
        this.cleanupSweetAlert();
      }
    });

    if (result.isConfirmed) {
      this.storageService.deleteEntry(this.entryId!);
      await Swal.fire({
        icon: 'success',
        title: 'Gelöscht',
        text: 'Der Eintrag wurde erfolgreich gelöscht.',
        confirmButtonColor: '#00d4ff',
        confirmButtonText: 'OK',
        timer: 2000,
        showConfirmButton: true,
        allowOutsideClick: true,
        allowEscapeKey: true
      });
      
      // Clean up completely before navigation
      this.cleanupSweetAlert();
      
      // Small delay to ensure cleanup is complete
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Navigate to home
      await this.router.navigate(['/home']);
    }
  }

  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  formatTime(hours: number): string {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  }

  formatDateDisplay(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  }

  private addBlurToContent() {
    const content = document.querySelector('ion-content.entry-content');
    if (content) {
      content.classList.add('modal-open');
    }
  }

  private removeBlurFromContent() {
    const content = document.querySelector('ion-content.entry-content');
    if (content) {
      content.classList.remove('modal-open');
    }
  }
  
  private cleanupSweetAlert() {
    // Remove all SweetAlert overlays and backdrops
    const swalContainers = document.querySelectorAll('.swal2-container');
    swalContainers.forEach(container => container.remove());
    
    const swalBackdrops = document.querySelectorAll('.swal2-backdrop');
    swalBackdrops.forEach(backdrop => backdrop.remove());
    
    // Remove body classes that SweetAlert might add
    document.body.classList.remove('swal2-height-auto', 'swal2-no-backdrop', 'swal2-shown');
    
    // Ensure body overflow is restored
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }

  async openDatePicker() {
    this.addBlurToContent();
    
    const modal = await this.modalController.create({
      component: DatePickerComponent,
      componentProps: {
        date: this.date,
        maxDate: this.formatDate(new Date())
      },
      cssClass: 'compact-date-modal',
      showBackdrop: true,
      backdropDismiss: true
    });
    
    modal.onWillDismiss().then(() => {
      this.removeBlurFromContent();
    });
    
    await modal.present();
    const { data } = await modal.onWillDismiss();
    
    if (data) {
      this.date = data;
      this.calculateHours();
    }
  }

  async openStartTimePicker() {
    this.addBlurToContent();
    
    const modal = await this.modalController.create({
      component: TimePickerComponent,
      componentProps: {
        time: this.startTime,
        title: 'Startzeit wählen'
      },
      cssClass: 'compact-time-modal',
      showBackdrop: true,
      backdropDismiss: true,
      enterAnimation: undefined,
      leaveAnimation: undefined
    });
    
    modal.onWillDismiss().then(() => {
      this.removeBlurFromContent();
    });
    
    await modal.present();
    const { data } = await modal.onWillDismiss();
    
    if (data) {
      this.startTime = data;
      this.calculateHours();
    }
  }

  async openEndTimePicker() {
    this.addBlurToContent();
    
    const modal = await this.modalController.create({
      component: TimePickerComponent,
      componentProps: {
        time: this.endTime,
        title: 'Endzeit wählen'
      },
      cssClass: 'compact-time-modal',
      showBackdrop: true,
      backdropDismiss: true
    });
    
    modal.onWillDismiss().then(() => {
      this.removeBlurFromContent();
    });
    
    await modal.present(); // Sofort anzeigen
    const { data } = await modal.onWillDismiss();
    
    if (data) {
      this.endTime = data;
      this.calculateHours();
    }
  }
  
  async handleBackButton(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    
    // Clean up any existing SweetAlert overlays first
    this.cleanupSweetAlert();
    
    if (this.hasChanges()) {
      const result = await Swal.fire({
        icon: 'warning',
        title: 'Ungespeicherte Änderungen',
        text: 'Sie haben ungespeicherte Änderungen. Möchten Sie speichern oder verwerfen?',
        showCancelButton: false,
        showDenyButton: true,
        confirmButtonText: 'Speichern',
        denyButtonText: 'Verwerfen',
        confirmButtonColor: '#00d4ff',
        denyButtonColor: '#eb445a',
        background: '#1a1a2e',
        color: '#ffffff',
        allowOutsideClick: false,
        allowEscapeKey: true,
        didClose: () => {
          this.cleanupSweetAlert();
        }
      });

      if (result.isConfirmed) {
        // Save and navigate
        await this.saveEntry();
      } else if (result.isDenied) {
        // Discard changes and navigate
        this.cleanupSweetAlert();
        this.router.navigate(['/home']);
      } else {
        // Dialog closed (ESC key) - stay on page
        this.cleanupSweetAlert();
      }
    } else {
      // No changes, navigate normally
      this.cleanupSweetAlert();
      this.router.navigate(['/home']);
    }
  }
}

