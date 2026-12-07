# Plutus Intelligence Engine (PIE) — Complete Project Specification

## 1. Product Overview

**Name:** Plutus Intelligence Engine (PIE)
**Tagline:** "A scientific hiring brain for recruiters"
**Purpose:** AI-powered Hiring Intelligence System that goes beyond basic ATS/resume scoring to provide deep narrative insights, predictive hiring signals, and McKinsey-level decision support for recruiters.

**Core Differentiator:** PIE doesn't just score candidates — it runs 6 specialized intelligence engines, produces hiring classifications (Strong Hire / Hire / Risky Hire / Reject), predicts success probability, estimates ramp-up time, and generates targeted interview questions based on identified weaknesses.

---

## 2. Architecture & Role System

### Two-Tier Role Model

| Role | Access Level | Purpose |
|------|-------------|---------|
| **Super Admin** | Platform-wide | Manages the entire PIE platform: companies, admins, subscriptions, analytics, platform settings |
| **Admin** | Company-scoped | Hiring manager/recruiter: uploads JDs & CVs, runs analysis, views reports, compares candidates |

### Authentication Flow
1. User enters email + password on role-specific login page
2. System validates credentials
3. OTP verification (6-digit code) sent to email
4. On success → redirect to role-specific dashboard
5. Session persisted (JWT or equivalent)
6. 2FA is enforced for Super Admin, optional for Admin

### Routes Structure
```
/ → Landing page (public)
/admin/login → Admin login
/super-admin/login → Super Admin login

/admin → Admin Dashboard (protected, role=admin)
/admin/jobs → Job Descriptions management
/admin/analysis → CV Analysis workflow
/admin/reports → Intelligence Reports list
/admin/report/:id → Individual analysis report
/admin/compare → Candidate Comparison
/admin/candidates → All candidates table
/admin/subscription → Subscription plans
/admin/settings → Account settings

/super-admin → Super Admin Dashboard (protected, role=super_admin)
/super-admin/admins → Admin accounts management
/super-admin/companies → Company management
/super-admin/subscriptions → Subscription plans management
/super-admin/analytics → Platform analytics
/super-admin/settings → Platform settings
```

---

## 3. Database Schema Requirements

### Core Tables

#### `users`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | |
| email | TEXT (unique) | Login email |
| password_hash | TEXT | Hashed password |
| name | TEXT | Full name |
| role | ENUM('super_admin', 'admin') | User role |
| company_id | UUID (FK → companies) | NULL for super_admin |
| plan | TEXT | Current subscription plan |
| is_active | BOOLEAN | Account status |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

#### `companies`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | |
| name | TEXT | Company name |
| plan | ENUM('Starter', 'Professional', 'Enterprise') | Subscription tier |
| is_active | BOOLEAN | |
| cv_analyses_count | INTEGER | Total analyses performed |
| created_at | TIMESTAMP | |

#### `job_descriptions`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | |
| company_id | UUID (FK → companies) | |
| created_by | UUID (FK → users) | Admin who created it |
| title | TEXT | Job title (e.g., "Sr. React Developer") |
| department | TEXT | e.g., Engineering, Product, Data |
| skills | TEXT | Comma-separated required skills |
| experience_level | TEXT | e.g., "Senior (5-8 yrs)" |
| employment_type | TEXT | Full-Time, Part-Time, Contract, Freelance |
| location | TEXT | e.g., "Bangalore / Remote" |
| description | TEXT | Role description |
| responsibilities | TEXT | Key responsibilities (bullet points) |
| qualifications | TEXT | Required qualifications (bullet points) |
| status | ENUM('Active', 'Draft', 'Closed') | |
| source_file_url | TEXT | Original uploaded JD file (if any) |
| candidates_count | INTEGER | Number of candidates analyzed against this JD |
| created_at | TIMESTAMP | |

#### `candidates`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | |
| company_id | UUID (FK → companies) | |
| name | TEXT | Candidate name |
| email | TEXT | Candidate email |
| cv_file_url | TEXT | Uploaded CV file path |
| created_at | TIMESTAMP | |

