import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-vendor-orders',
  standalone: true,
  imports: [CommonModule],
  template: `<h2 class="text-xl font-bold">Vendor Orders</h2>`
})
export class VendorOrdersComponent {}
