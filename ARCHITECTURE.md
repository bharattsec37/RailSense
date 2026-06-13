# RailSense — Architecture Documentation

## System Overview

RailSense is a distributed, edge-first railway track health intelligence platform. The system operates across three layers: Edge (sensor nodes), Backend (cloud/server), and Frontend (web dashboard).

```
╔══════════════════════════════════════════════════════════════════════════════╗
║                         RAILSENSE PLATFORM ARCHITECTURE                      ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  ┌─────────────────────────────────────────────────────────────────────┐    ║
║  │                        EDGE LAYER                                   │    ║
║  │                                                                     │    ║
║  │  ┌──────────────────────┐   ┌──────────────────────┐               │    ║
║  │  │   Sensor Node A      │   │   Sensor Node B      │    ...×20     │    ║
║  │  │  ┌────────────────┐  │   │  ┌────────────────┐  │               │    ║
║  │  │  │  ESP32-S3 MCU  │  │   │  │  ESP32-S3 MCU  │  │               │    ║
║  │  │  │  TinyML Model  │  │   │  │  TinyML Model  │  │               │    ║
║  │  │  │  6-Axis IMU    │  │   │  │  6-Axis IMU    │  │               │    ║
║  │  │  │  Thermal Sensor│  │   │  │  Thermal Sensor│  │               │    ║
║  │  │  │  Acoustic Sensor│  │  │  │  Acoustic Sensor│  │               │    ║
║  │  │  │  Strain Gauge  │  │   │  │  Strain Gauge  │  │               │    ║
║  │  │  │  GPS Module    │  │   │  │  GPS Module    │  │               │    ║
║  │  │  │  LoRa Module   │  │   │  │  LoRa Module   │  │               │    ║
║  │  │  └────────────────┘  │   │  └────────────────┘  │               │    ║
║  │  └──────────────────────┘   └──────────────────────┘               │    ║
║  │                   │  LoRa 865MHz                │                   │    ║
║  └───────────────────┼─────────────────────────────┼───────────────────┘    ║
║                      ▼                             ▼                         ║
║  ┌─────────────────────────────────────────────────────────────────────┐    ║
║  │                      GATEWAY LAYER                                  │    ║
║  │                                                                     │    ║
║  │          ┌────────────────────────────────────────┐                 │    ║
║  │          │         LoRa Gateway (Station)          │                 │    ║
║  │          │    Raspberry Pi / LoRaWAN Server        │                 │    ║
║  │          │    Decodes LoRa packets → MQTT          │                 │    ║
║  │          └──────────────────┬─────────────────────┘                 │    ║
║  └─────────────────────────────┼───────────────────────────────────────┘    ║
║                                │ MQTT / HTTPS                                ║
║  ┌─────────────────────────────▼───────────────────────────────────────┐    ║
║  │                      BACKEND LAYER                                  │    ║
║  │                                                                     │    ║
║  │  ┌─────────────┐  ┌──────────────┐  ┌───────────┐  ┌────────────┐ │    ║
║  │  │  FastAPI    │  │  MQTT Broker │  │  Redis    │  │ PostgreSQL │ │    ║
║  │  │  REST API   │  │  (Mosquitto) │  │  Cache    │  │ TimescaleDB│ │    ║
║  │  │  WebSocket  │  │              │  │           │  │            │ │    ║
║  │  └──────┬──────┘  └──────┬───────┘  └───────────┘  └────────────┘ │    ║
║  │         │                │                                          │    ║
║  │         └────────────────┘  (MQTT consumer → DB writer → WS push)  │    ║
║  └───────────────────────────────┬─────────────────────────────────────┘    ║
║                                  │ WebSocket / REST API                      ║
║  ┌───────────────────────────────▼─────────────────────────────────────┐    ║
║  │                     FRONTEND LAYER                                  │    ║
║  │                                                                     │    ║
║  │  React 18 + Vite + TypeScript + Tailwind CSS                        │    ║
║  │                                                                     │    ║
║  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐  │    ║
║  │  │Dashboard │ │Live Map  │ │  Alerts  │ │Incidents │ │   AI    │  │    ║
║  │  │          │ │ Leaflet  │ │  Center  │ │ Kanban   │ │Explain. │  │    ║
║  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └─────────┘  │    ║
║  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐              │    ║
║  │  │Analytics │ │Emergency │ │  Nodes   │ │  Demo    │              │    ║
║  │  │ Recharts │ │   Ops    │ │  Mgmt    │ │   Mode   │              │    ║
║  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘              │    ║
║  └─────────────────────────────────────────────────────────────────────┘    ║
╚══════════════════════════════════════════════════════════════════════════════╝
```

