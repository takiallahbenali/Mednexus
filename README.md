# MedNexus

**MedNexus** is a modern, responsive healthcare management web platform built with **Angular**, **TypeScript**, and **SCSS**. It connects **Patients**, **Doctors**, and **Medical Staff** through dedicated, role-based dashboards designed to streamline appointment booking, emergency assistance, clinical follow-ups, and inter-hospital service coordination.


---

## Features & Dashboards

### 1. Authentication (Role-Based Login & Registration)
Users sign in through a single login page and are automatically routed based on their email pattern:

| Role | Email Pattern | Example | Redirect |
| :--- | :--- | :--- | :--- |
| **Patient** | Standard email | `patient@example.com` | `/patient` |
| **Doctor** | `@dr[hospital].tn` | `ali@drcharlesnicolle.tn` | `/doctor` |
| **Medical Staff** | `@[hospital].tn` | `ali@charlesnicolle.tn` | `/staff` |

---

### 2. Patient Dashboard (`/patient`)
Designed for fast care discovery, appointment booking, and emergency reporting:

- **Nearby Hospital & Specialty Finder** (`/patient`):
  - Browse medical specialties and locate nearby hospitals using an interactive **Leaflet** map.
  - View hospital contact details in the persistent footer.
- **Available Doctors List** (`/patient/doctors`):
  - Filter doctors dynamically by **chosen specialty** and **selected date** (using a compact calendar picker).
  - Filter by time of day (morning/afternoon) and sort by earliest availability, experience, or rating.
  - View a **doctor profile modal** showing bio, education, city, years of experience, languages, and email.
  - Proceed to booking directly from the card or the profile modal.
- **Appointment Booking Page** (`/patient/doctor/:id`):
  - Displays the selected doctor's photo and email.
  - Compact date picker that dynamically updates **20-minute available time slots**.
  - Clicking **Book appointment** opens a booking form (full name, phone number, email, and brief illness description) that confirms the appointment and marks the slot as unavailable.
- **Emergency Assistance Page** (`/patient/emergency`):
  - Optional photo upload with drag-and-drop and live preview (e.g., injury photos).
  - Required description of the urgent situation and selectable needed services (Ambulance 24/7, Radiology / X-Ray, CT Scan / MRI, Burn Care, etc.).
  - Interactive **Leaflet map** with draggable pin and geolocation support (*Use My Location*).
  - Dedicated **Our Response** panel displaying the medical staff's response status and reply.

---

### 3. Doctor Dashboard (`/doctor`)
Built to support daily consultations, medical records, and clinical research:

- **Patients for Today**:
  - View scheduled patients with visit reason, time, and status (`Confirmed` / `Pending`).
  - Open any patient to see phone number, email, and past session remarks.
- **Recent Research & Articles**:
  - Displays the **5 most recent** medical articles and guidelines with a **See all** toggle to expand the full list.
- **Patient Medical History**:
  - Select a patient to inspect previous diagnoses and remarks.
  - Add new dated session remarks directly during consultations.
- **Schedule an Appointment**:
  - Expandable booking panel allowing doctors to pick a date, choose a 20-minute time slot, and book an appointment for a patient.
- **Floating RAG Assistant Chatbot**:
  - Compact messenger-style floating chat button in the bottom-right corner.
  - Answers clinical questions (with quick prompts and mock document citations) on hypertension, diabetes, pneumonia, migraine, and ECG screening.

---

### 4. Medical Staff Dashboard (`/staff`)
Built for urgent case triage, live service tracking, and inter-hospital coordination:

- **Urgent Case Requests**:
  - Full-width prioritized list of incoming urgent patient requests sorted by urgency (`High`, `Medium`, `Low`) or order received.
  - Clicking a case opens a **Case Details & Response modal** with patient contact info, description, attached photo, requested services (with on-site availability badges), and a response form to reply directly to the patient.
- **Available Services Right Now**:
  - Live department status tiles showing which hospital services are currently `Available` or `Unavailable` with capacity notes.
- **Search Service in Other Hospitals**:
  - When a requested service is unavailable on-site, staff can click **Find hospital** / **Search other hospitals** to filter partner hospitals that currently have that service available, showing their address, phone number, estimated travel time, and distance from the staff's hospital.
- **Floating RAG Assistant Chatbot**:
  - Messenger-style assistant for quick lookup of triage steps, ambulance dispatch checklists, and inter-hospital transfer protocols.

---

## Tech Stack

- **Framework:** Angular (Standalone Components)
- **Language:** TypeScript
- **Styling:** SCSS (responsive card-based UI)
- **Forms:** Angular Reactive Forms & Template-driven Forms
- **Mapping:** Leaflet + OpenStreetMap
- **Data Layer:** In-memory mock services & synthetic datasets (ready for REST API integration)

---

## Project Structure

```text
src/app/
├── core/
│   ├── guards/          # Role-based route guard
│   ├── models/          # TypeScript interfaces (Doctor, etc.)
│   └── services/        # Auth, Doctor, Appointment, and Emergency services
├── features/
│   ├── auth/            # Login, Register, Forgot Password
│   ├── patient/         # Home, Doctors List, Doctor Profile (Booking), Emergency
│   ├── doctor/          # Doctor Dashboard
│   └── staff/           # Medical Staff Dashboard
├── layout/              # Shared header and footer components
└── shared/              # Reusable UI components (e.g., status badge)
```

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS recommended)
- [Angular CLI](https://angular.dev/tools/cli) (`npm install -g @angular/cli`)

### Installation & Running Locally

```bash
# 1. Clone the repository
git clone [https://github.com/takiallahbenali/Mednexus.git](https://github.com/takiallahbenali/Mednexus.git)

# 2. Navigate into the project folder
cd Mednexus

# 3. Install dependencies
npm install

# 4. Start the development server
ng serve
```

Then open your browser at `http://localhost:4200`.

### Build for Production

```bash
ng build
```

The compiled application will be generated in the `dist/` directory.

---

## How to Test Each Role

Use any password on the login page with one of these email formats:
- **Patient:** `patient@gmail.com`
- **Doctor:** `ali@drcharlesnicolle.tn`
- **Staff:** `ali@charlesnicolle.tn`

---

## Roadmap

- [ ] Connect frontend services to a live backend REST API
- [ ] Replace mock RAG chatbot responses with a real document-indexed LLM endpoint
- [ ] Real-time WebSocket updates for urgent cases and staff responses
- [ ] User authentication with JWT tokens and persistent database storage

---

## Disclaimer

All doctors, hospitals, patients, urgent requests, medical records, articles, and assistant responses included in this project are **synthetic mock data** for demonstration purposes only.