#### `analyses`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | |
| candidate_id | UUID (FK → candidates) | |
| jd_id | UUID (FK → job_descriptions) | |
| company_id | UUID (FK → companies) | |
| analyzed_by | UUID (FK → users) | Admin who ran analysis |
| overall_score | INTEGER (0-100) | Composite score |
| overall_confidence | INTEGER (0-100) | AI confidence level |
| status | ENUM('pending', 'processing', 'completed', 'failed') | |
| created_at | TIMESTAMP | |

#### `analysis_results` (JSON-heavy, stores engine outputs)
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | |
| analysis_id | UUID (FK → analyses) | |
| skill_intelligence | JSONB | See Engine Schema below |
| authenticity | JSONB | |
| risk_prediction | JSONB | |
| negotiation | JSONB | |
| market_intelligence | JSONB | |
| role_compatibility | JSONB | |
| hiring_decision | JSONB | |
| recruiter_insights | JSONB | |

#### `subscriptions`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | |
| company_id | UUID (FK → companies) | |
| plan | ENUM('Starter', 'Professional', 'Enterprise') | |
| price_monthly | DECIMAL | $49 / $149 / $499 |
| cv_analyses_limit | INTEGER | 50 / 500 / unlimited (-1) |
| jd_limit | INTEGER | 5 / unlimited / unlimited |
| features | JSONB | Feature flags |
| status | ENUM('active', 'trial', 'expired', 'cancelled') | |
| started_at | TIMESTAMP | |
| expires_at | TIMESTAMP | |

---

## 4. The 6 Intelligence Engines (AI Core)

This is the heart of PIE. Each engine analyzes the CV against the JD and produces structured output.

### Engine 1: Skill Intelligence
**Input:** CV text + JD requirements
**Output:**
```json
{
  "score": 88,
  "confidence": 91,
  "verdict": "Expert-level frontend with strong system design signals",
  "details": ["Deep React internals knowledge...", "Performance optimization patterns..."],
  "skills": [
    {
      "name": "React",
      "level": "Beginner | Intermediate | Advanced | Expert",
      "depth": 95,
      "evidence": "Built custom reconciler, advanced patterns in 3 production apps"
    }
  ],
  "hiddenStrengths": ["Strong architecture thinking...", "Cross-team collaboration..."],
  "missingCritical": ["No evidence of accessibility expertise", "Limited CI/CD exposure"]
}
```
**AI Task:** Evaluate each skill mentioned in CV against JD requirements. Assess depth (not just presence), find evidence in work history, identify hidden strengths not explicitly claimed, and flag critical gaps.

### Engine 2: Authenticity Engine
**Input:** CV text, cross-referenced with any available public data
**Output:**
```json
{
  "score": 82,
  "confidence": 85,
  "verdict": "Largely authentic with minor embellishments detected",
  "truthfulness": 84,
  "suspiciousFlags": [
    {
      "section": "Experience - TechCorp",
      "issue": "Claims 'led a team of 15' but LinkedIn shows team of 8",
      "severity": "Low | Medium | High"
    }
  ],
  "patterns": [
    "Consistent narrative across resume, LinkedIn, and GitHub",
    "Minor skill-name stuffing in tools section"
  ],
  "details": ["Project ownership claims verified...", "Timeline consistency..."]
}
```
**AI Task:** Detect resume padding, inflated claims, inconsistent timelines, keyword stuffing, and unverifiable claims. Cross-reference scale claims with company size/industry norms.

### Engine 3: Risk Prediction
**Input:** CV career history, role transitions, tenure patterns
**Output:**
```json
{
  "score": 90,
  "confidence": 87,
  "verdict": "Low risk — stable career trajectory with clear growth pattern",
  "joiningRisk": 15,
  "earlyAttrition": 12,
  "offerDrop": 18,
  "careerInstability": 8,
  "culturalMismatch": 20,
  "signals": [
    "Currently in notice period — high joining intent",
    "Relocating for this role — slight attrition risk"
  ],
  "details": ["Average tenure of 2.8 years...", "Each transition shows clear career progression"]
}
```
**AI Task:** Predict 5 risk dimensions based on career patterns, tenure history, transition reasons, and role-to-role alignment. Higher score = LOWER risk (safer).

