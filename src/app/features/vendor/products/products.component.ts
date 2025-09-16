import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-vendor-products',
  standalone: true,
  imports: [CommonModule],
  template: `<h2 class="text-xl font-bold">Vendor Products</h2>`
})
export class VendorProductsComponent {}
