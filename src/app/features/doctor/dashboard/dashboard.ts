import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';

interface ResearchArticle {
  id: number;
  title: string;
  journal: string;
  dateLabel: string;
  category: string;
  summary: string;
  url: string;
}

interface SessionRemark {
  id: number;
  date: string;
  reason: string;
  diagnosis: string;
  remark: string;
}

interface DoctorPatient {
  id: number;
  initials: string;
  name: string;
  phone: string;
  email: string;
  visitReason: string;
  time: string;
  status: 'Confirmed' | 'Pending';
  history: SessionRemark[];
}

interface ChatMessage {
  sender: 'assistant' | 'doctor';
  text: string;
  source?: string;
  timestamp: string;
}

interface TimeSlot {
  label: string;
  available: boolean;
}

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);

  doctorEmail = '';
  showAllArticles = false;
  showAllPatientsModal = false;
  selectedTodayPatient: DoctorPatient | null = null;

  showHistoryPanel = true;
  selectedHistoryPatientId = 1;
  newRemarkDate = '';
  newRemarkDiagnosis = '';
  newRemarkText = '';
  remarkSavedMessage = '';

  showAppointmentPanel = false;
  appointmentDate = '';
  timeSlots: TimeSlot[] = [];
  selectedSlot = '';
  appointmentError = '';
  appointmentConfirmed = false;

  chatOpen = false;
  chatInput = '';
  chatMessages: ChatMessage[] = [
    {
      sender: 'assistant',
      text: 'Hello Doctor! Ask me anything about symptoms, clinical guidelines, or patient care protocols from the indexed medical library.',
      timestamp: 'Now',
    },
  ];

  quickPrompts = [
    'Hypertension treatment guidelines',
    'Type 2 diabetes follow-up protocol',
    'Community-acquired pneumonia update',
  ];

  articles: ResearchArticle[] = [
    {
      id: 1,
      title: 'Updated Hypertension Management Guidelines 2026',
      journal: 'The Lancet',
      dateLabel: '1 day ago',
      category: 'Cardiology',
      summary: 'Revised target blood pressure thresholds and first-line combination therapy recommendations for adults.',
      url: 'https://www.thelancet.com',
    },
    {
      id: 2,
      title: 'New Insights into Respiratory Viral Variants',
      journal: 'Nature Medicine',
      dateLabel: '2 days ago',
      category: 'Virology',
      summary: 'Multicenter surveillance report detailing symptom profiles and outpatient antiviral timing.',
      url: 'https://www.nature.com/nm',
    },
    {
      id: 3,
      title: 'Advances in Preventive Cardiovascular Care',
      journal: 'NEJM',
      dateLabel: '4 days ago',
      category: 'Cardiology',
      summary: 'Long-term cohort outcomes comparing lipid-lowering strategies in moderate-risk patients.',
      url: 'https://www.nejm.org',
    },
    {
      id: 4,
      title: 'Clinical Protocol for Outpatient Pneumonia',
      journal: 'BMJ',
      dateLabel: '5 days ago',
      category: 'Respiratory',
      summary: 'Streamlined antibiotic duration guidelines and follow-up imaging recommendations.',
      url: 'https://www.bmj.com',
    },
    {
      id: 5,
      title: 'SGLT2 Inhibitors in Early Type 2 Diabetes',
      journal: 'Diabetes Care',
      dateLabel: '1 week ago',
      category: 'Endocrinology',
      summary: 'Cardiorenal protection benefits observed when initiating therapy earlier in primary care.',
      url: 'https://diabetesjournals.org/care',
    },
    {
      id: 6,
      title: 'AI-Assisted ECG Screening in Primary Clinics',
      journal: 'JAMA',
      dateLabel: '1 week ago',
      category: 'Digital Health',
      summary: 'Prospective validation showing improved detection of asymptomatic atrial fibrillation.',
      url: 'https://jamanetwork.com',
    },
    {
      id: 7,
      title: 'Managing Acute Migraine Without Overuse',
      journal: 'Neurology',
      dateLabel: '2 weeks ago',
      category: 'Neurology',
      summary: 'Practical guide to combining preventive regimens with targeted rescue medication.',
      url: 'https://www.neurology.org',
    },
    {
      id: 8,
      title: 'Post-Discharge Follow-Up Standards',
      journal: 'Annals of Internal Medicine',
      dateLabel: '2 weeks ago',
      category: 'Internal Medicine',
      summary: 'Structured 7-day telehealth and in-person review checklists reducing 30-day readmissions.',
      url: 'https://www.acpjournals.org',
    },
  ];

  patients: DoctorPatient[] = [
    {
      id: 1,
      initials: 'SM',
      name: 'Sarah Mbarek',
      phone: '+216 22 418 903',
      email: 'sarah.mbarek@example.tn',
      visitReason: 'Follow-up - Hypertension',
      time: '09:00 AM',
      status: 'Confirmed',
      history: [
        {
          id: 101,
          date: '2026-10-12',
          reason: 'Routine Blood Pressure Check',
          diagnosis: 'Stage 1 Hypertension',
          remark: 'BP measured at 138/88 mmHg. Advised low-sodium diet and daily home tracking for 4 weeks.',
        },
        {
          id: 102,
          date: '2026-11-15',
          reason: 'Medication Review',
          diagnosis: 'Controlled Hypertension',
          remark: 'BP improved to 126/80 mmHg. Continue current morning dose and recheck lipid panel next visit.',
        },
      ],
    },
    {
      id: 2,
      initials: 'AH',
      name: 'Ahmed Himida',
      phone: '+216 54 782 119',
      email: 'ahmed.himida@example.tn',
      visitReason: 'Initial Consultation',
      time: '09:40 AM',
      status: 'Pending',
      history: [
        {
          id: 201,
          date: '2026-08-04',
          reason: 'Annual Check-up',
          diagnosis: 'Mild Vitamin D Deficiency',
          remark: 'Recommended weekly supplementation for 8 weeks and follow-up blood work.',
        },
      ],
    },
    {
      id: 3,
      initials: 'KA',
      name: 'Karim Ayari',
      phone: '+216 98 331 540',
      email: 'karim.ayari@example.tn',
      visitReason: 'Check-up',
      time: '10:20 AM',
      status: 'Confirmed',
      history: [
        {
          id: 301,
          date: '2026-09-20',
          reason: 'Seasonal Respiratory Symptoms',
          diagnosis: 'Acute Bronchitis',
          remark: 'Prescribed symptomatic care and hydration. Symptoms resolved after 10 days.',
        },
      ],
    },
    {
      id: 4,
      initials: 'LE',
      name: 'Lina Essebai',
      phone: '+216 29 615 774',
      email: 'lina.essebai@example.tn',
      visitReason: 'Follow-up - Diabetes',
      time: '11:00 AM',
      status: 'Confirmed',
      history: [
        {
          id: 401,
          date: '2026-09-02',
          reason: 'Quarterly HbA1c Review',
          diagnosis: 'Type 2 Diabetes',
          remark: 'HbA1c at 7.1%. Discussed meal timing and 30 minutes of brisk walking five days a week.',
        },
        {
          id: 402,
          date: '2026-11-28',
          reason: 'Glycemic Control Follow-up',
          diagnosis: 'Type 2 Diabetes - Improving',
          remark: 'Fasting glucose readings stabilized between 105 and 120 mg/dL. Keep current treatment plan.',
        },
      ],
    },
    {
      id: 5,
      initials: 'YB',
      name: 'Yassine Bouzid',
      phone: '+216 50 904 228',
      email: 'yassine.bouzid@example.tn',
      visitReason: 'Post-exam Review',
      time: '02:00 PM',
      status: 'Confirmed',
      history: [
        {
          id: 501,
          date: '2026-10-30',
          reason: 'Chest Discomfort Evaluation',
          diagnosis: 'Musculoskeletal Strain',
          remark: 'ECG normal. Advised rest, light stretching, and return if pain persists.',
        },
      ],
    },
  ];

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
  ];

  private readonly ragKnowledgeBase = [
    {
      keywords: ['hypertension', 'blood pressure', 'bp'],
      answer: 'For uncomplicated Stage 1–2 hypertension, current guidance prioritizes lifestyle sodium reduction, regular aerobic activity, and home BP monitoring alongside first-line single-pill combination therapy when thresholds are exceeded.',
      source: 'Source: The Lancet — Updated Hypertension Management Guidelines 2026',
    },
    {
      keywords: ['diabetes', 'glucose', 'hba1c'],
      answer: 'For Type 2 diabetes follow-up, review quarterly HbA1c trends, evaluate renal function, and consider SGLT2 inhibitors for patients needing added cardiorenal protection alongside structured nutrition and activity goals.',
      source: 'Source: Diabetes Care — SGLT2 Inhibitors in Early Type 2 Diabetes',
    },
    {
      keywords: ['pneumonia', 'respiratory', 'cough', 'antibiotic'],
      answer: 'Outpatient pneumonia management focuses on short-course targeted antibiotics based on patient risk factors, hydration, warning-sign education, and clinical reassessment within 48–72 hours.',
      source: 'Source: BMJ — Clinical Protocol for Outpatient Pneumonia',
    },
    {
      keywords: ['migraine', 'headache'],
      answer: 'Combine preventive strategies for frequent episodes with early acute rescue therapy, while counseling patients on medication-overuse limits and keeping a trigger diary.',
      source: 'Source: Neurology — Managing Acute Migraine Without Overuse',
    },
    {
      keywords: ['ecg', 'arrhythmia', 'heart', 'cardio'],
      answer: 'AI-assisted ECG screening can flag asymptomatic atrial fibrillation earlier in primary care, warranting confirmatory rhythm evaluation and stroke-risk stratification.',
      source: 'Source: JAMA — AI-Assisted ECG Screening in Primary Clinics',
    },
  ];

  appointmentForm = this.fb.group({
    fullName: ['', [Validators.required]],
    phone: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    illnessNote: ['', [Validators.required, Validators.minLength(5)]],
  });

  ngOnInit(): void {
    this.doctorEmail = this.auth.getEmail() || 'doctor@drcoastalcare.tn';
    const todayIso = this.toIsoDate(new Date());
    this.newRemarkDate = todayIso;
    this.appointmentDate = todayIso;
    this.generateMockSlots();
  }

  get visibleArticles(): ResearchArticle[] {
    return this.showAllArticles ? this.articles : this.articles.slice(0, 5);
  }

  get selectedHistoryPatient(): DoctorPatient | undefined {
    return this.patients.find((p) => p.id === Number(this.selectedHistoryPatientId));
  }

  toggleAllArticles(): void {
    this.showAllArticles = !this.showAllArticles;
  }

  openPatientDetails(patient: DoctorPatient): void {
    this.selectedTodayPatient = patient;
  }

  closePatientDetails(): void {
    this.selectedTodayPatient = null;
  }

  openHistoryForPatient(patient: DoctorPatient): void {
    this.selectedHistoryPatientId = patient.id;
    this.showHistoryPanel = true;
    this.selectedTodayPatient = null;
    this.showAllPatientsModal = false;
  }

  addRemark(): void {
    const patient = this.selectedHistoryPatient;
    if (!patient || !this.newRemarkText.trim() || !this.newRemarkDate) {
      return;
    }

    patient.history.unshift({
      id: Date.now(),
      date: this.newRemarkDate,
      reason: 'New Session Diagnosis',
      diagnosis: this.newRemarkDiagnosis.trim() || 'Clinical Observation',
      remark: this.newRemarkText.trim(),
    });

    this.newRemarkDiagnosis = '';
    this.newRemarkText = '';
    this.remarkSavedMessage = 'Remark added to patient history.';
    setTimeout(() => {
      this.remarkSavedMessage = '';
    }, 3000);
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
      sender: 'doctor',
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
          : 'I searched the indexed clinical documents and guidelines for your question. Try asking about hypertension, diabetes, pneumonia, migraine, or ECG screening for specific referenced passages.',
        source: match
          ? match.source
          : 'Source: MedNexus Indexed Clinical Library (Mock RAG)',
        timestamp: this.currentTimeLabel(),
      });
    }, 350);
  }

  onAppointmentDateChange(value: string): void {
    this.appointmentDate = value;
    this.selectedSlot = '';
    this.appointmentConfirmed = false;
    this.generateMockSlots();
  }

  selectSlot(slot: TimeSlot): void {
    if (!slot.available) return;
    this.selectedSlot = slot.label;
    this.appointmentError = '';
  }

  submitDoctorAppointment(): void {
    this.appointmentError = '';

    if (!this.selectedSlot) {
      this.appointmentError = 'Please select an available time slot.';
      return;
    }

    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    const slot = this.timeSlots.find((s) => s.label === this.selectedSlot);
    if (slot) {
      slot.available = false;
    }

    const name = this.appointmentForm.value.fullName ?? 'Patient';
    const initials = name
      .split(' ')
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);

    this.patients.push({
      id: Date.now(),
      initials: initials || 'PT',
      name,
      phone: this.appointmentForm.value.phone ?? '',
      email: this.appointmentForm.value.email ?? '',
      visitReason: this.appointmentForm.value.illnessNote ?? 'Scheduled Consultation',
      time: this.selectedSlot.split(' - ')[0],
      status: 'Confirmed',
      history: [],
    });

    this.appointmentConfirmed = true;
    this.appointmentForm.reset();
    this.selectedSlot = '';
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  private generateMockSlots(): void {
    const parsed = this.appointmentDate ? new Date(this.appointmentDate + 'T00:00:00') : new Date();
    const seed = isNaN(parsed.getTime()) ? 1 : parsed.getDate() + parsed.getDay();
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

  private currentTimeLabel(): string {
    return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
}