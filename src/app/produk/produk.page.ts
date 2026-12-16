import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular/lazy';
import { environment } from '../../environments/environment';
import { Product, ProductService } from '../services/product.service';
import { CartService } from '../services/cart.service';
import { DexieService } from '../services/dexie.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  selector: 'app-produk',
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
})
export class ProdukPage implements OnInit, OnDestroy {
  products: Product[] = [];
  searchQuery: string = '';

  loading: boolean = false;
  errorMessage: string = '';
  isFromCache: boolean = false;
  cacheMessage: string = '';
  lastSync: string | null = null;
  cartCount: number = 0;

  // Dipanggil saat koneksi kembali online
  private onOnline = () => {
    this.loadProducts();
  };

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private dex: DexieService,
    private toastCtrl: ToastController,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    window.addEventListener('online', this.onOnline);
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.onOnline);
  }

  ionViewWillEnter() {
    this.cartCount = this.cartService.getTotalItemsCount();
    this.loadProducts();
  }

  async loadProducts() {
    this.loading = true;
    this.errorMessage = '';
    this.isFromCache = false;
    this.cacheMessage = '';
    this.cdr.markForCheck();

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      try {
        this.products = await this.dex.getAllProducts();
        this.isFromCache = true;
        this.cacheMessage =
          'Mode Offline: Menampilkan daftar produk terakhir dari IndexedDB.';
        this.lastSync = this.dex.getLastSyncTime();
      } catch (err) {
        this.errorMessage = 'Gagal membaca cache produk dari IndexedDB.';
      }
      this.loading = false;
      this.cdr.markForCheck();
      return;
    }

    this.productService.getProducts().subscribe({
      next: async (data) => {
        this.products = data;
        await this.dex.saveProducts(data);
        this.isFromCache = false;
        this.lastSync = this.dex.getLastSyncTime();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: async (err) => {
        console.error('Gagal memuat produk:', err);
        const cached = await this.dex.getAllProducts();
        if (cached.length > 0) {
          this.products = cached;
          this.isFromCache = true;
          this.cacheMessage =
            'Server tidak terjangkau: Menampilkan cache produk terakhir dari IndexedDB.';
          this.lastSync = this.dex.getLastSyncTime();
        } else {
          this.errorMessage =
            'Gagal memuat daftar produk dari server dan tidak ada cache tersimpan di IndexedDB.';
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  syncNow() {
    this.loadProducts();
  }

  get filteredProducts(): Product[] {
    if (!this.searchQuery) {
      return this.products;
    }
    const q = this.searchQuery.toLowerCase();
    return this.products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  // Ganti ke gambar bawaan jika gambar gagal dimuat
  onImageError(event: any) {
    event.target.src = 'assets/shapes.svg';
  }

  resolveImage(url: string): string {
    if (!url) {
      return 'assets/shapes.svg';
    }
    if (
      url.startsWith('http://') ||
      url.startsWith('https://') ||
      url.startsWith('data:') ||
      url.startsWith('assets/')
    ) {
      return url;
    }
    return environment.apiUrl + url;
  }

  goToDetail(id: number) {
    this.router.navigate(['/detail-produk', id]);
  }

  async addToCart(product: Product) {
    const berhasil = this.cartService.addToCart(product);
    this.cartCount = this.cartService.getTotalItemsCount();
    const toast = await this.toastCtrl.create({
      message: berhasil
        ? `${product.name} berhasil ditambahkan ke keranjang!`
        : `Stok ${product.name} tidak cukup.`,
      duration: 2000,
      position: 'bottom',
      color: berhasil ? 'success' : 'danger',
    });
    await toast.present();
    this.cdr.markForCheck();
  }
}
