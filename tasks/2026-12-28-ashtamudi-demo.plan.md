# Implementation Plan: Ashtamudi Lake Digital Grievance & Monitoring Portal (Collectorate Demo)

**Prepared for:** Ashtamudi Wetland Management Unit (AWMU), Kollam Collectorate  
**Document Type:** Backbone Implementation Plan (`implementation-plan` skill)  
**Target Milestone:** End-to-end interactive demo for the upcoming Kollam Collectorate stakeholder meeting  
**Source Inputs:**
- *System Architecture and Technical Design Proposal* (13-page PDF, Sections 1–10)
- Approved Public Portal UI Reference Mockup (`Ashtamudi Lake Portal — AWMU, Kollam`)

---

## 1. Purpose

Build a polished, live-interactive demo of the **Ashtamudi Lake Digital Grievance and Monitoring Portal** that visually mirrors the approved reference UI (featuring authentic Ashtamudi Lake photography and English/Malayalam bilingual toggle) and demonstrates the **complete end-to-end grievance lifecycle** from the architecture proposal:

1. **Public Citizen Portal:** Register a complaint (with map pin, category, priority, and evidence upload), receive a unique tracking number (`AWMU-YYYY-NNNNN`), track live status progression without exposing PII, and view reported locations on an interactive GIS map of Ashtamudi Lake.
2. **AWMU Secretariat (Admin) Portal:** Review incoming complaints, verify or reject with remarks, assign to concerned government departments (KSPCB, Kollam Corporation, Irrigation, Fisheries, Revenue), review Action-Taken Reports (ATRs), accept & close or send back for further action, and view executive analytics dashboards.
3. **Department & Field Inspector Portal:** View assigned complaints, record field inspections (separating unverified citizen complaints from verified environmental violations), upload inspection evidence, and submit formal Action-Taken Reports (ATRs).
4. **Informational & Governance Pages:** Lightweight seeded views for every top-navigation link in the reference UI (`About AWMU`, `Members & Nodal Officers`, `IMP & AOP`, `Notifications`, `Meeting Proceedings`, `Conservation Activities`, `Reports`, `Citizen Information`) so there are **zero dead links** during the Collectorate demonstration.

---

## 2. Domain Glossary (Aligned with PDF Proposal)

- **AWMU (Ashtamudi Wetland Management Unit):** Central coordinating secretariat at Kollam Collectorate that verifies, assigns, reviews ATRs, and closes complaints.
- **Complaint (`complaints`):** A public grievance submitted by a citizen with an internal UUID (`complaint_id`) and public reference (`tracking_number`, format `AWMU-2026-00001`). **Not** automatically a verified violation.
- **Verified Violation (`inspections.violation_verified`):** An environmental violation confirmed only after a Department/Field Inspector conducts a site inspection (PDF Section 4.1 design rule).
- **ATR (Action-Taken Report):** Formal departmental report documenting remedial actions taken, submitted back to AWMU for acceptance or re-work.
- **Concerned Department:** One of Kollam's line departments (e.g., Kerala State Pollution Control Board, Kollam Municipal Corporation, Irrigation Department, Fisheries Department, Revenue/Taluk Office).
- **Local Body / Zone:** Panchayat, municipality, or wetland zone bordering Ashtamudi Lake (e.g., Kollam Corporation, Panayam, Thrikkaruva, Neendakara, Sakthikulangara, Perinad, East Kallada, Munroe Island).

---

## 3. Repository & File Tree

Proposed clean modular-monolith layout matching the PDF's React.js + Node.js/TypeScript + Express.js + Relational DB stack:

