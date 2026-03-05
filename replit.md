# LEONI OPEX War Room - Menzel Hayet

## Overview
Professional Operation Excellence Management System for automotive wiring harness manufacturing at the LEONI Menzel Hayet plant. Dark industrial UI with 9 modules covering the full OPEX management lifecycle.

## Architecture
- **Frontend**: React + TypeScript + Tailwind CSS + shadcn/ui + Recharts
- **Backend**: Express.js (minimal - primarily serves frontend)
- **Storage**: localStorage for all data persistence (no database for MVP)
- **Routing**: wouter for client-side routing
- **i18n**: French (fr) and Arabic (ar) with RTL support

## Modules
1. **War Room** (`/`) - SQDCM cockpit dashboard with gauges, KPI overview, charts
2. **KPI Studio** (`/kpi`) - KPI data entry, charts, radar analysis
3. **Abnormality & Actions** (`/abnormality`) - Abnormality tracking, corrective actions
4. **CI/Kaizen Hub** (`/ci`, `/ci/kaizen/:id`) - Digital Kaizen Card System with 4 tabs (Overview, Ideas, Board, Cards), full card editing with before/after photos, impact metrics, validation workflow, reward points/leaderboard, A4 print export
5. **VSM Studio** (`/vsm`) - Fully interactive VSM editor with 3 tabs (Poster/Current/Future). Poster tab: editable industrial VSM poster with drag-and-drop, inline editing, zoom, print/PDF. Current State tab: process step cards with automatic Lean waste detection (bottlenecks, excess WIP, low uptime, high scrap), visual waste indicators above steps, right-side AI Waste Detection Panel listing all detected wastes, and Lean Improvement Suggestions panel. Future State tab: click-to-edit step fields (C/T, operators, WIP, LT, PT), "Copy Current to Future" button, comparison summary bar showing Current vs Future delta for Lead Time, Process Time, and PCE ratio
6. **Project Portfolio** (`/portfolio`, `/portfolio/:id`) - Full OPEX CI project management with Overview/Projects tabs. Project detail has 3 tabs: Overview (team, financials, risks, actions, sustainment, governance export), WBS Structure (5-level hierarchy: project/phase/deliverable/task/sub-task, collapsible tree, drag-and-drop reorder, inline editing via double-click, full CRUD with modal forms, progress bars), Gantt Timeline (auto-generated from WBS hierarchy, interactive bars with drag-to-move and resize-to-change-duration, FS/SS/FF dependency links shown as dashed lines, day/week/month time scales, today marker, progress overlay on bars, parent aggregate markers)
7. **Report Center** (`/reports`) - Report generation and history
8. **File Sharing** (`/files`) - File upload, search, categorization
9. **Admin** (`/admin`) - Data management, export/import, system reset

## Key Files
- `shared/schema.ts` - All TypeScript types and constants
- `client/src/lib/translations.ts` - i18n (FR/AR)
- `client/src/lib/storage.ts` - localStorage wrapper
- `client/src/lib/initial-data.ts` - Seed data for demo
- `client/src/components/app-sidebar.tsx` - Navigation sidebar
- `client/src/pages/` - All 9 module pages
- `client/src/App.tsx` - Main app with routing

## Design
- Dark-only theme (near-black background, zinc text, blue-600 accent)
- Glass morphism panels (backdrop-blur, semi-transparent backgrounds)
- Industrial/manufacturing aesthetic
- SQDCM framework (Safety, Quality, Delivery, Cost, Morale)
- French by default with Arabic RTL toggle

## Data Persistence
All data stored in localStorage under keys prefixed with `leoni-`. No backend database required. Data can be exported/imported via Admin module as JSON.
