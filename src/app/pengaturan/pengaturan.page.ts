import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { BranchService } from '../services/branch.service';
import { DexieService } from '../services/dexie.service';
import { ProductService } from '../services/product.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  selector: 'app-pengaturan',
  templateUrl: './pengaturan.page.html',
  styleUrls: ['./pengaturan.page.scss'],
})
export class PengaturanPage implements OnInit {
  isDarkMode = false;
  selectedBranch = 'Toko Makmur Jaya - Pusat (Kalirungkut)';
  branchList: string[] = [];

  cachedCount: number = 0;
  lastSync: string | null = null;
  syncing: boolean = false;

  constructor(
    private branchService: BranchService,
    private dex: DexieService,
    private productService: ProductService,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.branchList = this.branchService.getDefaultBranchNames();
    const savedDark = localStorage.getItem('simobile_dark_mode');
    this.isDarkMode =
      savedDark !== null
        ? savedDark === 'true'
        : document.body.classList.contains('dark');

    this.selectedBranch =
      localStorage.getItem('simobile_branch') || this.branchList[0];
  }

  ionViewWillEnter() {
    this.refreshCacheInfo();
  }

  async refreshCacheInfo() {
    const products = await this.dex.getAllProducts();
    this.cachedCount = products.length;
    this.lastSync = this.dex.getLastSyncTime();
    this.cdr.markForCheck();
  }

  toggleDarkMode(event: any) {
    this.isDarkMode = event.detail.checked;
    document.body.classList.toggle('dark', this.isDarkMode);
    localStorage.setItem('simobile_dark_mode', String(this.isDarkMode));
  }

  async changeBranch(event: any) {
    this.selectedBranch = event.detail.value;
    localStorage.setItem('simobile_branch', this.selectedBranch);
    const toast = await this.toastCtrl.create({
      message: 'Cabang aktif disimpan: ' + this.selectedBranch,
      duration: 2000,
      color: 'success',
    });
    await toast.present();
  }

  syncNow() {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.toastCtrl
        .create({
          message: 'Tidak dapat sinkronisasi saat perangkat offline.',
          duration: 2500,
          color: 'warning',
        })
        .then((t) => t.present());
      return;
    }

    this.syncing = true;
    this.cdr.markForCheck();

    this.productService.getProducts().subscribe({
      next: async (data) => {
        await this.dex.saveProducts(data);
        await this.refreshCacheInfo();
        this.syncing = false;
        this.cdr.markForCheck();
        const toast = await this.toastCtrl.create({
          message: `Sinkronisasi selesai (${data.length} produk tersimpan di IndexedDB).`,
          duration: 2500,
          color: 'success',
        });
        await toast.present();
      },
      error: async () => {
        this.syncing = false;
        this.cdr.markForCheck();
        const toast = await this.toastCtrl.create({
          message: 'Gagal menghubungi server untuk sinkronisasi.',
          duration: 2500,
          color: 'danger',
        });
        await toast.present();
      },
    });
  }
}