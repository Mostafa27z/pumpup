// src/app/features/auth/login/login.component.ts
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService, User } from '../../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(4)]],
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit() {
  this.error = null;

  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  this.loading = true;
  const { email, password } = this.form.value;

  this.auth.login(email, password).subscribe({
    next: (res) => {
      this.loading = false;
      const user: User = res.user;

      // Check كل الأدوار
      const hasVendorRole = user.roles.some(r => r.name === 'vendor');
      const hasCustomerRole = user.roles.some(r => r.name === 'customer');

      if (hasVendorRole) {
        this.router.navigate(['/vendor/dashboard']);
      } else if (hasCustomerRole) {
        this.router.navigate(['/customer/dashboard']);
      } else {
        this.router.navigate(['/']); // fallback لو ملوش دور معروف
      }
    },
    error: (err) => {
      this.error = err?.message ?? 'Login failed';
      this.loading = false;
    },
  });
}

}
