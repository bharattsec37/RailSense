# RailSense — Backend Structure

## Overview

The RailSense backend is a **FastAPI** application providing REST and WebSocket endpoints, an **MQTT consumer** for processing LoRa gateway messages, and a **Celery** worker for async alert processing and notifications.

> **Note**: This document describes the production backend architecture. The current hackathon MVP uses a simulated frontend-only version (no real backend). The interfaces defined here match exactly what the frontend expects, making the transition from mock to real backend seamless.

---

## Proposed Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                   # FastAPI app factory + lifecycle
│   ├── config.py                 # Settings (pydantic-settings)
│   ├── database.py               # SQLAlchemy engine + session factory
│   ├── dependencies.py           # Reusable FastAPI dependencies
│   │
│   ├── api/                      # REST API routers
│   │   ├── __init__.py
│   │   ├── auth.py               # POST /auth/login, POST /auth/refresh
│   │   ├── alerts.py             # GET/PATCH /alerts
│   │   ├── incidents.py          # CRUD /incidents
│   │   ├── nodes.py              # GET/PATCH /nodes
│   │   ├── analytics.py          # GET /analytics/*
│   │   ├── users.py              # CRUD /users (admin only)
│   │   └── settings.py           # GET/PATCH /settings (admin only)
│   │
│   ├── websocket/
│   │   ├── __init__.py
│   │   ├── manager.py            # ConnectionManager: broadcast, zone filter
│   │   └── events.py             # Event types and schemas
│   │
│   ├── mqtt/
│   │   ├── __init__.py
│   │   ├── client.py             # Paho MQTT client setup
│   │   ├── topics.py             # Topic constants and parsers
│   │   └── handlers.py           # Message handlers per topic
│   │
│   ├── models/                   # SQLAlchemy ORM models
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── node.py
│   │   ├── alert.py
│   │   ├── incident.py
│   │   └── audit_log.py
│   │
│   ├── schemas/                  # Pydantic request/response schemas
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── alert.py
│   │   ├── node.py
│   │   ├── incident.py
│   │   └── analytics.py
│   │
│   ├── services/                 # Business logic layer
│   │   ├── __init__.py
│   │   ├── alert_service.py      # Alert creation, classification, broadcast
│   │   ├── auth_service.py       # JWT creation, validation, bcrypt
│   │   ├── node_service.py       # Node heartbeat, status updates
│   │   ├── incident_service.py   # Incident lifecycle management
│   │   └── analytics_service.py  # Aggregation queries
│   │
│   ├── workers/                  # Celery async tasks
│   │   ├── __init__.py
│   │   ├── celery_app.py         # Celery app factory
│   │   ├── alert_tasks.py        # Async alert processing
│   │   └── notification_tasks.py # SMS/email/push notifications
│   │
│   └── middleware/
│       ├── auth.py               # JWT token validation middleware
│       ├── rbac.py               # Role-based access control
│       ├── cors.py               # CORS configuration
│       └── rate_limit.py         # Per-user rate limiting
│
├── alembic/                      # Database migrations
│   ├── versions/
│   │   └── 001_initial_schema.py
│   └── env.py
│
├── tests/
│   ├── test_auth.py
│   ├── test_alerts.py
│   ├── test_websocket.py
│   └── test_mqtt.py
│
├── docker/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── docker-compose.prod.yml
│
├── requirements.txt
├── requirements-dev.txt
├── .env.example
└── pyproject.toml
```

---

## REST API Reference

### Authentication

#### `POST /api/v1/auth/login`
```
Request:
  Content-Type: application/json
  {
    "email": "arjun.mehta@railsense.in",
    "password": "securepassword"
  }

Response 200:
  {
    "access_token": "eyJhbGciOiJIUzI1NiJ9...",
    "token_type": "bearer",
    "expires_in": 86400,
    "user": {
      "id": "uuid",
      "name": "Arjun Mehta",
      "role": "operator",
      "zone": "Northern"
    }
  }

