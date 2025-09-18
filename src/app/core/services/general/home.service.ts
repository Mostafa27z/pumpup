import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment.development';
import { Observable } from 'rxjs';

// --- Interfaces ---
export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  image?: string | null;
  is_active: boolean;
  parent_id?: number | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface ProductVendor {
  id: number;
  user_id: number;
  slug: string;
  corporate_name: string;
  tax_number: string;
  device_type?: string;
  with_components?: number;
  is_active: number;
  is_verified: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariation {
  id: number;
  product_id: number;
  sku: string;
  regular_price?: string | null;
  sale_price?: string | null;
  sale_start?: string;
  sale_end?: string;
  manage_stock: boolean;
  stock: number;
  stock_status: string;
  allow_backorders: boolean;
  low_stock_threshold?: number;
  weight?: string;
  weight_unit?: string;
  length?: string;
  width?: string;
  height?: string;
  dimension_unit?: string;
  attributes?: any;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  images: string[];
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  regular_price?: string | null;
  sale_price?: string | null;
  sale_start?: string;
  sale_end?: string;
  stock: number;
  manage_stock: boolean;
  stock_status: string;
  allow_backorders: boolean;
  low_stock_threshold?: number;
  sold_individually?: boolean;
  weight?: string;
  weight_unit?: string;
  length?: string;
  width?: string;
  height?: string;
  dimension_unit?: string;
  sku: string;
  product_type: string;
  serial_number?: string | null;
  images: string[];
  is_active: boolean;
  category_id: number;
  vendor_id: number;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  category: ProductCategory;
  vendor: ProductVendor;
  variations: ProductVariation[];
}

export interface ProductsResponse {
  status: string;
  data: {
    current_page: number;
    data: Product[];
  };
}

// --- Service ---
@Injectable({
  providedIn: 'root'
})
export class HomeService {
  private baseUrl = `${environment.apiUrl}/store`;

  constructor(private http: HttpClient) {}

  /** Get paginated products */
  getProducts(page: number = 1): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${this.baseUrl}/products?page=${page}`);
  }

  /** Get single product details */
  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
  }
}
