import { Component, OnInit, AfterViewInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { Hospital, Specialty } from '../../../core/models/hospital.model';

interface DayItem {
  label: string;
  dayNumber: string;
  isoDate: string;
}

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit, AfterViewInit, OnDestroy {
  private router = inject(Router);

  showServicesPanel = false;
  showAllSpecialties = false;
  specialtyQuery = '';
  hospitalSearchQuery = '';
  selectedSpecialtyId = 'cardiology';
  selectedDate: Date = new Date();
  selectedIsoDate = '';
  weekDays: DayItem[] = [];
  monthLabel = '';

  userLocation: { lat: number; lng: number } = { lat: 36.8476, lng: 11.0939 };
  usingLiveLocation = false;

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

  allSpecialties: Specialty[] = [
    { id: 'cardiology', name: 'Cardiologist', subtitle: 'Heart health', icon: 'heart' },
    { id: 'general', name: 'General', subtitle: 'Everyday care', icon: 'stethoscope' },
    { id: 'neurology', name: 'Neuro', subtitle: 'Brain & nerves', icon: 'brain' },
    { id: 'dentistry', name: 'Dentist', subtitle: 'Oral health', icon: 'smile' },
    { id: 'pediatrics', name: 'Pediatrics', subtitle: "Children's health", icon: 'baby' },
    { id: 'orthopedics', name: 'Orthopedics', subtitle: 'Bones & joints', icon: 'bone' },
    { id: 'dermatology', name: 'Dermatology', subtitle: 'Skin health', icon: 'sun' },
    { id: 'ophthalmology', name: 'Ophthalmology', subtitle: 'Eye care', icon: 'eye' },
    { id: 'gynecology', name: 'Gynecology', subtitle: "Women's health", icon: 'user' },
    { id: 'ent', name: 'ENT', subtitle: 'Ear, nose & throat', icon: 'mic' },
    { id: 'psychiatry', name: 'Psychiatry', subtitle: 'Mental health', icon: 'activity' },
    { id: 'radiology', name: 'Radiology', subtitle: 'Imaging & scans', icon: 'scan' },
  ];

  hospitals: Hospital[] = [
    {
      id: 1,
      name: 'Coastal Care Hospital',
      address: '14 Avenue des Martyrs',
      district: 'Central District',
      phone: '+216 72 296 110',
      email: 'contact@coastalcare.tn',
      lat: 36.8495,
      lng: 11.0982,
      nextSlot: '09:30',
      availability: 'Available',
      services: ['Emergency 24/7', 'Cardiology', 'Imaging'],
    },
    {
      id: 2,
      name: 'Harbor Medical Center',
      address: '8 Rue du Port',
      district: 'Harbor Quarter',
      phone: '+216 72 296 240',
      email: 'info@harbormedical.tn',
      lat: 36.8412,
      lng: 11.1055,
      nextSlot: '10:00',
      availability: 'Available',
      services: ['Ambulance', 'Pediatrics', 'Laboratory'],
    },
    {
      id: 3,
      name: 'Olive Grove Clinic',
      address: '27 Avenue de la Liberté',
      district: 'North Quarter',
      phone: '+216 72 296 385',
      email: 'support@olivegroveclinic.tn',
      lat: 36.8588,
      lng: 11.0844,
      nextSlot: '10:20',
      availability: 'Available',
      services: ['General Care', 'Dentistry', 'Orthopedics'],
    },
    {
      id: 4,
      name: 'Horizon Health Institute',
      address: '52 Route de la Corniche',
      district: 'East Bay',
      phone: '+216 72 296 512',
      email: 'desk@horizonhealth.tn',
      lat: 36.8634,
      lng: 11.1128,
      nextSlot: '11:00',
      availability: 'Limited',
      services: ['Neurology', 'CT Scan', 'Dermatology'],
    },
    {
      id: 5,
      name: 'Medina Specialist Hospital',
      address: '91 Boulevard Principal',
      district: 'West District',
      phone: '+216 72 296 670',
      email: 'appointments@medinahospital.tn',
      lat: 36.8325,
      lng: 11.0761,
      nextSlot: '11:20',
      availability: 'Available',
      services: ['Cardiology', 'Ophthalmology', 'Laboratory'],
    },
    {
      id: 6,
      name: 'Atlas Regional Medical Center',
      address: '108 Avenue de la République',
      district: 'South District',
      phone: '+216 72 296 804',
      email: 'care@atlasmedical.tn',
      lat: 36.8211,
      lng: 11.0615,
      nextSlot: '14:00',
      availability: 'Available',
      services: ['Emergency 24/7', 'Surgery', 'MRI'],
    },
    {
      id: 7,
      name: 'North Gate Clinic',
      address: '45 Rue des Jardins',
      district: 'Garden Zone',
      phone: '+216 72 296 922',
      email: 'hello@northgateclinic.tn',
      lat: 36.8742,
      lng: 11.0792,
      nextSlot: '14:20',
      availability: 'Limited',
      services: ['ENT', 'Pediatrics', 'Psychiatry'],
    },
  ];

  nearestHospitals: Hospital[] = [];
  displayedHospitals: Hospital[] = [];
  selectedHospital!: Hospital;
  itinerarySteps: string[] = [];

  private map?: L.Map;
  private hospitalMarkers: L.LayerGroup = L.layerGroup();
  private userMarker?: L.CircleMarker;
  private routeLine?: L.Polyline;

  ngOnInit(): void {
    this.setSelectedDate(new Date());
    this.computeDistancesAndTop5();
    this.selectedHospital = this.nearestHospitals[0];
    this.buildItinerary(this.selectedHospital);
    this.tryGeolocation();
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  get visibleSpecialties(): Specialty[] {
    return this.showAllSpecialties ? this.allSpecialties : this.allSpecialties.slice(0, 7);
  }

  get formattedSelectedDate(): string {
    return this.selectedDate.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  toggleServices(): void {
    this.showServicesPanel = !this.showServicesPanel;
  }

  toggleAllSpecialties(): void {
    this.showAllSpecialties = !this.showAllSpecialties;
  }

  scrollToContact(): void {
    const el = document.getElementById('contact-footer');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  onDatePickerChange(value: string): void {
    if (!value) return;
    const parsed = new Date(value + 'T00:00:00');
    if (!isNaN(parsed.getTime())) {
      this.setSelectedDate(parsed);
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

  selectWeekDay(isoDate: string): void {
    const parsed = new Date(isoDate + 'T00:00:00');
    if (!isNaN(parsed.getTime())) {
      this.setSelectedDate(parsed);
    }
  }

  shiftWeek(direction: number): void {
    const next = new Date(this.selectedDate);
    next.setDate(next.getDate() + direction * 7);
    this.setSelectedDate(next);
  }

  private setSelectedDate(date: Date): void {
    this.selectedDate = date;
    this.selectedIsoDate = this.toIsoDate(date);
    this.monthLabel = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    this.generateWeek(date);
  }

  private generateWeek(anchor: Date): void {
    const start = new Date(anchor);
    const day = start.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diff);

    const items: DayItem[] = [];
    for (let i = 0; i < 7; i++) {
      const current = new Date(start);
      current.setDate(start.getDate() + i);
      items.push({
        label: current.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNumber: String(current.getDate()).padStart(2, '0'),
        isoDate: this.toIsoDate(current),
      });
    }
    this.weekDays = items;
  }

  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  selectSpecialty(specialty: Specialty): void {
    this.selectedSpecialtyId = specialty.id;
    this.specialtyQuery = specialty.name;
    this.router.navigate(['/patient/doctors'], {
      queryParams: {
        specialty: specialty.id,
        date: this.selectedIsoDate,
        hospitalId: this.selectedHospital?.id,
        hospitalName: this.selectedHospital?.name,
      },
    });
  }

  onFindCare(): void {
    const match = this.allSpecialties.find((s) =>
      s.name.toLowerCase().includes(this.specialtyQuery.trim().toLowerCase())
    );
    const targetSpecialty = match ? match.id : this.selectedSpecialtyId;
    this.router.navigate(['/patient/doctors'], {
      queryParams: {
        specialty: targetSpecialty,
        date: this.selectedIsoDate,
        hospitalId: this.selectedHospital?.id,
        hospitalName: this.selectedHospital?.name,
      },
    });
  }

  private tryGeolocation(): void {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        this.usingLiveLocation = true;
        this.computeDistancesAndTop5();
        if (this.nearestHospitals.length > 0) {
          this.selectHospital(this.nearestHospitals[0]);
        }
        this.updateMapLayers();
      },
      () => {
        this.usingLiveLocation = false;
      },
      { timeout: 5000 }
    );
  }

  private computeDistancesAndTop5(): void {
    const enriched = this.hospitals.map((h) => {
      const dist = this.calculateDistanceKm(this.userLocation.lat, this.userLocation.lng, h.lat, h.lng);
      const mins = Math.max(3, Math.round(dist * 2.8));
      return {
        ...h,
        distanceKm: Number(dist.toFixed(1)),
        estimatedMinutes: mins,
      };
    });

    enriched.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    this.hospitals = enriched;
    this.nearestHospitals = enriched.slice(0, 5);
    this.applyHospitalFilter();
  }

  applyHospitalFilter(): void {
    const query = this.hospitalSearchQuery.trim().toLowerCase();
    if (!query) {
      this.displayedHospitals = this.nearestHospitals;
      return;
    }
    this.displayedHospitals = this.hospitals.filter(
      (h) =>
        h.name.toLowerCase().includes(query) ||
        h.district.toLowerCase().includes(query) ||
        h.address.toLowerCase().includes(query)
    );
  }

  selectHospital(hospital: Hospital): void {
    this.selectedHospital = hospital;
    this.buildItinerary(hospital);
    this.updateRouteOnMap(hospital);
    this.updateHospitalMarkers();
    if (this.map) {
      const bounds = L.latLngBounds([
        [this.userLocation.lat, this.userLocation.lng],
        [hospital.lat, hospital.lng],
      ]);
      this.map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }

  recenterMap(): void {
    if (this.selectedHospital) {
      this.selectHospital(this.selectedHospital);
    }
  }

  private buildItinerary(hospital: Hospital): void {
    const latDiff = hospital.lat - this.userLocation.lat;
    const lngDiff = hospital.lng - this.userLocation.lng;
    const ns = latDiff >= 0 ? 'north' : 'south';
    const ew = lngDiff >= 0 ? 'east' : 'west';
    const dist = hospital.distanceKm ?? 1.2;
    const mins = hospital.estimatedMinutes ?? 5;

    this.itinerarySteps = [
      `Start from your current location and head ${ns}.`,
      `Continue ${ew} toward ${hospital.district} (${(dist * 0.6).toFixed(1)} km).`,
      `Arrive at ${hospital.name}, ${hospital.address} (approx. ${mins} min).`,
    ];
  }

  private calculateDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = this.deg2rad(lat2 - lat1);
    const dLng = this.deg2rad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

 private initMap(): void {
    const container = document.getElementById('hospital-map');
    if (!container) return;

    this.map = L.map(container, {
      center: [this.userLocation.lat, this.userLocation.lng],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(this.map);

    this.hospitalMarkers.addTo(this.map);
    this.updateMapLayers();

    if (this.selectedHospital) {
      this.selectHospital(this.selectedHospital);
    }

    setTimeout(() => {
      this.map?.invalidateSize();
    }, 200);
  }
  private updateMapLayers(): void {
    if (!this.map) return;

    if (this.userMarker) {
      this.userMarker.remove();
    }

    this.userMarker = L.circleMarker([this.userLocation.lat, this.userLocation.lng], {
      radius: 8,
      fillColor: '#4DB8FF',
      color: '#FFFFFF',
      weight: 3,
      opacity: 1,
      fillOpacity: 1,
    })
      .addTo(this.map)
      .bindPopup('Your location');

    this.updateHospitalMarkers();
    if (this.selectedHospital) {
      this.updateRouteOnMap(this.selectedHospital);
    }
  }

  private updateHospitalMarkers(): void {
    this.hospitalMarkers.clearLayers();

    this.displayedHospitals.forEach((hospital, index) => {
      const isSelected = this.selectedHospital?.id === hospital.id;
      const icon = L.divIcon({
        className: 'custom-map-pin-wrapper',
        html: `<div class="custom-map-pin ${isSelected ? 'active' : ''}">${index + 1}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([hospital.lat, hospital.lng], { icon })
        .bindPopup(`<strong>${hospital.name}</strong><br>${hospital.address}<br>${hospital.distanceKm} km away`)
        .on('click', () => this.selectHospital(hospital));

      this.hospitalMarkers.addLayer(marker);
    });
  }

  private updateRouteOnMap(hospital: Hospital): void {
    if (!this.map) return;

    if (this.routeLine) {
      this.routeLine.remove();
    }

    const midLat = (this.userLocation.lat + hospital.lat) / 2;
    const midLng = this.userLocation.lng + (hospital.lng - this.userLocation.lng) * 0.35;

    this.routeLine = L.polyline(
      [
        [this.userLocation.lat, this.userLocation.lng],
        [midLat, midLng],
        [hospital.lat, hospital.lng],
      ],
      {
        color: '#0A5BD6',
        weight: 4,
        dashArray: '8 8',
      }
    ).addTo(this.map);
  }
}