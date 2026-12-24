# Dawa-AI

**AI-assisted medicine discovery, pharmacy inventory management and public health demand intelligence.**

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748)

[Features](#features) · [Architecture](#architecture) · [Getting started](#getting-started) · [Safety](#safety-and-privacy)

## Overview

Dawa-AI connects citizens, local pharmacies and public health teams through a single platform. It helps people discover nearby medicine availability and affordable alternatives, helps pharmacies digitize stock records, and provides authorized officials with aggregated medicine demand signals.

Originally developed for the AI Kaushal 24-hour Hackathon 2026, the project focuses on Uttar Pradesh, India. It is a prototype under active development, not an official government service or a clinically validated medical device.

## Features

| Portal | Capabilities |
| --- | --- |
| Citizen | Medicine search, nearby pharmacy comparison, prescription OCR, composition-based alternative discovery, two-hour reservations, order tracking, scheme eligibility |
| Pharmacy | Invoice OCR and review, batch-level inventory, expiry tracking, order management, customer messaging, demand and restocking insights |
| Public health | Geographic demand visualization, shortage indicators, aggregate trend analysis and in-app advisories |

The interface supports English and Hindi, accessibility controls and responsive layouts.

## Architecture

```mermaid
flowchart TD
    C[Citizen portal] --> API[Next.js API routes]
    P[Pharmacy portal] --> API
    H[Public health portal] --> API
    API --> A[Session authentication and access control]
    API --> B[Business logic and validation]
    B --> G[Gemini OCR]
    B --> D[Prisma ORM]
    D --> DB[(PostgreSQL)]
```

| Layer | Technology |
| --- | --- |
| Application | Next.js 14, React 18, TypeScript |
| Styling | Tailwind CSS, Lucide |
| Database | PostgreSQL, Prisma |
| AI | Google Gemini multimodal OCR |
| Visualization | Leaflet, Recharts |
| Validation and testing | Zod, Node test runner, tsx |

## Getting started

### Prerequisites

- Node.js 20 and npm
- A dedicated PostgreSQL development database
- A Gemini API key for prescription and invoice OCR

### Installation

```bash
git clone https://github.com/skvinderr/Dawa-AI.git
cd Dawa-AI
npm ci
```

Create a local `.env` file using `.env.example` as a reference. Configure the following variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Independent random secret of at least 32 characters |
| `GEMINI_API_KEY` | Gemini OCR credentials |
| `ENABLE_DEMO` | Optional demo mode; use only with isolated non-production data |

Never commit credentials or real patient data.

Initialize an **empty development database**:

```bash
npx prisma db push
npx prisma generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Optional synthetic fixtures: run `npm run prisma:seed` only against a disposable development database.

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/citizen` | Citizen dashboard |
| `/search` | Medicine and pharmacy discovery |
| `/prescription` | Prescription upload and review |
| `/orders` | Reservations and messaging |
| `/schemes` | Healthcare scheme eligibility |
| `/shop/dashboard` | Pharmacy inventory and demand |
| `/shop/orders` | Pharmacy reservation management |
| `/shop/upload-bill` | Invoice extraction and review |
| `/admin/heatmap` | Authorized demand analytics |

## Repository structure

```text
app/             Next.js pages and API routes
components/      Shared interface components
lib/             Authentication, business logic and tests
locales/         English and Hindi translations
prisma/          Database schema and synthetic seed data
public/          Static assets and sample documents
scripts/         Reservation expiry maintenance
```

## Testing and deployment

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
npm start
```

Tests cover substitution rules, savings, scheme eligibility, demand analytics and reservation logic. Run the full build and database integration checks before deploying.

For existing deployments:

- Back up PostgreSQL and review the schema changes before applying them, including nullable `OrderItem.inventoryId` and the false default for `Store.isVerified`.
- Regenerate Prisma Client and configure `AUTH_SECRET`.
- Review existing pharmacy approvals and historical synthetic data. New pharmacies require manual licence and location verification.
- Schedule `npm run holds:expire` every minute with database access and tsx available. Reconcile legacy reservations whose original inventory batch is unknown. No scheduler is installed automatically.

## Safety and privacy

- OCR results require review; failed extraction does not generate sample medicines or invoices.
- Composition, strength and dosage-form matching does not establish clinical interchangeability. Consult a licensed pharmacist or physician before switching medicines.
- Narrow therapeutic index medicines have additional substitution safeguards.
- Demand signals are not diagnoses or confirmed outbreaks. Low-count area data is suppressed.
- Pharmacy access is scoped to authorized accounts; stock reservations use server-side validation.
- Production use requires further clinical, security, privacy and operational validation.

## Contributing

Open an [issue](https://github.com/skvinderr/Dawa-AI/issues) with a reproducible description or proposed improvement. Keep changes focused, include relevant tests, and never include credentials or identifiable patient information.

---

Built to make medicine access more transparent and pharmacy operations more efficient.
