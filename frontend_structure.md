# RailSense — Frontend Structure

## Overview

The RailSense frontend is a React 18 single-page application built with Vite, TypeScript, and Tailwind CSS. It follows a feature-based architecture with centralized Zustand state management.

---

## Complete File Tree

```
src/
├── components/
│   └── layout/
│       ├── AppShell.tsx         # Root layout: Sidebar + TopBar + Outlet
│       ├── Sidebar.tsx          # Navigation sidebar with role-aware nav items
│       └── TopBar.tsx           # Header with clock, alerts bell, user chip
│
├── hooks/
│   └── useLiveSimulator.ts      # WebSocket mock: pushes alerts every 18-35s
│
├── pages/
│   ├── Login.tsx                # Role selector login screen
│   ├── Dashboard.tsx            # Command center: KPIs + chart + node grid + feed
│   ├── LiveMap.tsx              # Leaflet map with node/alert markers
│   ├── AlertCenter.tsx          # Alert feed with filters + detail modal
│   ├── IncidentManagement.tsx   # Kanban board + incident detail modal
│   ├── NodeManagement.tsx       # Node grid + slide-in detail panel
│   ├── AIExplainability.tsx     # AI reasoning charts + sensor analysis
│   ├── Analytics.tsx            # Historical charts + zone comparison
│   ├── EmergencyOps.tsx         # Emergency action buttons + contact list
│   ├── DemoMode.tsx             # Guided demo with auto-navigation
│   └── Settings.tsx             # Platform configuration (admin-only write)
│
├── services/
│   └── mockData.ts              # Generates realistic nodes, alerts, incidents
│
├── store/
│   ├── appStore.ts              # Zustand: all operational state + actions
│   └── authStore.ts             # Zustand: user auth (localStorage persisted)
│
├── types/
│   ├── alert.ts                 # Alert, SensorReading, AIExplanation types
│   ├── node.ts                  # SensorNode type
│   ├── incident.ts              # Incident, IncidentNote types
│   └── user.ts                  # User, UserRole types + label/color maps
│
├── App.tsx                      # BrowserRouter + all routes + ProtectedRoute
├── main.tsx                     # createRoot entry point
└── index.css                    # Global design system (variables, components)
```

---

## Component Documentation

### `AppShell.tsx`

**Purpose**: Root layout wrapper. Mounts the live alert simulator hook and renders the three-panel layout.

**Props**: None (uses React Router `Outlet`)

**Structure**:
```
<div class="bg-grid">          ← Grid background texture
  <Sidebar />                  ← Fixed left panel (260px)
  <div class="main-content">  ← Remaining width
    <TopBar />                 ← Fixed 64px header
    <main class="page-content"> ← Scrollable page area
      <Outlet />               ← Current page renders here
    </main>
  </div>
</div>
```

**Hooks used**: `useLiveAlertSimulator` (starts the WebSocket simulation)

---

### `Sidebar.tsx`

**Purpose**: Primary navigation. Shows logo, live system status, nav items, alert count badges, and user panel.

**State**: `useAppStore(alerts)`, `useAuthStore(user, logout)`

**Nav sections**:
- Operations: Dashboard, Map, Alerts, Incidents, Nodes, AI, Analytics, Emergency, Demo
- Administration (admin-only): Settings

**Badges**:
- Alert count badge on "Alert Center" link (red if critical, amber otherwise)
- DEMO label on Demo Mode link
- CRIT count in logo area when critical alerts are active

**User panel**: Shows avatar initials, name, role label, and logout button

---

### `TopBar.tsx`

**Purpose**: Sticky header with live clock, network health chip, alert bell, refresh button, and user identity chip.

**State**: `useAppStore(alerts, refreshData)`, `useAuthStore(user)`

**Features**:
- Real-time clock (IST) updated every second via `setInterval`
- Network health chip (hardcoded 97.4% in demo, real value from backend in production)
- Alert bell blinks when critical alerts are active
- Refresh button triggers `refreshData()` with 1.2s loading animation
- Page title and subtitle auto-resolved from `useLocation().pathname`

---

### `Login.tsx`

**Purpose**: Entry screen. Users select their role to log in (no password in demo).

**State**: `useAuthStore(login)`, `useNavigate`

**UX flow**:
1. User sees 4 role cards with permissions listed
2. Clicks a card to select (card highlights with role color)
3. Clicks "Enter Command Center" button
4. 1-second loading animation
5. `login(role)` called → `authStore` persists to localStorage
6. Navigate to `/dashboard`

