import { Component, OnInit, OnDestroy } from '@angular/core';
import { CartService, Cart, CartItem } from '../../core/services/general/cart.service';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-cart-popup',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class CartComponent implements OnInit, OnDestroy {
  cart: Cart | null = null;
  isOpen = false;
  loading = false;
  private sub?: Subscription;

  constructor(private cartService: CartService) {}

  ngOnInit(): void {
    // Load cart once on init
    this.loadCart();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  /** Toggle cart popup */
  toggleCart(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.loadCart();
    }
  }

  /** Load cart from API */
  loadCart(): void {
    this.loading = true;
    this.sub = this.cartService.getCart().subscribe({
      next: (res) => {
        this.cart = res.data;
        console.log(this.cart);
        this.loading = false;
      },
      error: () => {
        this.cart = null;
        this.loading = false;
      }
    });
  }

  /** Update item quantity (+/-) */
  updateQuantity(item: CartItem, change: number): void {
    const newQty = item.quantity + change;
    if (newQty <= 0) {
      this.removeItem(item);
    } else {
      this.cartService
        .updateItem(item.product_id, newQty, item.product_variation_id ?? null)
        .subscribe({
          next: () => this.loadCart()
        });
    }
  }

  /** Remove a single item */
  removeItem(item: CartItem): void {
    this.cartService.removeItem(item.product_id, item.product_variation_id ?? null).subscribe({
      next: () => this.loadCart()
    });
  }

  /** Clear the whole cart */
  clearCart(): void {
    this.cartService.clearCart().subscribe({
      next: () => this.loadCart()
    });
  }

  /** Get display name */
  getItemName(item: CartItem): string {
    return item.productVariation?.name ?? item.product?.name ?? 'Unknown';
  }

  /** Get display price */
  getItemPrice(item: CartItem): number {
    return item.productVariation?.price ?? item.product?.price ?? 0;
  }

  /** Get display image */
  getItemImage(item: CartItem): string {
    return item.product?.images?.[0] ?? 'assets/placeholder.png';
  }
}
