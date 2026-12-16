import { Injectable } from '@angular/core';
import { Product } from './product.service';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly STORAGE_KEY = 'simobile_cart';
  private cart: CartItem[] = [];

  constructor() {
    this.loadCart();
  }

  private loadCart() {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.cart = parsed;
        }
      }
    } catch (e) {
      console.error('Gagal membaca keranjang dari Local Storage:', e);
      this.cart = [];
    }
  }

  private saveCart() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.cart));
    } catch (e) {
      console.error('Gagal menyimpan keranjang ke Local Storage:', e);
    }
  }

  getCart(): CartItem[] {
    return this.cart;
  }

  getTotalItemsCount(): number {
    let total = 0;
    for (const item of this.cart) {
      total += item.quantity;
    }
    return total;
  }

  addToCart(product: Product): boolean {
    if (!product || product.stock <= 0) {
      return false;
    }

    const existing = this.cart.find((item) => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        return false;
      }
      existing.quantity += 1;
      existing.product = { ...product };
    } else {
      this.cart.push({ product: { ...product }, quantity: 1 });
    }
    this.saveCart();
    return true;
  }

  increaseQuantity(productId: number): boolean {
    const existing = this.cart.find((item) => item.product.id === productId);
    if (!existing) {
      return false;
    }
    if (existing.quantity >= existing.product.stock) {
      return false;
    }
    existing.quantity += 1;
    this.saveCart();
    return true;
  }

  decreaseQuantity(productId: number) {
    const existing = this.cart.find((item) => item.product.id === productId);
    if (!existing) {
      return;
    }
    existing.quantity -= 1;
    if (existing.quantity <= 0) {
      this.removeFromCart(productId);
    } else {
      this.saveCart();
    }
  }

  removeFromCart(productId: number) {
    this.cart = this.cart.filter((item) => item.product.id !== productId);
    this.saveCart();
  }

  getTotalPrice(): number {
    let total = 0;
    for (const item of this.cart) {
      total += item.product.sellPrice * item.quantity;
    }
    return total;
  }

  // Samakan harga dan stok di keranjang dengan data terbaru dari server.
  updateProducts(products: Product[]) {
    this.cart.forEach((item) => {
      const latest = products.find((p) => p.id === item.product.id);
      if (latest) {
        item.product = { ...latest };
      }
    });
    this.saveCart();
  }

  clearCart() {
    this.cart = [];
    this.saveCart();
  }
}