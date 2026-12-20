import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);

  showPassword = false;
  errorMessage = '';

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.errorMessage = 'Please enter both a valid email address and password.';
      return;
    }

    const email = this.loginForm.value.email ?? '';
    const role = this.auth.resolveRoleFromEmail(email);

    if (role === 'doctor') {
      this.auth.login(email, 'doctor');
      this.router.navigate(['/doctor']);
      return;
    }

    if (role === 'staff') {
      this.auth.login(email, 'staff');
      this.router.navigate(['/staff']);
      return;
    }

    this.errorMessage = 'Use a valid hospital email ending in @dr<hospital>.tn (doctor) or @<hospital>.tn (staff).';
  }

  onContinueAsPatient(): void {
    this.auth.continueAsPatient();
    this.router.navigate(['/patient']);
  }
}