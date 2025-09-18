import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment.development';
import { AuthService } from '../auth.service'; // افتراض مسار: core/services/auth.service

// API Response Interfaces
export interface ApiResponse<T> {
  status: string;
  data: T;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: PaginationLink[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

// Category Interfaces
export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  is_active: boolean;
  parent_id: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  parent?: Category | null;
  children?: Category[];
}

// Product Interfaces
export interface ProductVariation {
  id: number;
  product_id: number;
  sku: string;
  regular_price: string;
  sale_price: string | null;
  sale_start: string;
  sale_end: string;
  manage_stock: boolean;
  stock: number;
  stock_status: string;
  allow_backorders: boolean;
  low_stock_threshold: number;
  weight: string;
  weight_unit: string;
  length: string;
  width: string;
  height: string;
  dimension_unit: string;
  attributes: {
    attributes: { [key: string]: string };
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  images: string[];
}

export interface Vendor {
  id: number;
  user_id: number;
  slug: string;
  corporate_name: string;
  tax_number: string;
  device_type: string;
  with_components: number;
  is_active: number;
  is_verified: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  regular_price: string | null;
  sale_price: string | null;
  sale_start: string;
  sale_end: string;
  stock: number;
  manage_stock: boolean;
  stock_status: string;
  allow_backorders: boolean;
  low_stock_threshold: number;
  sold_individually: boolean;
  weight: string;
  weight_unit: string;
  length: string;
  width: string;
  height: string;
  dimension_unit: string;
  sku: string;
  product_type: string;
  serial_number: string | null;
  images: string[];
  is_active: boolean;
  category_id: number;
  vendor_id: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  category: Category;
  vendor: Vendor;
  variations: ProductVariation[];
}

// Cart Interfaces
export interface AddToCartRequest {
  product_id: number;
  quantity: number;
  product_variation_id?: number;
}

export interface CartResponse {
  status: string;
  message: string;
  data: any; // adjust to your cart model if needed
  guest_token?: string;
}

// Query Parameters
export interface ProductQueryParams {
  page?: number;
  per_page?: number;
  category_id?: number;
  search?: string;
  min_price?: number;
  max_price?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface CategoryQueryParams {
  page?: number;
  per_page?: number;
  parent_id?: number;
}
// Wishlist Interfaces
export interface WishlistItem {
  id: number;
  product_id: number;
  wishlist_id: number;
  created_at: string;
  updated_at: string;
  product: Product;
}

export interface Wishlist {
  id: number;
  user_id: number | null;
  guest_token: string | null;
  items: WishlistItem[];
  created_at: string;
  updated_at: string;
}

export interface WishlistResponse {
  status: string;
  message?: string;
  data: Wishlist;
  guest_token?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ShopService {
  private readonly baseUrl = `${environment.apiUrl}/store`;
  // private guestTokenSubject = new BehaviorSubject<string | null>(null);
  // public guestToken$ = this.guestTokenSubject.asObservable();
 // Cart guest token
  private guestTokenSubject = new BehaviorSubject<string | null>(null);
  public guestToken$ = this.guestTokenSubject.asObservable();

  // Wishlist guest token
  private wishTokenSubject = new BehaviorSubject<string | null>(null);
  public wishToken$ = this.wishTokenSubject.asObservable();

  constructor(private http: HttpClient, private auth: AuthService) {
    // Load guest token from localStorage if available
    const savedToken = localStorage.getItem('guest_token');
    if (savedToken) {
      this.guestTokenSubject.next(savedToken);
    }

    // Load wishlist token
    const savedWishToken = localStorage.getItem('wish_token');
    if (savedWishToken) {
      this.wishTokenSubject.next(savedWishToken);
    }
  }

  /**
   * Get paginated categories
   */
  getCategories(params?: CategoryQueryParams): Observable<PaginatedResponse<Category>> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.per_page) httpParams = httpParams.set('per_page', params.per_page.toString());
      if (params.parent_id) httpParams = httpParams.set('parent_id', params.parent_id.toString());
    }

    return this.http.get<ApiResponse<PaginatedResponse<Category>>>(
      `${this.baseUrl}/categories`,
      { params: httpParams }
    ).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get all categories (fetch all pages)
   */
  getAllCategories(): Observable<Category[]> {
    return new Observable(observer => {
      const allCategories: Category[] = [];
      let currentPage = 1;

      const fetchPage = (page: number) => {
        this.getCategories({ page, per_page: 50 }).subscribe({
          next: (response) => {
            allCategories.push(...response.data);

            if (page < response.last_page) {
              fetchPage(page + 1);
            } else {
              observer.next(allCategories);
              observer.complete();
            }
          },
          error: (error) => observer.error(error)
        });
      };

      fetchPage(currentPage);
    });
  }