### Engine 4: Negotiation Intelligence
**Input:** CV (experience level, current role, location), JD (offered compensation range)
**Output:**
```json
{
  "score": 78,
  "confidence": 80,
  "verdict": "Moderate negotiation complexity — candidate is slightly underpaid",
  "acceptanceProbability": 75,
  "counterOfferChance": 25,
  "expectedRange": { "min": 2800000, "max": 3500000, "currency": "INR" },
  "compensationAlignment": "Underpaid | Market-Aligned | Overpaid",
  "insights": [
    "Candidate is motivated by role challenge over compensation",
    "Stock options or ESOPs would significantly increase acceptance"
  ],
  "details": ["Current CTC is 15% below market median..."]
}
```
**AI Task:** Estimate salary expectations, counter-offer probability, and acceptance likelihood. Provide tactical negotiation advice.

### Engine 5: Market Intelligence
**Input:** JD role requirements, candidate profile, market data
**Output:**
```json
{
  "score": 85,
  "confidence": 82,
  "verdict": "Highly competitive talent market — act fast",
  "talentScarcity": 78,
  "replacementDifficulty": 82,
  "hiringCompetition": 85,
  "demandTrend": "Rising | Stable | Declining",
  "insights": [
    "React + TypeScript + System Design combination is rare",
    "Compensation expectations rising 15% YoY"
  ],
  "details": ["Sr. React developers with system design skills are in top 10% demand"]
}
```
**AI Task:** Assess how hard it would be to find an equivalent candidate. Analyze talent scarcity, competition, and market trends for the specific skill combination.

### Engine 6: Role Compatibility
**Input:** CV work style signals, JD role expectations
**Output:**
```json
{
  "score": 85,
  "confidence": 86,
  "verdict": "Strong Builder-IC profile with emerging architect capabilities",
  "profileType": "Builder-IC with Architect Potential",
  "builderVsMaintainer": 82,
  "executionVsArchitect": 65,
  "startupVsCorporate": 70,
  "icVsManager": 75,
  "ownershipCapacity": 88,
  "learningAgility": 85,
  "transitionSuccess": 80,
  "details": [
    "Natural builder — thrives in greenfield projects",
    "IC track preferred but shows management potential"
  ]
}
```
**AI Task:** Classify candidate persona on multiple axes. Predict how well they'd fit the specific role's working environment. All values are 0-100 sliders.

---

## 5. Hiring Decision Output

After all 6 engines run, PIE produces a final hiring decision:

```json
{
  "classification": "Strong Hire | Hire | Risky Hire | Reject",
  "successProbability": 85,
  "performanceBand": "Top 10% | Top 25% | Average | Below Average",
  "rampUpWeeks": 4,
  "retentionProbability": 78,
  "narrative": "Ankit represents a high-conviction hire... [2-3 paragraph executive summary]",
  "keyReasons": [
    "Expert-level React skills with production-scale evidence",
    "Strong ownership and builder mentality",
    "Low career risk with stable progression",
    "Market scarcity makes this profile high-value"
  ]
}
```

---

## 6. Recruiter Insights Output

Actionable intelligence for the interviewer:

```json
{
  "probeInInterview": [
    "Verify the team size claims at TechCorp",
    "Probe accessibility knowledge — critical gap"
  ],
  "hiddenRedFlags": [
    "Relocation dependency — could become attrition risk",
    "No accessibility expertise"
  ],
  "strengthsToBetOn": [
    "Architecture instinct — will elevate team's code quality",
    "Mentoring ability — can accelerate junior growth"
  ],
  "hiringStrategy": "Fast-track to final round. Prepare competitive offer with equity...",
  "interviewQuestions": [
    {
      "question": "Walk me through a time you had to refactor a major system...",
      "why": "Tests architectural thinking and ownership depth",
      "probes": "Follow up on stakeholder pushback and measuring success"
    }
  ]
}
```

