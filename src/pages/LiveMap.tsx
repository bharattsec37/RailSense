import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAppStore } from '../store/appStore';
import type { SensorNode } from '../types/node';
import type { Alert } from '../types/alert';
import { formatDistanceToNow } from 'date-fns';
import { AlertTriangle, Battery, Signal, Cpu, MapPin, X, Navigation } from 'lucide-react';

// Fix leaflet default marker icon issue with Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Track routes (simplified polylines of major Indian rail corridors)
const TRACK_ROUTES: [number, number][][] = [
  // Delhi-Ambala-Kalka
  [[28.61, 77.21], [29.00, 77.70], [30.34, 76.39], [30.92, 76.86]],
  // Delhi-Mathura-Agra
  [[28.61, 77.21], [27.49, 77.67], [27.18, 78.01], [26.45, 80.35]],
  // Howrah-Asansol
  [[22.57, 88.36], [22.87, 87.53], [23.68, 86.97], [23.69, 86.42]],
  // Mumbai-Ahmedabad
  [[19.08, 72.88], [21.17, 72.83], [22.31, 73.18], [23.02, 72.57]],
  // Chennai-Coimbatore
  [[13.08, 80.27], [12.97, 77.59], [11.02, 76.96]],
  // Mumbai-Pune
  [[19.08, 72.88], [18.52, 73.86]],
  // Hyderabad lines
  [[17.39, 78.49], [16.51, 80.62]],
];

