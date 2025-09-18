import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';

// --- Interfaces ---
export interface Wallet {
  id: number;
  user_id: number;
  balance: string;
  currency: string;
  status: string;
  type: string;
  description: string;
  reference?: string | null;
  created_at: string;
  updated_at: string;
}

export interface WalletSummary {
  balance: string;
  currency: string;
  total_deposits: string;
  total_withdrawals: number;
  total_refunds: number;
  transaction_count: number;
  last_transaction: any; // ممكن تعمله interface لو محتاج تفاصيل أكتر
}

export interface WalletResponse {
  success: boolean;
  data: {
    wallet: Wallet;
    summary: WalletSummary;
  };
}
export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  name: string;
  sku: string;
  quantity: number;
  price: string;
  total: string;
  product?: {
    id: number;
    name: string;
    images: string[];
  };
}

export interface Order {
  id: number;
  order_number: string;
  status: string;
  total: number;
  currency: string;
  items: OrderItem[];
}

export interface CartItem {
  id: number;
  product_id: number;
  name: string;
  quantity: number;
  price: number;
  total: number;
  product?: {
    id: number;
    name: string;
    images: string[];
  };
}

export interface Cart {
  items: CartItem[];
  total?: number;
  currency?: string;
}


// --- Service ---
@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private baseUrl = `${environment.apiUrl}/store`;

  constructor(private http: HttpClient) {}

  /** Get all customer orders */
  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.baseUrl}/orders`);
  }

  /** Get single order details */
  getOrder(orderNumber: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/orders/${orderNumber}`);
  }

  /** Get customer cart */
  getCart(): Observable<Cart> {
    return this.http.get<Cart>(`${this.baseUrl}/cart`);
  }
  getWallet(): Observable<WalletResponse> {
    return this.http.get<WalletResponse>(`${this.baseUrl}/wallet`);
  }
}