---

## 7. Feature Details by Role

### Admin Features

#### 7.1 Dashboard
- **Stats cards:** JDs Uploaded, CVs Analyzed, Avg. Hiring Score, Credits Remaining (with change indicators)
- **Quick action:** "Start New Analysis" CTA → navigates to /admin/analysis
- **Recent analyses table:** Candidate name, JD, Score (color-coded), Decision badge, Success %, Date → click to open full report

#### 7.2 Job Descriptions (`/admin/jobs`)
- **List view:** All JDs with title, department, skills, candidate count, status badge (Active/Draft/Closed)
- **Search:** Filter by title, department, or skills
- **Add JD Dialog:**
  - File upload (PDF/DOC/DOCX/TXT) → AI extracts and auto-fills all form fields
  - Manual form: Title*, Department* (dropdown), Experience Level (dropdown), Employment Type (dropdown), Location, Required Skills, Description, Key Responsibilities (textarea), Qualifications (textarea)
- **Status toggle:** Click status badge to toggle Active↔Closed

#### 7.3 CV Analysis Workflow (`/admin/analysis`)
- **3-step wizard:**
  1. **Select JD** — Dropdown of all active JDs (shows title + department)
  2. **Upload CV** — File picker (PDF/DOC/DOCX, max 10MB) with drag-drop zone, shows file name + size after upload
  3. **Analyze** — Button triggers all 6 engines, shows progress with engine names animating
- After analysis completes → redirect to `/admin/report/:id`

#### 7.4 Intelligence Reports (`/admin/reports`)
- **List of all completed analyses** with:
  - Candidate name + hiring classification badge + confidence badge
  - JD title + date
  - Overall score (color-coded: ≥80 green, ≥65 blue, <65 red)
  - 6 engine score bars (mini progress bars)
  - Decision summary: Success %, Performance band, Ramp-up, Retention %

#### 7.5 Individual Analysis Report (`/admin/report/:id`)
- **Header:** Candidate name, classification badge, confidence badge, JD title, date, Export button
- **Decision Banner:** Classification, narrative summary (2-3 paragraphs), 4 key metrics (Success %, Performance Band, Ramp-Up weeks, Retention %)
- **Tab-based engine navigation** (horizontal scrolling pills):
  - **Overview:** Radar chart (6 axes) + 6 gauge charts + key decision factors
  - **Skills:** Depth bars per skill (with level badge), hidden strengths list, missing critical list, evidence cards
  - **Authenticity:** Truthfulness gauge, suspicious flags (severity-tagged), pattern analysis
  - **Risk:** 5 risk meters (Joining, Attrition, Offer Drop, Instability, Cultural), risk signals list
  - **Negotiation:** Acceptance/Counter-offer gauges, salary range display, compensation alignment badge, tactical insights
  - **Market:** Scarcity/Difficulty/Competition gauges, demand trend badge, market insights
  - **Role Fit:** Profile type label, 4 slider axes (Builder↔Maintainer, Execution↔Architect, Startup↔Corporate, IC↔Manager), ownership/agility/transition scores
  - **Recruiter:** Interview probe points, hidden red flags, strengths to bet on, hiring strategy narrative, generated interview questions (with "why" and "probes")

#### 7.6 Candidate Comparison (`/admin/compare`)
- **Candidate selector:** Searchable panel, select up to 4 candidates, selection chips with color coding
- **Radar chart:** Overlayed comparison of all selected candidates across 6 engine axes
- **Side-by-side cards:** Each candidate shows score, classification, all 6 engine scores as progress bars, decision metrics
- **Decision summary table:** Metrics comparison (Overall, Classification, Success %, Performance, Ramp-Up, Retention %, Truthfulness)

#### 7.7 Candidates List (`/admin/candidates`)
- **Table:** Candidate name + email, Role (JD), Score (color-coded), Decision badge, Success %, Authenticity %
- **Search:** Filter by name
- **Click row** → opens full report

#### 7.8 Subscription (`/admin/subscription`)
- **3 plan cards:** Starter ($49/mo), Professional ($149/mo), Enterprise ($499/mo)
- Each shows: price, feature list, select button
- "Most Popular" badge on Professional

