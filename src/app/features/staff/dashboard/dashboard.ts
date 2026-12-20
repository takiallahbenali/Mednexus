import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';

interface UrgentCase {
  id: number;
  patientName: string;
  initials: string;
  phone: string;
  email: string;
  priority: 'High' | 'Medium' | 'Low';
  timeAgo: string;
  locationLabel: string;
  distanceKm: number;
  description: string;
  requestedServices: string[];
  photoUrl?: string;
  status: 'Pending' | 'Responded';
  responseText?: string;
  responseTime?: string;
}

interface HospitalServiceStatus {
  name: string;
  available: boolean;
  capacityNote: string;
  updatedAt: string;
}

interface PartnerHospital {
  id: number;
  name: string;
  address: string;
  district: string;
  phone: string;
  distanceKm: number;
  estimatedMinutes: number;
  availableServices: string[];
}

interface ChatMessage {
  sender: 'assistant' | 'staff';
  text: string;
  source?: string;
  timestamp: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private auth = inject(Auth);
  private router = inject(Router);

  staffEmail = '';
  staffHospitalName = 'Coastal Care Hospital';
  staffHospitalAddress = '14 Avenue des Martyrs, Central District';

  prioritySort: 'urgency' | 'newest' = 'urgency';
  selectedCase: UrgentCase | null = null;
  responseDraft = '';
  responseSavedMessage = '';

  serviceSearchQuery = '';
  selectedServiceFilter = '';

  chatOpen = false;
  chatInput = '';
  chatMessages: ChatMessage[] = [
    {
      sender: 'assistant',
      text: 'Hello! I am the MedNexus Staff RAG Assistant. Ask me about triage protocols, ambulance dispatch procedures, or hospital transfer steps.',
      timestamp: 'Now',
    },
  ];

  quickPrompts = [
    'Burn emergency triage steps',
    'Inter-hospital transfer protocol',
    'Ambulance dispatch checklist',
  ];

  urgentCases: UrgentCase[] = [
    {
      id: 1,
      patientName: 'Ahmed Ben Ali',
      initials: 'AB',
      phone: '+216 24 511 802',
      email: 'ahmed.benali@example.tn',
      priority: 'High',
      timeAgo: '2 min ago',
      locationLabel: 'Central District, Avenue Habib Bourguiba',
      distanceKm: 3.4,
      description: 'Severe fall from stairs with suspected fractured right leg and inability to stand. Needs urgent ambulance transport and X-ray imaging.',
      requestedServices: ['Ambulance 24/7', 'Radiology / X-Ray', 'Trauma & First Aid'],
      photoUrl: 'https://placehold.co/480x260/EAF4FF/0F3557?text=Patient+Attached+Photo',
      status: 'Pending',
    },
    {
      id: 2,
      patientName: 'Fatma Trabelsi',
      initials: 'FT',
      phone: '+216 55 892 310',
      email: 'fatma.trabelsi@example.tn',
      priority: 'Medium',
      timeAgo: '6 min ago',
      locationLabel: 'Harbor Quarter, Rue du Port',
      distanceKm: 5.1,
      description: 'Acute burn on the left hand caused by hot oil in the kitchen. Pain is escalating and blisters are forming.',
      requestedServices: ['Burn Care', 'Trauma & First Aid'],
      status: 'Pending',
    },
    {
      id: 3,
      patientName: 'Mohamed Gharbi',
      initials: 'MG',
      phone: '+216 97 204 661',
      email: 'mohamed.gharbi@example.tn',
      priority: 'High',
      timeAgo: '11 min ago',
      locationLabel: 'North Quarter, Route de la Plage',
      distanceKm: 7.8,
      description: 'Sudden severe abdominal pain with vomiting and high fever over the past 3 hours. Requesting CT scan evaluation.',
      requestedServices: ['CT Scan / MRI', 'Emergency Beds', 'Laboratory Tests'],
      status: 'Pending',
    },
    {
      id: 4,
      patientName: 'Sonia Khelifi',
      initials: 'SK',
      phone: '+216 28 740 195',
      email: 'sonia.khelifi@example.tn',
      priority: 'Low',
      timeAgo: '19 min ago',
      locationLabel: 'West District, Boulevard Principal',
      distanceKm: 4.2,
      description: 'Persistent high fever since yesterday evening with mild dizziness. Asking for urgent blood lab tests.',
      requestedServices: ['Laboratory Tests'],
      status: 'Responded',
      responseText: 'Please proceed to Coastal Care Hospital Emergency Desk (Wing A). Laboratory Tests are available now with a 15-minute wait.',
      responseTime: '12 min ago',
    },
  ];

