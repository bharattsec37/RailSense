import React, { useState, useEffect, useRef } from 'react';
import { PlayCircle, StopCircle, ChevronRight, CheckCircle, Clock, Radio, Map, Bell, Brain, Shield, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/appStore';

interface DemoStep {
  id: number;
  title: string;
  desc: string;
  page: string;
  icon: React.ElementType;
  duration: number;    // seconds
  highlight: string;
}

const DEMO_STEPS: DemoStep[] = [
  { id: 1, title: 'System Overview', desc: 'Command Center loads with live KPIs showing 20 nodes active and real-time alert feed streaming data from Indian Railways network.', page: '/dashboard', icon: Radio, duration: 20, highlight: 'dashboard' },
  { id: 2, title: 'Anomaly Detected', desc: 'Track Node RS-KP-047 (Delhi–Ambala Line) detects thermal anomaly: temperature 87.5°C, vibration 2.34g. TinyML classifies: THERMAL BUCKLING.', page: '/map', icon: Map, duration: 25, highlight: 'map' },
  { id: 3, title: 'Alert Generated', desc: 'AI Decision Agent broadcasts STOP TRAIN alert via LoRa network. Confidence: 94.2%. Alert appears in dashboard with pulsing red indicator.', page: '/alerts', icon: Bell, duration: 20, highlight: 'alerts' },
  { id: 4, title: 'AI Explainability', desc: 'Why did the AI fire? Thermal sensor exceeded 65°C threshold. FFT shows anomalous vibration at 12.4Hz. Multi-sensor correlation confirms critical fault.', page: '/ai', icon: Brain, duration: 25, highlight: 'ai' },
  { id: 5, title: 'Incident Created', desc: 'Operator creates incident, assigns Track Team Alpha. Status moves: New → Assigned → In Progress. ETA: 23 minutes to site.', page: '/incidents', icon: Shield, duration: 20, highlight: 'incidents' },
  { id: 6, title: 'Emergency Response', desc: 'Control Room Operator issues Signal Stop and notifies Station Master. Action log records all steps for audit. Track section closed.', page: '/emergency', icon: Shield, duration: 20, highlight: 'emergency' },
];

export default function DemoMode() {
  const navigate = useNavigate();
  const { setDemoMode, setDemoStep, demoStep } = useAppStore();
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const totalDuration = DEMO_STEPS.reduce((s, d) => s + d.duration, 0);

  const goToStep = (step: DemoStep) => {
    setDemoStep(step.id);
    navigate(step.page);
  };

  const startDemo = () => {
    setRunning(true);
    setCompleted([]);
    setProgress(0);
    setDemoMode(true);
    let stepIdx = 0;
    let elapsed = 0;

    const runStep = () => {
      if (stepIdx >= DEMO_STEPS.length) {
        setRunning(false);
        setDemoMode(false);
        return;
      }
      const step = DEMO_STEPS[stepIdx];
      setDemoStep(step.id);
      navigate(step.page);

      timerRef.current = setTimeout(() => {
        setCompleted(prev => [...prev, step.id]);
        elapsed += step.duration;
        setProgress((elapsed / totalDuration) * 100);
        stepIdx++;
        runStep();
      }, step.duration * 1000);
    };
    runStep();
  };

  const stopDemo = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRunning(false);
    setDemoMode(false);
    setDemoStep(0);
    setProgress(0);
  };

  const reset = () => {
    stopDemo();
    setCompleted([]);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div className="glass-card" style={{ padding: 28, textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(139,92,246,0.12), transparent)',
          pointerEvents: 'none',
        }} />
        <div style={{ width: 60, height: 60, borderRadius: 16, background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <PlayCircle size={28} color="white" />
        </div>
        <h1 style={{ margin: '0 0 8px', fontSize: 26, fontWeight: 900, color: '#f1f5f9' }}>
          RailSense Demo Mode
        </h1>
        <p style={{ margin: '0 0 20px', color: '#64748b', fontSize: 14, maxWidth: 500, margin: '0 auto 20px' }}>
          A guided 3-minute walkthrough showcasing the complete fault detection pipeline — from sensor anomaly to emergency response.
        </p>

        {/* Progress bar */}
        {(running || progress > 0) && (
          <div style={{ maxWidth: 400, margin: '0 auto 20px' }}>
            <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 3,
                background: 'linear-gradient(90deg, #8b5cf6, #3b82f6)',
                width: `${progress}%`, transition: 'width 1s ease',
              }} />
            </div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 6 }}>
              Demo progress: {progress.toFixed(0)}% · {totalDuration}s total
            </div>
          </div>
        )}

        {/* Controls */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {!running ? (
            <button className="btn-primary" style={{ padding: '12px 32px', fontSize: 15, fontWeight: 800 }} onClick={startDemo}>
              <PlayCircle size={18} /> Start Demo
            </button>
          ) : (
            <button className="btn-danger" style={{ padding: '12px 32px', fontSize: 15 }} onClick={stopDemo}>
              <StopCircle size={18} /> Stop Demo
            </button>
          )}
          <button className="btn-ghost" style={{ padding: '12px 20px' }} onClick={reset}>
            <RotateCcw size={16} /> Reset
          </button>
        </div>
      </div>

      {/* Step cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        {DEMO_STEPS.map((step, i) => {
          const Icon = step.icon;
          const isDone = completed.includes(step.id);
          const isActive = demoStep === step.id && running;
          return (
            <div
              key={step.id}
              className={`demo-step ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
              onClick={() => !running && goToStep(step)}
              style={{ cursor: running ? 'default' : 'pointer' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  background: isDone ? 'rgba(34,197,94,0.15)' : isActive ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.05)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {isDone
                    ? <CheckCircle size={18} color="#22c55e" />
                    : <Icon size={18} color={isActive ? '#3b82f6' : '#64748b'} />}
                </div>
                <div>
                  <div style={{ fontSize: 10, color: '#475569', fontWeight: 600 }}>STEP {step.id}</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: isDone ? '#4ade80' : isActive ? '#93c5fd' : '#f1f5f9' }}>
                    {step.title}
                  </div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={10} color="#334155" />
                  <span style={{ fontSize: 10, color: '#334155' }}>{step.duration}s</span>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>
                {step.desc}
              </p>
              {isActive && (
                <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div className="status-dot status-online" />
                  <span style={{ fontSize: 11, color: '#4ade80', fontWeight: 600 }}>RUNNING NOW</span>
                </div>
              )}
              {!running && !isDone && (
                <div style={{ marginTop: 10, fontSize: 11, color: '#334155', display: 'flex', alignItems: 'center', gap: 4 }}>
                  Click to navigate <ChevronRight size={11} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Scenario context */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div className="section-title" style={{ marginBottom: 16 }}>
          <Radio size={15} color="#f59e0b" /> Demo Scenario: Thermal Buckling Fault
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div>
            <div style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: 10, fontSize: 13 }}>What Happened</div>
            {[
              'It is peak summer, outdoor temperature 42°C',
              'Track Node RS-KP-047 continuously monitoring Delhi-Ambala Line',
              'Thermal sensor reads 87.5°C (threshold: 65°C)',
              'IMU detects vibration spike at 12.4Hz (rail expansion signature)',
              'Acoustic sensor picks up micro-crack propagation sound',
              'TinyML model correlates all 4 sensors → Thermal Buckling',
              'Confidence score: 94.2% → STOP TRAIN alert triggered',
            ].map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                <span style={{ color: '#f59e0b', fontSize: 13, flexShrink: 0 }}>T+{i * 3}s</span>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{t}</span>
              </div>
            ))}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: 10, fontSize: 13 }}>System Response</div>
            {[
              'LoRa emergency packet broadcast to nearest station',
              'Dashboard alert fires — Control Room Operator notified',
              'Map updates: Node KP-047 turns RED and pulses',
              'AI Explainability panel shows sensor breakdown',
              'Incident INC-1001 auto-created and assigned',
              'Emergency: Signal Stop issued, trains halted',
              'Track Team Alpha dispatched — ETA 23 minutes',
            ].map((t, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                <CheckCircle size={12} color="#22c55e" style={{ flexShrink: 0, marginTop: 2 }} />
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