Response 401:
  { "detail": "Invalid credentials" }
```

#### `POST /api/v1/auth/refresh`
```
Request:
  Authorization: Bearer <token>

Response 200:
  { "access_token": "new_token", "expires_in": 86400 }
```

---

### Sensor Nodes

#### `GET /api/v1/nodes`
```
Query params:
  zone: str (optional)
  status: online|warning|critical|offline (optional)
  limit: int (default 100)
  offset: int (default 0)

Response 200:
  {
    "nodes": [ SensorNodeSchema... ],
    "total": 20,
    "online": 16,
    "offline": 2
  }
```

#### `GET /api/v1/nodes/{node_id}`
```
Response 200: SensorNodeSchema (with latest readings)
Response 404: { "detail": "Node not found" }
```

#### `GET /api/v1/nodes/{node_id}/readings`
```
Query params:
  from: datetime (ISO 8601)
  to:   datetime (ISO 8601)
  interval: 1m|5m|1h|1d (aggregation bucket)

Response 200:
  {
    "node_id": "NODE-001",
    "interval": "1m",
    "readings": [
      {
        "bucket": "2024-06-13T10:00:00Z",
        "avg_vibration": 0.34,
        "max_vibration": 0.89,
        "avg_temperature": 42.5,
        "max_temperature": 44.1,
        "avg_acoustic": 52.3,
        "avg_strain": 45.2,
        "reading_count": 60
      }
    ]
  }
```

#### `PATCH /api/v1/nodes/{node_id}`
```
Authorization: Bearer <token> (admin or engineer only)

Request:
  { "is_active": false }

Response 200: Updated SensorNodeSchema
```

---

### Alerts

#### `GET /api/v1/alerts`
```
Query params:
  severity: watch|caution|critical (optional)
  status:   active|acknowledged|resolved (optional)
  zone:     str (optional)
  node_id:  str (optional)
  from:     datetime
  to:       datetime
  limit:    int (default 50, max 500)
  offset:   int

Response 200:
  {
    "alerts": [ AlertSchema... ],
    "total": 13,
    "active": 5,
    "critical": 1
  }
```

#### `GET /api/v1/alerts/{alert_id}`
```
Response 200: AlertSchema (full detail including ai_explanation)
```

#### `PATCH /api/v1/alerts/{alert_id}/acknowledge`
```
Authorization: Bearer <token> (operator or admin)

Response 200:
  {
    "id": "uuid",
    "status": "acknowledged",
    "acknowledged_by": "Arjun Mehta",
    "acknowledged_at": "2024-06-13T10:23:07Z"
  }
```

#### `PATCH /api/v1/alerts/{alert_id}/resolve`
```
Authorization: Bearer <token> (operator or admin)

Response 200:
  { "id": "uuid", "status": "resolved" }
```

---

### Incidents

#### `GET /api/v1/incidents`
```
Query params:
  status:   new|assigned|in_progress|resolved
  priority: low|medium|high|critical
  zone:     str
  assigned_to: uuid

Response 200:
  { "incidents": [ IncidentSchema... ], "total": 7 }
```

#### `POST /api/v1/incidents`
```
Request:
  {
    "alert_id": "uuid",
    "title": "Thermal Buckling — KP-047",
    "description": "...",
    "priority": "critical"
  }

Response 201: IncidentSchema
```

#### `PATCH /api/v1/incidents/{incident_id}`
```
Request (any combination):
  {
    "status": "assigned",
    "assigned_to": "user_uuid",
    "assigned_team": "Track Team Alpha",
    "estimated_eta_min": 23
  }

Response 200: Updated IncidentSchema
```

#### `POST /api/v1/incidents/{incident_id}/notes`
```
Request:
  { "text": "Team dispatched to site." }

Response 201:
  {
    "id": "uuid",
    "author": "Arjun Mehta",
    "text": "Team dispatched to site.",
    "created_at": "2024-06-13T10:30:00Z"
  }