  hospitalServices: HospitalServiceStatus[] = [
    { name: 'Ambulance 24/7', available: true, capacityNote: '3 units ready', updatedAt: 'Just now' },
    { name: 'Emergency Beds', available: true, capacityNote: '6 beds free', updatedAt: '2 min ago' },
    { name: 'Radiology / X-Ray', available: true, capacityNote: 'Room 1 open', updatedAt: '4 min ago' },
    { name: 'Laboratory Tests', available: true, capacityNote: 'Normal queue', updatedAt: '5 min ago' },
    { name: 'Trauma & First Aid', available: true, capacityNote: 'Team on duty', updatedAt: 'Just now' },
    { name: 'CT Scan / MRI', available: false, capacityNote: 'Maintenance until 18:00', updatedAt: '10 min ago' },
    { name: 'Burn Care', available: false, capacityNote: 'Unit at full capacity', updatedAt: '8 min ago' },
  ];

  partnerHospitals: PartnerHospital[] = [
    {
      id: 2,
      name: 'Harbor Medical Center',
      address: '8 Rue du Port',
      district: 'Harbor Quarter',
      phone: '+216 72 296 240',
      distanceKm: 2.3,
      estimatedMinutes: 7,
      availableServices: ['Ambulance 24/7', 'Laboratory Tests', 'Burn Care', 'Trauma & First Aid'],
    },
    {
      id: 3,
      name: 'Olive Grove Clinic',
      address: '27 Avenue de la Liberté',
      district: 'North Quarter',
      phone: '+216 72 296 385',
      distanceKm: 4.1,
      estimatedMinutes: 10,
      availableServices: ['Radiology / X-Ray', 'Trauma & First Aid', 'Laboratory Tests', 'Emergency Beds'],
    },
    {
      id: 4,
      name: 'Horizon Health Institute',
      address: '52 Route de la Corniche',
      district: 'East Bay',
      phone: '+216 72 296 512',
      distanceKm: 5.8,
      estimatedMinutes: 12,
      availableServices: ['CT Scan / MRI', 'Radiology / X-Ray', 'Burn Care', 'Emergency Beds'],
    },
    {
      id: 5,
      name: 'Medina Specialist Hospital',
      address: '91 Boulevard Principal',
      district: 'West District',
      phone: '+216 72 296 670',
      distanceKm: 6.4,
      estimatedMinutes: 14,
      availableServices: ['CT Scan / MRI', 'Laboratory Tests', 'Ambulance 24/7'],
    },
    {
      id: 6,
      name: 'Atlas Regional Medical Center',
      address: '108 Avenue de la République',
      district: 'South District',
      phone: '+216 72 296 804',
      distanceKm: 8.1,
      estimatedMinutes: 16,
      availableServices: ['Ambulance 24/7', 'CT Scan / MRI', 'Burn Care', 'Emergency Beds', 'Radiology / X-Ray'],
    },
  ];

  private readonly ragKnowledgeBase = [
    {
      keywords: ['burn', 'scald', 'fire', 'blister'],
      answer: 'For acute thermal burns, instruct the caller to cool the area under cool (not ice-cold) running water for 15–20 minutes, remove tight jewelry, cover loosely with a clean non-stick cloth, and route to a hospital with active Burn Care.',
      source: 'Source: MedNexus Emergency Triage Manual — Thermal Injuries',
    },
    {
      keywords: ['transfer', 'other hospital', 'unavailable', 'capacity'],
      answer: 'When a demanded service is unavailable on-site, check partner hospitals sorted by shortest distance, confirm unit availability by phone, send the patient the receiving hospital address, and prepare a brief referral note.',
      source: 'Source: MedNexus Inter-Hospital Transfer Protocol v2',
    },
    {
      keywords: ['ambulance', 'dispatch', 'fracture', 'leg', 'fall'],
      answer: 'For suspected fractures with immobility, verify exact patient location and phone number, dispatch the nearest available ambulance unit, and advise the patient not to move the injured limb until paramedics arrive.',
      source: 'Source: Ambulance Dispatch Checklist 2026',
    },
    {
      keywords: ['ct', 'mri', 'abdominal', 'scan', 'fever'],
      answer: 'Patients with severe acute abdominal pain and high fever should be prioritized as High/Medium urgency and directed to a facility with both CT Scan / MRI and Laboratory Tests available.',
      source: 'Source: Acute Abdomen Rapid Assessment Guide',
    },
  ];

