import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle, CheckCircle, XCircle, Cpu, Radio,
  TrendingUp, TrendingDown, Activity, Clock, MapPin,
  ChevronRight, Bell,
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { formatDistanceToNow } from 'date-fns';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts';

const SEVERITY_CONFIG = {
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', label: 'STOP TRAIN', pulse: 'pulse-red' },
  caution:  { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', label: 'CAUTION',    pulse: 'pulse-amber' },
  watch:    { color: '#22c55e', bg: 'rgba(34,197,94,0.10)',  border: 'rgba(34,197,94,0.25)', label: 'WATCH',      pulse: 'pulse-green' },
};

const FAULT_LABELS_SHORT: Record<string, string> = {
  micro_crack: 'Micro-Crack',
  joint_fatigue: 'Joint Fatigue',
  thermal_buckling: 'Thermal Buckling',
  structural_degradation: 'Struct. Degradation',
  abnormal_vibration: 'Abnorm. Vibration',
  track_warping: 'Track Warping',
  derailment_risk: 'Derailment Risk',
};

function KPICard({ title, value, sub, icon: Icon, color, trend }: {
  title: string; value: string | number; sub: string;
  icon: React.ElementType; color: string; trend?: 'up' | 'down' | 'neutral';
}) {
  return (
    <div className="kpi-card">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 11, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
            {title}
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#f1f5f9', lineHeight: 1, marginBottom: 6 }}>
            {value}
          </div>
          <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
            {trend === 'up' && <TrendingUp size={12} color="#ef4444" />}
            {trend === 'down' && <TrendingDown size={12} color="#22c55e" />}
            {sub}
          </div>
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: `${color}18`, border: `1px solid ${color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={20} color={color} />
        </div>
      </div>
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, transparent, ${color}40, transparent)`,
      }} />
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="custom-tooltip">
      <div style={{ fontWeight: 600, marginBottom: 6, color: '#94a3b8' }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 2 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block' }} />
          <span style={{ color: '#94a3b8', fontSize: 11 }}>{p.name}:</span>
          <span style={{ color: '#f1f5f9', fontWeight: 600 }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const navigate = useNavigate();
  const alerts = useAppStore(s => s.alerts);
  const nodes = useAppStore(s => s.nodes);
  const alertHistory = useAppStore(s => s.alertHistory);
  const setSelectedAlert = useAppStore(s => s.setSelectedAlert);

  const activeAlerts = alerts.filter(a => a.status === 'active');
  const criticalAlerts = activeAlerts.filter(a => a.severity === 'critical');
  const cautionAlerts = activeAlerts.filter(a => a.severity === 'caution');
  const onlineNodes = nodes.filter(n => n.status === 'online').length;
  const offlineNodes = nodes.filter(n => n.status === 'offline').length;
  const networkHealth = ((onlineNodes / nodes.length) * 100).toFixed(1);
  const recentAlerts = alerts.slice(0, 8);
  const last7days = alertHistory.slice(-7);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Critical Banner */}
      {criticalAlerts.length > 0 && (
        <div style={{
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 12, padding: '14px 20px',
          display: 'flex', alignItems: 'center', gap: 12,
          boxShadow: '0 0 30px rgba(239,68,68,0.1)',
        }}>
          <div className="status-dot status-critical" />
          <span style={{ fontWeight: 700, color: '#f87171', fontSize: 14 }}>
            ⚠ CRITICAL ALERT ACTIVE
          </span>
          <span style={{ color: '#94a3b8', fontSize: 13 }}>
            {criticalAlerts[0].faultType.replace('_', ' ').toUpperCase()} detected at {criticalAlerts[0].trackSection} · {criticalAlerts[0].zone} Zone
          </span>
          <button
            className="btn-danger"
            style={{ marginLeft: 'auto' }}
            onClick={() => { setSelectedAlert(criticalAlerts[0]); navigate('/alerts'); }}
          >
            View Alert <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <KPICard
          title="Active Alerts"
          value={activeAlerts.length}
          sub={`${criticalAlerts.length} critical · ${cautionAlerts.length} caution`}
          icon={Bell}
          color="#ef4444"
          trend={activeAlerts.length > 5 ? 'up' : 'neutral'}
        />
        <KPICard
          title="Nodes Online"
          value={`${onlineNodes}/${nodes.length}`}
          sub={`${offlineNodes} offline · ${nodes.filter(n=>n.status==='warning').length} warning`}
          icon={Cpu}
          color="#3b82f6"
        />
        <KPICard
          title="Network Health"
          value={`${networkHealth}%`}
          sub="LoRa connectivity · 20 nodes"
          icon={Radio}
          color="#22c55e"
          trend="down"
        />
        <KPICard
          title="Incidents Today"
          value={alerts.filter(a => {
            const h = (Date.now() - a.createdAt.getTime()) / 3600000;
            return h < 24;
          }).length}
          sub="Logged in last 24 hours"
          icon={Activity}
          color="#8b5cf6"
        />
      </div>

      {/* Main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20 }}>
        {/* Left: Chart + Node summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 7-day alert trend */}
          <div className="glass-card" style={{ padding: 20 }}>
            <div className="section-header">
              <span className="section-title">
                <TrendingUp size={15} color="#3b82f6" />
                7-Day Alert Trend
              </span>
              <button className="btn-ghost" style={{ fontSize: 11, padding: '4px 10px' }}
                onClick={() => navigate('/analytics')}>
                Full Analytics
              </button>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={last7days} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="gcrit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gcaut" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gwat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="critical" name="Critical" stroke="#ef4444" fill="url(#gcrit)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="caution" name="Caution" stroke="#f59e0b" fill="url(#gcaut)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="watch" name="Watch" stroke="#22c55e" fill="url(#gwat)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Node status grid */}
          <div className="glass-card" style={{ padding: 20 }}>
            <div className="section-header">
              <span className="section-title">
                <Cpu size={15} color="#3b82f6" />
                Node Status Overview
              </span>
              <button className="btn-ghost" style={{ fontSize: 11, padding: '4px 10px' }}
                onClick={() => navigate('/nodes')}>
                All Nodes
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
              {nodes.map(node => {
                const colorMap = { online: '#22c55e', warning: '#f59e0b', critical: '#ef4444', offline: '#475569' };
                const c = colorMap[node.status];
                return (
                  <button
                    key={node.id}
                    onClick={() => navigate('/nodes')}
                    title={`${node.name} · ${node.status} · Battery ${node.battery}%`}
                    style={{
                      background: `${c}10`, border: `1px solid ${c}30`,
                      borderRadius: 8, padding: '8px 4px', cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: c,
                      animation: node.status === 'critical' ? 'pulse-red 1s infinite' : node.status === 'warning' ? 'pulse-amber 1.5s infinite' : node.status === 'online' ? 'pulse-green 2s infinite' : 'none'
                    }} />
                    <span style={{ fontSize: 8, color: '#64748b', fontWeight: 600, fontFamily: 'monospace' }}>
                      {node.trackSection}
                    </span>
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 14 }}>
              {[['online','#22c55e','Online'], ['warning','#f59e0b','Warning'], ['critical','#ef4444','Critical'], ['offline','#475569','Offline']].map(([s, c, l]) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: c as string, display: 'inline-block' }} />
                  <span style={{ fontSize: 11, color: '#64748b' }}>
                    {nodes.filter(n => n.status === s).length} {l}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live alert feed */}
        <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column' }}>
          <div className="section-header">
            <span className="section-title">
              <Bell size={15} color="#3b82f6" />
              Live Alert Feed
            </span>
            <div className="status-dot status-online" />
          </div>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentAlerts.map(alert => {
              const cfg = SEVERITY_CONFIG[alert.severity];
              return (
                <div
                  key={alert.id}
                  className="alert-feed-item"
                  onClick={() => { setSelectedAlert(alert); navigate('/alerts'); }}
                  style={{ borderColor: alert.status === 'active' ? cfg.border : 'rgba(255,255,255,0.06)' }}
                >
                  <div style={{
                    width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                    background: cfg.bg, border: `1px solid ${cfg.border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <AlertTriangle size={14} color={cfg.color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <span style={{
                        fontSize: 9, fontWeight: 700, color: cfg.color,
                        background: cfg.bg, border: `1px solid ${cfg.border}`,
                        borderRadius: 4, padding: '1px 5px', flexShrink: 0,
                      }}>
                        {cfg.label}
                      </span>
                      <span style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {FAULT_LABELS_SHORT[alert.faultType] || alert.faultType}
                      </span>
                    </div>
                    <div style={{ fontSize: 10, color: '#475569', display: 'flex', gap: 8 }}>
                      <span><MapPin size={9} style={{ marginRight: 2, verticalAlign: 'middle' }} />{alert.trackSection}</span>
                      <span><Clock size={9} style={{ marginRight: 2, verticalAlign: 'middle' }} />{formatDistanceToNow(alert.createdAt, { addSuffix: true })}</span>
                    </div>
                  </div>
                  {alert.status === 'active' && (
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.color, flexShrink: 0, animation: `${cfg.pulse} 1.5s infinite` }} />
                  )}
                </div>
              );
            })}
          </div>
          <button className="btn-ghost" style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}
            onClick={() => navigate('/alerts')}>
            View All Alerts <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
