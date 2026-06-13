import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, RefreshCw, Wifi, Clock } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { ROLE_LABELS, ROLE_COLORS } from '../../types/user';
import { format } from 'date-fns';

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Command Center', subtitle: 'Real-time railway infrastructure overview' },
  '/map': { title: 'Live Railway Map', subtitle: 'GPS-based track and fault visualization' },
  '/alerts': { title: 'Alert Center', subtitle: 'Real-time anomaly detection feed' },
  '/incidents': { title: 'Incident Management', subtitle: 'Track and resolve infrastructure incidents' },
  '/nodes': { title: 'Sensor Node Network', subtitle: 'Monitor all deployed sensor nodes' },
  '/ai': { title: 'AI Explainability', subtitle: 'Understand AI fault classification decisions' },
  '/analytics': { title: 'Historical Analytics', subtitle: 'Trends, reliability metrics and reports' },
  '/emergency': { title: 'Emergency Operations', subtitle: 'Emergency response and control actions' },
  '/demo': { title: 'Demo Mode', subtitle: 'Guided hackathon demonstration scenario' },
  '/settings': { title: 'System Settings', subtitle: 'Platform configuration and administration' },
};

export default function TopBar() {
  const { user } = useAuthStore();
  const { pathname } = useLocation();
  const alerts = useAppStore(s => s.alerts);
  const { refreshData } = useAppStore();
  const [now, setNow] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);

  const page = PAGE_TITLES[pathname] || { title: 'RailSense', subtitle: '' };
  const activeAlerts = alerts.filter(a => a.status === 'active');
  const critCount = activeAlerts.filter(a => a.severity === 'critical').length;
  const roleColor = user ? ROLE_COLORS[user.role] : '#3b82f6';

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => { refreshData(); setRefreshing(false); }, 1200);
  };

  return (
    <header className="topbar">
      {/* Page title */}
      <div style={{ flex: 1 }}>
        <h1 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', margin: 0, lineHeight: 1.2 }}>
          {page.title}
        </h1>
        <p style={{ fontSize: 11, color: '#475569', margin: 0, marginTop: 2 }}>
          {page.subtitle}
        </p>
      </div>

      {/* Network health */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '6px 12px', borderRadius: 8,
        background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)',
      }}>
        <Wifi size={12} color="#4ade80" />
        <span style={{ fontSize: 11, color: '#4ade80', fontWeight: 600 }}>Network 97.4%</span>
      </div>

      {/* Clock */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '6px 12px', borderRadius: 8,
        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
      }}>
        <Clock size={12} color="#94a3b8" />
        <span className="mono" style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>
          {format(now, 'HH:mm:ss')}
        </span>
        <span style={{ fontSize: 10, color: '#475569' }}>IST</span>
      </div>

      {/* Alert bell */}
      <div style={{ position: 'relative' }}>
        <button style={{
          background: critCount > 0 ? 'rgba(239,68,68,0.12)' : 'rgba(255,255,255,0.04)',
          border: `1px solid ${critCount > 0 ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.07)'}`,
          borderRadius: 8, padding: '7px 10px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 6,
          color: critCount > 0 ? '#f87171' : '#94a3b8',
          transition: 'all 0.2s',
        }}>
          <Bell size={15} className={critCount > 0 ? 'blink' : ''} />
          {activeAlerts.length > 0 && (
            <span style={{
              fontSize: 11, fontWeight: 700,
              color: critCount > 0 ? '#f87171' : '#f59e0b',
            }}>
              {activeAlerts.length}
            </span>
          )}
        </button>
      </div>

      {/* Refresh */}
      <button onClick={handleRefresh} className="btn-ghost" style={{ padding: '7px 10px' }}>
        <RefreshCw size={14} className={refreshing ? 'loader' : ''} />
      </button>

      {/* User badge */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '6px 12px', borderRadius: 8,
        background: `${roleColor}11`, border: `1px solid ${roleColor}33`,
      }}>
        <div style={{
          width: 26, height: 26, borderRadius: 6,
          background: `linear-gradient(135deg, ${roleColor}44, ${roleColor}88)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, fontWeight: 800, color: roleColor,
        }}>
          {user?.avatar}
        </div>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#f1f5f9' }}>{user?.name}</div>
          <div style={{ fontSize: 10, color: roleColor, fontWeight: 500 }}>
            {user ? ROLE_LABELS[user.role] : ''}
          </div>
        </div>
      </div>
    </header>
  );
}
