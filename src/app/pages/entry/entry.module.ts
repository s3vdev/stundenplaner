import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { EntryPageRoutingModule } from './entry-routing.module';
import { EntryPage } from './entry.page';
import { DatePickerModule } from '../../components/date-picker/date-picker.module';
import { TimePickerModule } from '../../components/time-picker/time-picker.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    EntryPageRoutingModule,
    DatePickerModule,
    TimePickerModule
  ],
  declarations: [EntryPage]
})
export class EntryPageModule {}

