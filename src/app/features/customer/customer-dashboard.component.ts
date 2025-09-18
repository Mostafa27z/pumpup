import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DashboardService,
  Order,
  Cart,
  WalletResponse,
} from '../../core/services/dashboard.service';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './customer-dashboard.component.html',
  styleUrls: ['./customer-dashboard.component.scss'],
})
export class CustomerDashboardComponent implements OnInit {
  customer = {
    id: 1,
    name: 'Ahmed Mostafa',
    email: 'ahmed@example.com',
  };

  orders = {
    total: 0,
    active: 0,
    completed: 0,
    latest: [] as Order[],
  };

  wallet = {
    balance: 0,
    currency: 'EGP',
    total_deposits: 0,
    total_withdrawals: 0,
    total_refunds: 0,
    last_transaction: null as null | {
      type: string;
      amount: number;
      date: string;
    },
  };

  cart: Cart = { items: [] };

  wishlist = {
    items: [] as { product_name: string; category: string }[],
  };

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadOrders();
    this.loadCart();
    this.loadWallet();
    this.loadWishlist();
  }

  /** 🛒 Load Orders */
  loadOrders(): void {
    this.dashboardService.getOrders().subscribe({
      next: (res: any) => {
        console.log('Orders:', res);
        if (Array.isArray(res)) {
          this.orders.total = res.length;
          this.orders.active = res.filter(
            (o) => o.status === 'pending' || o.status === 'processing'
          ).length;
          this.orders.completed = res.filter(
            (o) => o.status === 'completed'
          ).length;
          this.orders.latest = res.slice(0, 3);
        }
      },
      error: (err) => console.error('Error loading orders:', err),
    });
  }

  /** 🛍️ Load Cart */
  loadCart(): void {
    this.dashboardService.getCart().subscribe({
      next: (res: any) => {
        console.log('Cart:', res);
        this.cart = res;
      },
      error: (err) => console.error('Error loading cart:', err),
    });
  }

  /** 💳 Load Wallet */
  loadWallet(): void {
    this.dashboardService.getWallet().subscribe({
      next: (res: WalletResponse) => {
        console.log('Wallet:', res);

        if (res.success && res.data?.wallet) {
          const summary = res.data.summary;

          this.wallet = {
            balance: parseFloat(res.data.wallet.balance),
            currency: res.data.wallet.currency,
            total_deposits: parseFloat(summary.total_deposits),
            total_withdrawals: summary.total_withdrawals,
            total_refunds: summary.total_refunds,
            last_transaction: summary.last_transaction
              ? {
                  type: summary.last_transaction.type || 'N/A',
                  amount: parseFloat(summary.last_transaction.amount || 0),
                  date: summary.last_transaction.date || '',
                }
              : null,
          };
        }
      },
      error: (err) => console.error('Error loading wallet:', err),
    });
  }

  /** ❤️ Load Wishlist (temporary static for now) */
  loadWishlist(): void {
    this.wishlist.items = [
      { product_name: 'MacBook Pro', category: 'Laptops' },
      { product_name: 'Samsung Galaxy Watch', category: 'Wearables' },
    ];
  }

  /** 🔄 Refresh all dashboard data */
  refreshData(): void {
    this.loadOrders();
    this.loadCart();
    this.loadWallet();
    this.loadWishlist();
  }
}
