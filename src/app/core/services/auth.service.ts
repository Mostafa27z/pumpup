import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { CartService } from './general/cart.service';

export interface Role {
  id: number;
  name: string;
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  roles: Role[];
  token?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(this.loadFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private cartService: CartService) {}

  private loadFromStorage(): User | null {
    const raw = localStorage.getItem('pum_user');
    return raw ? (JSON.parse(raw) as User) : null;
  }

  private saveToStorage(user: User | null) {
    if (user) localStorage.setItem('pum_user', JSON.stringify(user));
    else localStorage.removeItem('pum_user');
  }

  private handleAuth(user: User) {
    this.currentUserSubject.next(user);
    this.saveToStorage(user);

    // ✅ Merge guest cart into user cart
    this.cartService.mergeOnLogin().subscribe({
      next: (res) => {
        console.log('Guest cart merged', res);
        
      },
      error: (err) => console.error('Cart merge failed', err)
    });
  }

  login(email: string, password: string): Observable<any> {
    return this.http
      .post<{ user: User; token: string }>(`${environment.apiUrl}/auth/login`, {
        email,
        password
      })
      .pipe(
        tap((res) => {
          const user: User = { ...res.user, token: res.token };

          const hasVendorRole = user.roles.some((r) => r.name === 'vendor');
          const hasCustomerRole = user.roles.some((r) => r.name === 'customer');

          if (!hasVendorRole && !hasCustomerRole) {
            throw new Error('Not authorized');
          }

          this.handleAuth(user);
        })
      );
  }

  registerCustomer(data: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }): Observable<any> {
    return this.http
      .post<{ user: User; token: string }>(
        `${environment.apiUrl}/auth/register`,
        data
      )
      .pipe(
        tap((res) => {
          const user: User = { ...res.user, token: res.token };

          const hasCustomerRole = user.roles.some((r) => r.name === 'customer');
          if (!hasCustomerRole) {
            throw new Error('Not authorized as customer');
          }

          this.handleAuth(user);
        })
      );
  }

  logout() {
    this.currentUserSubject.next(null);
    this.saveToStorage(null);
  }

  get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }
}
