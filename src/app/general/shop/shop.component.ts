import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InnerLayoutComponent } from '../inner-layout/inner-layout.component';
import { ShopService, Category, Product } from '../../core/services/general/shop.service';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'app-shop',
  templateUrl: './shop.component.html',
  styleUrls: ['./shop.component.scss'],
  imports: [InnerLayoutComponent, CommonModule, FormsModule],
  standalone: true
})
export class ShopComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();
  private priceSubject = new Subject<void>();

  // Data
  categories: Category[] = [];
  products: Product[] = [];
  allProducts: Product[] = []; // Store all products for filtering

  // Filters
  selectedCategory: Category | null = null;
  searchTerm: string = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sortBy: string = 'name';

  // Modal
  selectedProduct: Product | null = null;
  showProductModal = false;

  // Mobile
  showMobileFilters = false;

  // Pagination
  currentPage = 1;
  itemsPerPage = 12;

  // UI State
  loading = false;
  addingToCart: { [key: number]: boolean } = {};
  addingToWishlist: { [key: number]: boolean } = {}; // new
  showToast = false;
  toastMessage = '';

  // Wishlist state
  wishlistProductIds = new Set<number>();

  // Expose Math for template
  Math = Math;

  constructor(public shopService: ShopService) {
    // Setup search debounce
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.applyFilters();
    });

    // Setup price filter debounce
    this.priceSubject.pipe(
      debounceTime(500),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.applyFilters();
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    this.loadAllProducts();
    this.loadWishlist(); // load wishlist on init
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCategories(): void {
    this.loading = true;
    this.shopService.getAllCategories().pipe(takeUntil(this.destroy$)).subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (err) => {
        console.error('Failed to load categories:', err);
        this.showToastMessage('Failed to load categories');
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  loadAllProducts(): void {
    this.loading = true;
    // Load products with a high per_page limit to get all products for filtering
    this.shopService.getProducts({ per_page: 30 }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        this.allProducts = response.data;
        console.log(this.allProducts);
        this.applyFilters();
      },
      error: (err) => {
        console.error('Failed to load products:', err);
        this.showToastMessage('Failed to load products');
        this.loading = false;
      }
    });
  }

  // --- Wishlist ---
  loadWishlist(): void {
    this.shopService.getWishlist().pipe(takeUntil(this.destroy$)).subscribe({
      next: (wishlist) => {
        try {
          this.wishlistProductIds.clear();
          if (wishlist && wishlist.items && Array.isArray(wishlist.items)) {
            for (const it of wishlist.items) {
              if (it.product_id) this.wishlistProductIds.add(it.product_id);
            }
          }
        } catch (err) {
          console.warn('Could not parse wishlist', err);
        }
      },
      error: (err) => {
        // If wishlist can't be loaded it's not fatal — guests might not have one yet
        console.info('No wishlist loaded', err);
      }
    });
  }

  isInWishlist(productId: number): boolean {
    return this.wishlistProductIds.has(productId);
  }

  toggleWishlist(product: Product): void {
    if (!product) return;

    const pid = product.id;
    // Prevent double clicks
    if (this.addingToWishlist[pid]) return;

    this.addingToWishlist[pid] = true;

    if (this.isInWishlist(pid)) {
      // Remove
      this.shopService.removeFromWishlist(pid).pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => {
          this.wishlistProductIds.delete(pid);
          this.showToastMessage('Removed from wishlist');
        },
        error: (err) => {
          console.error('Failed to remove from wishlist', err);
          this.showToastMessage('Failed to remove from wishlist');
        },
        complete: () => {
          this.addingToWishlist[pid] = false;
        }
      });
    } else {
      // Add
      this.shopService.addToWishlist(pid).pipe(takeUntil(this.destroy$)).subscribe({
        next: (res) => {
          // API usually returns wishlist; regardless update local set
          this.wishlistProductIds.add(pid);
          this.showToastMessage('Added to wishlist');
        },
        error: (err) => {
          console.error('Failed to add to wishlist', err);
          this.showToastMessage('Failed to add to wishlist');
        },
        complete: () => {
          this.addingToWishlist[pid] = false;
        }
      });
    }
  }

  // --- Filters and product list logic (unchanged) ---
  applyFilters(): void {
    let filtered = [...this.allProducts];

    // Apply category filter
    if (this.selectedCategory) {
      filtered = filtered.filter(product => product.category_id === this.selectedCategory!.id);
    }

    // Apply search filter
    if (this.searchTerm && this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchLower) ||
        product.description.toLowerCase().includes(searchLower) ||
        product.category?.name.toLowerCase().includes(searchLower)
      );
    }

    // Apply price filter
    if (this.minPrice !== null || this.maxPrice !== null) {
      filtered = filtered.filter(product => {
        const price = this.shopService.getEffectivePrice(product);
        const min = this.minPrice || 0;
        const max = this.maxPrice || Infinity;
        return price >= min && price <= max;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price_low':
          return this.shopService.getEffectivePrice(a) - this.shopService.getEffectivePrice(b);
        case 'price_high':
          return this.shopService.getEffectivePrice(b) - this.shopService.getEffectivePrice(a);
        default:
          return 0;
      }
    });

    this.products = filtered;
    this.currentPage = 1; // Reset to first page when filters change
    this.loading = false;
  }

  // Computed properties
  get filteredProducts(): Product[] {
    return this.products;
  }

  get paginatedProducts(): Product[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredProducts.slice(startIndex, startIndex + this.itemsPerPage);
  }

  get totalProductCount(): number {
    return this.allProducts.length;
  }

  get totalPages(): number {
    return Math.ceil(this.filteredProducts.length / this.itemsPerPage);
  }

  getVisiblePages(): number[] {
    const delta = 2;
    const range: number[] = [];
    const rangeWithDots: number[] = [];

    for (
      let i = Math.max(2, this.currentPage - delta);
      i <= Math.min(this.totalPages - 1, this.currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    // Always include first page
    if (this.currentPage - delta > 2) {
      rangeWithDots.push(1);
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    // Always include last page
    if (this.currentPage + delta < this.totalPages - 1) {
      rangeWithDots.push(this.totalPages);
    } else {
      rangeWithDots.push(this.totalPages);
    }

    return rangeWithDots.filter(
      (page, index, array) => array.indexOf(page) === index
    );
  }

  // Event handlers
  onSearchChange(): void {
    this.searchSubject.next(this.searchTerm);
  }

  onPriceChange(): void {
    this.priceSubject.next();
  }

  onSortChange(): void {
    this.applyFilters();
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      // Scroll to top of products section
      document.querySelector('.products-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }

  filterByCategory(category: Category | null): void {
    this.selectedCategory = category;
    this.applyFilters();
    this.closeMobileFilters();
  }

  clearPriceFilter(): void {
    this.minPrice = null;
    this.maxPrice = null;
    this.applyFilters();
  }

  clearAllFilters(): void {
    this.selectedCategory = null;
    this.searchTerm = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.sortBy = 'name';
    this.applyFilters();
  }

  // Mobile filters
  toggleMobileFilters(): void {
    this.showMobileFilters = !this.showMobileFilters;
  }

  closeMobileFilters(): void {
    this.showMobileFilters = false;
  }

  // Product modal
  openProductModal(product: Product): void {
    this.selectedProduct = product;
    this.showProductModal = true;
    document.body.style.overflow = 'hidden';
  }

  closeProductModal(): void {
    this.showProductModal = false;
    this.selectedProduct = null;
    document.body.style.overflow = 'auto';
  }

  // Cart functionality
  addToCart(product: Product): void {
    if (product.stock_status === 'outofstock') {
      this.showToastMessage('Product is out of stock');
      return;
    }

    this.addingToCart[product.id] = true;

    this.shopService.addToCart({
      product_id: product.id,
      quantity: 1
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (response) => {
        this.showToastMessage('Product added to cart successfully!');
        // You might want to emit an event here to update cart count
        console.log('Added to cart:', response);
      },
      error: (err) => {
        console.error('Failed to add to cart:', err);
        this.showToastMessage('Failed to add product to cart');
      },
      complete: () => {
        this.addingToCart[product.id] = false;
      }
    });
  }

  // Utility methods
  generateStars(rating: number): string[] {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return [
      ...Array(fullStars).fill('full'),
      ...(hasHalfStar ? ['half'] : []),
      ...Array(emptyStars).fill('empty')
    ];
  }

  trackByProductId(index: number, product: Product): number {
    return product.id;
  }

  trackByCategoryId(index: number, category: Category): number {
    return category.id;
  }

  getProductCountByCategory(category: Category): number {
    return this.allProducts.filter(p => p.category_id === category.id).length;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'https://via.placeholder.com/400x300.png/cccccc/969696?text=No+Image';
  }

  showToastMessage(message: string): void {
    this.toastMessage = message;
    this.showToast = true;

    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }
}
