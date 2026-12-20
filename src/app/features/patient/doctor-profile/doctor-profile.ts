import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Doctor } from '../../../core/models/doctor.model';
import { DoctorService } from '../../../core/services/doctor';

interface TimeSlot {
  label: string;
  available: boolean;
}

@Component({
  selector: 'app-doctor-profile',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './doctor-profile.html',
  styleUrl: './doctor-profile.scss',
})
export class DoctorProfile implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private doctorService = inject(DoctorService);
  private fb = inject(FormBuilder);

  doctor: Doctor | null = null;
  hospitalName = 'Coastal Care Hospital';
  selectedDate: Date = new Date();
  selectedIsoDate = '';
  timeSlots: TimeSlot[] = [];
  selectedSlot = '';

  showServicesPanel = false;
  showBookingForm = false;
  bookingConfirmed = false;
  bookingError = '';

  serviceItems = [
    {
      title: 'Online Appointment',
      description: 'Browse specialties, pick your preferred date, and book a consultation with available doctors in a few clicks.',
    },
    {
      title: 'Urgent Case Handling',
      description: 'Send an immediate urgent request with your situation and location so medical staff can respond and dispatch help quickly.',
    },
    {
      title: 'Nearby Hospital Finder',
      description: 'Discover the closest hospitals to your location, check distances, search by name, and view the route to reach them.',
    },
  ];

  bookingForm = this.fb.group({
    fullName: ['', [Validators.required]],
    phone: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    illnessNote: ['', [Validators.required, Validators.minLength(5)]],
  });

  private readonly baseSlots: string[] = [
    '09:00 - 09:20',
    '09:20 - 09:40',
    '09:40 - 10:00',
    '10:00 - 10:20',
    '10:20 - 10:40',
    '10:40 - 11:00',
    '11:00 - 11:20',
    '11:20 - 11:40',
    '14:00 - 14:20',
    '14:20 - 14:40',
    '14:40 - 15:00',
    '15:00 - 15:20',
    '15:20 - 15:40',
    '15:40 - 16:00',
    '16:00 - 16:20',
    '16:20 - 16:40',
  ];

  ngOnInit(): void {
    const idParam = Number(this.route.snapshot.paramMap.get('id'));
    this.doctor = this.doctorService.getById(idParam) ?? this.doctorService.getById(1) ?? null;

    this.route.queryParams.subscribe((params) => {
      if (params['hospitalName']) {
        this.hospitalName = params['hospitalName'];
      } else if (this.doctor) {
        this.hospitalName = this.doctor.hospitalName;
      }

      if (params['date']) {
        const parsed = new Date(params['date'] + 'T00:00:00');
        if (!isNaN(parsed.getTime())) {
          this.selectedDate = parsed;
        }
      }

      this.selectedIsoDate = this.toIsoDate(this.selectedDate);
      this.generateMockSlots();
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
      this.selectedSlot = '';
      this.showBookingForm = false;
      this.bookingConfirmed = false;
      this.generateMockSlots();
    }
  }

  selectSlot(slot: TimeSlot): void {
    if (!slot.available) return;
    this.selectedSlot = slot.label;
    this.bookingError = '';
  }

  openBookingForm(): void {
    if (!this.selectedSlot) {
      this.bookingError = 'Please select an available time slot first.';
      return;
    }
    this.bookingError = '';
    this.bookingConfirmed = false;
    this.showBookingForm = true;
  }

  closeBookingForm(): void {
    this.showBookingForm = false;
  }

  submitBooking(): void {
    this.bookingError = '';

    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    const slot = this.timeSlots.find((s) => s.label === this.selectedSlot);
    if (slot) {
      slot.available = false;
    }

    this.bookingConfirmed = true;
    this.showBookingForm = false;
  }

  goBackToDoctors(): void {
    this.router.navigate(['/patient/doctors'], {
      queryParams: {
        specialty: this.doctor?.specialtyId ?? 'cardiology',
        date: this.selectedIsoDate,
        hospitalName: this.hospitalName,
      },
    });
  }

  private generateMockSlots(): void {
    const seed = (this.doctor?.id ?? 1) + this.selectedDate.getDate() + this.selectedDate.getDay() * 2;
    this.timeSlots = this.baseSlots.map((label, index) => ({
      label,
      available: (index + seed) % 4 !== 0,
    }));
  }

  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}