import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { environment } from '../../environments/environment';
import { Product, ProductService } from '../services/product.service';
import { CartService } from '../services/cart.service';
import { DexieService } from '../services/dexie.service';

@Component({
  selector: 'app-detail-produk',
  templateUrl: './detail-produk.page.html',
  styleUrls: ['./detail-produk.page.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Default,
})
export class DetailProdukPage {
  product: Product | undefined;
  loading: boolean = false;
  errorMessage: string = '';
  cacheNotice: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private dex: DexieService,
    private toastCtrl: ToastController,
    private alertController: AlertController,
    private cdr: ChangeDetectorRef
  ) {}

  ionViewWillEnter() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id || Number.isNaN(id)) {
      this.errorMessage = 'ID produk tidak valid.';
      return;
    }
    this.loadDetail(id);
  }

  async loadDetail(id: number) {
    this.loading = true;
    this.errorMessage = '';
    this.cacheNotice = '';
    this.cdr.markForCheck();

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.product = await this.dex.getProductById(id);
      if (this.product) {
        this.cacheNotice = 'Mode Offline: Menampilkan detail produk dari IndexedDB.';
      } else {
        this.errorMessage = 'Produk tidak ditemukan di cache offline.';
      }
      this.loading = false;
      this.cdr.markForCheck();
      return;
    }

    this.productService.getProductDetail(id).subscribe({
      next: (data) => {
        this.product = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: async (err) => {
        console.error('Gagal mengambil detail produk:', err);
        this.product = await this.dex.getProductById(id);
        if (this.product) {
          this.cacheNotice = 'Menampilkan detail produk dari cache IndexedDB.';
        } else {
          this.errorMessage = 'Gagal memuat detail produk dari server.';
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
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

  async addToCart() {
    if (!this.product) {
      return;
    }
    const berhasil = this.cartService.addToCart(this.product);
    const toast = await this.toastCtrl.create({
      message: berhasil
        ? `${this.product.name} berhasil ditambahkan ke keranjang!`
        : `Stok ${this.product.name} tidak cukup.`,
      duration: 2000,
      position: 'bottom',
      color: berhasil ? 'success' : 'danger',
    });
    await toast.present();
  }

  async confirmDelete() {
    if (!this.product) {
      return;
    }
    const alert = await this.alertController.create({
      header: 'Konfirmasi Hapus',
      message: `Yakin ingin menghapus produk "${this.product.name}"?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: () => {
            this.deleteProduct();
          },
        },
      ],
    });
    await alert.present();
  }

  deleteProduct() {
    if (!this.product) {
      return;
    }
    this.loading = true;
    this.cdr.markForCheck();

    this.productService.deleteProduct(this.product.id).subscribe({
      next: async (response: any) => {
        this.loading = false;
        this.cdr.markForCheck();

        if (response.result === 'success') {
          const alert = await this.alertController.create({
            header: 'Berhasil',
            message: response.message || 'Produk berhasil dihapus.',
            buttons: [
              {
                text: 'OK',
                handler: () => {
                  this.router.navigate(['/tabs/produk'], { replaceUrl: true });
                },
              },
            ],
          });
          await alert.present();
        } else {
          const alert = await this.alertController.create({
            header: 'Gagal',
            message: response.message || 'Produk gagal dihapus.',
            buttons: ['OK'],
          });
          await alert.present();
        }
      },
      error: async (err) => {
        console.error('Gagal menghapus produk:', err);
        this.loading = false;
        this.cdr.markForCheck();

        const alert = await this.alertController.create({
          header: 'Error',
          message: err.error?.message || 'Gagal menghubungi server saat menghapus produk.',
          buttons: ['OK'],
        });
        await alert.present();
      },
    });
  }
}
