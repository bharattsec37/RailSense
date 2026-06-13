import React, { useState } from 'react';
import { Zap, Brain, Activity, Thermometer, Volume2, Gauge } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import type { Alert } from '../types/alert';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, ReferenceLine, CartesianGrid, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts';

const FAULT_LABELS: Record<string, string> = {
  micro_crack: 'Micro-Crack Detected',
  joint_fatigue: 'Joint Fatigue',
  thermal_buckling: 'Thermal Buckling (Sun Kink)',
  structural_degradation: 'Structural Degradation',
  abnormal_vibration: 'Abnormal Vibration Pattern',
  track_warping: 'Track Warping',
  derailment_risk: 'Derailment Risk',
};

const SEV_CFG = {
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', label: '🔴 STOP TRAIN' },
  caution:  { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: '🟡 CAUTION' },
  watch:    { color: '#22c55e', bg: 'rgba(34,197,94,0.08)', label: '🟢 WATCH' },
};

function ConfidenceBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: '#94a3b8' }}>{label}</span>
        <span className="mono" style={{ fontSize: 12, fontWeight: 700, color }}>{value.toFixed(0)}%</span>
      </div>
      <div className="confidence-bar">
        <div className="confidence-fill" style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }} />
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="custom-tooltip">
      <div style={{ color: '#94a3b8', fontSize: 11 }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: '#f1f5f9', fontWeight: 700 }}>{p.value?.toFixed ? p.value.toFixed(3) : p.value}</div>
      ))}
    </div>
  );
};

