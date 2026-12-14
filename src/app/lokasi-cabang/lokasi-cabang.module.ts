import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { LokasiCabangPageRoutingModule } from './lokasi-cabang-routing.module';
import { LokasiCabangPage } from './lokasi-cabang.page';

@NgModule({
  imports: [CommonModule, FormsModule, IonicModule, LokasiCabangPageRoutingModule],
  declarations: [LokasiCabangPage],
})
export class LokasiCabangPageModule { }