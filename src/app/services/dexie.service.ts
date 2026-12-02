import { Injectable } from '@angular/core';
import Dexie from 'dexie';
import { Product } from './product.service';

@Injectable({
  providedIn: 'root',
})
export class DexieService extends Dexie {
  products: Dexie.Table<Product, number>;

  constructor() {
    super('SimobileDatabase');
    this.version(1).stores({
      products: 'id, name, category',
    });
    this.products = this.table('products');
  }

  async saveProducts(items: Product[]): Promise<void> {
    await this.products.clear();
    if (items.length > 0) {
      await this.products.bulkPut(items);
    }
    localStorage.setItem('simobile_last_sync', new Date().toISOString());
  }

  async getAllProducts(): Promise<Product[]> {
    return this.products.toArray();
  }

  async getProductById(id: number): Promise<Product | undefined> {
    return this.products.get(id);
  }

  getLastSyncTime(): string | null {
    return localStorage.getItem('simobile_last_sync');
  }
}

