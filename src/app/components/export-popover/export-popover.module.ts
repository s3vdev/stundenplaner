import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ExportPopoverComponent } from './export-popover.component';

@NgModule({
  declarations: [ExportPopoverComponent],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule
  ],
  exports: [ExportPopoverComponent]
})
export class ExportPopoverModule {}