#### 7.9 Settings (`/admin/settings`)
- **Profile:** Name, Email (readonly), Company
- **Notifications:** Email notifications, Analysis complete alerts, Weekly reports (toggle switches)
- **Security:** 2FA status, Change password

### Super Admin Features

#### 7.10 Dashboard (`/super-admin`)
- **Stats:** Total Admins, Active Companies, Revenue (MRR), CV Analyses (with % change)
- **Recent Admins table:** Name, Company, Plan, Status

#### 7.11 Admins Management (`/super-admin/admins`)
- **Table:** Admin name + email, Company, Plan, Analyses count, Status badge
- **Search:** Filter by name, email, company
- **Add Admin dialog:** Name, Email, Company
- **Actions:** Toggle status (Active↔Expired), Remove admin

#### 7.12 Companies Management (`/super-admin/companies`)
- **Card grid:** Company name, Active/Inactive status, Plan, Admin count, Analysis count
- **Search:** Filter by name
- **Add Company dialog:** Company name
- **Toggle active status**

#### 7.13 Subscriptions (`/super-admin/subscriptions`)
- Same plan view as admin but from management perspective

#### 7.14 Analytics (`/super-admin/analytics`)
- **4 charts:**
  - Monthly Revenue (Area chart)
  - User Growth (Area chart)
  - CV Analyses Trend (Bar chart)
  - Platform Performance (Progress bars: Uptime, Avg Response, AI Accuracy, User Satisfaction)

#### 7.15 Settings (`/super-admin/settings`)
- **General:** Platform name
- **Notifications:** New admin registrations, Billing alerts, Security events (toggles)
- **Security:** 2FA enforcement status
- **API Configuration:** API key display + copy

---

## 8. Subscription Plans

| Feature | Starter ($49/mo) | Professional ($149/mo) | Enterprise ($499/mo) |
|---------|-------------------|----------------------|---------------------|
| CV analyses/month | 50 | 500 | Unlimited |
| Active JDs | 5 | Unlimited | Unlimited |
| Intelligence engines | Basic score only | All 6 engines | All 6 engines |
| Analytics dashboard | ✗ | ✓ | ✓ |
| Authenticity & Risk | ✗ | ✓ | ✓ |
| Salary alignment | ✗ | ✓ | ✓ |
| API access | ✗ | ✗ | ✓ |
| Custom scoring models | ✗ | ✗ | ✓ |
| SSO & role management | ✗ | ✗ | ✓ |
| Support | Email | Priority | Dedicated manager + SLA |

---

## 9. API Endpoints Needed

### Auth
```
POST /auth/login          { email, password, role } → { sessionToken, requireOTP }
POST /auth/verify-otp     { sessionToken, otp } → { accessToken, user }
POST /auth/logout         { accessToken } → { success }
POST /auth/refresh        { refreshToken } → { accessToken }
```

### Admin APIs
```
GET    /api/jds                     → List JDs (company-scoped)
POST   /api/jds                     → Create JD (with optional file upload for extraction)
PATCH  /api/jds/:id                 → Update JD
DELETE /api/jds/:id                 → Delete JD
POST   /api/jds/:id/extract         → Upload JD file, AI extracts fields

POST   /api/analysis                → Start analysis { jd_id, cv_file } → { analysis_id }
GET    /api/analysis/:id            → Get analysis status & results
GET    /api/analysis/:id/report     → Get full report with all engine outputs

GET    /api/reports                  → List all completed analyses
GET    /api/reports/:id              → Get individual report

GET    /api/candidates               → List all candidates (company-scoped)
GET    /api/candidates/:id           → Get candidate details

GET    /api/compare?ids=c1,c2,c3    → Get comparison data for selected candidates

GET    /api/subscription             → Current plan details
POST   /api/subscription/change      → Change plan

GET    /api/settings                 → Get user settings
PATCH  /api/settings                 → Update settings
```

