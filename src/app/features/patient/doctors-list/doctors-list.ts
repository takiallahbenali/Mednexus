import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Doctor } from '../../../core/models/doctor.model';
import { DoctorService } from '../../../core/services/doctor';

@Component({
  selector: 'app-doctors-list',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './doctors-list.html',
  styleUrl: './doctors-list.scss',
})
export class DoctorsList implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private doctorService = inject(DoctorService);

  showServicesPanel = false;
  specialtyId = 'cardiology';
  specialtyLabel = 'Cardiologist';
  hospitalName = 'Coastal Care Hospital';
  selectedDate: Date = new Date();
  selectedIsoDate = '';
  timeFilter = 'all';
  sortBy = 'earliest';

  availableDoctors: Doctor[] = [];
  selectedProfileDoctor: Doctor | null = null;

  serviceItems = [
    {
      title: 'Online Appointment',
      description: 'Browse specialties, pick your preferred date, and book a consultation with available doctors in a few clicks.',
      icon: 'calendar',
    },
    {
      title: 'Urgent Case Handling',
      description: 'Send an immediate urgent request with your situation and location so medical staff can respond and dispatch help quickly.',
      icon: 'alert',
    },
    {
      title: 'Nearby Hospital Finder',
      description: 'Discover the closest hospitals to your location, check distances, search by name, and view the route to reach them.',
      icon: 'map',
    },
  ];

  private readonly specialtyNames: Record<string, string> = {
    cardiology: 'Cardiologists',
    general: 'General Practitioners',
    neurology: 'Neurologists',
    dentistry: 'Dentists',
    pediatrics: 'Pediatricians',
    orthopedics: 'Orthopedic Specialists',
    dermatology: 'Dermatologists',
    ophthalmology: 'Ophthalmologists',
    gynecology: 'Gynecologists',
    ent: 'ENT Specialists',
    psychiatry: 'Psychiatrists',
    radiology: 'Radiologists',
  };

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      if (params['specialty']) {
        this.specialtyId = params['specialty'];
      }
      if (params['hospitalName']) {
        this.hospitalName = params['hospitalName'];
      }
      if (params['date']) {
        const parsed = new Date(params['date'] + 'T00:00:00');
        if (!isNaN(parsed.getTime())) {
          this.selectedDate = parsed;
        }
      }
      this.specialtyLabel = this.specialtyNames[this.specialtyId] ?? 'Specialists';
      this.selectedIsoDate = this.toIsoDate(this.selectedDate);
      this.refreshDoctors();
    });
  }

  get formattedDate(): string {
    return this.selectedDate.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }

  get compactDate(): string {
    return this.selectedDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  get totalSlots(): number {
    return this.availableDoctors.reduce((sum, d) => sum + d.slotsCount, 0);
  }

  toggleServices(): void {
    this.showServicesPanel = !this.showServicesPanel;
  }

  scrollToContact(): void {
    const el = document.getElementById('contact-footer');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  openDatePicker(input: HTMLInputElement): void {
    if (typeof input.showPicker === 'function') {
      input.showPicker();
    } else {
      input.focus();
      input.click();
    }
  }

  onDateChange(value: string): void {
    if (!value) return;
    const parsed = new Date(value + 'T00:00:00');
    if (!isNaN(parsed.getTime())) {
      this.selectedDate = parsed;
      this.selectedIsoDate = value;
      this.refreshDoctors();
    }
  }

  refreshDoctors(): void {
    let list = this.doctorService.getBySpecialtyAndDate(this.specialtyId, this.selectedDate);

    if (this.timeFilter === 'morning') {
      list = list.filter((d) => parseInt(d.earliestSlot.split(':')[0], 10) < 12);
    } else if (this.timeFilter === 'afternoon') {
      list = list.filter((d) => parseInt(d.earliestSlot.split(':')[0], 10) >= 12);
    }

    if (this.sortBy === 'experience') {
      list = [...list].sort((a, b) => b.experienceYears - a.experienceYears);
    } else if (this.sortBy === 'rating') {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else {
      list = [...list].sort((a, b) => a.earliestSlot.localeCompare(b.earliestSlot));
    }

    this.availableDoctors = list;
  }

  viewProfile(doctor: Doctor): void {
    this.selectedProfileDoctor = doctor;
  }

  closeProfile(): void {
    this.selectedProfileDoctor = null;
  }

  chooseDoctor(doctor: Doctor): void {
    this.selectedProfileDoctor = null;
    this.router.navigate(['/patient/doctor', doctor.id], {
      queryParams: {
        date: this.selectedIsoDate,
        hospitalName: this.hospitalName,
      },
    });
  }

  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}