```text
ashtamudi-lake-portal/
  tasks/
    2026-12-28-ashtamudi-demo.plan.md
  server/
    package.json
    tsconfig.json
    prisma/
      schema.prisma            # SQLite for zero-friction demo; 1:1 portable to PostgreSQL/MySQL
      seed.ts                  # Realistic Kollam/Ashtamudi departments, officers, 12 sample complaints, notices & water-quality snapshot
    uploads/                   # Local evidence file storage (gitignored, seeded with sample thumbnails)
    src/
      app.ts                   # Express app factory (test seam for Supertest)
      index.ts                 # HTTP server entrypoint
      config/
        env.ts                 # Typed configuration & demo flags
      middleware/
        auth.ts                # JWT verification + RBAC guard (CITIZEN | AWMU_ADMIN | DEPT_OFFICER)
        upload.ts              # Multer file validation (image/pdf, max 5 MB)
        errorHandler.ts        # Standardized JSON error responses
      modules/
        auth/                  # Login + demo quick-login credentials endpoint
          auth.routes.ts
          auth.service.ts
        complaints/            # Public registration, sanitized tracking, detail, list, feedback
          complaints.routes.ts
          complaints.service.ts
          complaints.schema.ts # Zod validation schemas
        workflow/              # Verify/reject, assign department, status transitions, ATR review
          workflow.routes.ts
          workflow.service.ts
          workflow.rules.ts    # Allowed state transition table + SLA due_at rules
        inspections/           # Field inspections + Action-Taken Reports (ATR)
          inspections.routes.ts
          inspections.service.ts
        reports/               # Dashboard KPIs, GIS GeoJSON feed, water-quality & public notices
          reports.routes.ts
          reports.service.ts
      tests/
        workflow.rules.test.ts # Unit tests for status transition guards
        grievance-flow.test.ts # Full API integration test (Register -> Track -> Assign -> Inspect -> ATR -> Close)
  client/
    package.json
    tsconfig.json
    vite.config.ts
    public/
      images/
        ashtamudi-hero.jpg     # High-res Ashtamudi Lake wide panorama
        ashtamudi-about.jpg    # Scenic boat & palm shoreline photo
        ashtamudi-mangrove.jpg # Mangrove/biodiversity photo for Conservation page
    src/
      main.tsx
      App.tsx                  # Shared persistent layout + routes
      i18n/
        LanguageContext.tsx    # English / Malayalam (EN | മലയാളം) switcher
        translations.ts        # Core UI, nav, hero, statuses, and form labels in EN & ML
      api/
        client.ts              # Typed REST client for /api/*
      components/
        layout/
          GovHeader.tsx        # AWMU logo, title, EN/ML toggle, Employee Login / user menu
          GovNavBar.tsx        # Dark blue primary nav matching reference mockup
          GovFooter.tsx        # Collectorate/AWMU disclaimer, helpline, demo reset trigger
        map/
          AshtamudiMap.tsx     # Reusable Leaflet map (picker mode + cluster/marker view mode)
        complaints/
          StatusBadge.tsx      # Consistent status & priority badges
          StatusTimeline.tsx   # Visual step-by-step lifecycle stepper
      pages/
        HomePage.tsx           # Pixel-faithful reference UI (Hero + 3 Action Cards + About + Latest Updates)
        RegisterComplaintPage.tsx
        TrackComplaintPage.tsx
        WetlandMapPage.tsx
        EmployeeLoginPage.tsx  # Login + 1-click Demo Role cards (AWMU Admin / Dept Officer)
        AdminDashboardPage.tsx # KPI cards, charts, complaint queue, assign/review/close drawer
        DepartmentPortalPage.tsx # Assigned queue, log inspection, submit ATR
        InfoPortalPage.tsx     # Seeded tabs/views for About AWMU, Nodal Officers, IMP/AOP, Notifications, Meetings, Conservation, Reports, Citizen Info
```

---

## 4. Data Models & Relational Schema (Demo Core Subset)

Implements the essential subset of **PDF Section 4.1 & 4.2** while respecting all rules in **Section 4.2.2** (immutable `complaint_history`, unique `complaint_id` + `tracking_number`, separate `inspections`/violation verification, and PII separation).

### Core Entities

