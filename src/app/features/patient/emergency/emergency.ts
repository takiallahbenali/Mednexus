import { Component, AfterViewInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet';

@Component({
  selector: 'app-emergency',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './emergency.html',
  styleUrl: './emergency.scss',
})
export class Emergency implements AfterViewInit, OnDestroy {
  private fb = inject(FormBuilder);

  showServicesPanel = false;
  uploadedFileName = '';
  uploadedPreviewUrl = '';
  isDragging = false;

  selectedLocation = { lat: 36.8476, lng: 11.0939 };
  locationLabel = '36.8476, 11.0939';
  isLocating = false;

  selectedServices: string[] = [];
  availableServices: string[] = [
    'Ambulance 24/7',
    'Radiology / X-Ray',
    'CT Scan / MRI',
    'Emergency Beds',
    'Laboratory Tests',
    'Burn Care',
    'Trauma & First Aid',
  ];

  submitted = false;
  responseStatus: 'idle' | 'pending' | 'responded' = 'idle';
  staffResponseMessage = '';
  staffResponseTime = '';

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

  urgentForm = this.fb.group({
    description: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(500)]],
  });

  private map?: L.Map;
  private locationMarker?: L.Marker;
  private responseTimer?: ReturnType<typeof setTimeout>;

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
    if (this.responseTimer) {
      clearTimeout(this.responseTimer);
    }
  }

  get descriptionLength(): number {
    return (this.urgentForm.value.description ?? '').length;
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

  toggleServiceOption(service: string): void {
    if (this.selectedServices.includes(service)) {
      this.selectedServices = this.selectedServices.filter((s) => s !== service);
    } else {
      this.selectedServices = [...this.selectedServices, service];
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      this.handleFile(event.dataTransfer.files[0]);
    }
  }

  removePhoto(): void {
    this.uploadedFileName = '';
    this.uploadedPreviewUrl = '';
  }

  private handleFile(file: File): void {
    if (!file.type.startsWith('image/')) return;
    this.uploadedFileName = file.name;
    const reader = new FileReader();
    reader.onload = () => {
      this.uploadedPreviewUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  useMyLocation(): void {
    if (!navigator.geolocation) return;
    this.isLocating = true;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.isLocating = false;
        this.updateLocation(position.coords.latitude, position.coords.longitude);
        this.map?.setView([position.coords.latitude, position.coords.longitude], 15);
      },
      () => {
        this.isLocating = false;
      },
      { timeout: 6000 }
    );
  }

  submitUrgentRequest(): void {
    if (this.urgentForm.invalid) {
      this.urgentForm.markAllAsTouched();
      return;
    }

    this.submitted = true;
    this.responseStatus = 'pending';
    this.staffResponseMessage = '';
    this.staffResponseTime = '';

    if (this.responseTimer) {
      clearTimeout(this.responseTimer);
    }

    this.responseTimer = setTimeout(() => {
      const requested = this.selectedServices.length > 0
        ? ` Requested services noted: ${this.selectedServices.join(', ')}.`
        : '';
      this.staffResponseMessage = `Your urgent request has been received by our medical team. An ambulance is available near your selected location (${this.locationLabel}). Estimated arrival time: 12–15 minutes.${requested}`;
      this.staffResponseTime = 'Just now';
      this.responseStatus = 'responded';
    }, 2500);
  }

  private initMap(): void {
    const container = document.getElementById('emergency-map');
    if (!container) return;

    this.map = L.map(container, {
      center: [this.selectedLocation.lat, this.selectedLocation.lng],
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(this.map);

    const pinIcon = L.divIcon({
      className: 'emergency-pin-wrapper',
      html: '<div class="emergency-pin"></div>',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    this.locationMarker = L.marker([this.selectedLocation.lat, this.selectedLocation.lng], {
      icon: pinIcon,
      draggable: true,
    }).addTo(this.map);

    this.locationMarker.on('dragend', () => {
      const pos = this.locationMarker?.getLatLng();
      if (pos) {
        this.updateLocation(pos.lat, pos.lng);
      }
    });

    this.map.on('click', (event: L.LeafletMouseEvent) => {
      this.updateLocation(event.latlng.lat, event.latlng.lng);
    });

    setTimeout(() => {
      this.map?.invalidateSize();
    }, 200);
  }

  private updateLocation(lat: number, lng: number): void {
    this.selectedLocation = { lat, lng };
    this.locationLabel = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    this.locationMarker?.setLatLng([lat, lng]);
  }
}