### Super Admin APIs
```
GET    /api/admin/users              → List all admins
POST   /api/admin/users              → Create admin
PATCH  /api/admin/users/:id          → Update admin (status, plan)
DELETE /api/admin/users/:id          → Remove admin

GET    /api/admin/companies          → List all companies
POST   /api/admin/companies          → Create company
PATCH  /api/admin/companies/:id      → Update company
DELETE /api/admin/companies/:id      → Remove company

GET    /api/admin/analytics          → Platform analytics data
GET    /api/admin/analytics/revenue  → Revenue data
GET    /api/admin/analytics/users    → User growth data
GET    /api/admin/analytics/usage    → Analysis usage data

GET    /api/admin/settings           → Platform settings
PATCH  /api/admin/settings           → Update platform settings
```

---

## 10. AI Integration Points

### 10.1 CV Analysis Pipeline
**Trigger:** `POST /api/analysis` with JD ID + CV file
**Process:**
1. Parse CV file (PDF/DOCX) → extract text
2. Fetch JD details from database
3. Run 6 engines in parallel (or sequence):
   - Each engine gets: `{ cv_text, jd_text, jd_requirements }`
   - Each engine returns: structured JSON (see Engine schemas above)
4. Compute overall score (weighted average of 6 engine scores)
5. Generate hiring decision (classification, narrative, key reasons)
6. Generate recruiter insights (interview questions, red flags, strategy)
7. Store all results in `analysis_results` table
8. Return completed analysis

### 10.2 JD File Extraction
**Trigger:** `POST /api/jds/:id/extract` with uploaded file
**Process:**
1. Parse file → extract text
2. AI extracts: title, department, skills, experience level, type, location, description, responsibilities, qualifications
3. Return structured fields for form auto-fill

### 10.3 AI Prompt Strategy
Each engine should have a dedicated system prompt that:
- Defines the engine's purpose and scoring criteria
- Specifies the exact JSON output schema
- Provides scoring rubrics (what constitutes 90+ vs 70 vs 50 vs below)
- Includes examples of good vs bad assessments
- Emphasizes evidence-based scoring (every score needs justification)

---

## 11. File Storage Requirements

| File Type | Source | Storage Path | Max Size |
|-----------|--------|-------------|----------|
| CV files | Admin upload | `/cvs/{company_id}/{candidate_id}/{filename}` | 10MB |
| JD files | Admin upload | `/jds/{company_id}/{jd_id}/{filename}` | 10MB |
| Report exports | Generated | `/reports/{company_id}/{analysis_id}/report.pdf` | — |

Supported formats: PDF, DOC, DOCX (CVs), PDF, DOC, DOCX, TXT (JDs)

---

## 12. Security Requirements

- **Row-Level Security (RLS):** Admins can only access their company's data
- **Super Admin:** Can access all data across companies
- **2FA:** Enforced for Super Admin, optional for Admin
- **API Keys:** Per-company API keys for Enterprise plan
- **Session Management:** JWT with refresh tokens, configurable expiry
- **Audit Log:** Track all analysis runs, admin actions, login events

---

## 13. Current Tech Stack (Frontend)

- React 19 + Vite + TypeScript
- Tailwind CSS 4 + tailwindcss-animate
- shadcn/ui (default style, slate base, CSS variables)
- React Router v6
- Recharts (charts)
- Lucide React (icons)
- Radix UI primitives
- React Hook Form + Zod (form validation)
- Sonner (toast notifications)
- TanStack React Query (data fetching)

---

## 14. Current State

The frontend is fully built with mock data. All pages, components, and workflows are functional with:
- Mock authentication (hardcoded demo users)
- Mock candidate data (3 candidates with complete engine outputs)
- Simulated analysis workflow (setTimeout-based)
- Client-side state management (useState, localStorage)

**What's needed from backend:**
1. Database setup with all tables
2. Authentication system (email/password + OTP)
3. File upload & storage (CVs, JDs)
4. AI pipeline for 6 intelligence engines
5. JD file extraction AI
6. API endpoints for all CRUD operations
7. RLS policies for multi-tenant data isolation
8. Subscription management & usage tracking