```

---

### Analytics

#### `GET /api/v1/analytics/alert-history`
```
Query params:
  days: int (default 30, max 365)
  zone: str (optional)

Response 200:
  {
    "period": "30d",
    "data": [
      {
        "date": "2024-05-15",
        "critical": 2,
        "caution": 7,
        "watch": 14
      }
    ]
  }
```

#### `GET /api/v1/analytics/network-health`
```
Query params:
  hours: int (default 24)

Response 200:
  {
    "data": [
      {
        "hour": "2024-06-13T09:00:00Z",
        "health_pct": 97.4,
        "nodes_online": 17,
        "nodes_total": 20
      }
    ]
  }
```

#### `GET /api/v1/analytics/fault-distribution`
```
Query params:
  days: int (default 30)

Response 200:
  {
    "data": [
      { "fault_type": "thermal_buckling", "count": 12 },
      { "fault_type": "micro_crack", "count": 8 }
    ]
  }
```

---

## WebSocket API

### Connection

```
ws://api.railsense.in/ws?token=<jwt_token>
```

Authentication: JWT token passed as query parameter (standard practice for WebSocket).

### Server → Client Messages

#### Alert Created
```json
{
  "type": "ALERT_CREATED",
  "payload": {
    "id": "uuid",
    "node_id": "NODE-001",
    "severity": "critical",
    "fault_type": "thermal_buckling",
    "confidence": 94.2,
    "track_section": "KP-047",
    "zone": "Northern",
    "lat": 28.9845,
    "lng": 77.7064,
    "created_at": "2024-06-13T10:23:07Z"
  }
}
```

#### Node Status Changed
```json
{
  "type": "NODE_STATUS_CHANGED",
  "payload": {
    "node_id": "NODE-002",
    "status": "warning",
    "battery_pct": 23,
    "signal_pct": 67,
    "last_ping": "2024-06-13T10:23:07Z"
  }
}
```

#### Sensor Reading (high-frequency, only for selected node)
```json
{
  "type": "SENSOR_READING",
  "payload": {
    "node_id": "NODE-001",
    "timestamp": "2024-06-13T10:23:07.234Z",
    "vibration_g": 0.34,
    "temperature_c": 42.5,
    "acoustic_db": 52.3,
    "strain_um": 45.2
  }
}
```

#### Incident Updated
```json
{
  "type": "INCIDENT_UPDATED",
  "payload": {
    "id": "INC-1001",
    "status": "in_progress",
    "assigned_to": "Priya Sharma"
  }
}
```

### Client → Server Messages

```json
{
  "type": "SUBSCRIBE_NODE",
  "payload": { "node_id": "NODE-001" }
}
```

```json
{
  "type": "UNSUBSCRIBE_NODE",
  "payload": { "node_id": "NODE-001" }
}
```

---

## MQTT Topics

### Topic Hierarchy

```
railsense/
  ├── nodes/
  │   ├── {node_id}/
  │   │   ├── data          ← Sensor readings (published by gateway)
  │   │   ├── status        ← Node heartbeat and status
  │   │   ├── alert         ← Alert packet (published by edge AI)
  │   │   └── command       ← Commands to node (config, firmware OTA)
  │   └── +/alert           ← Wildcard: all node alerts
  │
  └── system/
      ├── gateway/{gw_id}   ← Gateway heartbeat
      └── broadcast         ← System-wide messages
