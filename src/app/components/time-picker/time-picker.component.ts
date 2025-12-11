import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-time-picker',
  templateUrl: './time-picker.component.html',
  styleUrls: ['./time-picker.component.scss']
})
export class TimePickerComponent implements OnInit {
  @Input() time: string = '';
  @Input() title: string = 'Zeit wählen';
  
  hours: number = 8;
  minutes: number = 0;

  constructor(private modalController: ModalController) {}

  ngOnInit() {
    if (this.time && this.time.includes(':')) {
      const [h, m] = this.time.split(':').map(Number);
      this.hours = isNaN(h) ? 8 : Math.max(0, Math.min(23, h));
      this.minutes = isNaN(m) ? 0 : Math.max(0, Math.min(59, m));
    } else {
      this.hours = 8;
      this.minutes = 0;
    }
  }

  increaseHour() {
    this.hours = (this.hours + 1) % 24;
    this.updateTime();
  }

  decreaseHour() {
    this.hours = this.hours === 0 ? 23 : this.hours - 1;
    this.updateTime();
  }

  increaseMinute() {
    this.minutes = (this.minutes + 1) % 60;
    this.updateTime();
  }

  decreaseMinute() {
    this.minutes = this.minutes === 0 ? 59 : this.minutes - 1;
    this.updateTime();
  }

  onHoursChange() {
    if (this.hours < 0) this.hours = 0;
    if (this.hours > 23) this.hours = 23;
    this.updateTime();
  }

  onMinutesChange() {
    if (this.minutes < 0) this.minutes = 0;
    if (this.minutes > 59) this.minutes = 59;
    this.updateTime();
  }

  onHoursInput(event: any) {
    const value = event.target.value.replace(/\D/g, ''); // Nur Zahlen
    if (value === '') {
      this.hours = 0;
    } else {
      const num = parseInt(value, 10);
      if (!isNaN(num)) {
        this.hours = Math.max(0, Math.min(23, num));
      }
    }
    this.updateTime();
  }

  onMinutesInput(event: any) {
    const value = event.target.value.replace(/\D/g, ''); // Nur Zahlen
    if (value === '') {
      this.minutes = 0;
    } else {
      const num = parseInt(value, 10);
      if (!isNaN(num)) {
        this.minutes = Math.max(0, Math.min(59, num));
      }
    }
    this.updateTime();
  }

  formatHours(): string {
    return this.hours.toString().padStart(2, '0');
  }

  formatMinutes(): string {
    return this.minutes.toString().padStart(2, '0');
  }

  updateTime() {
    // Time is automatically formatted when dismissed
  }

  formatTime(): string {
    const h = this.hours.toString().padStart(2, '0');
    const m = this.minutes.toString().padStart(2, '0');
    return `${h}:${m}`;
  }

  dismiss() {
    const timeString = this.formatTime();
    this.modalController.dismiss(timeString);
  }
}
