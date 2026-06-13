import React, { useState } from 'react';
import { AlertTriangle, Filter, Clock, MapPin, Cpu, ChevronRight, X, CheckCircle, Eye } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import type { Alert, AlertSeverity } from '../types/alert';
import { formatDistanceToNow, format } from 'date-fns';

const SEV_CFG = {
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.35)', label: '🔴 STOP TRAIN', cls: 'badge-critical' },
  caution:  { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.35)', label: '🟡 CAUTION',    cls: 'badge-caution'  },
  watch:    { color: '#22c55e', bg: 'rgba(34,197,94,0.10)',  border: 'rgba(34,197,94,0.25)', label: '🟢 WATCH',      cls: 'badge-watch'    },
};

const FAULT_LABELS: Record<string, string> = {
  micro_crack: 'Micro-Crack Detected',
  joint_fatigue: 'Joint Fatigue',
  thermal_buckling: 'Thermal Buckling (Sun Kink)',
  structural_degradation: 'Structural Degradation',
  abnormal_vibration: 'Abnormal Vibration Pattern',
  track_warping: 'Track Warping',
  derailment_risk: 'Derailment Risk',
};

function AlertDetailModal({ alert, onClose }: { alert: Alert; onClose: () => void }) {
  const { user } = useAuthStore();
  const { acknowledgeAlert, resolveAlert } = useAppStore();
  const cfg = SEV_CFG[alert.severity];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 6,
                background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
              }}>{cfg.label}</span>
              <span style={{ fontSize: 12, color: '#475569' }}>{alert.id}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#f1f5f9' }}>
              {FAULT_LABELS[alert.faultType]}
            </h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Location & meta */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              ['Node', alert.nodeName],
              ['Track Section', alert.trackSection],
              ['Zone', alert.zone],
              ['GPS', `${alert.lat.toFixed(4)}, ${alert.lng.toFixed(4)}`],
              ['AI Confidence', `${alert.confidence}%`],
              ['Status', alert.status.toUpperCase()],
              ['Detected', format(alert.createdAt, 'dd MMM yyyy HH:mm:ss')],
              ['Inference', `${alert.aiExplanation.inferenceTimeMs}ms`],
            ].map(([k, v]) => (
              <div key={k as string} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, marginBottom: 3 }}>{k}</div>
                <div className="mono" style={{ fontSize: 13, color: '#f1f5f9', fontWeight: 600 }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Sensor readings */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Sensor Readings
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
              {[
                ['Vibration', `${alert.sensorData.vibration}g`, alert.sensorData.vibration > 1.5, '#3b82f6'],
                ['Temperature', `${alert.sensorData.temperature}°C`, alert.sensorData.temperature > 65, '#f59e0b'],
                ['Acoustic', `${alert.sensorData.acoustic}dB`, alert.sensorData.acoustic > 80, '#8b5cf6'],
                ['Strain', `${alert.sensorData.strain}μm/m`, alert.sensorData.strain > 150, '#06b6d4'],
              ].map(([label, val, alert2, color]) => (
                <div key={label as string} style={{
                  background: alert2 ? 'rgba(239,68,68,0.06)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${alert2 ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.06)'}`,
                  borderRadius: 10, padding: '12px 10px', textAlign: 'center',
                }}>
                  <div style={{ fontSize: 9, color: '#475569', fontWeight: 600, marginBottom: 4 }}>{label}</div>
                  <div className="mono" style={{ fontSize: 16, fontWeight: 800, color: alert2 as boolean ? '#ef4444' : color as string }}>
                    {val}
                  </div>
                  {alert2 && <div style={{ fontSize: 9, color: '#ef4444', marginTop: 3, fontWeight: 700 }}>THRESHOLD EXCEEDED</div>}
                </div>
              ))}
            </div>
          </div>

          {/* AI Explanation */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              AI Decision Explanation
            </div>
            <div style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: 10, padding: 16 }}>
              <div style={{ fontWeight: 700, color: '#93c5fd', marginBottom: 6, fontSize: 13 }}>
                {alert.aiExplanation.primaryTrigger}
              </div>
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
                Model: {alert.aiExplanation.modelVersion}
              </div>
              {alert.aiExplanation.riskFactors.map((r, i) => (
                <div key={i} style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4, display: 'flex', gap: 6 }}>
                  <span style={{ color: '#3b82f6' }}>›</span> {r}
                </div>
              ))}
              <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#fbbf24', marginBottom: 4 }}>RECOMMENDATION</div>
                <div style={{ fontSize: 12, color: '#f1f5f9' }}>{alert.aiExplanation.recommendation}</div>
              </div>
            </div>
          </div>

          {/* Actions */}
          {alert.status === 'active' && (
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { acknowledgeAlert(alert.id, user?.name || 'Operator'); onClose(); }}
              >
                <CheckCircle size={14} /> Acknowledge
              </button>
              <button
                className="btn-ghost"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { resolveAlert(alert.id); onClose(); }}
              >
                <Eye size={14} /> Mark Resolved
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AlertCenter() {
  const alerts = useAppStore(s => s.alerts);
  const selectedAlert = useAppStore(s => s.selectedAlert);
  const setSelectedAlert = useAppStore(s => s.setSelectedAlert);

  const [sevFilter, setSevFilter] = useState<AlertSeverity | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'acknowledged' | 'resolved'>('all');
  const [zoneFilter, setZoneFilter] = useState('all');
  const [modalAlert, setModalAlert] = useState<Alert | null>(selectedAlert);

  const zones = [...new Set(alerts.map(a => a.zone))];

  const filtered = alerts.filter(a => {
    if (sevFilter !== 'all' && a.severity !== sevFilter) return false;
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    if (zoneFilter !== 'all' && a.zone !== zoneFilter) return false;
    return true;
  });

  const counts = {
    critical: alerts.filter(a => a.severity === 'critical' && a.status === 'active').length,
    caution: alerts.filter(a => a.severity === 'caution' && a.status === 'active').length,
    watch: alerts.filter(a => a.severity === 'watch' && a.status === 'active').length,
    total: alerts.filter(a => a.status === 'active').length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {modalAlert && (
        <AlertDetailModal alert={modalAlert} onClose={() => { setModalAlert(null); setSelectedAlert(null); }} />
      )}

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { label: 'Total Active', val: counts.total, color: '#3b82f6', pulse: false },
          { label: 'Stop Train', val: counts.critical, color: '#ef4444', pulse: counts.critical > 0 },
          { label: 'Caution', val: counts.caution, color: '#f59e0b', pulse: false },
          { label: 'Watch', val: counts.watch, color: '#22c55e', pulse: false },
        ].map(({ label, val, color, pulse }) => (
          <div key={label} className="kpi-card" style={{ padding: 16 }}>
            <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</div>
            <div style={{
              fontSize: 28, fontWeight: 900, color,
              textShadow: `0 0 20px ${color}50`,
              animation: pulse ? 'blink 1.2s infinite' : 'none',
            }}>{val}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <select className="input-dark" style={{ width: 'auto' }} value={sevFilter} onChange={e => setSevFilter(e.target.value as any)}>
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="caution">Caution</option>
          <option value="watch">Watch</option>
        </select>
        <select className="input-dark" style={{ width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="resolved">Resolved</option>
        </select>
        <select className="input-dark" style={{ width: 'auto' }} value={zoneFilter} onChange={e => setZoneFilter(e.target.value)}>
          <option value="all">All Zones</option>
          {zones.map(z => <option key={z} value={z}>{z}</option>)}
        </select>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <div className="status-dot status-online" />
          <span style={{ fontSize: 12, color: '#4ade80', fontWeight: 600 }}>Live Feed Active</span>
          <span style={{ fontSize: 12, color: '#475569' }}>· {filtered.length} results</span>
        </div>
      </div>

      {/* Alert list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map(alert => {
          const cfg = SEV_CFG[alert.severity];
          return (
            <div
              key={alert.id}
              className="glass-card"
              style={{
                padding: '14px 18px', cursor: 'pointer',
                borderColor: alert.status === 'active' ? cfg.border : 'rgba(255,255,255,0.06)',
                transition: 'all 0.2s',
              }}
              onClick={() => setModalAlert(alert)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {/* Severity indicator */}
                <div style={{
                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                  background: cfg.bg, border: `1px solid ${cfg.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <AlertTriangle size={18} color={cfg.color} />
                </div>

                {/* Main info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 5, padding: '1px 7px' }}>
                      {cfg.label}
                    </span>
                    <span style={{ fontWeight: 700, color: '#f1f5f9', fontSize: 14 }}>
                      {FAULT_LABELS[alert.faultType]}
                    </span>
                    {alert.status === 'acknowledged' && (
                      <span style={{ fontSize: 10, color: '#94a3b8', background: 'rgba(255,255,255,0.05)', borderRadius: 4, padding: '1px 6px' }}>ACK'd</span>
                    )}
                    {alert.status === 'resolved' && (
                      <span style={{ fontSize: 10, color: '#4ade80', background: 'rgba(34,197,94,0.08)', borderRadius: 4, padding: '1px 6px' }}>RESOLVED</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 11, color: '#475569' }}>
                    <span><Cpu size={10} style={{ marginRight: 3, verticalAlign: 'middle' }} />{alert.nodeName}</span>
                    <span><MapPin size={10} style={{ marginRight: 3, verticalAlign: 'middle' }} />{alert.trackSection} · {alert.zone}</span>
                    <span><Clock size={10} style={{ marginRight: 3, verticalAlign: 'middle' }} />{formatDistanceToNow(alert.createdAt, { addSuffix: true })}</span>
                  </div>
                </div>

                {/* Confidence + readings */}
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexShrink: 0 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 10, color: '#475569', marginBottom: 2 }}>Confidence</div>
                    <div className="mono" style={{ fontSize: 16, fontWeight: 800, color: cfg.color }}>{alert.confidence}%</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 10, color: '#475569', marginBottom: 2 }}>Vibration</div>
                    <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: alert.sensorData.vibration > 1.5 ? '#ef4444' : '#94a3b8' }}>
                      {alert.sensorData.vibration}g
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 10, color: '#475569', marginBottom: 2 }}>Temp</div>
                    <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: alert.sensorData.temperature > 65 ? '#f59e0b' : '#94a3b8' }}>
                      {alert.sensorData.temperature}°C
                    </div>
                  </div>
                  <ChevronRight size={16} color="#334155" />
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 48, color: '#334155' }}>
            <CheckCircle size={32} style={{ marginBottom: 12 }} />
            <div style={{ fontSize: 15, fontWeight: 600 }}>No alerts match your filters</div>
          </div>
        )}
      </div>
    </div>
  );
}
