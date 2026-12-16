import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular/lazy';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { ProductService } from './services/product.service';
import { DexieService } from './services/dexie.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit {
  username: string = '';
  password: string = '';
  fullname: string = '';
  activeBranch: string = 'Toko Makmur Jaya - Pusat (Kalirungkut)';

  loadingLogin: boolean = false;
  loginError: string = '';
  isOnline: boolean = true;
  showSplash: boolean = true;

  constructor(
    private productService: ProductService,
    private dex: DexieService,
    private router: Router,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {
    defineCustomElements(window);
    this.initializeApp();
  }

  ngOnInit() {
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    if (typeof window !== 'undefined') {
      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.cdr.markForCheck();
      });

      window.addEventListener('online', () => {
        this.isOnline = true;
        this.cdr.markForCheck();
        this.syncProducts();
      });
    }

    if (this.fullname) {
      this.openOfflinePageIfNoCache();
    }

    setTimeout(() => {
      this.showSplash = false;
      this.cdr.markForCheck();
    }, 1400);
  }

  // Dipanggil otomatis saat koneksi kembali: ambil produk terbaru lalu simpan ke IndexedDB.
  // Halaman Dashboard dan Produk memuat ulang datanya sendiri saat event 'online'.
  syncProducts() {
    this.productService.getProducts().subscribe({
      next: async (data) => {
        await this.dex.saveProducts(data);
        await this.showSyncToast(
          `Koneksi kembali online! ${data.length} produk berhasil disinkronkan.`,
          'success'
        );
      },
      error: async (err) => {
        console.error('Auto-sync gagal:', err);
        await this.showSyncToast(
          'Koneksi kembali online, tetapi server belum bisa dihubungi. Coba tombol Sinkronkan Sekarang.',
          'warning'
        );
      },
    });
  }

  async showSyncToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2500,
      position: 'top',
      color,
    });
    await toast.present();
  }

  // Halaman fallback: dibuka jika aplikasi offline dan belum punya cache produk.
  async openOfflinePageIfNoCache() {
    if (this.isOnline) {
      return;
    }
    const cached = await this.dex.getAllProducts();
    if (cached.length === 0) {
      this.router.navigate(['/offline']);
    }
  }

  initializeApp() {
    const savedDark = localStorage.getItem('simobile_dark_mode');
    if (savedDark !== null) {
      this.toggleDarkTheme(savedDark === 'true');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
      this.toggleDarkTheme(prefersDark.matches);
    }

    this.username = localStorage.getItem('app_username') ?? '';
    this.fullname = localStorage.getItem('app_fullname') ?? '';
    this.activeBranch =
      localStorage.getItem('simobile_branch') ??
      'Toko Makmur Jaya - Pusat (Kalirungkut)';
  }

  toggleDarkTheme(shouldAdd: boolean) {
    document.body.classList.toggle('dark', shouldAdd);
  }

  login() {
    this.loginError = '';
    if (this.username.trim() === '' || this.password.trim() === '') {
      this.loginError = 'Username dan password harus diisi!';
      return;
    }

    this.loadingLogin = true;
    this.cdr.markForCheck();

    this.productService
      .login(this.username.trim(), this.password)
      .subscribe({
        next: async (response: any) => {
          this.loadingLogin = false;
          if (response.result === 'success') {
            this.fullname = response.fullname;
            this.activeBranch =
              response.branch_name || 'Toko Makmur Jaya - Pusat (Kalirungkut)';

            localStorage.setItem('app_username', this.username.trim());
            localStorage.setItem('app_fullname', this.fullname);
            if (!localStorage.getItem('simobile_branch')) {
              localStorage.setItem('simobile_branch', this.activeBranch);
            } else {
              this.activeBranch = localStorage.getItem('simobile_branch')!;
            }

            this.password = '';
            this.loginError = '';

            const toast = await this.toastCtrl.create({
              message: 'Login berhasil. Selamat datang, ' + this.fullname,
              duration: 2000,
              color: 'success',
            });
            await toast.present();
            this.cdr.markForCheck();
          } else {
            this.loginError = response.message || 'Username atau password salah.';
            this.cdr.markForCheck();
          }
        },
        error: (err) => {
          console.error('Login error:', err);
          this.loadingLogin = false;
          this.loginError =
            'Tidak dapat menghubungi server login. Periksa koneksi atau jalankan backend PHP/MySQL.';
          this.cdr.markForCheck();
        },
      });
  }

  enterOfflineMode() {
    this.username = 'kasir_offline';
    this.fullname = 'Kasir Offline';
    localStorage.setItem('app_username', this.username);
    localStorage.setItem('app_fullname', this.fullname);
    this.loginError = '';
    this.cdr.markForCheck();
    this.openOfflinePageIfNoCache();
  }

  logout() {
    this.username = '';
    this.password = '';
    this.fullname = '';

    localStorage.removeItem('app_username');
    localStorage.removeItem('app_fullname');
    localStorage.removeItem('simobile_branch');
    this.cdr.markForCheck();
  }
}





