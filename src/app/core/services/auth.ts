import { Injectable } from '@angular/core';

export type UserRole = 'patient' | 'doctor' | 'staff' | null;

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private currentRole: UserRole = null;
  private currentEmail = '';

  resolveRoleFromEmail(email: string): 'doctor' | 'staff' | null {
    const normalized = email.trim().toLowerCase();
    const doctorPattern = /^[^@\s]+@dr[a-z0-9-]+\.tn$/;
    const staffPattern = /^[^@\s]+@(?!dr)[a-z0-9-]+\.tn$/;

    if (doctorPattern.test(normalized)) {
      return 'doctor';
    }
    if (staffPattern.test(normalized)) {
      return 'staff';
    }
    return null;
  }

  login(email: string, role: 'doctor' | 'staff'): void {
    this.currentRole = role;
    this.currentEmail = email.trim().toLowerCase();
    localStorage.setItem('mednexus_role', role);
    localStorage.setItem('mednexus_email', this.currentEmail);
  }

  continueAsPatient(): void {
    this.currentRole = 'patient';
    this.currentEmail = '';
    localStorage.setItem('mednexus_role', 'patient');
    localStorage.removeItem('mednexus_email');
  }

  getRole(): UserRole {
    return this.currentRole ?? (localStorage.getItem('mednexus_role') as UserRole);
  }

  getEmail(): string {
    return this.currentEmail || localStorage.getItem('mednexus_email') || '';
  }

  logout(): void {
    this.currentRole = null;
    this.currentEmail = '';
    localStorage.removeItem('mednexus_role');
    localStorage.removeItem('mednexus_email');
  }
}