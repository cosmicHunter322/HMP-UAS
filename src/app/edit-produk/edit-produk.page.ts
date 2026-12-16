import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular/lazy';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { environment } from '../../environments/environment';
import { ProductService } from '../services/product.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  selector: 'app-edit-produk',
  templateUrl: './edit-produk.page.html',
  styleUrls: ['./edit-produk.page.scss'],
})
export class EditProdukPage implements OnInit {
  productId: number = 0;
  edit_name: string = '';
  edit_buyPrice: number = 0;
  edit_sellPrice: number = 0;
  edit_stock: number = 0;
  edit_category: string = 'Sembako';
  edit_url: string = '';

  imageType: 'URL' | 'Camera' = 'URL';
  base64: string = '';
  cameraError: string = '';

  loading: boolean = false;
  errorMessage: string = '';

  categories: string[] = ['Sembako', 'Makanan', 'Minuman', 'Kebersihan', 'Lainnya'];

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private alertController: AlertController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.productId = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.productId || Number.isNaN(this.productId)) {
      this.errorMessage = 'ID produk tidak valid.';
      return;
    }
    this.loadProduct();
  }

  loadProduct() {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.productService.getProductDetail(this.productId).subscribe({
      next: (product) => {
        if (!product) {
          this.errorMessage = 'Produk tidak ditemukan.';
        } else {
          this.edit_name = product.name;
          this.edit_buyPrice = product.buyPrice;
          this.edit_sellPrice = product.sellPrice;
          this.edit_stock = product.stock;
          this.edit_category = product.category || 'Lainnya';
          this.edit_url = product.imageUrl || '';
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Gagal mengambil produk:', err);
        this.loading = false;
        this.errorMessage = 'Gagal memuat data produk dari server.';
        this.cdr.markForCheck();
      },
    });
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
        this.cameraError = 'Pengambilan foto dibatalkan.';
      } else {
        this.cameraError = 'Kamera tidak dapat diakses: ' + (error?.message || '');
        await this.showMessage('Error Kamera', this.cameraError);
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
      'Izin akses kamera ditolak. Aktifkan izin kamera pada pengaturan browser/HP atau gunakan opsi URL Gambar.';
    this.cdr.markForCheck();
    await this.showMessage('Izin Kamera Ditolak', this.cameraError);
  }

  async updateProduct() {
    if (
      this.edit_name.trim() === '' ||
      Number(this.edit_buyPrice) <= 0 ||
      Number(this.edit_sellPrice) <= 0 ||
      !Number.isInteger(Number(this.edit_stock)) ||
      Number(this.edit_stock) < 0
    ) {
      await this.showMessage(
        'Validasi',
        'Pastikan nama, harga beli (>0), harga jual (>0), dan stok (>=0) valid.'
      );
      return;
    }

    this.loading = true;
    this.cdr.markForCheck();

    if (this.imageType === 'Camera' && this.base64 !== '') {
      this.productService.uploadImage(this.edit_name.trim(), this.base64).subscribe({
        next: async (res: any) => {
          if (res.result === 'success') {
            this.edit_url = res.image_url || 'images/' + res.filename;
            this.saveUpdate();
          } else {
            this.loading = false;
            this.cdr.markForCheck();
            await this.showMessage('Upload Gagal', res.error || 'Gagal mengupload foto.');
          }
        },
        error: async (err) => {
          this.loading = false;
          this.cdr.markForCheck();
          await this.showMessage('Error Upload', err.error?.error || 'Gagal menghubungi server. Periksa koneksi internet lalu coba lagi.');
        },
      });
    } else {
      this.saveUpdate();
    }
  }

  saveUpdate() {
    this.productService
      .updateProduct(
        this.productId,
        this.edit_name.trim(),
        Number(this.edit_buyPrice),
        Number(this.edit_sellPrice),
        Number(this.edit_stock),
        this.edit_category || 'Lainnya',
        this.edit_url.trim() || 'assets/shapes.svg'
      )
      .subscribe({
        next: async (response: any) => {
          this.loading = false;
          this.cdr.markForCheck();

          if (response.result === 'success') {
            const alert = await this.alertController.create({
              header: 'Berhasil',
              message: response.message || 'Data produk berhasil diperbarui.',
              buttons: [
                {
                  text: 'OK',
                  handler: () => {
                    this.router.navigate(['/detail-produk', this.productId], {
                      replaceUrl: true,
                    });
                  },
                },
              ],
            });
            await alert.present();
          } else {
            await this.showMessage('Gagal', response.message || 'Gagal memperbarui produk.');
          }
        },
        error: async (err) => {
          console.error('Update product error:', err);
          this.loading = false;
          this.cdr.markForCheck();
          await this.showMessage(
            'Error Server',
            err.error?.message || 'Gagal menghubungi server.'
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

