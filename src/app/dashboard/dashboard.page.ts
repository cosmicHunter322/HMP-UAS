import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { ProductService } from '../services/product.service';
import { TransactionService } from '../services/transaction.service';
import { DexieService } from '../services/dexie.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage implements OnInit, OnDestroy {
  totalProducts: number = 0;
  todayTransactions: number = 0;
  topSellingProduct: string = 'Belum ada';
  activeBranch: string = 'Toko Makmur Jaya - Pusat (Kalirungkut)';

  loading: boolean = false;
  errorMessage: string = '';
  offlineNotice: string = '';
  transactionsLoaded: boolean = false;

  // Dipanggil saat koneksi kembali online
  private onOnline = () => {
    this.loadDashboard();
  };

  constructor(
    private productService: ProductService,
    private transactionService: TransactionService,
    private dex: DexieService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    window.addEventListener('online', this.onOnline);
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.onOnline);
  }

  ionViewWillEnter() {
    this.activeBranch =
      localStorage.getItem('simobile_branch') ||
      'Toko Makmur Jaya - Pusat (Kalirungkut)';
    this.loadDashboard();
  }

  async loadDashboard() {
    this.loading = true;
    this.errorMessage = '';
    this.offlineNotice = '';
    this.transactionsLoaded = false;
    this.cdr.markForCheck();

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const cached = await this.dex.getAllProducts();
      this.totalProducts = cached.length;
      this.offlineNotice = 'Mode Offline: Menampilkan jumlah produk terakhir dari IndexedDB.';
      this.loading = false;
      this.cdr.markForCheck();
      return;
    }

    this.productService.getProducts().subscribe({
      next: async (data) => {
        this.totalProducts = data.length;
        await this.dex.saveProducts(data);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: async (err) => {
        console.error('Dashboard product error:', err);
        const cached = await this.dex.getAllProducts();
        if (cached.length > 0) {
          this.totalProducts = cached.length;
          this.offlineNotice = 'Server tidak terjangkau: Menampilkan cache produk dari IndexedDB.';
        } else {
          this.errorMessage = 'Gagal memuat ringkasan produk dari server.';
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
    });

    this.transactionService.getTransactions().subscribe({
      next: (trxs) => {
        this.todayTransactions = this.transactionService.calculateTodayCount(trxs);
        this.topSellingProduct = this.transactionService.calculateTopProduct(trxs);
        this.transactionsLoaded = true;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Dashboard transaction error:', err);
        if (!this.offlineNotice) {
          this.errorMessage =
            'Sebagian data transaksi tidak dapat dimuat (server offline / tidak terjangkau).';
        }
        this.cdr.markForCheck();
      },
    });
  }
}