```prisma
// Group 1: User & Access Management
model Department {
  id          String   @id @default(uuid())
  code        String   @unique // e.g., "KSPCB", "KMC", "IRRIGATION", "FISHERIES", "AWMU"
  name        String
  nameMl      String?
  nodalOfficer String
  contactPhone String
  email       String
}

model User {
  id           String   @id @default(uuid())
  fullName     String
  email        String   @unique
  phone        String?
  passwordHash String
  role         String   // "AWMU_ADMIN" | "DEPT_OFFICER" | "FIELD_INSPECTOR"
  departmentId String?
  department   Department? @relation(fields: [departmentId], references: [id])
  createdAt    DateTime @default(now())
}

// Group 2: Grievance Management (PDF 4.2)
model Complaint {
  id             String   @id @default(uuid())      // complaint_id
  trackingNumber String   @unique                   // e.g., "AWMU-2026-00014"
  category       String   // "WATER_POLLUTION" | "WASTE_DUMPING" | "INDUSTRIAL_DISCHARGE" | "ENCROACHMENT" | "OTHER"
  subcategory    String?
  subject        String
  description    String
  priority       String   @default("NORMAL")        // "NORMAL" | "HIGH" | "EMERGENCY"
  status         String   @default("SUBMITTED")
  // Allowed statuses: SUBMITTED | ACKNOWLEDGED | UNDER_VERIFICATION | ASSIGNED |
  //                   UNDER_INSPECTION | ACTION_IN_PROGRESS | ATR_SUBMITTED |
  //                   RESOLVED | CLOSED | REJECTED

  // Complainant PII (NEVER returned by public /track endpoint)
  complainantName  String
  complainantPhone String
  complainantEmail String?

  // Embedded Location fields (portable to PostGIS in production)
  latitude       Float
  longitude      Float
  localBody      String   // Panchayat / Municipality name
  village        String?
  landmark       String?

  // Lifecycle Timestamps (PDF 4.2)
  submittedAt    DateTime @default(now())
  acknowledgedAt DateTime?
  dueAt          DateTime // Auto-computed from priority (Emergency: 2d, High: 5d, Normal: 14d)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  // Relations
  attachments    ComplaintAttachment[]
  history        ComplaintHistory[]
  assignments    ComplaintAssignment[]
  inspections    Inspection[]
  actionReports  ActionTakenReport[]
  feedback       ComplaintFeedback?
}

model ComplaintAttachment {
  id          String   @id @default(uuid())
  complaintId String
  fileName    String
  mimeType    String
  fileUrl     String
  uploadedBy  String   // "CITIZEN" | "OFFICER"
  createdAt   DateTime @default(now())
}

model ComplaintHistory {
  id          String   @id @default(uuid())
  complaintId String
  fromStatus  String?
  toStatus    String
  publicNote  String   // Safe to show on public tracking timeline
  internalNote String? // Admin/Department only — stripped from public /track
  actorName   String
  actorRole   String
  createdAt   DateTime @default(now())
}

model ComplaintAssignment {
  id           String   @id @default(uuid())
  complaintId  String
  departmentId String
  assignedById String
  instructions String?
  assignedAt   DateTime @default(now())
  isActive     Boolean  @default(true)
}

model ComplaintFeedback {
  id          String   @id @default(uuid())
  complaintId String   @unique
  rating      Int      // 1..5
  comment     String?
  createdAt   DateTime @default(now())
}

// Group 3: Inspection & ATR Management
model Inspection {
  id                String   @id @default(uuid())
  complaintId       String
  inspectorId       String
  inspectionDate    DateTime
  findings          String
  violationVerified Boolean  @default(false) // Separates complaint from verified violation
  violationType     String?
  evidenceUrl       String?
  createdAt         DateTime @default(now())
}

model ActionTakenReport {
  id              String   @id @default(uuid())
  complaintId     String
  departmentId    String
  submittedById   String
  actionSummary   String
  remedialMeasures String?
  evidenceUrl     String?
  reviewStatus    String   @default("PENDING_REVIEW") // "PENDING_REVIEW" | "ACCEPTED" | "SENT_BACK"
  reviewRemarks   String?
  submittedAt     DateTime @default(now())
  reviewedAt      DateTime?
}

// Group 4 & 5: Lightweight Demo Notices & Environmental Snapshot
model PortalNotice {
  id          String   @id @default(uuid())
  title       String
  titleMl     String?
  category    String   // "MEETING" | "REPORT" | "CONSERVATION" | "NOTIFICATION"
  publishedAt DateTime
  summary     String
}
```

---

## 5. Public REST API Contracts (Aligned with PDF Section 6)

All endpoints return JSON (`{ data, error }`). Validation uses Zod; invalid payloads fail fast with `400 Bad Request` and structured field errors.

