# RailSense

> **AI-Powered Railway Track Health Intelligence System**  
> Edge AI · TinyML · LoRa · Real-Time Dashboard · Indian Railways

---

## Overview

RailSense is an autonomous railway track monitoring platform that detects structural faults in real time using track-mounted sensor nodes running TinyML models. When anomalies are detected, an onboard AI decision agent classifies the fault severity and broadcasts emergency alerts through a LoRa network to a centralized web command center.

**Inspired by Japan's Shinkansen safety philosophy — brought to Indian Railways.**

---

## Live Demo

```
URL:  http://localhost:5173
```

| Role | Access | Best for showcasing |
|------|--------|---------------------|
| Control Room Operator | Full operational access | Alerts, Incidents, Emergency |
| Maintenance Engineer | Field + Node management | AI Explainability, Node health |
| Station Master | Zone-level read access | Map, zone alerts |
| System Administrator | Everything + Settings | Full platform tour |

---

## Quick Start

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/railsense.git
cd railsense

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at **http://localhost:5173**

### Production Build

```bash
npm run build
npm run preview
```

---

## Project Structure

```
railsense/
├── public/                    # Static assets
├── src/
│   ├── components/
│   │   └── layout/            # AppShell, Sidebar, TopBar
│   ├── hooks/                 # useLiveSimulator (WebSocket mock)
│   ├── pages/                 # 10 full page components
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── LiveMap.tsx
│   │   ├── AlertCenter.tsx
│   │   ├── IncidentManagement.tsx
│   │   ├── NodeManagement.tsx
│   │   ├── AIExplainability.tsx
│   │   ├── Analytics.tsx
│   │   ├── EmergencyOps.tsx
│   │   ├── DemoMode.tsx
│   │   └── Settings.tsx
│   ├── services/
│   │   └── mockData.ts        # Realistic mock data generator
│   ├── store/
│   │   ├── appStore.ts        # Zustand: nodes, alerts, incidents
│   │   └── authStore.ts       # Zustand: auth + role (persisted)
│   ├── types/                 # TypeScript type definitions
│   │   ├── alert.ts
│   │   ├── node.ts
│   │   ├── incident.ts
│   │   └── user.ts
│   ├── App.tsx                # Router + Protected routes
│   ├── main.tsx               # Entry point
│   └── index.css              # Global design system
├── ARCHITECTURE.md            # System architecture deep-dive
├── README.md                  # This file
├── system_design.md           # System design decisions
├── database_schema.md         # Full DB schema with ERD
├── frontend_structure.md      # Frontend component docs
├── backend_structure.md       # Backend API + service docs
└── package.json
```

---

## Features

### Command Center Dashboard
- Real-time KPI cards: Active Alerts, Nodes Online, Network Health, Incidents
- 7-day alert trend chart (Critical / Caution / Watch)
- Node status grid (20 nodes, color-coded by health)
- Live scrolling alert feed

### Live Railway Map
- Interactive Leaflet map centered on India
- 20 sensor node markers with pulsing status indicators
- Active fault alert overlays with severity rings
- Railway track route polylines
- Click-to-inspect node details (battery, signal, sensor readings)

### Real-Time Alert Center
- Filter by: Severity, Status, Zone
- Detailed alert modal with sensor readings
- AI Confidence score display
- Acknowledge / Resolve workflow

### AI Explainability Panel
- Sensor contribution analysis (which sensor triggered the alert)
- FFT vibration spectrum chart
- Multi-sensor radar correlation chart
- Waveform anomaly comparison (baseline vs current)
- AI recommendation with model metadata

### Incident Management
- Kanban board: New → Assigned → In Progress → Resolved
- Engineer assignment workflow
- Note/activity log timeline
- Priority classification (Low / Medium / High / Critical)

### Sensor Node Management
- Card grid for all 20 deployed nodes
- Battery level and LoRa signal progress bars
- Live sensor reading values
- Slide-in detail panel with full node info

### Historical Analytics
- 30-day alert history area chart
- Fault type distribution pie chart
- 24-hour network health trend
- Zone-wise node and alert comparison

### Emergency Operations
- 6 one-click emergency actions (double-confirm for safety)
- Real-time action log with timestamps
- Emergency contact directory
- Incident response protocol guide