**Design**: Animated background orbs, gradient logo, card hover effects

---

### `Dashboard.tsx`

**Purpose**: Main command center view. Primary landing page for operators.

**Sections**:

1. **Critical Alert Banner** (conditional)
   - Shows only when `severity === 'critical' && status === 'active'`
   - Pulsing red background, direct link to alert detail

2. **KPI Cards** (4-column grid)
   - Active Alerts: count + breakdown
   - Nodes Online: X/20 with warning/offline counts
   - Network Health: percentage
   - Incidents Today: last 24h count

3. **7-Day Alert Trend** (AreaChart)
   - Recharts AreaChart with 3 overlapping areas (Critical/Caution/Watch)
   - Custom dark tooltip
   - "Full Analytics" link

4. **Node Status Grid**
   - 20 mini colored dots (4×5 grid), each a button
   - Tooltip shows node name, status, battery
   - Pulsing animation per status

5. **Live Alert Feed** (right panel)
   - Last 8 alerts, sorted newest first
   - Each item: severity badge, fault label, location, timestamp
   - Pulsing dot for active alerts
   - "View All Alerts" button

---

### `LiveMap.tsx`

**Purpose**: Interactive Leaflet map showing all sensor nodes and active alerts.

**Map features**:
- Center: India (22.5°N, 80°E), zoom level 5
- Tile: OpenStreetMap with CSS dark filter applied
- Track polylines: 7 major Indian rail corridor routes

**Node markers**:
- Color-coded by status (green/amber/red/grey)
- Size: 14px normal, 18px for critical
- CSS-animated glow ring (status-specific animation)
- Click opens Popup with: node name, zone, status, sensor readings, battery/signal bars, last ping

**Alert markers**:
- 28px ring with pulsing animation (Leaflet.divIcon)
- Color matches severity
- Click opens Popup with: fault type, track section, AI confidence, timestamp

**Controls**:
- Status filter buttons (All / Critical / Warning / Offline)
- Toggle tracks overlay
- Toggle alert markers
- Quick-jump list (top-right panel) to fly to any node

**Special hook**: `MapFlyTo` — child component that calls `map.flyTo()` when flyTarget changes

---

### `AlertCenter.tsx`

**Purpose**: Full alert management interface with filtering and detail modal.

**State**: `useAppStore(alerts, selectedAlert, setSelectedAlert, acknowledgeAlert, resolveAlert)`

**Filters**:
- Severity: All / Critical / Caution / Watch
- Status: All / Active / Acknowledged / Resolved
- Zone: All / [dynamic list from alerts]

**Alert list items** show:
- Severity icon + badge
- Fault type label
- Node name, track section, zone, relative timestamp
- Confidence percentage (mono font)
- Key sensor values (vibration, temperature)
- Pulsing active indicator

**AlertDetailModal** shows:
- Header: severity badge + fault type
- 8-cell metadata grid
- 4-cell sensor reading cards (with threshold exceeded indicator)
- AI explanation block: primary trigger, risk factors, recommendation
- Actions: Acknowledge / Mark Resolved (only when status = 'active')

---

### `IncidentManagement.tsx`

**Purpose**: Kanban-style incident lifecycle management.

**State**: `useAppStore(incidents, updateIncidentStatus, assignIncident, addIncidentNote)`

**Kanban columns**: New → Assigned → In Progress → Resolved

**IncidentCard** shows:
- Priority badge (Low/Medium/High/Critical)
- Incident title (truncated)
- Incident ID + track section
- Assigned engineer name (if assigned)
- Relative creation time

**IncidentDetailModal** shows:
- Status + priority badges
- 6-cell metadata grid (zone, section, fault type, dates, ETA)
- Assignment section: engineer dropdown + team dropdown + Assign button
- Activity log: avatar, author, note text, relative time
- Add note: input + Enter key / button
- Status advance button (New→Assigned, Assigned→In Progress, In Progress→Resolved)

---

### `NodeManagement.tsx`

**Purpose**: Overview and management of all deployed sensor nodes.

**State**: `useAppStore(nodes)`

**Filters**:
- Text search (name, section, zone)
- Status filter (All / Online / Warning / Critical / Offline)
- Zone filter (dynamic)

**NodeCard** shows:
- Node name + zone
- Status badge
- Battery progress bar (red <20%, amber <50%, green otherwise)
- LoRa signal progress bar (blue)
- Firmware version + last ping time

