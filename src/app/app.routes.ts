import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { CustomerDashboardComponent } from './features/customer/customer-dashboard.component';
import { CustomerLayoutComponent } from './features/customer/layouts/customer-layout.component';
import { VendorLayoutComponent } from './features/vendor/layout/layout.component';
import { VendorOrdersComponent } from './features/vendor/orders/orders.component';
import { VendorProductsComponent } from './features/vendor/products/products.component';
import { VendorProfileComponent } from './features/vendor/profile/profile.component';
import { VendorDashboardComponent } from './features/vendor/dashboard/dashboard.component';
import { ForbiddenComponent } from './core/components/forbidden/forbidden.component';
import { RoleGuard } from './core/guards/role.guard';
import { NotFoundComponent } from './core/components/not-found/not-found.component';

export const routes: Routes = [
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },

  // Customer area
  {
    path: 'customer',
    component: CustomerLayoutComponent,
    canActivate: [RoleGuard],
    data: { role: 'customer' },
    children: [
      { path: 'dashboard', component: CustomerDashboardComponent },
      
    ]
  },

  // Vendor area
  {
    path: 'vendor',
    component: VendorLayoutComponent,
    canActivate: [RoleGuard],
    data: { role: 'vendor' },
    children: [
      { path: 'dashboard', component: VendorDashboardComponent },
      { path: 'orders', component: VendorOrdersComponent },
      { path: 'products', component: VendorProductsComponent },
      { path: 'profile', component: VendorProfileComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  { path: 'forbidden', component: ForbiddenComponent },
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: '**', component: NotFoundComponent },
];