| Endpoint | Method | Auth / Role | Request Shape | Response (`200`/`201`) |
|----------|--------|-------------|---------------|------------------------|
| `/api/auth/login` | `POST` | Public | `{ email, password }` | `{ token, user: { id, fullName, role, department } }` |
| `/api/auth/demo-accounts` | `GET` | Public (demo mode) | — | List of non-secret demo accounts (AWMU Admin, KSPCB Officer, KMC Officer) for 1-click presentation login |
| `/api/complaints` | `POST` | Public | `multipart/form-data`: subject, category, subcategory, priority, description, latitude, longitude, localBody, landmark, complainantName, complainantPhone, complainantEmail?, files[] | `201`: `{ complaintId, trackingNumber, status, dueAt, submittedAt }` |
| `/api/complaints/track/:trackingNumber` | `GET` | Public | Path param `trackingNumber` | **Sanitized public view** (NO complainant PII, NO `internalNote`): `{ trackingNumber, subject, category, priority, status, localBody, latitude, longitude, submittedAt, dueAt, assignedDepartment?, timeline[], latestAtrSummary?, canSubmitFeedback }` |
| `/api/complaints/:trackingNumber/feedback` | `POST` | Public | `{ rating: 1..5, comment? }` (only when `RESOLVED`/`CLOSED`) | `201`: `{ feedback }` |
| `/api/complaints` | `GET` | `AWMU_ADMIN`, `DEPT_OFFICER` | Query: `status`, `category`, `priority`, `departmentId`, `localBody`, `search` | `{ items: ComplaintSummary[], total }` (Dept officers automatically scoped to their department) |
| `/api/complaints/:id` | `GET` | `AWMU_ADMIN`, `DEPT_OFFICER` | Path param `id` | Full record including complainant contact, attachments, `history` (with internal notes), `assignments`, `inspections`, `actionReports` |
| `/api/complaints/:id/assign` | `POST` | `AWMU_ADMIN` | `{ departmentId, instructions?, priority? }` | Updated complaint + new assignment + `complaint_history` entry (`ASSIGNED`) |
| `/api/complaints/:id/status` | `PATCH` | `AWMU_ADMIN`, `DEPT_OFFICER` | `{ status, publicNote, internalNote? }` | Updated complaint + appended `complaint_history` entry (enforces transition rules) |
| `/api/inspections` | `POST` | `DEPT_OFFICER`, `AWMU_ADMIN` | `multipart/form-data`: `complaintId`, `inspectionDate`, `findings`, `violationVerified`, `violationType?`, `file?` | `201`: `{ inspection, complaintStatus: "UNDER_INSPECTION" }` |
| `/api/action-reports` | `POST` | `DEPT_OFFICER` | `multipart/form-data`: `complaintId`, `actionSummary`, `remedialMeasures?`, `file?` | `201`: `{ actionReport, complaintStatus: "ATR_SUBMITTED" }` |
| `/api/action-reports/:id/review` | `PATCH` | `AWMU_ADMIN` | `{ decision: "ACCEPTED" | "SENT_BACK", reviewRemarks }` | Updates ATR + transitions complaint to `CLOSED` (if accepted) or `ACTION_IN_PROGRESS` (if sent back) |
| `/api/reports/dashboard` | `GET` | `AWMU_ADMIN`, `DEPT_OFFICER` | — | SQL-aggregated KPIs (`total`, `pendingReview`, `inProgress`, `resolvedOrClosed`, `overdueSla`, `verifiedViolations`), `byCategory[]`, `byDepartment[]`, `byStatus[]`, `byLocalBody[]` |
| `/api/reports/public-map` | `GET` | Public | Query: `category?`, `status?`, `localBody?` | Sanitized GeoJSON/marker list of complaints + seeded pollution hotspots (zero PII) |
| `/api/reports/notices` | `GET` | Public | Query: `category?` | Seeded AWMU notices, meeting proceedings, and water-quality snapshot |

---

## 6. Orchestration Flows (End-to-End Lifecycle)

Mirrors **PDF Page 10 — Complaint Processing Workflow**:

```text
[1. Citizen submits form + map pin + photo]
        │  POST /api/complaints
        ▼
[ComplaintsService.create]
   ├── Validate via Zod + compute dueAt from priority
   ├── Generate sequential trackingNumber (AWMU-2026-NNNNN)
   ├── Save Complaint + ComplaintAttachment(s)
   └── Append ComplaintHistory ("SUBMITTED")
        │
        ▼
[2. AWMU Secretariat reviews in Admin Portal]
   ├── Option A (Invalid): PATCH /api/complaints/:id/status -> "REJECTED" (with public reason)
   └── Option B (Valid):   POST /api/complaints/:id/assign  -> Department + "ASSIGNED"
        │
        ▼
[3. Department Officer / Field Inspector acts in Department Portal]
   ├── POST /api/inspections    -> Logs site visit + violationVerified flag -> "UNDER_INSPECTION"
   └── POST /api/action-reports -> Submits ATR + evidence                  -> "ATR_SUBMITTED"
        │
        ▼
[4. AWMU Reviews ATR]
   ├── PATCH /api/action-reports/:id/review ("SENT_BACK") -> Returns to Dept ("ACTION_IN_PROGRESS")
   └── PATCH /api/action-reports/:id/review ("ACCEPTED")  -> Marks "CLOSED" & notifies timeline
        │
        ▼
[5. Citizen tracks live status & submits feedback]
   ├── GET  /api/complaints/track/:trackingNumber (sanitized timeline, zero PII)
   └── POST /api/complaints/:trackingNumber/feedback (1–5 star rating)
```

---

## 7. UI & Visual Design Blueprint (Matching Reference Mockup)

1. **Color Palette & Government Identity (GIGW-friendly high contrast):**
   - Primary Navy Header/Nav: `#0D4775` (hover/active underline cyan `#38BDF8`)
   - Ecological Green Accent: `#2E7D32` (vertical hero accent bar, verified/resolved badges)
   - Surface / Cards: Crisp `#FFFFFF` over soft cool gray `#F4F7FA` with subtle border `#E2E8F0`
   - Typography: Clean sans-serif (`Inter` / `Noto Sans` + `Noto Sans Malayalam` for crisp Malayalam script rendering)