```

### Payload Schemas

**Topic: `railsense/nodes/{node_id}/data`** (QoS 0, high frequency)
```json
{
  "ts": 1718256000,
  "v": 34,
  "t": 425,
  "a": 523,
  "s": 452,
  "fp": 74,
  "bat": 78,
  "sig": 82
}
```
*Compact format to minimize LoRa payload size. Values are integers × 10 for 1 decimal precision.*

**Topic: `railsense/nodes/{node_id}/alert`** (QoS 1, guaranteed delivery)
```json
{
  "ts": 1718256000,
  "nid": "NODE-001",
  "sev": 2,
  "ft": 2,
  "conf": 94,
  "lat": 28984500,
  "lng": 77706400,
  "readings": {
    "v": 234,
    "t": 875,
    "a": 912,
    "s": 167,
    "fp": 124
  },
  "bat": 78,
  "sig": 82,
  "fw": "241"
}
```

### MQTT Handler (Python)

```python
# app/mqtt/handlers.py

import json
from app.services.alert_service import AlertService
from app.websocket.manager import websocket_manager

async def handle_node_alert(client, userdata, message):
    """
    Processes alert packets from edge nodes.
    Called when message arrives on railsense/nodes/+/alert
    """
    payload = json.loads(message.payload)
    node_id = extract_node_id(message.topic)

    # 1. Decode compact packet
    alert_data = decode_alert_packet(payload)

    # 2. Write to database
    alert = await AlertService.create_alert(node_id, alert_data)

    # 3. Update node status
    await NodeService.update_heartbeat(node_id, payload)

    # 4. Broadcast to all WebSocket clients
    await websocket_manager.broadcast({
        "type": "ALERT_CREATED",
        "payload": alert.to_dict()
    })

    # 5. Trigger Celery task for notifications
    if alert.severity == "critical":
        notify_emergency.delay(alert.id)
```

---

## Services Layer

### `AlertService`

```python
class AlertService:
    @staticmethod
    async def create_alert(db: Session, node_id: str, data: dict) -> Alert:
        """
        Creates alert record, updates node alert count,
        creates associated incident for critical alerts.
        """

    @staticmethod
    async def acknowledge_alert(db: Session, alert_id: str, user_id: str) -> Alert:
        """
        Sets status=acknowledged, records acknowledger + timestamp.
        Creates audit log entry.
        """

    @staticmethod
    async def get_alerts(
        db: Session,
        severity: str | None,
        status: str | None,
        zone: str | None,
        limit: int,
        offset: int
    ) -> tuple[list[Alert], int]:
        """
        Filtered alert query with total count.
        """
```

### `AuthService`

```python
class AuthService:
    SECRET_KEY = settings.JWT_SECRET
    ALGORITHM = "HS256"
    ACCESS_TOKEN_EXPIRE_HOURS = 24

    @staticmethod
    def create_access_token(user: User) -> str:
        """Creates JWT with user claims embedded."""

    @staticmethod
    def verify_token(token: str) -> dict:
        """Decodes and validates JWT. Raises 401 on failure."""

    @staticmethod
    def hash_password(plain: str) -> str:
        """Returns bcrypt hash (cost factor 12)."""

    @staticmethod
    def verify_password(plain: str, hashed: str) -> bool:
        """Constant-time comparison via bcrypt."""
```

### `WebSocketManager`

```python
class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[str, WebSocket] = {}
        self.zone_subscriptions: dict[str, set[str]] = {}

    async def connect(self, websocket: WebSocket, user_id: str, zone: str):
        """Accepts connection, registers by user_id and zone."""

    async def disconnect(self, user_id: str):
        """Removes connection and zone subscription."""

    async def broadcast(self, message: dict):
        """Sends message to all connected clients."""

    async def broadcast_to_zone(self, zone: str, message: dict):
        """Sends message only to clients subscribed to that zone."""

websocket_manager = ConnectionManager()
```

---

## Dependencies

### `requirements.txt`

```
fastapi==0.110.0
uvicorn[standard]==0.29.0
sqlalchemy==2.0.29
asyncpg==0.29.0
alembic==1.13.1
pydantic==2.7.0
pydantic-settings==2.2.1
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
paho-mqtt==2.0.0
redis==5.0.3
celery==5.3.6
httpx==0.27.0
python-multipart==0.0.9
```

### `requirements-dev.txt`

```
pytest==8.1.1
pytest-asyncio==0.23.6
httpx==0.27.0
faker==24.4.0
black==24.3.0
ruff==0.3.5
mypy==1.9.0
```

---

## Docker Setup

### `docker/docker-compose.yml`

```yaml
version: '3.9'