function createNodeIcon(node: SensorNode) {
  const colorMap = {
    online:  { bg: '#22c55e', border: '#16a34a', glow: 'rgba(34,197,94,0.4)' },
    warning: { bg: '#f59e0b', border: '#d97706', glow: 'rgba(245,158,11,0.4)' },
    critical:{ bg: '#ef4444', border: '#dc2626', glow: 'rgba(239,68,68,0.6)' },
    offline: { bg: '#475569', border: '#334155', glow: 'transparent' },
  };
  const { bg, border, glow } = colorMap[node.status];
  const size = node.status === 'critical' ? 18 : 14;

  return L.divIcon({
    className: '',
    html: `
      <div style="
        width:${size}px; height:${size}px; border-radius:50%;
        background:${bg}; border:2px solid ${border};
        box-shadow:0 0 ${node.status==='critical'?'14':'8'}px ${glow};
        ${node.status!=='offline'?`animation:node-pulse-${node.status} 2s infinite;`:''}"
      ></div>
      <style>
        @keyframes node-pulse-online  { 0%,100%{box-shadow:0 0 6px rgba(34,197,94,0.4)} 50%{box-shadow:0 0 14px rgba(34,197,94,0.7)} }
        @keyframes node-pulse-warning { 0%,100%{box-shadow:0 0 6px rgba(245,158,11,0.4)} 50%{box-shadow:0 0 16px rgba(245,158,11,0.7)} }
        @keyframes node-pulse-critical{ 0%,100%{box-shadow:0 0 10px rgba(239,68,68,0.6)} 50%{box-shadow:0 0 24px rgba(239,68,68,0.9)} }
      </style>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createAlertIcon(severity: Alert['severity']) {
  const colors = { critical: '#ef4444', caution: '#f59e0b', watch: '#22c55e' };
  const c = colors[severity];
  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative; width:28px; height:28px;">
        <div style="
          position:absolute; inset:0; border-radius:50%;
          background:${c}22; border:2px solid ${c};
          animation:alert-ring 1.5s infinite;"></div>
        <div style="
          position:absolute; top:50%; left:50%; transform:translate(-50%,-50%);
          width:10px; height:10px; border-radius:50%; background:${c};"></div>
      </div>
      <style>
        @keyframes alert-ring {
          0%{box-shadow:0 0 0 0 ${c}60}
          70%{box-shadow:0 0 0 10px ${c}00}
          100%{box-shadow:0 0 0 0 ${c}00}
        }
      </style>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

function MapFlyTo({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lng], 10, { animate: true, duration: 1.5 });
  }, [lat, lng, map]);
  return null;
}

function NodePopup({ node }: { node: SensorNode }) {
  const statusColor = { online: '#22c55e', warning: '#f59e0b', critical: '#ef4444', offline: '#475569' }[node.status];
  return (
    <div style={{ padding: 16, minWidth: 220 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 14, color: '#f1f5f9' }}>{node.name}</div>
          <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{node.zone} · {node.line}</div>
        </div>
        <span style={{
          fontSize: 9, fontWeight: 700, textTransform: 'uppercase',
          background: `${statusColor}18`, color: statusColor,
          border: `1px solid ${statusColor}40`, borderRadius: 4, padding: '2px 6px',
        }}>{node.status}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {[
          ['Vibration', `${node.currentReadings.vibration}g`, node.currentReadings.vibration > 1.5 ? '#ef4444' : '#94a3b8'],
          ['Temperature', `${node.currentReadings.temperature}°C`, node.currentReadings.temperature > 65 ? '#ef4444' : '#94a3b8'],
          ['Acoustic', `${node.currentReadings.acoustic}dB`, node.currentReadings.acoustic > 80 ? '#f59e0b' : '#94a3b8'],
          ['Strain', `${node.currentReadings.strain}μm/m`, node.currentReadings.strain > 150 ? '#f59e0b' : '#94a3b8'],
        ].map(([label, val, color]) => (
          <div key={label as string} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 6, padding: '6px 8px' }}>
            <div style={{ fontSize: 9, color: '#475569', fontWeight: 600 }}>{label}</div>
            <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: color as string, marginTop: 2 }}>{val}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 9, color: '#475569', marginBottom: 3 }}>Battery</div>
          <div className="signal-bar">
            <div className="signal-fill" style={{
              width: `${node.battery}%`,
              background: node.battery < 20 ? '#ef4444' : node.battery < 50 ? '#f59e0b' : '#22c55e',
            }} />
          </div>
          <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{node.battery}%</div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 9, color: '#475569', marginBottom: 3 }}>LoRa Signal</div>
          <div className="signal-bar">
            <div className="signal-fill" style={{ width: `${node.signal}%`, background: '#3b82f6' }} />
          </div>
          <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{node.signal}%</div>
        </div>
      </div>
      <div style={{ marginTop: 8, fontSize: 10, color: '#334155' }}>
        Last ping: {formatDistanceToNow(node.lastPing, { addSuffix: true })} · FW {node.firmwareVersion}
      </div>
    </div>
  );
}

export default function LiveMap() {
  const nodes = useAppStore(s => s.nodes);
  const alerts = useAppStore(s => s.alerts);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'offline'>('all');
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [showAlerts, setShowAlerts] = useState(true);
  const [showTracks, setShowTracks] = useState(true);

  const activeAlerts = alerts.filter(a => a.status === 'active');
  const filteredNodes = filter === 'all' ? nodes : nodes.filter(n => n.status === filter);

  const stats = {
    online: nodes.filter(n => n.status === 'online').length,
    warning: nodes.filter(n => n.status === 'warning').length,
    critical: nodes.filter(n => n.status === 'critical').length,
    offline: nodes.filter(n => n.status === 'offline').length,
  };

  return (
    <div style={{ height: 'calc(100vh - 64px - 48px)', display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Map Controls */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Status filter */}
        <div style={{ display: 'flex', gap: 6 }}>
          {(['all', 'critical', 'warning', 'offline'] as const).map(f => {
            const colors = { all: '#3b82f6', critical: '#ef4444', warning: '#f59e0b', offline: '#475569' };
            const isActive = filter === f;
            const c = colors[f];
            return (
              <button key={f} onClick={() => setFilter(f)} style={{
                background: isActive ? `${c}18` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${isActive ? c + '50' : 'rgba(255,255,255,0.07)'}`,
                color: isActive ? c : '#64748b',
                borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 600,
                cursor: 'pointer', textTransform: 'capitalize',
              }}>
                {f === 'all' ? `All (${nodes.length})` : `${f} (${stats[f]})`}
              </button>
            );
          })}
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button onClick={() => setShowTracks(v => !v)} className="btn-ghost" style={{ fontSize: 11, padding: '5px 12px' }}>
            {showTracks ? '🛤 Hide Tracks' : '🛤 Show Tracks'}
          </button>
          <button onClick={() => setShowAlerts(v => !v)} className="btn-ghost" style={{ fontSize: 11, padding: '5px 12px' }}>
            {showAlerts ? '⚠ Hide Alerts' : '⚠ Show Alerts'}
          </button>
        </div>

        {/* Active alert count */}
        {activeAlerts.length > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', borderRadius: 8,
            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          }}>
            <span className="status-dot status-critical" />
            <span style={{ fontSize: 11, color: '#f87171', fontWeight: 600 }}>
              {activeAlerts.length} Active Alert{activeAlerts.length > 1 ? 's' : ''} on Map
            </span>
          </div>
        )}
      </div>

      {/* Map */}
      <div style={{ flex: 1, borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.07)', position: 'relative' }}>
        <MapContainer
          center={[22.5, 80]}
          zoom={5}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution=""
          />

          {flyTarget && <MapFlyTo lat={flyTarget.lat} lng={flyTarget.lng} />}

          {/* Track routes */}
          {showTracks && TRACK_ROUTES.map((route, i) => (
            <Polyline
              key={i}
              positions={route}
              pathOptions={{ color: '#3b82f680', weight: 2.5, dashArray: '6 4' }}
            />
          ))}

          {/* Node markers */}
          {filteredNodes.map(node => (
            <Marker
              key={node.id}
              position={[node.lat, node.lng]}
              icon={createNodeIcon(node)}
            >
              <Popup minWidth={240} maxWidth={300}>
                <NodePopup node={node} />
              </Popup>
            </Marker>
          ))}

          {/* Alert markers */}
          {showAlerts && activeAlerts.map(alert => (
            <Marker
              key={`alert-${alert.id}`}
              position={[alert.lat, alert.lng]}
              icon={createAlertIcon(alert.severity)}
            >
              <Popup minWidth={200}>
                <div style={{ padding: 14 }}>
                  <div style={{ fontWeight: 700, color: '#f87171', marginBottom: 6 }}>
                    ⚠ {alert.faultType.replace(/_/g, ' ').toUpperCase()}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>{alert.trackSection} · {alert.zone}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>AI Confidence: <span style={{ color: '#f1f5f9', fontWeight: 700 }}>{alert.confidence}%</span></div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>{formatDistanceToNow(alert.createdAt, { addSuffix: true })}</div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Map Legend */}
        <div style={{
          position: 'absolute', bottom: 20, left: 20, zIndex: 1000,
          background: 'rgba(8,12,24,0.92)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 12, padding: 14, backdropFilter: 'blur(12px)',
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
            Legend
          </div>
          {[
            ['#22c55e', 'Node Online'],
            ['#f59e0b', 'Node Warning'],
            ['#ef4444', 'Node Critical'],
            ['#475569', 'Node Offline'],
          ].map(([c, l]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: c, flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: '#94a3b8' }}>{l}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', marginTop: 8, paddingTop: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 20, height: 2, background: 'rgba(59,130,246,0.5)', borderRadius: 1 }} />
              <span style={{ fontSize: 11, color: '#94a3b8' }}>Railway Track</span>
            </div>
          </div>
        </div>

        {/* Node quick-jump list */}
        <div style={{
          position: 'absolute', top: 16, right: 16, zIndex: 1000,
          background: 'rgba(8,12,24,0.92)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 12, padding: 12, backdropFilter: 'blur(12px)',
          maxHeight: 300, overflowY: 'auto', minWidth: 160,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
            Quick Jump
          </div>
          {nodes.filter(n => n.status !== 'offline').slice(0, 10).map(node => {
            const c = { online: '#22c55e', warning: '#f59e0b', critical: '#ef4444', offline: '#475569' }[node.status];
            return (
              <button
                key={node.id}
                onClick={() => setFlyTarget({ lat: node.lat, lng: node.lng })}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, width: '100%',
                  background: 'none', border: 'none', cursor: 'pointer',
                  padding: '4px 0', marginBottom: 2,
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: c, display: 'inline-block', flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace' }}>{node.trackSection}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