---

## Layer 1 — Edge (Sensor Node)

### Hardware
| Component | Specification |
|-----------|---------------|
| Microcontroller | ESP32-S3 (240 MHz dual-core, 512 KB SRAM) |
| IMU | MPU-6050 / LSM6DS3 (6-axis, ±16g) |
| Thermal | MLX90614 IR Non-contact (−40°C to +125°C) |
| Acoustic | ADMP401 MEMS Microphone (58 dBSPL sensitivity) |
| Strain | HX711 + Foil Strain Gauge (0–1000 μm/m) |
| GPS | u-blox NEO-M8N (2.5m CEP) |
| LoRa | SX1276 (865 MHz, +20 dBm, −148 dBm sensitivity) |
| Power | LiPo 3.7V 5000mAh + Solar Panel 6V/2W |

### TinyML Inference Pipeline

```
Raw Sensor Data
      │
      ▼
┌─────────────────────────────────┐
│  Preprocessing                  │
│  - IMU: 512-sample FFT window   │
│  - Thermal: Moving average 10s  │
│  - Acoustic: RMS + peak detect  │
│  - Strain: Delta calculation    │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│  Feature Extraction             │
│  - FFT dominant frequency       │
│  - Peak-to-peak amplitude       │
│  - Spectral entropy             │
│  - Temperature gradient         │
│  - Acoustic signature hash      │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│  TinyML Model (TFLite INT8)     │
│  - 3-layer dense NN             │
│  - Input: 24 features           │
│  - Output: 7 fault classes      │
│  - Model size: 48 KB            │
│  - Inference time: 12–48 ms     │
└─────────────┬───────────────────┘
              │
              ▼
┌─────────────────────────────────┐
│  Decision Agent                 │
│  - Confidence threshold check   │
│  - Multi-sensor correlation     │
│  - Alert severity classification│
│  - LoRa packet construction     │
└─────────────────────────────────┘
```

### Alert Severity Classification

| Level | Trigger Condition | LoRa Priority | Action |
|-------|------------------|---------------|--------|
| Watch (🟢) | Single sensor anomaly, confidence 50–70% | Normal | Log + Monitor |
| Caution (🟡) | 2+ sensors anomalous, confidence 70–90% | High | Notify + Inspect |
| Stop Train (🔴) | Critical fault, confidence >90% | Emergency | Halt trains |

---

## Layer 2 — Gateway

### LoRa Protocol
- **Frequency**: 865–867 MHz (India TRAI compliant)
- **Spreading Factor**: SF7–SF12 (adaptive)
- **Bandwidth**: 125 kHz
- **Coding Rate**: 4/5
- **Range**: Up to 15 km (open field), 3–5 km (urban)
- **Packet format**: JSON payload, AES-128 encrypted

### Packet Structure
```json
{
  "node_id": "NODE-001",
  "timestamp": 1718256000,
  "gps": { "lat": 28.6139, "lng": 77.2090 },
  "severity": 2,
  "fault_type": 2,
  "confidence": 94,
  "readings": {
    "vib": 234,
    "temp": 875,
    "acoustic": 912,
    "strain": 167,
    "fft_peak": 124
  },
  "battery": 78,
  "signal": 82,
  "fw": "2.4.1"
}
```

