import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { IonTabs } from '@ionic/angular/lazy';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  
  
  
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  
})
export class TabsPage {
  @ViewChild(IonTabs) tabs!: IonTabs;

  constructor() {}

  // Saat kembali dari halaman di luar tab (tambah/detail/keranjang), Ionic hanya memanggil
  // ionViewWillEnter milik TabsPage. Diteruskan ke tab yang aktif supaya datanya dimuat ulang.
  ionViewWillEnter() {
    const page: any = this.tabs.outlet.isActivated ? this.tabs.outlet.component : null;
    if (page && page.ionViewWillEnter) {
      page.ionViewWillEnter();
    }
  }

}