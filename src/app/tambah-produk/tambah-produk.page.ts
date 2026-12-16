import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, AnimationController } from '@ionic/angular/lazy';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { ProductService } from '../services/product.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-tambah-produk',
  templateUrl: './tambah-produk.page.html',
  styleUrls: ['./tambah-produk.page.scss'],
  standalone: false,
})
export class TambahProdukPage implements OnInit {
  new_name: string = '';
  new_buyPrice: number | null = null;
  new_sellPrice: number | null = null;
  new_stock: number | null = null;
  new_category: string = 'Sembako';
  new_url: string = '';

  imageType: 'URL' | 'Camera' = 'URL';
  base64: string = '';
  cameraError: string = '';
  loading: boolean = false;

  categories: string[] = ['Sembako', 'Makanan', 'Minuman', 'Kebersihan', 'Lainnya'];

  constructor(
    private productService: ProductService,
    private alertController: AlertController,
    private router: Router,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  ionViewDidEnter() {
    const formElement = document.querySelector('.fade-in-anim') as HTMLElement;
    if (formElement) {
      const animation = this.animationCtrl
        .create()
        .addElement(formElement)
        .duration(800)
        .easing('ease-in-out')
        .keyframes([
          { offset: 0, opacity: '0', transform: 'translateY(10px)' },
          { offset: 1, opacity: '1', transform: 'translateY(0)' },
        ]);
      animation.play();
    }
  }

  async captureImage() {
    this.cameraError = '';
    try {
      if (await this.isCameraDenied()) {
        await this.showCameraPermissionDeniedAlert();
        return;
      }

      const image = await Camera.getPhoto({
        quality: 60,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
      });

      this.base64 =
        'data:image/' + (image.format || 'jpeg') + ';base64,' + image.base64String;
      this.cameraError = '';
      this.cdr.markForCheck();
    } catch (error: any) {
      const errMsg = (error?.message || String(error)).toLowerCase();
      if (
        errMsg.includes('denied') ||
        errMsg.includes('permission') ||
        errMsg.includes('notallowed') ||
        (await this.isCameraDenied())
      ) {
        await this.showCameraPermissionDeniedAlert();
      } else if (errMsg.includes('cancel') || errMsg.includes('closed')) {
        this.cameraError = 'Pengambilan foto dibatalkan oleh pengguna.';
      } else {
        this.cameraError =
          'Kamera tidak dapat diakses: ' +
          (error?.message || 'Periksa perangkat kamera Anda.');
        await this.showMessage('Kamera Gagal', this.cameraError);
      }
      this.cdr.markForCheck();
    }
  }

  async isCameraDenied(): Promise<boolean> {
    try {
      const perm = await Camera.checkPermissions();
      return perm.camera === 'denied';
    } catch {
      return false;
    }
  }

  async showCameraPermissionDeniedAlert() {
    this.cameraError =
      'Izin akses kamera ditolak. Silakan aktifkan izin kamera di pengaturan browser/perangkat, atau pilih opsi URL Gambar.';
    this.cdr.markForCheck();
    await this.showMessage('Izin Kamera Ditolak', this.cameraError);
  }

  async submitProduct() {
    if (this.new_name.trim() === '') {
      await this.showMessage('Validasi', 'Nama produk wajib diisi.');
      return;
    }
    if (!this.new_buyPrice || Number(this.new_buyPrice) <= 0) {
      await this.showMessage('Validasi', 'Harga beli harus lebih dari 0.');
      return;
    }
    if (!this.new_sellPrice || Number(this.new_sellPrice) <= 0) {
      await this.showMessage('Validasi', 'Harga jual harus lebih dari 0.');
      return;
    }
    if (
      this.new_stock === null ||
      this.new_stock === undefined ||
      !Number.isInteger(Number(this.new_stock)) ||
      Number(this.new_stock) < 0
    ) {
      await this.showMessage('Validasi', 'Stok harus bilangan bulat >= 0.');
      return;
    }

    if (this.imageType === 'Camera' && this.base64 === '') {
      await this.showMessage('Validasi', 'Silakan ambil foto produk menggunakan kamera.');
      return;
    }

    this.loading = true;
    this.cdr.markForCheck();

    if (this.imageType === 'Camera') {
      this.productService.uploadImage(this.new_name.trim(), this.base64).subscribe({
        next: async (response: any) => {
          if (response.result === 'success') {
            this.new_url = response.image_url || 'images/' + response.filename;
            this.saveProduct();
          } else {
            this.loading = false;
            this.cdr.markForCheck();
            await this.showMessage(
              'Upload Foto Gagal',
              response.error || 'Gambar gagal diupload ke server.'
            );
          }
        },
        error: async (error: any) => {
          console.error('Upload image error:', error);
          this.loading = false;
          this.cdr.markForCheck();
          await this.showMessage(
            'Error Upload Foto',
            error.error?.error || 'Gagal menghubungi server. Periksa koneksi internet lalu coba lagi.'
          );
        },
      });
    } else {
      this.saveProduct();
    }
  }

  saveProduct() {
    this.productService
      .addProduct(
        this.new_name.trim(),
        Number(this.new_buyPrice),
        Number(this.new_sellPrice),
        Number(this.new_stock),
        this.new_category || 'Lainnya',
        this.new_url.trim() || 'assets/shapes.svg'
      )
      .subscribe({
        next: async (response: any) => {
          this.loading = false;
          this.cdr.markForCheck();

          if (response.result === 'success') {
            const alert = await this.alertController.create({
              header: 'Berhasil',
              message: response.message || 'Produk berhasil ditambahkan.',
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
            await this.showMessage('Gagal', response.message || 'Produk gagal disimpan.');
          }
        },
        error: async (error: any) => {
          console.error('Add product error:', error);
          this.loading = false;
          this.cdr.markForCheck();
          await this.showMessage(
            'Error Server',
            error.error?.message || 'Gagal menghubungi server. Periksa koneksi internet lalu coba lagi.'
          );
        },
      });
  }

  async showMessage(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }
}