**NodeDetailPanel** (slide-in from right):
- Status block with last ping
- Battery + Signal metric cards with progress bars
- 4-cell live sensor readings (vibration/temperature/acoustic/strain)
- Full metadata list (ID, section, mount type, firmware, uptime, alerts, GPS)

---

### `AIExplainability.tsx`

**Purpose**: Show operators why the AI classified a fault the way it did.

**State**: `useAppStore(alerts, vibrationSeries)`

**Alert selector**: Buttons for first 8 non-watch alerts

**Sections**:

1. **Header card**: fault type, alert ID, location, AI confidence, model version
2. **Sensor Contribution bars**: For each of 4 sensors — label, current value, threshold, contribution %, status badge
3. **Multi-sensor Radar chart**: 4-axis radar (IMU / Thermal / Acoustic / Strain) vs threshold baseline
4. **FFT Vibration Spectrum**: Bar chart of frequency amplitude with threshold reference line
5. **Vibration Waveform**: Line chart comparing normal baseline vs current 30-minute window
6. **Risk factors**: Bulleted list from AI explanation
7. **Recommendation**: Amber-highlighted action block with model metadata

---

### `Analytics.tsx`

**Purpose**: Historical data visualization and trend analysis.

**State**: `useAppStore(alertHistory, networkHealth, faultDistribution, nodes, alerts)`

**Charts**:
1. **30-day Alert History**: Stacked AreaChart (Critical/Caution/Watch)
2. **Fault Type Distribution**: Donut PieChart with legend
3. **24-Hour Network Health**: LineChart with Y-axis domain 85-100
4. **Zone-wise Comparison**: Grouped BarChart (Nodes vs Alerts per zone)

All charts use consistent dark styling: dark grid, custom tooltip, dark tick labels.

---

### `EmergencyOps.tsx`

**Purpose**: Emergency action center for critical incident response.

**State**: `useAuthStore(user)`, `useAppStore(alerts)`, local `useState(actionLog)`

**Emergency actions** (6 total):
| Action | Color | Effect |
|--------|-------|--------|
| Signal Stop | Red | Halt all trains in zone |
| Notify Station Master | Amber | Alert nearest station |
| Dispatch Field Team | Blue | Send maintenance team |
| Alert Control Room | Purple | Escalate to zone controller |
| Speed Restriction | Cyan | Apply 30 km/h limit |
| Close Track Section | Red | Take section out of service |

**Safety mechanism**: Double-confirm required — first click shows warning, second click executes action.

**Action log**: Timestamped list with status (sent → confirmed). Confirmation simulated after 2.5 seconds.

---

### `DemoMode.tsx`

**Purpose**: Guided demonstration scenario for hackathon judges.

**State**: `useAppStore(demoMode, demoStep, setDemoMode, setDemoStep)`, `useNavigate`

**Demo steps** (6 total, 20-25 seconds each):
1. System Overview → /dashboard
2. Anomaly Detected → /map
3. Alert Generated → /alerts
4. AI Explainability → /ai
5. Incident Created → /incidents
6. Emergency Response → /emergency

**Auto-play**: Chains `setTimeout` calls, advances step and navigates automatically. Cleans up on unmount.

**Manual mode**: Click any step card to jump directly (when not auto-playing).

**Progress bar**: Linear gradient width tracks elapsed time percentage.

---

### `Settings.tsx`

**Purpose**: Platform configuration (read-only for non-admins).

**4 sections**:
- Alert Thresholds (vibration, temperature, acoustic, strain limits)
- Communication (LoRa frequency, MQTT broker, WebSocket settings)
- AI Model (active version, confidence threshold, FFT window size)
- System (retention period, audit log level, timezone, platform version)

**Role guard**: Non-admin users see "Read-only" badge and all inputs are `readOnly`.

---

## Routing Architecture

```
/login                → Login.tsx (public)
/                     → ProtectedRoute → AppShell
  /dashboard          → Dashboard.tsx
  /map                → LiveMap.tsx
  /alerts             → AlertCenter.tsx
  /incidents          → IncidentManagement.tsx
  /nodes              → NodeManagement.tsx
  /ai                 → AIExplainability.tsx
  /analytics          → Analytics.tsx
  /emergency          → EmergencyOps.tsx
  /demo               → DemoMode.tsx
  /settings           → Settings.tsx
  /*                  → Redirect to /dashboard or /login
```

