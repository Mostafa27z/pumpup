import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../../environments/environment.development';
import { Observable, tap } from 'rxjs';

// --- Interfaces ---
export interface Product {
  id: number;
  name: string;
  price: number;
  images: string[];
}

export interface ProductVariation {
  id: number;
  name: string;
  price: number;
}

export interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  product_variation_id?: number | null;
  quantity: number;
  product?: Product;
  productVariation?: ProductVariation;
}

export interface Cart {
  id: number;
  user_id?: number | null;
  guest_token?: string | null;
  items: CartItem[];
  total: number;
  currency?: string;
}

export interface CartResponse {
  status: string;
  message?: string;
  data: Cart;
  guest_token?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private baseUrl = `${environment.apiUrl}/store/cart`;
  private guestTokenKey = 'guest_token';

  constructor(private http: HttpClient) {}

  /** Get guest token from localStorage */
  private getGuestToken(): string | null {
    return localStorage.getItem(this.guestTokenKey);
  }

  /** Save guest token in localStorage */
  private saveGuestToken(token: string) {
    localStorage.setItem(this.guestTokenKey, token);
  }

  /** Prepare headers with guest token only */
  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();

    const guestToken = this.getGuestToken();
    if (guestToken) {
      headers = headers.set('X-Guest-Token', guestToken);
    }

    return headers;
  }

  /** Get cart */
  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(`${this.baseUrl}`, {
      headers: this.getHeaders()
    });
  }

  /** Add item */
  addItem(productId: number, quantity: number, variationId?: number | null): Observable<CartResponse> {
    return this.http.post<CartResponse>(
      `${this.baseUrl}/add`,
      { product_id: productId, quantity, product_variation_id: variationId },
      { headers: this.getHeaders() }
    ).pipe(
      tap((res) => {
        if (res.guest_token) {
          this.saveGuestToken(res.guest_token);
        }
      })
    );
  }

  /** Update item */
  updateItem(productId: number, quantity: number, variationId?: number | null): Observable<CartResponse> {
    return this.http.put<CartResponse>(
      `${this.baseUrl}/update`,
      { product_id: productId, quantity, product_variation_id: variationId },
      { headers: this.getHeaders() }
    );
  }

  /** Remove item */
  removeItem(productId: number, variationId?: number | null): Observable<CartResponse> {
    return this.http.request<CartResponse>('delete', `${this.baseUrl}/remove`, {
      body: { product_id: productId, product_variation_id: variationId },
      headers: this.getHeaders()
    });
  }

  /** Clear cart */
  clearCart(): Observable<CartResponse> {
    return this.http.delete<CartResponse>(`${this.baseUrl}/clear`, {
      headers: this.getHeaders()
    });
  }

  /** Merge guest cart into user cart after login */
  mergeOnLogin(): Observable<CartResponse> {
    return this.http.post<CartResponse>(
      `${this.baseUrl}/merge`,
      {},
      { headers: this.getHeaders() }
    );
  }
}
