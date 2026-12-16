import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { CartService, CartItem } from '../services/cart.service';
import { TransactionService } from '../services/transaction.service';
import { ProductService } from '../services/product.service';
import { DexieService } from '../services/dexie.service';
import { BranchService } from '../services/branch.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  selector: 'app-keranjang',
  templateUrl: './keranjang.page.html',
  styleUrls: ['./keranjang.page.scss'],
})
export class KeranjangPage implements OnInit {
  cartItems: CartItem[] = [];
  totalPrice: number = 0;

  customerName: string = 'Pelanggan Umum';
  customerPhone: string = '-';
  paymentMethod: string = 'Tunai';
  branchName: string = 'Toko Makmur Jaya - Pusat (Kalirungkut)';
  branchList: string[] = [];

  loading: boolean = false;
  errorMessage: string = '';

  constructor(
    private cartService: CartService,
    private transactionService: TransactionService,
    private productService: ProductService,
    private dex: DexieService,
    private branchService: BranchService,
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.branchList = this.branchService.getDefaultBranchNames();
    this.branchName =
      localStorage.getItem('simobile_branch') || this.branchList[0];
    this.loadCart();
  }

  ionViewWillEnter() {
    this.branchName =
      localStorage.getItem('simobile_branch') || this.branchList[0];
    this.loadCart();
  }

  loadCart() {
    this.cartItems = [...this.cartService.getCart()];
    this.totalPrice = this.cartService.getTotalPrice();
    this.cdr.markForCheck();
  }

  // Ambil harga dan stok terbaru setelah transaksi berhasil maupun ditolak server.
  refreshProducts() {
    this.productService.getProducts().subscribe({
      next: async (data) => {
        this.cartService.updateProducts(data);
        this.loadCart();
        await this.dex.saveProducts(data);
      },
      error: (err) => {
        console.error('Gagal memperbarui data produk:', err);
      },
    });
  }

  async increaseQty(productId: number) {
    const ok = this.cartService.increaseQuantity(productId);
    if (!ok) {
      const toast = await this.toastCtrl.create({
        message: 'Jumlah melebihi stok produk yang tersedia.',
        duration: 2000,
        color: 'warning',
      });
      await toast.present();
    }
    this.loadCart();
  }

  decreaseQty(productId: number) {
    this.cartService.decreaseQuantity(productId);
    this.loadCart();
  }

  removeItem(productId: number) {
    this.cartService.removeFromCart(productId);
    this.loadCart();
  }

  async checkout() {
    this.loadCart();
    if (this.cartItems.length === 0) {
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.errorMessage =
        'Checkout transaksi membutuhkan koneksi internet untuk memperbarui stok & database server.';
      const alert = await this.alertCtrl.create({
        header: 'Perangkat Offline',
        message: this.errorMessage,
        buttons: ['OK'],
      });
      await alert.present();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Konfirmasi Transaksi',
      message: `Proses transaksi senilai Rp ${this.totalPrice.toLocaleString('id-ID')} untuk ${this.customerName}?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        { text: 'Proses', role: 'confirm' },
      ],
    });
    await alert.present();

    const result = await alert.onDidDismiss();
    if (result.role !== 'confirm') {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.transactionService
      .addTransaction(
        this.customerName.trim() || 'Pelanggan Umum',
        this.customerPhone.trim() || '-',
        this.branchName,
        this.paymentMethod,
        this.totalPrice,
        this.cartItems
      )
      .subscribe({
        next: async (res: any) => {
          this.loading = false;
          if (res.result === 'success') {
            this.cartService.clearCart();
            this.loadCart();
            this.refreshProducts();

            const toast = await this.toastCtrl.create({
              message: `Transaksi ${res.transactionCode} berhasil disimpan ke server!`,
              duration: 2500,
              position: 'top',
              color: 'success',
            });
            await toast.present();
            this.router.navigate(['/tabs/transaksi']);
          } else {
            this.errorMessage = res.message || 'Transaksi gagal diproses.';
            this.refreshProducts();
          }
          this.cdr.markForCheck();
        },
        error: async (err) => {
          console.error('Checkout error:', err);
          this.loading = false;
          this.errorMessage =
            err.error?.message || 'Gagal menghubungi server saat menyimpan transaksi.';
          this.cdr.markForCheck();
        },
      });
  }
}