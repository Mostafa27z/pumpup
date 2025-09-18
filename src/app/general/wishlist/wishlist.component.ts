// src/app/components/wishlist/wishlist.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ShopService, Wishlist, WishlistItem } from '../../core/services/general/shop.service';

@Component({
  selector: 'app-wishlist-popup',
  templateUrl: './wishlist.component.html',
  styleUrls: ['./wishlist.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class WishlistComponent implements OnInit, OnDestroy {
  wishlist: Wishlist | null = null;
  isOpen = false;
  loading = false;
  private sub?: Subscription;

  constructor(private shopService: ShopService) {}

  ngOnInit(): void {
    // Load wishlist on init (optional)
    this.loadWishlist();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  /** Toggle wishlist popup */
  toggleWishlist(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.loadWishlist();
    }
  }

  /** Load wishlist from API */
  loadWishlist(): void {
    this.loading = true;
    this.sub = this.shopService.getWishlist().subscribe({
      next: (res) => {
        this.wishlist = res;
        this.loading = false;
      },
      error: () => {
        this.wishlist = null;
        this.loading = false;
      }
    });
  }

  /** Remove a single item */
  removeItem(item: WishlistItem): void {
    this.shopService.removeFromWishlist(item.product_id).subscribe({
      next: () => this.loadWishlist()
    });
  }

  /** Clear the whole wishlist */
  clearWishlist(): void {
    this.shopService.clearWishlist().subscribe({
      next: () => this.loadWishlist()
    });
  }

  /** Get display name */
  getItemName(item: WishlistItem): string {
    return item.product?.name ?? 'Unknown';
  }

  /** Get display price */
  getItemPrice(item: WishlistItem): number {
    return parseFloat(item.product?.price ?? '0');
  }

  /** Get display image */
  getItemImage(item: WishlistItem): string {
    return item.product?.images?.[0] ?? 'assets/placeholder.png';
  }
}
