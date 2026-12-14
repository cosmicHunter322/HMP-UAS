import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DexieService } from '../services/dexie.service';
import { ProductService } from '../services/product.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: false,
  selector: 'app-offline',
  templateUrl: './offline.page.html',
  styleUrls: ['./offline.page.scss'],
})
export class OfflinePage implements OnInit {
  isOnline: boolean = true;
  cachedCount: number = 0;
  lastSync: string | null = null;

  constructor(
    private productService: ProductService,
    private dex: DexieService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.checkStatus();
  }

  async checkStatus() {
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    const cached = await this.dex.getAllProducts();
    this.cachedCount = cached.length;
    this.lastSync = this.dex.getLastSyncTime();
    this.cdr.markForCheck();
  }

  async retryConnection() {
    await this.checkStatus();
    if (this.isOnline) {
      this.productService.getProducts().subscribe({
        next: async (data) => {
          await this.dex.saveProducts(data);
          this.router.navigate(['/tabs/produk']);
        },
        error: () => {
          this.router.navigate(['/tabs/produk']);
        },
      });
    }
  }

  openCachedProducts() {
    this.router.navigate(['/tabs/produk']);
  }
}