import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';

interface NavItem {
  title: string;
  route: string;
  icon: string; // FontAwesome icon class
}

@Component({
  selector: 'app-customer-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  templateUrl: './customer-layout.component.html',
  styleUrls: ['./customer-layout.component.scss']
})
export class CustomerLayoutComponent {
  sidebarOpen = false;

  navItems: NavItem[] = [
    { title: 'Dashboard', route: '/customer/dashboard', icon: 'fas fa-home' },
    { title: 'My Orders', route: '/customer/orders', icon: 'fas fa-shopping-cart' },
    { title: 'Profile', route: '/customer/profile', icon: 'fas fa-user' },
    { title: 'Vendors', route: '/customer/vendors', icon: 'fas fa-store' },
  ];

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebarOnMobile() {
    if (window.innerWidth < 768) {
      this.sidebarOpen = false;
    }
  }
}
