# RailSense — Database Schema

## Overview

RailSense uses **PostgreSQL 16** with the **TimescaleDB** extension for time-series sensor data. The schema is designed for:

- High-frequency sensor writes (up to 100 readings/sec)
- Fast alert lookup by zone, severity, and time range
- Efficient incident management queries
- Comprehensive audit trail

---

## Entity Relationship Diagram

```
┌────────────────┐       ┌───────────────────┐       ┌─────────────────┐
│     users      │       │   sensor_nodes    │       │    alerts       │
│────────────────│       │───────────────────│       │─────────────────│
│ id (PK)        │       │ id (PK)           │◄──────│ node_id (FK)    │
│ name           │       │ name              │       │ id (PK)         │
│ email          │       │ lat               │       │ severity        │
│ password_hash  │       │ lng               │       │ fault_type      │
│ role           │       │ zone              │       │ confidence      │
│ zone           │       │ line              │       │ lat             │
│ is_active      │       │ track_section     │       │ lng             │
│ created_at     │       │ status            │       │ zone            │
│ last_login     │       │ battery           │       │ track_section   │
└──────┬─────────┘       │ signal            │       │ sensor_data     │
       │                 │ uptime_hours      │       │ ai_explanation  │
       │                 │ last_ping         │       │ status          │
       │                 │ firmware_version  │       │ created_at      │
       │                 │ mount_type        │       │ acknowledged_by │
       │                 │ install_date      │       │ acknowledged_at │
       │                 │ is_active         │       └────────┬────────┘
       │                 └────────┬──────────┘                │
       │                          │                           │
       │              ┌───────────▼──────────┐    ┌──────────▼─────────┐
       │              │  sensor_readings      │    │    incidents        │
       │              │──────────────────────│    │─────────────────────│
       │              │ id (PK)              │    │ id (PK)             │
       │              │ node_id (FK)         │    │ alert_id (FK)       │
       │              │ timestamp (index)    │    │ title               │
       │              │ vibration_g          │    │ description         │
       │              │ temperature_c        │    │ status              │
       │              │ acoustic_db          │    │ priority            │
       │              │ strain_um            │    │ assigned_to (FK)    │
       │              │ fft_peak_hz          │    │ assigned_team       │
       │              │ raw_fft_data         │    │ estimated_eta_min   │
       │              └──────────────────────┘    │ created_at          │
       │                                          │ updated_at          │
       │                                          │ resolved_at         │
       └──────────────────────────────────────────│ resolved_by (FK)    │
                                                  └──────────┬──────────┘
                                                             │
                                        ┌────────────────────▼──────────────┐
                                        │         incident_notes             │
                                        │───────────────────────────────────│
                                        │ id (PK)                           │
                                        │ incident_id (FK)                  │
                                        │ author_id (FK)                    │
                                        │ text                              │
                                        │ created_at                        │
                                        └───────────────────────────────────┘

┌─────────────────────────────────┐
│          audit_logs             │
│─────────────────────────────────│
│ id (PK)                         │
│ user_id (FK, nullable)          │
│ action                          │
│ resource_type                   │
│ resource_id                     │
│ details (JSONB)                 │
│ ip_address                      │
│ created_at                      │
└─────────────────────────────────┘
```

---

## Table Definitions

### Table: `users`

```sql
CREATE TABLE users (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100)    NOT NULL,
    email           VARCHAR(255)    NOT NULL UNIQUE,
    password_hash   VARCHAR(255)    NOT NULL,
    role            VARCHAR(20)     NOT NULL CHECK (role IN (
                                        'operator',
                                        'engineer',
                                        'station_master',
                                        'admin'
                                    )),
    zone            VARCHAR(50)     NOT NULL DEFAULT 'All Zones',
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    last_login      TIMESTAMPTZ,
    avatar_initials VARCHAR(3)
);

CREATE INDEX idx_users_role  ON users(role);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_zone  ON users(zone);
```

**Sample data**:
```sql
INSERT INTO users (name, email, password_hash, role, zone, avatar_initials) VALUES
    ('Arjun Mehta',   'arjun.mehta@railsense.in',   '$2b$12$...', 'operator',       'Northern', 'AM'),
    ('Priya Sharma',  'priya.sharma@railsense.in',  '$2b$12$...', 'engineer',       'Western',  'PS'),
    ('Ramesh Iyer',   'ramesh.iyer@railsense.in',   '$2b$12$...', 'station_master', 'Southern', 'RI'),
    ('Kavya Reddy',   'kavya.reddy@railsense.in',   '$2b$12$...', 'admin',          'All Zones','KR');
```

