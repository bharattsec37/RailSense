import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Map, Bell, AlertTriangle, Cpu,
  BarChart3, Zap, Settings, PlayCircle, LogOut,
  Radio, Shield, ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { ROLE_LABELS, ROLE_COLORS } from '../../types/user';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Command Center' },
  { to: '/map', icon: Map, label: 'Live Railway Map' },
  { to: '/alerts', icon: Bell, label: 'Alert Center' },
  { to: '/incidents', icon: AlertTriangle, label: 'Incident Mgmt' },
  { to: '/nodes', icon: Cpu, label: 'Sensor Nodes' },
  { to: '/ai', icon: Zap, label: 'AI Explainability' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/emergency', icon: Shield, label: 'Emergency Ops' },
  { to: '/demo', icon: PlayCircle, label: 'Demo Mode' },
];

const ADMIN_ITEMS = [
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const alerts = useAppStore(s => s.alerts);
  const liveAlertCount = useAppStore(s => s.liveAlertCount);
  const criticalCount = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;

  const roleColor = user ? ROLE_COLORS[user.role] : '#3b82f6';

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Radio size={18} color="white" />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.02em' }}>
              Rail<span style={{ color: '#3b82f6' }}>Sense</span>
            </div>
            <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Track Intelligence
            </div>
          </div>
        </div>

        {/* Live status */}
        <div style={{
          marginTop: 12, padding: '6px 10px', borderRadius: 8,
          background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span className="status-dot status-online" />
          <span style={{ fontSize: 11, color: '#4ade80', fontWeight: 600 }}>SYSTEM LIVE</span>
          {criticalCount > 0 && (
            <span style={{
              marginLeft: 'auto', background: '#ef4444', color: 'white',
              fontSize: 10, fontWeight: 700, borderRadius: 10,
              padding: '1px 6px', animation: 'pulse-red 1s infinite',
            }}>
              {criticalCount} CRIT
            </span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        <div className="nav-section-label">Operations</div>
        {NAV_ITEMS.map(item => {
          const isAlert = item.to === '/alerts';
          const isDemo = item.to === '/demo';
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon size={16} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {isAlert && liveAlertCount > 0 && (
                <span style={{
                  background: criticalCount > 0 ? '#ef4444' : '#f59e0b',
                  color: 'white', fontSize: 10, fontWeight: 700,
                  borderRadius: 10, padding: '1px 6px', minWidth: 18, textAlign: 'center',
                }}>
                  {liveAlertCount}
                </span>
              )}
              {isDemo && (
                <span style={{
                  background: 'rgba(139,92,246,0.2)', color: '#a78bfa',
                  fontSize: 9, fontWeight: 700, borderRadius: 4, padding: '1px 5px',
                  border: '1px solid rgba(139,92,246,0.3)',
                }}>
                  DEMO
                </span>
              )}
            </NavLink>
          );
        })}

        {user?.role === 'admin' && (
          <>
            <div className="nav-section-label">Administration</div>
            {ADMIN_ITEMS.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <item.icon size={16} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User panel */}
      <div style={{
        padding: 12, borderTop: '1px solid rgba(255,255,255,0.07)',
        margin: '0 8px 8px',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 12px', borderRadius: 10,
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
        }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8, flexShrink: 0,
            background: `linear-gradient(135deg, ${roleColor}33, ${roleColor}66)`,
            border: `1px solid ${roleColor}44`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, color: roleColor,
          }}>
            {user?.avatar}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name}
            </div>
            <div style={{ fontSize: 10, color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user ? ROLE_LABELS[user.role] : ''}
            </div>
          </div>
          <button onClick={logout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 4 }} title="Logout">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
