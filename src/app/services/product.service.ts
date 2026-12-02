import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Product {
  id: number;
  name: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  category: string;
  imageUrl: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  // XAMPP lokal:
  apiUrl = environment.apiUrl;
  // Server ubaya.cloud:
  // apiUrl = 'https://ubaya.cloud/hybrid/160424174/simobile/';

  syncTrigger = new Subject<void>();

  constructor(private http: HttpClient) {}

  login(p_username: string, p_password: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('username', p_username);
    body.set('password', p_password);

    return this.http.post(this.apiUrl + 'login.php', body.toString(), { headers });
  }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl + 'products.php');
  }

  getProductDetail(id: number): Observable<Product> {
    return this.http.get<Product>(this.apiUrl + 'product_detail.php?id=' + id);
  }

  addProduct(
    p_name: string,
    p_buyPrice: number,
    p_sellPrice: number,
    p_stock: number,
    p_category: string,
    p_imageUrl: string
  ): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('name', p_name);
    body.set('buyPrice', p_buyPrice.toString());
    body.set('sellPrice', p_sellPrice.toString());
    body.set('stock', p_stock.toString());
    body.set('category', p_category);
    body.set('imageUrl', p_imageUrl);

    return this.http.post(this.apiUrl + 'new_product.php', body.toString(), { headers });
  }

  updateProduct(
    p_id: number,
    p_name: string,
    p_buyPrice: number,
    p_sellPrice: number,
    p_stock: number,
    p_category: string,
    p_imageUrl: string
  ): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('id', p_id.toString());
    body.set('name', p_name);
    body.set('buyPrice', p_buyPrice.toString());
    body.set('sellPrice', p_sellPrice.toString());
    body.set('stock', p_stock.toString());
    body.set('category', p_category);
    body.set('imageUrl', p_imageUrl);

    return this.http.post(this.apiUrl + 'update_product.php', body.toString(), { headers });
  }

  deleteProduct(p_id: number): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('id', p_id.toString());

    return this.http.post(this.apiUrl + 'delete_product.php', body.toString(), { headers });
  }

  uploadImage(p_name: string, p_base64: string): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    body.set('name', p_name);
    body.set('base64', p_base64);

    return this.http.post(this.apiUrl + 'upload_image.php', body.toString(), { headers });
  }
}

