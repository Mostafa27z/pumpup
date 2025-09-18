import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InnerLayoutComponent } from '../inner-layout/inner-layout.component';
import { HomeService, Product } from '../../core/services/general/home.service';
import { register } from 'swiper/element/bundle';

register(); // Register custom elements

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: true,
  imports: [CommonModule, InnerLayoutComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class HomeComponent implements OnInit {
  featuredProducts: Product[] = [];
  loading = true;

  constructor(private homeService: HomeService) {}

  ngOnInit(): void {
    this.homeService.getProducts().subscribe({
      next: (res) => {
        this.featuredProducts = res.data.data.slice(0, 12); // show 12 products
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to fetch products:', err);
        this.loading = false;
      },
    });
  }
}
