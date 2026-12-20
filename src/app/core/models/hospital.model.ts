export interface Hospital {
  id: number;
  name: string;
  address: string;
  district: string;
  phone: string;
  email: string;
  lat: number;
  lng: number;
  distanceKm?: number;
  estimatedMinutes?: number;
  nextSlot: string;
  availability: 'Available' | 'Limited';
  services: string[];
}

export interface Specialty {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
}