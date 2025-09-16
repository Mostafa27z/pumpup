// src/app/features/auth/register/register.component.ts
import { Component } from '@angular/core';
import { FormBuilder, Validators, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AuthService, User } from '../../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
})
export class RegisterComponent {
  form!: FormGroup;
  loading = false;
  errors: string[] = []; // ✅ بدل ما هي string واحدة

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      first_name: ['', [Validators.required]],
      last_name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      password_confirmation: ['', [Validators.required]],
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit() {
    this.errors = [];

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { first_name, last_name, email, password, password_confirmation } = this.form.value;

    this.auth
      .registerCustomer({ first_name, last_name, email, password, password_confirmation })
      .subscribe({
        next: (res) => {
          this.loading = false;
          const user: User = res.user;

          // ✅ تأكد أن اليوزر Customer
          const isCustomer = user.roles.some((r) => r.name === 'customer');

          if (isCustomer) {
            this.router.navigate(['/customer/dashboard']);
          } else {
            this.router.navigate(['/']); // fallback لو مش Customer
          }
        },
        error: (err) => {
          this.loading = false;

          if (err.error?.errors) {
            // ✅ Flatten كل الأخطاء
            this.errors = Object.values(err.error.errors).flat() as string[];
          } else if (err.error?.message) {
            this.errors = [err.error.message];
          } else {
            this.errors = ['Register failed'];
          }
        },
      });
  }
}