services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql+asyncpg://railsense:secret@db:5432/railsense
      REDIS_URL: redis://redis:6379
      MQTT_BROKER: mqtt://mosquitto:1883
      JWT_SECRET: your-256-bit-secret-key
    depends_on:
      - db
      - redis
      - mosquitto
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

  worker:
    build: .
    command: celery -A app.workers.celery_app worker --loglevel=info
    depends_on:
      - redis

  db:
    image: timescale/timescaledb:latest-pg16
    environment:
      POSTGRES_DB: railsense
      POSTGRES_USER: railsense
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  mosquitto:
    image: eclipse-mosquitto:2
    ports:
      - "1883:1883"
      - "9001:9001"
    volumes:
      - ./docker/mosquitto.conf:/mosquitto/config/mosquitto.conf

volumes:
  pgdata:
```

---

## Environment Variables

```bash
# .env.example

# Database
DATABASE_URL=postgresql+asyncpg://railsense:secret@localhost:5432/railsense

# Redis
REDIS_URL=redis://localhost:6379/0

# MQTT
MQTT_BROKER_HOST=localhost
MQTT_BROKER_PORT=1883
MQTT_USERNAME=railsense
MQTT_PASSWORD=secret

# JWT
JWT_SECRET=your-256-bit-secret-change-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRE_HOURS=24

# CORS (comma-separated)
ALLOWED_ORIGINS=http://localhost:5173,https://railsense.in

# Feature flags
ENABLE_CELERY_NOTIFICATIONS=true
ENABLE_SMS_ALERTS=false

# Rate limiting
RATE_LIMIT_PER_MINUTE=100
```

---

## Health Check Endpoints

#### `GET /health`
```json
{
  "status": "healthy",
  "database": "connected",
  "redis": "connected",
  "mqtt": "connected",
  "version": "2.4.1",
  "uptime_seconds": 86432
}
```

#### `GET /metrics` (Prometheus format)
```
railsense_active_alerts{severity="critical"} 1
railsense_active_alerts{severity="caution"} 4
railsense_nodes_online 17
railsense_nodes_total 20
railsense_websocket_connections 23
railsense_mqtt_messages_processed_total 14823
railsense_api_requests_total{method="GET",endpoint="/api/v1/alerts"} 1293
```

---

## Connecting Frontend to Real Backend

### Step 1: Create API service
```typescript
// src/services/api.ts
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function fetchAlerts(params: AlertFilters): Promise<Alert[]> {
  const response = await fetch(`${API_BASE}/api/v1/alerts?${new URLSearchParams(params)}`);
  const data = await response.json();
  return data.alerts;
}
```

### Step 2: Replace mock WebSocket simulator
```typescript
// src/hooks/useLiveSimulator.ts (replace with real WebSocket)
export function useLiveAlertSimulator() {
  const pushLiveAlert = useAppStore(s => s.pushLiveAlert);
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem('railsense-token');
    const ws = new WebSocket(`ws://localhost:8000/ws?token=${token}`);

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'ALERT_CREATED') {
        pushLiveAlert(msg.payload);
      }
    };

    return () => ws.close();
  }, [user, pushLiveAlert]);
}
```

### Step 3: Replace Zustand store actions with API calls
```typescript
// Replace refreshData() in appStore.ts
refreshData: async () => {
  const [nodes, alerts] = await Promise.all([
    fetchNodes(),
    fetchAlerts({ status: 'active' }),
  ]);
  set({ nodes, alerts });
},
```

**Total migration effort**: Approximately 4-8 hours to replace all mock data with real API calls. All TypeScript types, component interfaces, and store shapes remain identical.