---

## Layer 3 — Backend

### Technology Stack
| Component | Technology | Purpose |
|-----------|-----------|---------|
| API Server | FastAPI 0.110 | REST + WebSocket endpoints |
| MQTT Broker | Eclipse Mosquitto 2.0 | LoRa gateway message ingestion |
| Database | PostgreSQL 16 + TimescaleDB | Time-series sensor data |
| Cache | Redis 7 | Real-time alert pub/sub, session cache |
| Task Queue | Celery + Redis | Async alert processing, notifications |
| Auth | JWT (HS256) | Stateless token auth |

### Real-Time Event Flow

```
LoRa Gateway
    │  MQTT publish: railsense/nodes/{node_id}/data
    ▼
MQTT Broker (Mosquitto)
    │  railsense/# subscription
    ▼
FastAPI MQTT Consumer
    │
    ├─► PostgreSQL: INSERT sensor_readings
    │
    ├─► TinyML validation (secondary check)
    │
    ├─► Alert engine: severity classification
    │
    ├─► PostgreSQL: INSERT alerts
    │
    ├─► Redis PUBLISH: channel "alerts"
    │
    └─► WebSocket broadcast to all connected clients
              │
              ▼
         React Frontend (useWebSocket hook)
              │
              ▼
         Zustand store update → UI re-render
```

---

## Layer 4 — Frontend

### State Management Architecture

```
┌──────────────────────────────────────────────────────┐
│                  Zustand Stores                       │
│                                                       │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  │
│  │  appStore   │  │  authStore   │  │  (future)   │  │
│  │             │  │              │  │  mapStore   │  │
│  │  - nodes    │  │  - user      │  │  - viewport │  │
│  │  - alerts   │  │  - isAuth    │  │  - filters  │  │
│  │  - incidents│  │  - login()   │  │             │  │
│  │  - demoMode │  │  - logout()  │  │             │  │
│  │  - selected │  │              │  │             │  │
│  └─────────────┘  └──────────────┘  └─────────────┘  │
└──────────────────────────────────────────────────────┘
```

### Data Flow (Frontend)

```
WebSocket message received
        │
        ▼
useLiveAlertSimulator hook
        │
        ▼
pushLiveAlert() → Zustand appStore
        │
        ├─► Alert feed re-renders (AlertCenter)
        ├─► KPI cards update (Dashboard)
        ├─► Map marker updates (LiveMap)
        └─► TopBar alert badge updates
```

---

## Security Architecture

```
Client Request
     │
     ▼
HTTPS / WSS (TLS 1.3)
     │
     ▼
JWT Token Validation (FastAPI middleware)
     │
     ▼
Role-Based Access Control
     │
     ├── operator      → all operational endpoints
     ├── engineer      → nodes, incidents, AI
     ├── station_master → read-only, zone-filtered
     └── admin         → all endpoints + settings
```

---

## Deployment Architecture (Production)

```
Internet
    │
    ▼
Cloudflare (CDN + DDoS protection)
    │
    ├─► Static assets (React build) → Cloudflare Pages
    │
    └─► API requests → Load Balancer
              │
              ├─► FastAPI instance 1 (Docker)
              ├─► FastAPI instance 2 (Docker)
              │
              ├─► PostgreSQL (Primary + Replica)
              ├─► Redis Cluster
              └─► Mosquitto MQTT Broker
```

---

## Performance Targets

| Metric | Target | Current (Demo) |
|--------|--------|----------------|
| Alert latency (edge→dashboard) | < 2 seconds | ~30ms (simulated) |
| WebSocket throughput | 1000 concurrent clients | N/A (demo) |
| Database write rate | 100 readings/sec | Simulated |
| Map render (20 nodes) | < 100ms | ~60ms |
| Dashboard load time | < 1.5 seconds | ~1.2s |
| TinyML inference time | < 50ms on ESP32-S3 | 12–48ms |
