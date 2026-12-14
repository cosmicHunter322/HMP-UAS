import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LokasiCabangPage } from './lokasi-cabang.page';

const routes: Routes = [
  {
    path: '',
    component: LokasiCabangPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LokasiCabangPageRoutingModule { }