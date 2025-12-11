import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { OverviewPageRoutingModule } from './overview-routing.module';
import { OverviewPage } from './overview.page';
import { NgChartsModule } from 'ng2-charts';
import { ExportPopoverModule } from '../../components/export-popover/export-popover.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OverviewPageRoutingModule,
    NgChartsModule,
    ExportPopoverModule
  ],
  declarations: [OverviewPage]
})
export class OverviewPageModule {}