  /**
   * Get paginated products
   */
  getProducts(params?: ProductQueryParams): Observable<PaginatedResponse<Product>> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.per_page) httpParams = httpParams.set('per_page', params.per_page.toString());
      if (params.category_id) httpParams = httpParams.set('category_id', params.category_id.toString());
      if (params.search) httpParams = httpParams.set('search', params.search);
      if (params.min_price) httpParams = httpParams.set('min_price', params.min_price.toString());
      if (params.max_price) httpParams = httpParams.set('max_price', params.max_price.toString());
      if (params.sort_by) httpParams = httpParams.set('sort_by', params.sort_by);
      if (params.sort_order) httpParams = httpParams.set('sort_order', params.sort_order);
    }

    return this.http.get<ApiResponse<PaginatedResponse<Product>>>(
      `${this.baseUrl}/products`,
      { params: httpParams }
    ).pipe(
      map(response => response.data)
    );
  }

  /**
   * Get single product by ID
   */
  getProductById(id: number): Observable<Product> {
    return this.http.get<ApiResponse<Product>>(
      `${this.baseUrl}/products/${id}`
    ).pipe(
      map(response => response.data)
    );
  }

  /**
   * Add product to cart
   *
   * Important behaviour:
   *  - If user is logged in (AuthService has token) we DO NOT send X-Guest-Token
   *    so the backend will add the item to the user's cart.
   *  - If user is NOT logged in, include X-Guest-Token so we add to guest cart.
   */
  addToCart(request: AddToCartRequest): Observable<CartResponse> {
    const headers: any = {};
    const currentGuestToken = this.guestTokenSubject.value;
    const isLoggedIn = !!this.auth?.currentUserValue?.token;

    // Only include guest token when user is NOT logged in.
    if (currentGuestToken && !isLoggedIn) {
      headers['X-Guest-Token'] = currentGuestToken;
    }

    return this.http.post<CartResponse>(
      `${this.baseUrl}/cart/add`,
      request,
      { headers }
    ).pipe(
      map(response => {
        // Save guest token if provided by API (useful for guests)
        if (response.guest_token) {
          try {
            localStorage.setItem('guest_token', response.guest_token);
            this.guestTokenSubject.next(response.guest_token);
          } catch (err) {
            console.warn('Could not persist guest_token', err);
          }
        }
        return response;
      })
    );
  }

  /**
   * Get current cart
   * - If logged in, don't send guest token (so we fetch user's cart)
   * - If not logged in, send guest token to fetch guest cart
   */
  getCart(): Observable<any> {
    const headers: any = {};
    const currentGuestToken = this.guestTokenSubject.value;
    const isLoggedIn = !!this.auth?.currentUserValue?.token;

    if (currentGuestToken && !isLoggedIn) {
      headers['X-Guest-Token'] = currentGuestToken;
    }

    return this.http.get<ApiResponse<any>>(
      `${this.baseUrl}/cart`,
      { headers }
    ).pipe(
      map(response => response.data)
    );
  }

  /**
   * Merge guest cart into user cart after login.
   * This SHOULD be called right after a successful login.
   * We must send the guest token (so backend can find the guest cart),
   * the Authorization header will be added by your auth interceptor.
   */
  mergeGuestCart(): Observable<CartResponse> {
    const headers: any = {};
    const currentGuestToken = this.guestTokenSubject.value;
    if (currentGuestToken) {
      headers['X-Guest-Token'] = currentGuestToken;
    }

    return this.http.post<CartResponse>(
      `${this.baseUrl}/cart/merge`,
      {},
      { headers }
    ).pipe(
      map(response => {
        // Backend may return the merged cart. We can clear stored guest token
        // if merge succeeded (optional). If backend still returns a guest_token
        // we keep it.
        if (!response.guest_token) {
          // Merge happened into user cart — guest token can be cleared locally
          try {
            localStorage.removeItem('guest_token');
            this.guestTokenSubject.next(null);
          } catch (err) {
            console.warn('Could not remove guest_token', err);
          }
        }
        return response;
      })
    );
  }

  /**
   * Helper method to get effective price for display
   */
  getEffectivePrice(product: Product): number {
    const now = new Date();
    const saleStart = product.sale_start ? new Date(product.sale_start) : null;
    const saleEnd = product.sale_end ? new Date(product.sale_end) : null;

    // Check if sale is active
    const isSaleActive = saleStart && saleEnd &&
      now >= saleStart && now <= saleEnd &&
      product.sale_price !== null;

    if (isSaleActive && product.sale_price) {
      return parseFloat(product.sale_price);
    }

    return parseFloat(product.price);
  }

  /**
   * Helper method to check if product is on sale
   */
  isProductOnSale(product: Product): boolean {
    const now = new Date();
    const saleStart = product.sale_start ? new Date(product.sale_start) : null;
    const saleEnd = product.sale_end ? new Date(product.sale_end) : null;

    return saleStart !== null && saleEnd !== null &&
      now >= saleStart && now <= saleEnd &&
      product.sale_price !== null &&
      parseFloat(product.sale_price) < parseFloat(product.price);
  }

  /**
   * Helper method to calculate discount percentage
   */
  getDiscountPercentage(product: Product): number {
    if (!this.isProductOnSale(product) || !product.sale_price) {
      return 0;
    }

    const originalPrice = parseFloat(product.price);
    const salePrice = parseFloat(product.sale_price);

    return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
  }

  /**
   * Helper method to get main product image
   */
  getMainProductImage(product: Product): string {
    if (product.images && product.images.length > 0) {
      return product.images[0];
    }

    // Fallback placeholder image
    return 'https://via.placeholder.com/400x300.png/cccccc/969696?text=No+Image';
  }

  /**
   * Helper method to format stock status
   */
  getStockStatusLabel(product: Product): string {
    switch (product.stock_status) {
      case 'instock':
        return 'In Stock';
      case 'outofstock':
        return 'Out of Stock';
      case 'lowstock':
        return 'Low Stock';
      default:
        return 'Unknown';
    }
  }

  /**
   * Clear guest token (for logout)
   */
  clearGuestToken(): void {
    localStorage.removeItem('guest_token');
    this.guestTokenSubject.next(null);
  }
   /**
   * Get wishlist
   */
  getWishlist(): Observable<Wishlist> {
    const headers: any = {};
    const currentWishToken = this.wishTokenSubject.value;
    const isLoggedIn = !!this.auth?.currentUserValue?.token;

    if (currentWishToken && !isLoggedIn) {
      headers['X-Guest-Token'] = currentWishToken;
    }

    return this.http.get<WishlistResponse>(
      `${this.baseUrl}/wishlist`,
      { headers }
    ).pipe(
      map(response => {
        if (response.data.guest_token) {
          localStorage.setItem('wish_token', response.data.guest_token);
          this.wishTokenSubject.next(response.data.guest_token);
        }
        return response.data;
      })
    );
  }

 /**
 * Add item to wishlist
 */
