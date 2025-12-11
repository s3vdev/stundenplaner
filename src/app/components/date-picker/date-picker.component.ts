import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-date-picker',
  templateUrl: './date-picker.component.html',
  styleUrls: ['./date-picker.component.scss']
})
export class DatePickerComponent implements OnInit {
  @Input() date: string = '';
  @Input() maxDate: string = '';
  
  datetimeValue: string = '';

  constructor(private modalController: ModalController) {}

  ngOnInit() {
    // Convert YYYY-MM-DD format to ISO datetime string for ion-datetime
    if (this.date) {
      this.datetimeValue = `${this.date}T12:00:00`;
    } else {
      const today = new Date();
      const year = today.getFullYear();
      const month = (today.getMonth() + 1).toString().padStart(2, '0');
      const day = today.getDate().toString().padStart(2, '0');
      this.datetimeValue = `${year}-${month}-${day}T12:00:00`;
    }
  }

  onDateChange(event: any) {
    this.date = event.detail.value.split('T')[0];
    this.dismiss(this.date);
  }

  dismiss(data?: string) {
    this.modalController.dismiss(data);
  }
}

