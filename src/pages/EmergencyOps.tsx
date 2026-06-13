import React, { useState } from 'react';
import { Shield, PhoneCall, Radio, AlertTriangle, StopCircle, Bell, Siren, ChevronRight, Clock, User, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { format } from 'date-fns';

const EMERGENCY_CONTACTS = [
  { name: 'Northern Railway Control Room', role: 'Zone Controller', phone: '+91-11-2373-4000', status: 'online' },
  { name: 'Emergency Response Unit', role: 'Field Team', phone: '+91-98765-43210', status: 'online' },
  { name: 'Station Master – Delhi Junction', role: 'Station Master', phone: '+91-11-2345-6789', status: 'online' },
  { name: 'Track Maintenance HQ', role: 'Maintenance', phone: '+91-11-2346-7890', status: 'standby' },
  { name: 'Railway Police Force', role: 'Security', phone: '139', status: 'online' },
];

interface EmergencyAction {
  id: string;
  label: string;
  desc: string;
  color: string;
  icon: React.ElementType;
  impact: string;
}

const ACTIONS: EmergencyAction[] = [
  { id: 'signal_stop', label: 'Signal Stop', desc: 'Issue immediate stop signal to all trains in affected zone', color: '#ef4444', icon: StopCircle, impact: 'All trains in zone halt within 2 min' },
  { id: 'notify_station', label: 'Notify Station Master', desc: 'Send emergency notification to nearest station', color: '#f59e0b', icon: Bell, impact: 'Station master alerted within 30 sec' },
  { id: 'dispatch_team', label: 'Dispatch Field Team', desc: 'Deploy maintenance team to fault location', color: '#3b82f6', icon: User, impact: 'ETA 15-30 minutes' },
  { id: 'alert_control', label: 'Alert Control Room', desc: 'Escalate to zone control center', color: '#8b5cf6', icon: Radio, impact: 'Zone controller on call in 60 sec' },
  { id: 'speed_restrict', label: 'Speed Restriction', desc: 'Issue 30 km/h restriction on affected track section', color: '#06b6d4', icon: AlertTriangle, impact: 'Train speed reduced within 5 min' },
  { id: 'close_track', label: 'Close Track Section', desc: 'Take affected section out of service completely', color: '#ef4444', icon: Shield, impact: 'Track closed to all traffic' },
];

interface ActionLog {
  id: string;
  action: string;
  by: string;
  at: Date;
  status: 'sent' | 'confirmed' | 'failed';
}

export default function EmergencyOps() {
  const { user } = useAuthStore();
  const alerts = useAppStore(s => s.alerts);
  const [actionLog, setActionLog] = useState<ActionLog[]>([]);
  const [confirming, setConfirming] = useState<string | null>(null);

  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'active');

  const handleAction = (action: EmergencyAction) => {
    if (confirming !== action.id) {
      setConfirming(action.id);
      return;
    }
    setConfirming(null);
    const log: ActionLog = {
      id: Math.random().toString(36).slice(2),
      action: action.label,
      by: user?.name || 'Operator',
      at: new Date(),
      status: 'sent',
    };
    setActionLog(prev => [log, ...prev]);
    // Simulate confirmation
    setTimeout(() => {
      setActionLog(prev => prev.map(l => l.id === log.id ? { ...l, status: 'confirmed' } : l));
    }, 2500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Alert banner */}
      {criticalAlerts.length > 0 && (
        <div style={{
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.4)',
          borderRadius: 12, padding: '16px 20px',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div className="status-dot status-critical" />
          <div>
            <div style={{ fontWeight: 800, color: '#f87171', fontSize: 15 }}>
              {criticalAlerts.length} CRITICAL ALERT{criticalAlerts.length > 1 ? 'S' : ''} ACTIVE
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
              {criticalAlerts[0].faultType.replace(/_/g, ' ').toUpperCase()} — {criticalAlerts[0].trackSection} · {criticalAlerts[0].zone} Zone
            </div>
          </div>
          <div style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 700, color: '#f87171' }} className="blink">
            ⚠ IMMEDIATE ACTION REQUIRED
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
        {/* Left: Actions */}
        <div>
          <div className="section-title" style={{ marginBottom: 16 }}>
            <Shield size={15} color="#ef4444" /> Emergency Actions
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {ACTIONS.map(action => {
              const isConfirming = confirming === action.id;
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  className="emergency-btn"
                  onClick={() => handleAction(action)}
                  style={{
                    borderColor: isConfirming ? action.color : `${action.color}50`,
                    background: isConfirming ? `${action.color}20` : `${action.color}08`,
                    boxShadow: isConfirming ? `0 0 30px ${action.color}30` : 'none',
                    textAlign: 'left', padding: 18,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${action.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon size={18} color={action.color} />
                    </div>
                    <span style={{ fontWeight: 800, fontSize: 15, color: action.color }}>{action.label}</span>
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: 12, color: '#94a3b8', lineHeight: 1.5 }}>{action.desc}</p>
                  <div style={{ fontSize: 10, color: action.color, fontWeight: 600 }}>→ {action.impact}</div>
                  {isConfirming && (
                    <div style={{ marginTop: 10, padding: '8px 12px', background: `${action.color}15`, border: `1px solid ${action.color}40`, borderRadius: 8, fontSize: 12, color: action.color, fontWeight: 700 }}>
                      ⚠ Click again to confirm this action
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Action log */}
          {actionLog.length > 0 && (
            <div className="glass-card" style={{ padding: 16, marginTop: 20 }}>
              <div className="section-title" style={{ marginBottom: 12 }}>
                <Clock size={14} color="#3b82f6" /> Action Log
              </div>
              {actionLog.map(log => (
                <div key={log.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                    background: log.status === 'confirmed' ? '#22c55e' : log.status === 'sent' ? '#f59e0b' : '#ef4444',
                    animation: log.status === 'sent' ? 'pulse-amber 1.5s infinite' : 'none',
                  }} />
                  <span style={{ flex: 1, fontSize: 13, color: '#f1f5f9', fontWeight: 600 }}>{log.action}</span>
                  <span style={{ fontSize: 11, color: '#64748b' }}>by {log.by}</span>
                  <span className="mono" style={{ fontSize: 10, color: '#334155' }}>{format(log.at, 'HH:mm:ss')}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: log.status === 'confirmed' ? '#4ade80' : log.status === 'sent' ? '#fbbf24' : '#f87171' }}>
                    {log.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contacts */}
        <div>
          <div className="section-title" style={{ marginBottom: 16 }}>
            <PhoneCall size={15} color="#3b82f6" /> Emergency Contacts
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {EMERGENCY_CONTACTS.map((c, i) => (
              <div key={i} className="glass-card" style={{ padding: 14 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: 9, background: 'rgba(59,130,246,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <User size={16} color="#3b82f6" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9', marginBottom: 2 }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: '#475569' }}>{c.role}</div>
                    <div className="mono" style={{ fontSize: 12, color: '#3b82f6', marginTop: 4 }}>{c.phone}</div>
                  </div>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                    background: c.status === 'online' ? '#22c55e' : '#f59e0b',
                    animation: c.status === 'online' ? 'pulse-green 2s infinite' : 'pulse-amber 2s infinite',
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Protocol guide */}
          <div className="glass-card" style={{ padding: 16, marginTop: 16 }}>
            <div className="section-title" style={{ marginBottom: 12 }}>Emergency Protocol</div>
            {[
              ['Detect', 'Sensor node flags anomaly'],
              ['Classify', 'AI determines severity level'],
              ['Alert', 'Operator notified via dashboard'],
              ['Assess', 'Confirm fault type and location'],
              ['Act', 'Issue stop signal / dispatch team'],
              ['Resolve', 'Incident closed after fix confirmed'],
            ].map(([step, desc], i) => (
              <div key={step as string} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'flex-start' }}>
                <div style={{
                  width: 22, height: 22, borderRadius: '50%', background: 'rgba(59,130,246,0.15)',
                  border: '1px solid rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: 10, fontWeight: 800, color: '#3b82f6', flexShrink: 0,
                }}>{i + 1}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#f1f5f9' }}>{step}</div>
                  <div style={{ fontSize: 11, color: '#475569' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
