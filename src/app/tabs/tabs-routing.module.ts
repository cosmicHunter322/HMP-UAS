import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'dashboard',
        loadChildren: () =>
          import('../dashboard/dashboard.module').then((m) => m.DashboardPageModule),
      },
      {
        path: 'produk',
        loadChildren: () =>
          import('../produk/produk.module').then((m) => m.ProdukPageModule),
      },
      {
        path: 'transaksi',
        loadChildren: () =>
          import('../transaksi/transaksi.module').then((m) => m.TransaksiPageModule),
      },
      {
        path: 'cabang',
        loadChildren: () =>
          import('../lokasi-cabang/lokasi-cabang.module').then(
            (m) => m.LokasiCabangPageModule
          ),
      },
      {
        path: 'profil',
        loadChildren: () =>
          import('../profil/profil.module').then((m) => m.ProfilPageModule),
      },
      {
        path: '',
        redirectTo: '/tabs/dashboard',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/dashboard',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TabsPageRoutingModule { }