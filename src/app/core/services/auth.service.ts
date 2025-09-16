import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';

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

  constructor(private http: HttpClient) {}

  private loadFromStorage(): User | null {
    const raw = localStorage.getItem('pum_user');
    return raw ? (JSON.parse(raw) as User) : null;
  }

  private saveToStorage(user: User | null) {
    if (user) localStorage.setItem('pum_user', JSON.stringify(user));
    else localStorage.removeItem('pum_user');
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

          this.currentUserSubject.next(user);
          this.saveToStorage(user);
        })
      );
  }

  // ✅ Customer Register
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

          this.currentUserSubject.next(user);
          this.saveToStorage(user);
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