**ProtectedRoute**: Checks `useAuthStore(isAuthenticated)`. Redirects to `/login` if false.

---

## State Management

### `appStore` (Zustand)

```typescript
State:
  nodes[]             SensorNode[]    20 sensor node objects
  alerts[]            Alert[]         13 alerts (1 critical, 4 caution, 8 watch)
  incidents[]         Incident[]      7 incidents across all statuses
  alertHistory        DayData[]       30 days of alert counts by severity
  vibrationSeries     TimePoint[]     60-minute vibration baseline + current
  networkHealth       HourData[]      24-hour node online count + health %
  faultDistribution   PieData[]       Fault type counts for pie chart
  selectedAlert       Alert | null    Alert highlighted from other pages
  selectedNode        Node | null     Node highlighted on map
  selectedIncident    Incident | null
  demoMode            boolean
  demoStep            number (1-6)
  liveAlertCount      number          Active alert count for sidebar badge

Actions:
  setSelectedAlert(alert)
  setSelectedNode(node)
  setSelectedIncident(incident)
  acknowledgeAlert(id, username)
  resolveAlert(id)
  updateIncidentStatus(id, status)
  assignIncident(id, engineer, team)
  addIncidentNote(id, author, text)
  setDemoMode(bool)
  setDemoStep(step)
  pushLiveAlert(alert)              ← Called by WebSocket simulator
  refreshData()                     ← Regenerates all mock data
```

### `authStore` (Zustand + persist middleware)

```typescript
State:
  user     User | null
  isAuthenticated  boolean

Actions:
  login(role)   → Sets user from DEMO_USERS, isAuthenticated = true
  logout()      → Clears user and isAuthenticated

Persistence: localStorage key 'railsense-auth'
```

---

## Design System (index.css)

### CSS Variables
```css
--bg-base:            #080c18   (deepest background)
--bg-surface:         #0d1220   (card backgrounds)
--bg-elevated:        #111827   (modal backgrounds)
--col-primary:        #3b82f6   (blue accent)
--col-green:          #22c55e   (Watch / Online)
--col-amber:          #f59e0b   (Caution / Warning)
--col-red:            #ef4444   (Critical / Stop Train)
--col-purple:         #8b5cf6   (AI / Demo)
--col-cyan:           #06b6d4   (Sensor data)
--sidebar-width:      260px
--topbar-height:      64px
```

### Key CSS Classes
| Class | Purpose |
|-------|---------|
| `.glass-card` | Glassmorphism card (blur + dark bg + subtle border) |
| `.glass-card-elevated` | Heavier blur for modals |
| `.kpi-card` | Dashboard KPI card with hover top-border glow |
| `.nav-item` | Sidebar navigation link with active state |
| `.alert-feed-item` | Alert list row with hover effect |
| `.node-card` | Node management card with hover lift |
| `.emergency-btn` | Red-border action button with glow |
| `.status-dot` | 8px pulsing status indicator circle |
| `.badge-watch/caution/critical` | Severity badge chips |
| `.signal-bar` / `.signal-fill` | Progress bar for battery/signal |
| `.confidence-bar` / `.confidence-fill` | Progress bar for AI confidence |
| `.mono` | JetBrains Mono font for sensor data |
| `.btn-primary` | Blue gradient button |
| `.btn-danger` | Red gradient button |
| `.btn-ghost` | Transparent border button |
| `.input-dark` | Dark styled form input |
| `.modal-overlay` / `.modal-box` | Full-screen modal system |
| `.demo-step` | Demo step card (default/active/done states) |
| `.kanban-col` | Incident kanban column |

### Animations
| Animation | Usage |
|-----------|-------|
| `pulse-green` | Online node status indicators |
| `pulse-amber` | Warning indicators |
| `pulse-red` | Critical alerts (1s cycle, high urgency) |
| `blink` | TopBar alert bell when critical |
| `loader` | Refresh button spinner |

---

## Performance Considerations

1. **No unnecessary re-renders**: Zustand selectors are scoped (e.g., `useAppStore(s => s.alerts)` not full store)
2. **Leaflet lazy load**: Map component only renders when on `/map` route
3. **Recharts responsive**: All charts use `ResponsiveContainer` for proper resize handling
4. **Virtual scrolling**: Alert feed limited to last 8 items on Dashboard (full list on AlertCenter)
5. **Mock data generated once**: `generateNodes()` runs at module init, not on every render
6. **Demo navigation uses React Router**: No page reload, instant transitions via SPA routing