2. **Hero Section (Home Page):**
   - Full-bleed high-resolution **Ashtamudi Lake** photograph (`public/images/ashtamudi-hero.jpg`) with gentle translucent top-left sky veil so dark navy heading `"Ashtamudi Lake"` + green left border bar (`4px solid #2E7D32`) have `> 7:1` WCAG AAA contrast.
   - Three elevated white rounded cards (`Register Complaint`, `Track Complaint`, `View on Map`) sitting cleanly across the lower band of the hero, with color-coded icons (Blue form+, Green magnifying glass, Purple map pin) exactly matching the reference mockup.
3. **Lower Home Section:**
   - Left card: **About Ashtamudi Lake** with scenic boat photo (`public/images/ashtamudi-about.jpg`), factually accurate summary (*"Ashtamudi Lake is the second largest and deepest wetland ecosystem in Kerala (Ramsar Site), covering about 61 sq. km..."*), and `Read More →`.
   - Right card: **Latest Updates** with live-loaded AWMU notices from `/api/reports/notices` and `View All`.
4. **Live Demo Polish Features (Built for Collectorate Projector Presentation):**
   - **Working `English | മലയാളം` Toggle** in the top header translating navigation, hero, action cards, status badges, and key form labels.
   - **Quick-Fill Demo Buttons** (subtle pill bar on Employee Login and Track Complaint pages) so the presenter can jump straight into `AWMU Admin`, `KSPCB Officer`, or a sample tracking ID (`AWMU-2026-00001`) in one click without typing during the meeting.
   - **Responsive Mobile Preview:** Citizen Registration and Tracking work cleanly on mobile viewports (showing how citizens can report pollution directly from the lakeshore on their phones).

---

## 8. Boundaries

### IN SCOPE
- Full React + TypeScript + Tailwind frontend matching the reference UI mockup and Ashtamudi Lake visual branding.
- Full Node.js + Express + TypeScript REST API matching PDF Section 6 endpoints.
- SQLite + Prisma relational database implementing the core Grievance, Workflow, Inspection, ATR, Department, and Notice tables with realistic Kollam/Ashtamudi seed data.
- Local file upload (`uploads/`) with photo preview for citizen complaint evidence, inspection photos, and ATR documents.
- Interactive Leaflet GIS map centered on Ashtamudi Lake (`8.94°N, 76.57°E`) for both complaint pinning and public/admin viewing.
- Role-based access control (`AWMU_ADMIN`, `DEPT_OFFICER`) with JWT auth + sanitized public tracking (zero PII leakage).
- English/Malayalam bilingual toggle for primary public-facing surfaces.
- Seeded informational pages for all top-nav items so every link works during the demo.

### OUT OF SCOPE (Deferred to Production Phases 3–8)
- Microservices split (9 separate Node processes) and RabbitMQ message broker (structured as clean modular services inside one server for the demo).
- Live SMS/Email gateway integration (simulated via in-app notification log / toast banner in demo).
- PostGIS spatial polygon queries and NIC government hosting/SSL/load balancer setup.
- Maker-checker CMS publishing workflow, duplicate complaint linking UI, and full audit-log export tooling.
- Production citizen OTP verification (demo accepts name + phone directly with validation).

