import { Component } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-export-popover',
  templateUrl: './export-popover.component.html',
  styleUrls: ['./export-popover.component.scss']
})
export class ExportPopoverComponent {
  selectedFormat: 'csv' | 'json' | 'pdf' = 'csv';

  constructor(private popoverController: PopoverController) {}

  async export() {
    await this.popoverController.dismiss({
      format: this.selectedFormat
    });
  }

  cancel() {
    this.popoverController.dismiss();
  }
}

