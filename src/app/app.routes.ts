import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { ForgotPassword } from './features/auth/forgot-password/forgot-password';
import { Register } from './features/auth/register/register';
import { Home } from './features/patient/home/home';
import { DoctorsList } from './features/patient/doctors-list/doctors-list';
import { DoctorProfile } from './features/patient/doctor-profile/doctor-profile';
import { Emergency } from './features/patient/emergency/emergency';
import { Dashboard as DoctorDashboard } from './features/doctor/dashboard/dashboard';
import { Dashboard as StaffDashboard } from './features/staff/dashboard/dashboard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'register', component: Register },
  { path: 'patient', component: Home },
  { path: 'patient/doctors', component: DoctorsList },
  { path: 'patient/doctor/:id', component: DoctorProfile },
  { path: 'patient/emergency', component: Emergency },
  { path: 'doctor', component: DoctorDashboard },
  { path: 'staff', component: StaffDashboard },
  { path: '**', redirectTo: 'login' },
];