---

### Table: `sensor_nodes`

```sql
CREATE TABLE sensor_nodes (
    id               VARCHAR(20)     PRIMARY KEY,        -- e.g. 'NODE-001'
    name             VARCHAR(50)     NOT NULL UNIQUE,    -- e.g. 'RS-KP-001'
    lat              DOUBLE PRECISION NOT NULL,
    lng              DOUBLE PRECISION NOT NULL,
    zone             VARCHAR(50)     NOT NULL,
    line             VARCHAR(100)    NOT NULL,
    track_section    VARCHAR(20)     NOT NULL,
    status           VARCHAR(20)     NOT NULL DEFAULT 'online'
                                     CHECK (status IN ('online', 'warning', 'critical', 'offline')),
    battery_pct      SMALLINT        NOT NULL DEFAULT 100 CHECK (battery_pct BETWEEN 0 AND 100),
    signal_pct       SMALLINT        NOT NULL DEFAULT 100 CHECK (signal_pct BETWEEN 0 AND 100),
    uptime_hours     INTEGER         NOT NULL DEFAULT 0,
    last_ping        TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    firmware_version VARCHAR(20)     NOT NULL DEFAULT 'v2.0.0',
    mount_type       VARCHAR(20)     NOT NULL DEFAULT 'track'
                                     CHECK (mount_type IN ('track', 'sleeper', 'bogie')),
    alert_count      INTEGER         NOT NULL DEFAULT 0,
    install_date     DATE            NOT NULL DEFAULT CURRENT_DATE,
    is_active        BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_nodes_zone   ON sensor_nodes(zone);
CREATE INDEX idx_nodes_status ON sensor_nodes(status);
CREATE INDEX idx_nodes_geo    ON sensor_nodes USING GIST (
    ST_Point(lng, lat)
);
```

---

### Table: `sensor_readings` (TimescaleDB Hypertable)

```sql
CREATE TABLE sensor_readings (
    id              BIGSERIAL,
    node_id         VARCHAR(20)     NOT NULL REFERENCES sensor_nodes(id),
    timestamp       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    vibration_g     NUMERIC(6,3)    NOT NULL,   -- g-force, 0.001 precision
    temperature_c   NUMERIC(5,1)    NOT NULL,   -- degrees C
    acoustic_db     NUMERIC(5,1)    NOT NULL,   -- decibels
    strain_um       NUMERIC(7,1)    NOT NULL,   -- micrometres/metre
    fft_peak_hz     NUMERIC(5,1),               -- dominant frequency
    raw_fft_data    JSONB,                       -- full FFT array (optional)
    battery_pct     SMALLINT,
    signal_pct      SMALLINT,
    PRIMARY KEY (id, timestamp)
);

-- Convert to TimescaleDB hypertable (partitioned by time, 1 day intervals)
SELECT create_hypertable(
    'sensor_readings',
    'timestamp',
    chunk_time_interval => INTERVAL '1 day'
);

-- Compression policy: compress chunks older than 7 days
ALTER TABLE sensor_readings SET (
    timescaledb.compress,
    timescaledb.compress_segmentby = 'node_id'
);
SELECT add_compression_policy('sensor_readings', INTERVAL '7 days');

-- Retention policy: drop data older than 90 days
SELECT add_retention_policy('sensor_readings', INTERVAL '90 days');

-- Continuous aggregate: 1-minute averages
CREATE MATERIALIZED VIEW sensor_readings_1min
WITH (timescaledb.continuous) AS
SELECT
    node_id,
    time_bucket('1 minute', timestamp) AS bucket,
    AVG(vibration_g)   AS avg_vibration,
    MAX(vibration_g)   AS max_vibration,
    AVG(temperature_c) AS avg_temperature,
    MAX(temperature_c) AS max_temperature,
    AVG(acoustic_db)   AS avg_acoustic,
    AVG(strain_um)     AS avg_strain,
    COUNT(*)           AS reading_count
FROM sensor_readings
GROUP BY node_id, bucket;

CREATE INDEX idx_readings_node_time ON sensor_readings(node_id, timestamp DESC);
```