### MUST NOT CHANGE / VIOLATE
- **Privacy Rule (PDF 4.2.2 #15):** Public `/api/complaints/track/:trackingNumber` and `/api/reports/public-map` MUST NEVER expose complainant phone, email, name, or internal admin notes.
- **Data Integrity Rule (PDF 4.2.2 #12):** Status changes MUST append a new `ComplaintHistory` row; never silently overwrite history.
- **Verification Separation (PDF 4.1):** Citizen complaints MUST remain distinct from verified environmental violations (`Inspection.violationVerified`).

### MUST FOLLOW
- TypeScript strict mode in both `client/` and `server/`.
- Zod validation on all incoming API requests (fail fast with `400`).
- SQL/Prisma-side aggregation (`groupBy` / `count`) for `/api/reports/dashboard` (no loading all rows into memory to count).
- Persistent shared shell (`GovHeader` + `GovNavBar` + `GovFooter`) across routes with clean loading skeletons for data views.

### Boundary Sanity Check
- *Symptom vs. root?* Using a modular monolith with clean `modules/` boundaries mirrors the 9 services in PDF Section 3 without adding RabbitMQ/Docker failure risk before the meeting.
- *Cleaner or messier?* Much cleaner: one-command startup (`npm run dev`), zero broken nav links, real DB persistence across page reloads, and 1:1 migration path to PostgreSQL/MySQL after approval.

---

## 9. Pre-Decisions

```text
Decision 1: Demo Architecture & Database (UPDATED per user confirmation)
Options:
  A. 9 separate microservices + RabbitMQ + Docker + PostgreSQL
  B. Modular Monolith (React/Vite + Express/TS + Prisma/SQLite)
  C. Self-contained React + TypeScript + Tailwind + Leaflet SPA with in-memory/localStorage repository seam (no database)
Choice: C (Self-contained React SPA with clean repository seam — no DB)
Rationale: Zero backend/database setup friction for the Collectorate meeting; instant load, real workflow persistence in browser localStorage with 1-click Reset Demo Data, and clean service boundaries ready to swap to REST APIs in Phase 3+.
```

```text
Decision 1b: Visual Palette & Institutional Tone (UPDATED per user confirmation)
Choice: Deep Kerala Wetland/Ecological Green (#114B3A primary nav, #1B6B4F accents, crisp white cards, warm-neutral #F5F7F6 canvas) with authentic government portal typography and restrained borders — explicitly avoiding AI-slop gradients/glows.
```

```text
Decision 2: Reference Mockup Text Correction ("Largest Lake in Kerala")
Options:
  A. Copy mockup text verbatim ("Ashtamudi Lake is the largest lake in Kerala")
  B. Correct to factually accurate Kollam statement ("second largest and deepest wetland ecosystem in Kerala, a Ramsar Site of international importance")
Choice: B (Factually accurate text)
Rationale: Vembanad is Kerala's largest lake; presenting an incorrect geographic fact to the Kollam District Collectorate could undermine credibility.
```

```text
Decision 3: Map Tiles & GIS Provider for Demo
Options:
  A. Google Maps API (requires billing key)
  B. Leaflet + OpenStreetMap (with optional Esri World Imagery satellite layer toggle)
  C. Static image map
Choice: B (Leaflet + OpenStreetMap + Satellite toggle)
Rationale: Matches PDF Section 9 ("Leaflet with an approved map provider"), requires zero API keys, works reliably over any network, and lets officials toggle between Street and Satellite views of Ashtamudi's 8 branches ("Ashta-mudi").
```

```text
Decision 4: Authentication & Demo Usability
Options:
  A. Full OTP login for citizens + strict manual password typing for officials
  B. Frictionless citizen submission (no login required to submit/track) + JWT login for employees with 1-click Demo Role quick-fill buttons
Choice: B
Rationale: Citizens shouldn't hit a login wall to report pollution, and during a 10-minute Collectorate presentation, 1-click Demo Role login prevents awkward password-typing delays while still proving real JWT + RBAC protection under the hood.
```

```text
Decision 5: Bilingual Support Scope (English | മലയാളം)
Options:
  A. Visual-only non-functional toggle
  B. Working client-side i18n context translating Navigation, Hero, Action Cards, About section, Status labels, and Registration/Tracking forms
  C. Full backend bilingual DB translation of all dynamic user descriptions
Choice: B
Rationale: High visual impact for Kerala government officials with low engineering overhead.
```

---

## 10. Testing Strategy & Test Seams

Following the *highest, fewest seams* principle, we test at **two high-leverage seams**:

1. **Workflow Rules Unit Seam (`server/src/tests/workflow.rules.test.ts`):**
   - Pure unit tests verifying valid/invalid status transitions (e.g., cannot jump directly from `SUBMITTED` to `CLOSED`, cannot submit feedback while `UNDER_INSPECTION`) and SLA `dueAt` calculation by priority.
2. **Full HTTP API Integration Seam (`server/src/tests/grievance-flow.test.ts` via Vitest + Supertest against an isolated test SQLite DB):**
   - Exercises the entire PDF Page 10 lifecycle end-to-end:
     - Register complaint (`POST /api/complaints`) → verifies `AWMU-` tracking number generated.
     - Public track (`GET /api/complaints/track/:num`) → **asserts PII (`complainantPhone`, `complainantEmail`) and `internalNote` are strictly absent**.
     - Unauthorized admin call → asserts `401`/`403`.
     - AWMU login & assign (`POST /api/complaints/:id/assign`) → verifies `ComplaintHistory` appended.
     - Department login, inspection (`POST /api/inspections` with `violationVerified=true`), and ATR (`POST /api/action-reports`).
     - AWMU ATR review (`SENT_BACK` → verify re-opened, then `ACCEPTED` → verify `CLOSED`).
     - Citizen feedback (`POST /api/complaints/:num/feedback`) + Dashboard KPI count verification (`GET /api/reports/dashboard`).
3. **UI Verification Checkpoint (Playwright / Browser visual check):**
   - Confirm Home Page matches reference mockup (lake photo loaded, 3 action cards aligned, EN/ML toggle updates text, zero console errors, responsive layout).

---

## 11. Verification Checkpoints

| After Slice | Verify By | Fail Action |
|-------------|-----------|-------------|
| Slice 1 (Scaffold + DB + Seed) | `npx prisma db push && npx tsx prisma/seed.ts` succeeds; `GET /api/health` returns `200` | Fix schema/seed before building features |
| Slice 2 (Home UI + Ashtamudi Assets + i18n) | Visual check of Home Page against reference mockup + EN/ML toggle switches cleanly | Adjust layout/contrast before adding forms |
| Slice 3 (Register + Track + PII Check) | Integration test `register -> track` passes & asserts zero PII leaked; UI form creates real DB row | Fix validation/sanitization before workflow |
| Slice 4 (Interactive GIS Map) | Newly created complaint immediately appears as a pin on Ashtamudi Lake map with working filters | Fix GeoJSON mapping or Leaflet sizing |
| Slice 5 (Auth + AWMU Admin Triage) | Admin login, assign to KSPCB, and reject flows pass API integration test + update UI live | Fix RBAC or state transition rules |
| Slice 6 (Dept Inspection + ATR + Review Loop) | Full lifecycle test (`Submit -> Assign -> Inspect -> ATR -> Send Back -> Re-ATR -> Accept & Close -> Feedback`) passes | Root-cause state machine before adding charts |
| Slice 7 (Dashboard Analytics + Info Pages) | Dashboard KPIs match SQL counts; every top-nav link renders cleanly; full test suite passes | Fix broken routes or aggregation mismatches |

---

## 12. Acceptance Criteria (Demo Readiness Checklist)

- [ ] Home page visually mirrors the uploaded AWMU reference mockup with high-resolution Ashtamudi Lake hero & about photography.
- [ ] `English | മലയാളം` language switcher works smoothly across header, hero, action cards, and core citizen forms.
- [ ] A citizen can submit a complaint with map coordinates, category, priority, and photo upload and immediately receive a unique tracking number (`AWMU-2026-NNNNN`).
- [ ] Entering that tracking number on **Track Complaint** shows the complete chronological timeline without exposing complainant phone/email or internal admin notes.
- [ ] **View on Map** renders Ashtamudi Lake with color-coded complaint pins, category/status filters, and satellite view toggle.
- [ ] **Employee Login** supports 1-click demo role access for both **AWMU Admin** and **Department Officer (KSPCB / KMC)**.
- [ ] AWMU Admin can view KPIs/charts, verify/reject complaints, assign to a department, review submitted ATRs, and accept/close or send back.
- [ ] Department Officer can view assigned complaints, submit a Field Inspection (with explicit `Verified Environmental Violation` toggle), and file an Action-Taken Report with evidence.
- [ ] Every top-navigation link in the blue bar leads to a meaningful, clean government page (zero 404s or empty placeholders).
- [ ] Automated unit + end-to-end API integration test suite passes 100% cleanly.

---

## 13. Task Breakdown (Vertical Tracer-Bullet Slices)

### Dependency Graph

```text
Task 1 (Scaffold, Schema, Seed & Health)
   │
   ├──> Task 2 (Home Portal UI, Ashtamudi Photos & EN/ML Toggle)
   │
   └──> Task 3 (Tracer Bullet: Register Complaint + Upload + Public Track + API Test)
           │
           ├──> Task 4 (Interactive GIS Wetland Map + Live Pins + Filters)
           │
           └──> Task 5 (Auth/RBAC + AWMU Admin Portal: Queue, Verify/Reject & Assign)
                   │
                   └──> Task 6 (Department Portal: Field Inspection, ATR & AWMU Close/Send-Back Loop)
                           │
                           └──> Task 7 (Admin Analytics Dashboard, Seeded Info/Nav Pages & Final Demo Polish)
```

### Task 1: Project scaffold, Prisma schema, Kollam seed data & test harness
- **Delivers:** Working `server/` (Express + TS + Prisma/SQLite) and `client/` (React + Vite + Tailwind + Leaflet) workspaces, full relational schema, Kollam/Ashtamudi seed script (5 departments, 4 demo officers, 12 realistic complaints across statuses/zones, 5 notices), and Vitest/Supertest harness.
- **Files:** `server/package.json`, `server/prisma/schema.prisma`, `server/prisma/seed.ts`, `server/src/app.ts`, `server/src/index.ts`, `client/package.json`, `client/vite.config.ts`
- **Blocked by:** none
- **Agent:** builder
- **Verify:** `npm run db:reset` seeds cleanly and `npm test` runs health check green.

### Task 2: Reference-faithful Home Page, Ashtamudi Lake photography & EN/ML toggle
- **Delivers:** Persistent government shell (`GovHeader`, `GovNavBar`, `GovFooter`), downloaded high-res Ashtamudi Lake photos, Hero banner with the 3 elevated action cards, `About Ashtamudi Lake` + `Latest Updates` cards (wired to `GET /api/reports/notices`), and live `English | മലയാളം` switching.
- **Files:** `client/public/images/*`, `client/src/i18n/*`, `client/src/components/layout/*`, `client/src/pages/HomePage.tsx`, `server/src/modules/reports/reports.routes.ts`
- **Blocked by:** Task 1
- **Agent:** builder
- **Verify:** Visual verification of Home Page against reference mockup in browser; toggling `മലയാളം` updates nav, hero, and cards cleanly.

### Task 3: Tracer bullet — Register Complaint (with map pin & upload) + Public Tracking
- **Delivers:** Complete citizen grievance journey end-to-end: Zod-validated `POST /api/complaints` with Multer evidence upload, sequential `AWMU-2026-NNNNN` tracking generator, sanitized `GET /api/complaints/track/:trackingNumber`, citizen UI forms (`RegisterComplaintPage`, `TrackComplaintPage`, `StatusTimeline`), and integration test asserting zero PII leakage.
- **Files:** `server/src/modules/complaints/*`, `server/src/middleware/upload.ts`, `client/src/pages/RegisterComplaintPage.tsx`, `client/src/pages/TrackComplaintPage.tsx`, `client/src/components/map/AshtamudiMap.tsx`, `server/src/tests/grievance-flow.test.ts`
- **Blocked by:** Task 1
- **Agent:** builder
- **Verify:** `npm test -- grievance-flow` passes register+track+PII assertions; submitting via UI displays receipt and tracks live.

### Task 4: Interactive Ashtamudi Wetland Map (`/map`)
- **Delivers:** Full-screen Leaflet GIS portal backed by `GET /api/reports/public-map`, displaying color-coded complaint pins around Ashtamudi Lake, category/status/local-body filters, street/satellite toggle, and click popups with direct link to Track Complaint.
- **Files:** `server/src/modules/reports/reports.service.ts`, `client/src/pages/WetlandMapPage.tsx`, `client/src/components/map/AshtamudiMap.tsx`
- **Blocked by:** Task 3
- **Agent:** builder
- **Verify:** Submitting a new complaint on `/register` immediately appears on `/map` and filters correctly.

### Task 5: Employee Authentication (RBAC) & AWMU Admin Triage Portal
- **Delivers:** JWT auth + RBAC middleware, `EmployeeLoginPage` with 1-click Demo Role selector, `WorkflowService` with strict state transition guards (`workflow.rules.ts`), and `AdminDashboardPage` complaint queue where AWMU Secretariat inspects full evidence, verifies/rejects with remarks, and assigns complaints to Kollam departments.
- **Files:** `server/src/modules/auth/*`, `server/src/modules/workflow/*`, `server/src/middleware/auth.ts`, `server/src/tests/workflow.rules.test.ts`, `client/src/pages/EmployeeLoginPage.tsx`, `client/src/pages/AdminDashboardPage.tsx`
- **Blocked by:** Task 3
- **Agent:** builder
- **Verify:** `npm test` passes workflow rule unit tests + RBAC + assign integration test.

### Task 6: Department Portal — Field Inspection, ATR Submission & AWMU Close/Send-Back Loop + Citizen Feedback
- **Delivers:** `DepartmentPortalPage` where assigned officers record Field Inspections (with `violationVerified` flag & photo evidence) and submit Action-Taken Reports; AWMU Admin reviews ATR (`ACCEPTED` → `CLOSED` or `SENT_BACK` → `ACTION_IN_PROGRESS`); citizens submit post-resolution feedback.
- **Files:** `server/src/modules/inspections/*`, `client/src/pages/DepartmentPortalPage.tsx`, `client/src/pages/AdminDashboardPage.tsx`, `client/src/pages/TrackComplaintPage.tsx`, `server/src/tests/grievance-flow.test.ts`
- **Blocked by:** Task 5
- **Agent:** builder
- **Verify:** Full 11-step lifecycle integration test passes end-to-end.

### Task 7: Executive Analytics Dashboard, Remaining Nav Info Pages & Demo Hardening
- **Delivers:** SQL-aggregated `/api/reports/dashboard` charts (category, department, status, SLA overdue, verified violations), clean seeded pages for all remaining nav links (`About AWMU`, `Members & Nodal Officers`, `IMP & AOP`, `Notifications`, `Meeting Proceedings`, `Conservation Activities`, `Reports` with water-quality pH/DO/BOD snapshot, `Citizen Information`), and final full-flow browser verification.
- **Files:** `server/src/modules/reports/reports.service.ts`, `client/src/pages/AdminDashboardPage.tsx`, `client/src/pages/InfoPortalPage.tsx`
- **Blocked by:** Task 2, Task 4, Task 6
- **Agent:** runner / builder
- **Verify:** Full test suite passes; zero 404 routes; full Collectorate demo walkthrough verified in browser.
