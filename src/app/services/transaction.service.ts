import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem } from './cart.service';

export interface CustomerInfo {
  name: string;
  phone: string;
  branchName: string;
}

export interface TransactionItemDetail {
  productId: number;
  productName: string;
  category: string;
  price: number;
  quantity: number;
  subtotal: number;
  imageUrl: string;
}

export interface Transaction {
  id: number;
  transactionCode: string;
  date: string;
  total: number;
  paymentMethod: string;
  customer: CustomerInfo;
  items: TransactionItemDetail[];
}

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(this.apiUrl + 'transactions.php');
  }

  getTransactionDetail(id: number): Observable<Transaction> {
    return this.http.get<Transaction>(this.apiUrl + 'transaction_detail.php?id=' + id);
  }

  addTransaction(
    customerName: string,
    customerPhone: string,
    branchName: string,
    paymentMethod: string,
    total: number,
    cartItems: CartItem[]
  ): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });

    const itemsPayload = cartItems.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      category: item.product.category,
      price: item.product.sellPrice,
      quantity: item.quantity,
      imageUrl: item.product.imageUrl,
    }));

    const body = new URLSearchParams();
    body.set('customerName', customerName);
    body.set('customerPhone', customerPhone);
    body.set('branchName', branchName);
    body.set('paymentMethod', paymentMethod);
    body.set('total', total.toString());
    body.set('items', JSON.stringify(itemsPayload));

    return this.http.post(this.apiUrl + 'new_transaction.php', body.toString(), {
      headers,
    });
  }

  calculateTodayCount(transactions: Transaction[]): number {
    // Pakai tanggal lokal (WIB). toISOString() memakai UTC sehingga salah sebelum jam 07.00.
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const today = `${now.getFullYear()}-${month}-${day}`;
    return transactions.filter((t) => String(t.date).startsWith(today)).length;
  }

  calculateTopProduct(transactions: Transaction[]): string {
    const productCount: { [key: string]: number } = {};
    const productNames: { [key: string]: string } = {};

    transactions.forEach((t) => {
      (t.items || []).forEach((item) => {
        const key = String(item.productId || item.productName);
        if (!productCount[key]) {
          productCount[key] = 0;
        }
        productCount[key] += Number(item.quantity) || 0;
        productNames[key] = item.productName;
      });
    });

    let topProduct = 'Belum ada';
    let max = 0;
    for (const key in productCount) {
      if (productCount[key] > max) {
        max = productCount[key];
        topProduct = productNames[key];
      }
    }
    return topProduct;
  }
}