export default function AIExplainability() {
  const alerts = useAppStore(s => s.alerts);
  const vibrationSeries = useAppStore(s => s.vibrationSeries);

  const activeAlerts = alerts.filter(a => a.severity !== 'watch');
  const [selected, setSelected] = useState<Alert>(activeAlerts[0] || alerts[0]);

  if (!selected) return <div style={{ color: '#475569', padding: 48, textAlign: 'center' }}>No alerts to explain.</div>;

  const cfg = SEV_CFG[selected.severity];
  const ai = selected.aiExplanation;

  // Radar data for multi-sensor view
  const radarData = ai.sensorContributions.map(c => ({
    sensor: c.sensor.split(' ')[0],
    contribution: c.contribution,
    threshold: 70,
  }));

  // FFT chart data (first 20 points from explanation)
  const fftData = ai.fftAnalysis.map(p => ({
    freq: `${p.frequency}Hz`,
    amp: p.amplitude,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Alert selector */}
      <div className="glass-card" style={{ padding: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
          Select Alert to Explain
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {activeAlerts.slice(0, 8).map(a => {
            const c = SEV_CFG[a.severity];
            const isSelected = selected.id === a.id;
            return (
              <button
                key={a.id}
                onClick={() => setSelected(a)}
                style={{
                  background: isSelected ? c.bg : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isSelected ? c.color + '50' : 'rgba(255,255,255,0.07)'}`,
                  borderRadius: 8, padding: '6px 12px', cursor: 'pointer',
                  color: isSelected ? c.color : '#64748b', fontSize: 12, fontWeight: 600,
                }}
              >
                {a.trackSection}
              </button>
            );
          })}
        </div>
      </div>

      {/* Header */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Brain size={26} color={cfg.color} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: cfg.color, background: cfg.bg, padding: '2px 10px', borderRadius: 6 }}>{cfg.label}</span>
              <span style={{ fontSize: 12, color: '#475569' }}>{selected.id} · {selected.trackSection}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>
              {FAULT_LABELS[selected.faultType]}
            </h2>
            <p style={{ margin: 0, color: '#64748b', fontSize: 13 }}>{ai.primaryTrigger}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, color: '#475569', marginBottom: 4 }}>AI CONFIDENCE</div>
            <div style={{ fontSize: 42, fontWeight: 900, color: cfg.color, lineHeight: 1 }}>{selected.confidence}%</div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>{ai.modelVersion}</div>
            <div style={{ fontSize: 11, color: '#475569' }}>Inference: {ai.inferenceTimeMs}ms</div>
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Sensor Contributions */}
        <div className="glass-card" style={{ padding: 20 }}>
          <div className="section-title" style={{ marginBottom: 16 }}>
            <Zap size={15} color="#3b82f6" /> Sensor Contribution Analysis
          </div>
          {ai.sensorContributions.map((c) => {
            const statusColor = c.status === 'critical' ? '#ef4444' : c.status === 'elevated' ? '#f59e0b' : '#22c55e';
            return (
              <div key={c.sensor} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#f1f5f9' }}>{c.sensor}</span>
                    <span className="mono" style={{ fontSize: 11, color: statusColor, marginLeft: 8 }}>
                      {c.value}{c.unit}
                    </span>
                    {c.status !== 'normal' && (
                      <span style={{ fontSize: 9, marginLeft: 6, color: statusColor, background: `${statusColor}15`, padding: '1px 5px', borderRadius: 3, fontWeight: 700 }}>
                        {c.status.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: statusColor }}>{c.contribution.toFixed(0)}%</span>
                </div>
                <div className="confidence-bar">
                  <div className="confidence-fill" style={{ width: `${c.contribution}%`, background: `linear-gradient(90deg, ${statusColor}66, ${statusColor})` }} />
                </div>
                <div style={{ fontSize: 9, color: '#334155', marginTop: 2 }}>
                  Threshold: {c.threshold}{c.unit}
                </div>
              </div>
            );
          })}
        </div>

        {/* Multi-sensor radar */}
        <div className="glass-card" style={{ padding: 20 }}>
          <div className="section-title" style={{ marginBottom: 16 }}>
            <Activity size={15} color="#3b82f6" /> Multi-Sensor Correlation
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="sensor" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#475569', fontSize: 9 }} />
              <Radar name="Contribution" dataKey="contribution" stroke={cfg.color} fill={cfg.color} fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Threshold" dataKey="threshold" stroke="#334155" fill="transparent" strokeDasharray="4 2" />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* FFT Analysis */}
        <div className="glass-card" style={{ padding: 20 }}>
          <div className="section-title" style={{ marginBottom: 4 }}>
            <Activity size={15} color="#8b5cf6" /> FFT Vibration Spectrum
          </div>
          <p style={{ fontSize: 11, color: '#475569', marginBottom: 14 }}>
            Dominant frequency at {selected.sensorData.fftPeak}Hz — anomaly signature detected
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={fftData} margin={{ left: -20 }}>
              <XAxis dataKey="freq" tick={{ fontSize: 9 }} interval={1} />
              <YAxis tick={{ fontSize: 9 }} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0.5} stroke="#ef4444" strokeDasharray="4 2" label={{ value: 'Threshold', fill: '#ef4444', fontSize: 9 }} />
              <Bar dataKey="amp" name="Amplitude" radius={[2, 2, 0, 0]}
                fill="#3b82f6"
                label={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Vibration waveform */}
        <div className="glass-card" style={{ padding: 20 }}>
          <div className="section-title" style={{ marginBottom: 4 }}>
            <Activity size={15} color="#22c55e" /> Vibration Waveform (1hr)
          </div>
          <p style={{ fontSize: 11, color: '#475569', marginBottom: 14 }}>
            Red line = anomaly onset · Green = normal baseline
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={vibrationSeries.slice(-30)} margin={{ left: -20 }}>
              <XAxis dataKey="time" tick={{ fontSize: 9 }} interval={4} />
              <YAxis tick={{ fontSize: 9 }} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={1.5} stroke="#ef4444" strokeDasharray="4 2" />
              <Line type="monotone" dataKey="normal" stroke="#22c55e" strokeWidth={1.5} dot={false} name="Baseline" />
              <Line type="monotone" dataKey="current" stroke={cfg.color} strokeWidth={2} dot={false} name="Current" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Risk factors + recommendation */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="glass-card" style={{ padding: 20 }}>
          <div className="section-title" style={{ marginBottom: 12 }}>Risk Factors</div>
          {ai.riskFactors.map((r, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', alignItems: 'center' }}>
              <span style={{ color: cfg.color, fontSize: 14, flexShrink: 0 }}>›</span>
              <span style={{ fontSize: 13, color: '#94a3b8' }}>{r}</span>
            </div>
          ))}
        </div>
        <div className="glass-card" style={{ padding: 20 }}>
          <div className="section-title" style={{ marginBottom: 12 }}>Recommended Action</div>
          <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, padding: 16, marginBottom: 14 }}>
            <p style={{ margin: 0, color: '#fbbf24', fontSize: 14, fontWeight: 600, lineHeight: 1.6 }}>
              {ai.recommendation}
            </p>
          </div>
          <div style={{ fontSize: 11, color: '#334155' }}>
            Generated by {ai.modelVersion} · Inference time: {ai.inferenceTimeMs}ms
          </div>
        </div>
      </div>
    </div>
  );
}
