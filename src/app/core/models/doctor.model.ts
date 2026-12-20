export interface Doctor {
  id: number;
  name: string;
  title: string;
  specialtyId: string;
  specialtyName: string;
  hospitalName: string;
  room: string;
  floor: string;
  wing: string;
  email: string;
  phone: string;
  photoUrl: string;
  city: string;
  education: string;
  experienceYears: number;
  languages: string[];
  bio: string;
  rating: number;
  reviewsCount: number;
  availableDays: number[];
  slotsCount: number;
  earliestSlot: string;
}