---

### Table: `alerts`

```sql
CREATE TABLE alerts (
    id               UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    node_id          VARCHAR(20)     NOT NULL REFERENCES sensor_nodes(id),
    severity         VARCHAR(20)     NOT NULL CHECK (severity IN ('watch', 'caution', 'critical')),
    fault_type       VARCHAR(50)     NOT NULL CHECK (fault_type IN (
                                         'micro_crack',
                                         'joint_fatigue',
                                         'thermal_buckling',
                                         'structural_degradation',
                                         'abnormal_vibration',
                                         'track_warping',
                                         'derailment_risk'
                                     )),
    confidence       NUMERIC(5,2)    NOT NULL CHECK (confidence BETWEEN 0 AND 100),
    lat              DOUBLE PRECISION NOT NULL,
    lng              DOUBLE PRECISION NOT NULL,
    zone             VARCHAR(50)     NOT NULL,
    track_section    VARCHAR(20)     NOT NULL,

    -- Sensor readings at time of alert (denormalized for performance)
    vibration_g      NUMERIC(6,3),
    temperature_c    NUMERIC(5,1),
    acoustic_db      NUMERIC(5,1),
    strain_um        NUMERIC(7,1),
    fft_peak_hz      NUMERIC(5,1),

    -- AI explanation (stored as JSONB for flexibility)
    ai_explanation   JSONB           NOT NULL DEFAULT '{}',
    -- {
    --   "primary_trigger": "...",
    --   "sensor_contributions": [...],
    --   "fft_analysis": [...],
    --   "risk_factors": [...],
    --   "recommendation": "...",
    --   "model_version": "...",
    --   "inference_time_ms": 24
    -- }

    status           VARCHAR(20)     NOT NULL DEFAULT 'active'
                                     CHECK (status IN ('active', 'acknowledged', 'resolved')),
    acknowledged_by  UUID            REFERENCES users(id),
    acknowledged_at  TIMESTAMPTZ,
    created_at       TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_alerts_severity   ON alerts(severity) WHERE status = 'active';
CREATE INDEX idx_alerts_zone       ON alerts(zone);
CREATE INDEX idx_alerts_node       ON alerts(node_id);
CREATE INDEX idx_alerts_created    ON alerts(created_at DESC);
CREATE INDEX idx_alerts_status     ON alerts(status);
CREATE INDEX idx_alerts_fault_type ON alerts(fault_type);
```

---

### Table: `incidents`

```sql
CREATE TABLE incidents (
    id               VARCHAR(20)     PRIMARY KEY,  -- e.g. 'INC-1001'
    alert_id         UUID            NOT NULL REFERENCES alerts(id),
    title            VARCHAR(200)    NOT NULL,
    description      TEXT,
    status           VARCHAR(20)     NOT NULL DEFAULT 'new'
                                     CHECK (status IN ('new', 'assigned', 'in_progress', 'resolved')),
    priority         VARCHAR(20)     NOT NULL DEFAULT 'medium'
                                     CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    zone             VARCHAR(50)     NOT NULL,
    track_section    VARCHAR(20)     NOT NULL,
    lat              DOUBLE PRECISION NOT NULL,
    lng              DOUBLE PRECISION NOT NULL,
    fault_type       VARCHAR(100),
    assigned_to      UUID            REFERENCES users(id),
    assigned_team    VARCHAR(100),
    estimated_eta_min INTEGER,
    created_at       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    resolved_at      TIMESTAMPTZ,
    resolved_by      UUID            REFERENCES users(id)
);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER incidents_updated_at
    BEFORE UPDATE ON incidents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX idx_incidents_status   ON incidents(status);
CREATE INDEX idx_incidents_priority ON incidents(priority);
CREATE INDEX idx_incidents_zone     ON incidents(zone);
CREATE INDEX idx_incidents_assigned ON incidents(assigned_to);
```

---

### Table: `incident_notes`

```sql
CREATE TABLE incident_notes (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    incident_id  VARCHAR(20) NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    author_id    UUID        NOT NULL REFERENCES users(id),
    text         TEXT        NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notes_incident ON incident_notes(incident_id, created_at DESC);
```

---

### Table: `audit_logs`

