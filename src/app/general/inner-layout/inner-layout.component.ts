import { Component, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartComponent } from '../cart/cart.component';
import { WishlistComponent } from '../wishlist/wishlist.component';

@Component({
  selector: 'app-inner-layout',
  standalone: true,
  imports: [RouterLink, CartComponent, WishlistComponent],
  templateUrl: './inner-layout.component.html',
  styleUrl: './inner-layout.component.scss'
})
export class InnerLayoutComponent {
  @ViewChild(CartComponent) cartComponent!: CartComponent;
  @ViewChild(WishlistComponent) wishlistComponent!: WishlistComponent;

  /** Open cart popup */
  openCart() {
    this.cartComponent.toggleCart();
  }

  /** Open wishlist popup */
  openWishlist() {
    this.wishlistComponent.toggleWishlist();
  }
}
