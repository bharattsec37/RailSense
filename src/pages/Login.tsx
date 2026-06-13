import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radio, Shield, Cpu, User, Lock, ChevronRight, Activity } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import type { UserRole } from '../types/user';
import { ROLE_LABELS, ROLE_COLORS } from '../types/user';

const ROLES: { role: UserRole; desc: string; icon: React.ElementType; perms: string[] }[] = [
  {
    role: 'operator',
    icon: Activity,
    desc: 'Full access to alerts, incidents and emergency operations',
    perms: ['Real-time alerts', 'Incident management', 'Emergency operations', 'Analytics'],
  },
  {
    role: 'engineer',
    icon: Cpu,
    desc: 'Field maintenance and sensor node management',
    perms: ['Node management', 'AI explainability', 'Incident field ops', 'Analytics'],
  },
  {
    role: 'station_master',
    icon: Shield,
    desc: 'Zone-specific monitoring and alert visibility',
    perms: ['Zone alerts', 'Local map view', 'Incident view', 'Zone analytics'],
  },
  {
    role: 'admin',
    icon: Lock,
    desc: 'Complete platform administration and configuration',
    perms: ['All modules', 'User management', 'System config', 'Audit logs'],
  },
];

export default function Login() {
  const [selected, setSelected] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleLogin = () => {
    if (!selected) return;
    setLoading(true);
    setTimeout(() => {
      login(selected);
      navigate('/dashboard');
    }, 1000);
  };

  return (
    <div className="login-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      {/* Animated background orbs */}
      <div style={{
        position: 'fixed', top: '10%', left: '15%', width: 400, height: 400,
        background: 'radial-gradient(circle, rgba(59,130,246,0.06), transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: '10%', right: '10%', width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(139,92,246,0.05), transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 900, position: 'relative' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 72, height: 72, borderRadius: 20,
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            marginBottom: 20, boxShadow: '0 20px 60px rgba(59,130,246,0.3)',
          }}>
            <Radio size={32} color="white" />
          </div>
          <h1 style={{ fontSize: 40, fontWeight: 900, margin: 0, letterSpacing: '-0.03em' }}>
            Rail<span style={{ color: '#3b82f6' }}>Sense</span>
          </h1>
          <p style={{ fontSize: 14, color: '#475569', marginTop: 8, fontWeight: 500 }}>
            AI-Powered Railway Track Health Intelligence System
          </p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 12,
            padding: '4px 14px', borderRadius: 20,
            background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)',
          }}>
            <span className="status-dot status-online" style={{ width: 6, height: 6 }} />
            <span style={{ fontSize: 11, color: '#4ade80', fontWeight: 600 }}>
              20 Nodes Active · Indian Railways Network
            </span>
          </div>
        </div>

        {/* Role selection */}
        <div style={{ marginBottom: 20 }}>
          <p style={{ textAlign: 'center', fontSize: 13, color: '#94a3b8', marginBottom: 20, fontWeight: 500 }}>
            Select your role to access the command center
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {ROLES.map(({ role, icon: Icon, desc, perms }) => {
              const color = ROLE_COLORS[role];
              const isSelected = selected === role;
              return (
                <button
                  key={role}
                  onClick={() => setSelected(role)}
                  style={{
                    background: isSelected ? `${color}12` : 'rgba(13,18,32,0.8)',
                    border: `1px solid ${isSelected ? color + '60' : 'rgba(255,255,255,0.07)'}`,
                    borderRadius: 14, padding: 20, cursor: 'pointer',
                    textAlign: 'left', transition: 'all 0.25s',
                    boxShadow: isSelected ? `0 0 30px ${color}20` : 'none',
                    transform: isSelected ? 'translateY(-2px)' : 'none',
                  }}
                >
                  <div style={{
                    width: 40, height: 40, borderRadius: 10, marginBottom: 14,
                    background: `${color}18`, border: `1px solid ${color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={20} color={color} />
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: isSelected ? color : '#f1f5f9', marginBottom: 4 }}>
                    {ROLE_LABELS[role]}
                  </div>
                  <div style={{ fontSize: 11, color: '#475569', lineHeight: 1.5, marginBottom: 12 }}>
                    {desc}
                  </div>
                  <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                    {perms.map(p => (
                      <li key={p} style={{ fontSize: 10, color: isSelected ? color : '#64748b', fontWeight: 500, marginBottom: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ width: 4, height: 4, borderRadius: '50%', background: isSelected ? color : '#334155', display: 'inline-block' }} />
                        {p}
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>

        {/* Login button */}
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={handleLogin}
            disabled={!selected || loading}
            style={{
              background: selected ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'rgba(255,255,255,0.05)',
              color: selected ? 'white' : '#475569',
              border: 'none', borderRadius: 12, padding: '14px 48px',
              fontSize: 15, fontWeight: 700, cursor: selected ? 'pointer' : 'not-allowed',
              transition: 'all 0.3s', display: 'inline-flex', alignItems: 'center', gap: 8,
              boxShadow: selected ? '0 12px 40px rgba(59,130,246,0.35)' : 'none',
            }}
          >
            {loading ? (
              <><span className="loader" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block' }} /> Authenticating...</>
            ) : (
              <><ChevronRight size={18} /> Enter Command Center</>
            )}
          </button>
          <p style={{ fontSize: 11, color: '#334155', marginTop: 16 }}>
            RailSense v2.4.1 · Edge AI Railway Safety Platform · Made for Indian Railways
          </p>
        </div>
      </div>
    </div>
  );
}