addToWishlist(productId: number): Observable<WishlistResponse> {
  const headers: any = {};
  const currentWishToken = this.wishTokenSubject.value;
  const isLoggedIn = !!this.auth?.currentUserValue?.token;

  if (currentWishToken) {
    headers['X-Guest-Token'] = currentWishToken;
  }

  return this.http.post<WishlistResponse>(
    `${this.baseUrl}/wishlist/items`,
    { product_id: productId },
    { headers }
  ).pipe(
    map(response => {
      // Only save the token if we don't already have one (for new guests)
      // OR if the backend explicitly returns a new token
      if (response.data.guest_token && !currentWishToken) {
        try {
          localStorage.setItem('wish_token', response.data.guest_token);
          this.wishTokenSubject.next(response.data.guest_token);
        } catch (err) {
          console.warn('Could not persist wish_token', err);
        }
      }
      console.log(response);
      return response;
    })
  );
}

  /**
   * Remove item from wishlist
   */
  removeFromWishlist(productId: number): Observable<WishlistResponse> {
    const headers: any = {};
    const currentWishToken = this.wishTokenSubject.value;
    const isLoggedIn = !!this.auth?.currentUserValue?.token;

    if (currentWishToken && !isLoggedIn) {
      headers['X-Guest-Token'] = currentWishToken;
    }

    return this.http.delete<WishlistResponse>(
      `${this.baseUrl}/wishlist/items/${productId}`,
      { headers }
    );
  }

  /**
   * Clear wishlist
   */
  clearWishlist(): Observable<WishlistResponse> {
    const headers: any = {};
    const currentWishToken = this.wishTokenSubject.value;
    const isLoggedIn = !!this.auth?.currentUserValue?.token;

    if (currentWishToken && !isLoggedIn) {
      headers['X-Guest-Token'] = currentWishToken;
    }

    return this.http.delete<WishlistResponse>(
      `${this.baseUrl}/wishlist`,
      { headers }
    );
  }

  /**
   * Merge guest wishlist into user wishlist (after login)
   */
  mergeWishlist(): Observable<WishlistResponse> {
    const headers: any = {};
    const currentWishToken = this.wishTokenSubject.value;
    if (currentWishToken) {
      headers['X-Guest-Token'] = currentWishToken;
    }

    return this.http.post<WishlistResponse>(
      `${this.baseUrl}/wishlist/merge`,
      {},
      { headers }
    ).pipe(
      map(response => {
        if (!response.data.guest_token) {
          localStorage.removeItem('wish_token');
          this.wishTokenSubject.next(null);
        }
        return response;
      })
    );
  }

  /**
   * Clear guest wishlist token (on logout)
   */
  clearWishToken(): void {
    localStorage.removeItem('wish_token');
    this.wishTokenSubject.next(null);
  }
}
