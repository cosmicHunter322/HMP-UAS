import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ToastController } from '@ionic/angular/lazy';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { environment } from '../environments/environment';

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
    private http: HttpClient,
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

      window.addEventListener('online', async () => {
        this.isOnline = true;
        this.cdr.markForCheck();
        const toast = await this.toastCtrl.create({
          message: 'Koneksi kembali online! Menyinkronkan data produk otomatis...',
          duration: 2500,
          position: 'top',
          color: 'success',
        });
        await toast.present();
      });
    }

    setTimeout(() => {
      this.showSplash = false;
      this.cdr.markForCheck();
    }, 1400);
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

    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('username', this.username.trim());
    body.set('password', this.password);

    this.http
      .post(environment.apiUrl + 'login.php', body.toString(), { headers })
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
  }

  logout() {
    this.username = '';
    this.password = '';
    this.fullname = '';

    localStorage.removeItem('app_username');
    localStorage.removeItem('app_fullname');
    this.cdr.markForCheck();
  }
}





