import React, { useState } from 'react';
import { Battery, Signal, Cpu, Clock, MapPin, Wifi, CheckCircle, AlertTriangle, XCircle, Search } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import type { SensorNode } from '../types/node';
import { formatDistanceToNow } from 'date-fns';

const STATUS_CFG = {
  online:   { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.25)',  label: 'Online',   icon: CheckCircle },
  warning:  { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)', label: 'Warning',  icon: AlertTriangle },
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)',  label: 'Critical', icon: AlertTriangle },
  offline:  { color: '#475569', bg: 'rgba(71,85,105,0.1)',  border: 'rgba(71,85,105,0.2)',   label: 'Offline',  icon: XCircle },
};

function MiniBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="signal-bar">
      <div className="signal-fill" style={{ width: `${value}%`, background: color }} />
    </div>
  );
}

function NodeDetailPanel({ node, onClose }: { node: SensorNode; onClose: () => void }) {
  const cfg = STATUS_CFG[node.status];
  return (
    <div style={{
      position: 'fixed', right: 0, top: 0, bottom: 0, width: 360,
      background: 'rgba(8,12,24,0.98)', borderLeft: '1px solid rgba(255,255,255,0.08)',
      backdropFilter: 'blur(20px)', zIndex: 200, padding: 24, overflowY: 'auto',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9' }}>{node.name}</div>
          <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{node.zone} · {node.line}</div>
        </div>
        <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, padding: 6, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
      </div>

      {/* Status */}
      <div style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 10, padding: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 12, height: 12, borderRadius: '50%', background: cfg.color }} />
        <span style={{ fontWeight: 700, color: cfg.color, fontSize: 14 }}>{cfg.label}</span>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: '#475569' }}>
          Ping: {formatDistanceToNow(node.lastPing, { addSuffix: true })}
        </span>
      </div>

      {/* Battery & Signal */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 14 }}>
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, marginBottom: 8 }}>BATTERY</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: node.battery < 20 ? '#ef4444' : node.battery < 50 ? '#f59e0b' : '#22c55e', marginBottom: 6 }}>
            {node.battery}%
          </div>
          <MiniBar value={node.battery} color={node.battery < 20 ? '#ef4444' : node.battery < 50 ? '#f59e0b' : '#22c55e'} />
        </div>
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 14 }}>
          <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, marginBottom: 8 }}>LORA SIGNAL</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#3b82f6', marginBottom: 6 }}>
            {node.signal}%
          </div>
          <MiniBar value={node.signal} color="#3b82f6" />
        </div>
      </div>

      {/* Live readings */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Live Sensor Readings</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            ['Vibration', `${node.currentReadings.vibration}g`, node.currentReadings.vibration > 1.5 ? '#ef4444' : '#3b82f6'],
            ['Temperature', `${node.currentReadings.temperature}°C`, node.currentReadings.temperature > 65 ? '#ef4444' : '#f59e0b'],
            ['Acoustic', `${node.currentReadings.acoustic}dB`, node.currentReadings.acoustic > 80 ? '#f59e0b' : '#8b5cf6'],
            ['Strain', `${node.currentReadings.strain}μm/m`, node.currentReadings.strain > 150 ? '#f59e0b' : '#06b6d4'],
          ].map(([label, val, color]) => (
            <div key={label as string} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '10px 12px' }}>
              <div style={{ fontSize: 9, color: '#475569', fontWeight: 600, marginBottom: 4 }}>{label}</div>
              <div className="mono" style={{ fontSize: 15, fontWeight: 800, color: color as string }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Node info */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[
          ['Node ID', node.id],
          ['Track Section', node.trackSection],
          ['Mount Type', node.mountType.charAt(0).toUpperCase() + node.mountType.slice(1)],
          ['Firmware', node.firmwareVersion],
          ['Uptime', `${Math.floor(node.uptime / 24)}d ${node.uptime % 24}h`],
          ['Total Alerts', node.alertCount.toString()],
          ['GPS', `${node.lat.toFixed(4)}, ${node.lng.toFixed(4)}`],
        ].map(([k, v]) => (
          <div key={k as string} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
            <span style={{ fontSize: 11, color: '#475569' }}>{k}</span>
            <span className="mono" style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function NodeManagement() {
  const nodes = useAppStore(s => s.nodes);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<SensorNode['status'] | 'all'>('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [selectedNode, setSelectedNode] = useState<SensorNode | null>(null);

  const zones = [...new Set(nodes.map(n => n.zone))];
  const filtered = nodes.filter(n => {
    if (statusFilter !== 'all' && n.status !== statusFilter) return false;
    if (zoneFilter !== 'all' && n.zone !== zoneFilter) return false;
    if (search && !n.name.toLowerCase().includes(search.toLowerCase()) &&
      !n.trackSection.toLowerCase().includes(search.toLowerCase()) &&
      !n.zone.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = {
    online: nodes.filter(n => n.status === 'online').length,
    warning: nodes.filter(n => n.status === 'warning').length,
    critical: nodes.filter(n => n.status === 'critical').length,
    offline: nodes.filter(n => n.status === 'offline').length,
  };

  return (
    <div>
      {selectedNode && <NodeDetailPanel node={selectedNode} onClose={() => setSelectedNode(null)} />}

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        {Object.entries(stats).map(([s, c]) => {
          const cfg = STATUS_CFG[s as SensorNode['status']];
          return (
            <div key={s} className="kpi-card" style={{ padding: 16, cursor: 'pointer' }} onClick={() => setStatusFilter(s as any)}>
              <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{cfg.label}</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: cfg.color }}>{c}</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
          <input className="input-dark" placeholder="Search nodes..." style={{ paddingLeft: 34 }} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input-dark" style={{ width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}>
          <option value="all">All Status</option>
          <option value="online">Online</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
          <option value="offline">Offline</option>
        </select>
        <select className="input-dark" style={{ width: 'auto' }} value={zoneFilter} onChange={e => setZoneFilter(e.target.value)}>
          <option value="all">All Zones</option>
          {zones.map(z => <option key={z} value={z}>{z}</option>)}
        </select>
        <span style={{ fontSize: 12, color: '#475569', marginLeft: 'auto' }}>{filtered.length} nodes</span>
      </div>

      {/* Node grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
        {filtered.map(node => {
          const cfg = STATUS_CFG[node.status];
          return (
            <div key={node.id} className="node-card" onClick={() => setSelectedNode(node)} style={{ borderColor: node.status === 'critical' ? 'rgba(239,68,68,0.3)' : node.status === 'warning' ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.07)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#f1f5f9', marginBottom: 2 }}>{node.name}</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>{node.zone}</div>
                </div>
                <span style={{ fontSize: 9, fontWeight: 700, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 5, padding: '2px 7px', textTransform: 'uppercase' }}>
                  {cfg.label}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 9, color: '#475569', marginBottom: 3 }}>Battery</div>
                  <MiniBar value={node.battery} color={node.battery < 20 ? '#ef4444' : node.battery < 50 ? '#f59e0b' : '#22c55e'} />
                  <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{node.battery}%</div>
                </div>
                <div>
                  <div style={{ fontSize: 9, color: '#475569', marginBottom: 3 }}>Signal</div>
                  <MiniBar value={node.signal} color="#3b82f6" />
                  <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{node.signal}%</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, fontSize: 10, color: '#475569' }}>
                <span className="mono">{node.firmwareVersion}</span>
                <span style={{ marginLeft: 'auto' }}>{formatDistanceToNow(node.lastPing, { addSuffix: true })}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