  ngOnInit(): void {
    this.staffEmail = this.auth.getEmail() || 'staff@coastalcare.tn';
  }
  get sortedUrgentCases(): UrgentCase[] {
    const priorityRank: Record<'High' | 'Medium' | 'Low', number> = {
      High: 1,
      Medium: 2,
      Low: 3,
    };
    const copy = [...this.urgentCases];
    if (this.prioritySort === 'urgency') {
      return copy.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
    }
    return copy;
  }

  get pendingCount(): number {
    return this.urgentCases.filter((c) => c.status === 'Pending').length;
  }

  get uniqueServiceNames(): string[] {
    const set = new Set<string>();
    this.hospitalServices.forEach((s) => set.add(s.name));
    this.partnerHospitals.forEach((h) => h.availableServices.forEach((s) => set.add(s)));
    return Array.from(set);
  }

  get matchingPartnerHospitals(): PartnerHospital[] {
    const query = (this.selectedServiceFilter || this.serviceSearchQuery).trim().toLowerCase();
    const list = !query
      ? this.partnerHospitals
      : this.partnerHospitals.filter((h) =>
          h.availableServices.some((s) => s.toLowerCase().includes(query))
        );
    return [...list].sort((a, b) => a.distanceKm - b.distanceKm);
  }
  

  selectCase(item: UrgentCase): void {
    this.selectedCase = item;
    this.responseDraft = item.responseText ?? '';
    this.responseSavedMessage = '';
  }

  isServiceAvailableHere(serviceName: string): boolean {
    const found = this.hospitalServices.find((s) => s.name === serviceName);
    return found ? found.available : false;
  }
  closeCaseDetails(): void {
    this.selectedCase = null;
    this.responseSavedMessage = '';
  }

  findServiceExternally(serviceName: string): void {
    this.selectedServiceFilter = serviceName;
    this.serviceSearchQuery = serviceName;
    this.selectedCase = null;
    const section = document.getElementById('partner-search-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  }

  clearServiceSearch(): void {
    this.serviceSearchQuery = '';
    this.selectedServiceFilter = '';
  }

  sendStaffResponse(): void {
    if (!this.selectedCase || !this.responseDraft.trim()) {
      return;
    }

    this.selectedCase.status = 'Responded';
    this.selectedCase.responseText = this.responseDraft.trim();
    this.selectedCase.responseTime = 'Just now';
    this.responseSavedMessage = `Response sent to ${this.selectedCase.patientName}.`;

    setTimeout(() => {
      this.responseSavedMessage = '';
    }, 3500);
  }

  toggleChat(): void {
    this.chatOpen = !this.chatOpen;
  }

  sendQuickPrompt(prompt: string): void {
    this.chatInput = prompt;
    this.sendChatMessage();
  }

  sendChatMessage(): void {
    const question = this.chatInput.trim();
    if (!question) return;

    this.chatMessages.push({
      sender: 'staff',
      text: question,
      timestamp: this.currentTimeLabel(),
    });
    this.chatInput = '';

    const normalized = question.toLowerCase();
    const match = this.ragKnowledgeBase.find((entry) =>
      entry.keywords.some((k) => normalized.includes(k))
    );

    setTimeout(() => {
      this.chatMessages.push({
        sender: 'assistant',
        text: match
          ? match.answer
          : 'I searched the hospital triage and operations documents. Try asking about burn triage, ambulance dispatch, CT scan priority, or inter-hospital transfers.',
        source: match
          ? match.source
          : 'Source: MedNexus Staff Operations Library (Mock RAG)',
        timestamp: this.currentTimeLabel(),
      });
    }, 350);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  private currentTimeLabel(): string {
    return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  
}