```sql
CREATE TABLE audit_logs (
    id            BIGSERIAL       PRIMARY KEY,
    user_id       UUID            REFERENCES users(id),
    action        VARCHAR(100)    NOT NULL,   -- e.g. 'ALERT_ACKNOWLEDGED', 'SIGNAL_STOP_ISSUED'
    resource_type VARCHAR(50),                -- e.g. 'alert', 'incident', 'node'
    resource_id   VARCHAR(100),
    details       JSONB           DEFAULT '{}',
    ip_address    INET,
    user_agent    TEXT,
    created_at    TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_user    ON audit_logs(user_id, created_at DESC);
CREATE INDEX idx_audit_action  ON audit_logs(action);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- Audit logs are immutable — no UPDATE or DELETE allowed
CREATE RULE no_update_audit AS ON UPDATE TO audit_logs DO INSTEAD NOTHING;
CREATE RULE no_delete_audit AS ON DELETE TO audit_logs DO INSTEAD NOTHING;
```

---

## Key Queries

### Get active critical alerts with node info
```sql
SELECT
    a.id,
    a.fault_type,
    a.confidence,
    a.track_section,
    a.zone,
    a.created_at,
    n.name AS node_name,
    n.battery_pct,
    n.signal_pct
FROM alerts a
JOIN sensor_nodes n ON a.node_id = n.id
WHERE a.severity = 'critical'
  AND a.status = 'active'
ORDER BY a.created_at DESC;
```

### Get 30-day alert summary by day and severity
```sql
SELECT
    date_trunc('day', created_at) AS day,
    severity,
    COUNT(*) AS alert_count
FROM alerts
WHERE created_at >= NOW() - INTERVAL '30 days'
GROUP BY day, severity
ORDER BY day;
```

### Get latest sensor readings per node (1-minute aggregates)
```sql
SELECT DISTINCT ON (node_id)
    node_id,
    bucket,
    avg_vibration,
    max_temperature,
    avg_acoustic,
    avg_strain
FROM sensor_readings_1min
ORDER BY node_id, bucket DESC;
```

### Get network health over last 24 hours
```sql
SELECT
    time_bucket('1 hour', last_ping) AS hour,
    COUNT(*) FILTER (WHERE status = 'online')  AS online_count,
    COUNT(*) FILTER (WHERE status = 'offline') AS offline_count,
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE status = 'online') / COUNT(*),
        1
    ) AS health_pct
FROM sensor_nodes
WHERE last_ping >= NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour;
```

### Get incident resolution time statistics
```sql
SELECT
    priority,
    COUNT(*) AS total,
    AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 60)::INT AS avg_resolution_minutes,
    PERCENTILE_CONT(0.95) WITHIN GROUP (
        ORDER BY EXTRACT(EPOCH FROM (resolved_at - created_at)) / 60
    ) AS p95_resolution_minutes
FROM incidents
WHERE resolved_at IS NOT NULL
  AND created_at >= NOW() - INTERVAL '30 days'
GROUP BY priority;
```

---

## Data Volumes (Production Estimate)

| Table | Rows/Day | Storage/Day | Retention |
|-------|---------|-------------|-----------|
| sensor_readings | 1,728,000 (20 nodes × 1/s) | ~200 MB (raw) / ~20 MB (compressed) | 90 days |
| alerts | ~50 | Negligible | 1 year |
| incidents | ~20 | Negligible | 5 years |
| audit_logs | ~500 | Negligible | 7 years |

**Total 90-day storage estimate (20 nodes)**: ~2 GB compressed

**At Indian Railways scale (10,000 nodes)**: ~1 TB compressed/90 days

---

## Migration Strategy

### Using Alembic (FastAPI + SQLAlchemy)

```bash
# Initialize Alembic
alembic init alembic

# Generate migration from model changes
alembic revision --autogenerate -m "initial_schema"

# Run migrations
alembic upgrade head

# Rollback one version
alembic downgrade -1
```

### TimescaleDB Setup

```bash
# Install TimescaleDB on PostgreSQL
docker run -d \
  --name railsense-db \
  -e POSTGRES_PASSWORD=secret \
  -p 5432:5432 \
  timescale/timescaledb:latest-pg16

# Connect and enable extension
psql -h localhost -U postgres -c "CREATE EXTENSION IF NOT EXISTS timescaledb;"
psql -h localhost -U postgres -c "CREATE EXTENSION IF NOT EXISTS postgis;"
```
