import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';

interface NavItem {
  title: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-vendor-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss']
})
export class VendorLayoutComponent {
  sidebarOpen = false;

  navItems: NavItem[] = [
    { title: 'Dashboard', route: '/vendor/dashboard', icon: 'fas fa-home' },
    { title: 'Orders', route: '/vendor/orders', icon: 'fas fa-box' },
    { title: 'Products', route: '/vendor/products', icon: 'fas fa-cubes' },
    { title: 'Profile', route: '/vendor/profile', icon: 'fas fa-user' }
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