### Demo Mode
- 6-step auto-playing guided demonstration
- Navigate between pages automatically
- Progress bar and step completion tracking
- Manual step navigation for presentations

---

## Technology Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18 | UI framework |
| Vite | 6 | Build tool |
| TypeScript | 5 | Type safety |
| Tailwind CSS | 4 | Utility-first styling |
| React Router | 6 | SPA navigation |
| Zustand | 5 | State management |
| React-Leaflet | 4 | Interactive maps |
| Recharts | 2 | Data visualization |
| Lucide React | latest | Icons |
| date-fns | 4 | Date formatting |

### Backend (Proposed)
| Technology | Purpose |
|-----------|---------|
| FastAPI | REST API + WebSocket server |
| PostgreSQL + TimescaleDB | Time-series sensor data |
| Redis | Real-time pub/sub + caching |
| MQTT (Mosquitto) | LoRa gateway message broker |
| Celery | Async task processing |
| JWT | Authentication |

### Edge (Hardware)
| Component | Specification |
|-----------|---------------|
| MCU | ESP32-S3 (TinyML inference) |
| IMU | 6-axis accelerometer/gyroscope |
| Communication | LoRa 865 MHz (India compliant) |
| AI Model | TFLite INT8, 48KB, <50ms inference |

---

## Fault Detection Capabilities

| Fault Type | Primary Sensor | Confidence Threshold |
|-----------|---------------|----------------------|
| Micro-Crack | Acoustic + IMU | >60% |
| Joint Fatigue | IMU + Strain | >65% |
| Thermal Buckling (Sun Kink) | Thermal + IMU | >70% |
| Structural Degradation | Strain + Acoustic | >65% |
| Abnormal Vibration | IMU (FFT) | >55% |
| Track Warping | IMU + Strain | >60% |
| Derailment Risk | All sensors | >85% |

---

## User Roles and Permissions

| Permission | Operator | Engineer | Station Master | Admin |
|-----------|----------|----------|----------------|-------|
| Dashboard | Yes | Yes | Yes | Yes |
| Live Map | Yes | Yes | Zone only | Yes |
| Alerts (full) | Yes | View | View | Yes |
| Incidents (manage) | Yes | Field ops | View | Yes |
| Node Management | View | Yes | View | Yes |
| AI Explainability | Yes | Yes | View | Yes |
| Analytics | Yes | Yes | Zone only | Yes |
| Emergency Ops | Yes | View | View | Yes |
| Settings | No | No | No | Yes |

---

## Demo Scenario (3 Minutes)

```
T+0:00   Login → Control Room Operator
         → Dashboard: 20 nodes online, live alert feed active

T+0:20   Demo Mode → Start Demo
         → Step 1: System overview with KPIs

T+0:40   Map page loads automatically
         → Node RS-KP-047 pulses RED on Delhi-Ambala corridor
         → "Thermal Buckling detected — 87.5 degrees C — Confidence 94.2%"

T+1:00   Alert Center
         → STOP TRAIN alert appears at top of feed
         → Click → Modal shows: Vibration 2.34g, Temp 87.5 degrees C

T+1:20   AI Explainability
         → Sensor contribution bars: Thermal 87%, IMU 78%
         → FFT spectrum shows anomaly at 12.4Hz
         → Recommendation: "Deploy emergency track cooling"

T+1:45   Incident Management
         → INC-1001 created, assigned to Track Team Alpha
         → Status moves: New → In Progress

T+2:10   Emergency Operations
         → Signal Stop issued (double-confirm)
         → Action log: "Signal Stop — Confirmed — 14:23:07"

T+2:40   Analytics
         → 30-day trend: fault type occurred 3x this month

T+3:00   Conclusion: Edge AI → LoRa → Alert → Decision → Action
```

---

## Indian Railways Context

- Network coverage: 64,000+ km of track
- Daily passengers: 23 million+
- Deployment target: High-risk sections first (mountain terrain, curves)
- Frequency band: 865-867 MHz (TRAI approved for IoT in India)
- Standards compliance: IEC 62267, IS 3920 (rail track standards)

---

## License

MIT License — Built for the RailSense Hackathon 2026

---

## Team

**RailSense** — Edge AI Railway Safety Platform
Built for Indian Railways and public safety.
