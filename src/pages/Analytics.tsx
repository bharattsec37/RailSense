import React from 'react';
import { TrendingUp, BarChart3, Activity, PieChart } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, PieChart as RPie, Pie, Cell,
  LineChart, Line, Legend,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;
  return (
    <div className="custom-tooltip">
      <div style={{ color: '#94a3b8', fontSize: 11, marginBottom: 4 }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block' }} />
          <span style={{ color: '#94a3b8', fontSize: 11 }}>{p.name}:</span>
          <span style={{ color: '#f1f5f9', fontWeight: 600 }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

const PIE_COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#8b5cf6', '#06b6d4', '#ec4899'];

export default function Analytics() {
  const alertHistory = useAppStore(s => s.alertHistory);
  const networkHealth = useAppStore(s => s.networkHealth);
  const faultDistribution = useAppStore(s => s.faultDistribution);
  const nodes = useAppStore(s => s.nodes);
  const alerts = useAppStore(s => s.alerts);

  const resolvedAlerts = alerts.filter(a => a.status === 'resolved').length;
  const avgResponseTime = '23 min';
  const uptimePct = ((nodes.filter(n => n.status === 'online').length / nodes.length) * 100).toFixed(1);

  const zoneData = [...new Set(nodes.map(n => n.zone))].map(zone => ({
    zone: zone.split(' ')[0],
    nodes: nodes.filter(n => n.zone === zone).length,
    alerts: alerts.filter(a => a.zone === zone).length,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          ['Total Alerts (30d)', alerts.length, '#3b82f6'],
          ['Resolved', resolvedAlerts, '#22c55e'],
          ['Avg Response', avgResponseTime, '#f59e0b'],
          ['Network Uptime', `${uptimePct}%`, '#8b5cf6'],
        ].map(([label, val, color]) => (
          <div key={label as string} className="kpi-card" style={{ padding: 16 }}>
            <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: color as string }}>{val}</div>
          </div>
        ))}
      </div>

      {/* 30-day alert history */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div className="section-header">
          <span className="section-title"><TrendingUp size={15} color="#3b82f6" /> 30-Day Alert History</span>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={alertHistory} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="ac" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="aw" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="awt" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fontSize: 9 }} interval={4} />
            <YAxis tick={{ fontSize: 9 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Area type="monotone" dataKey="critical" name="Critical" stroke="#ef4444" fill="url(#ac)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="caution"  name="Caution"  stroke="#f59e0b" fill="url(#aw)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="watch"    name="Watch"    stroke="#22c55e" fill="url(#awt)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Fault type distribution */}
        <div className="glass-card" style={{ padding: 20 }}>
          <div className="section-title" style={{ marginBottom: 16 }}>
            <PieChart size={15} color="#8b5cf6" /> Fault Type Distribution
          </div>
          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <ResponsiveContainer width={180} height={180}>
              <RPie>
                <Pie data={faultDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {faultDistribution.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </RPie>
            </ResponsiveContainer>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {faultDistribution.map((d, i) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: '#94a3b8', flex: 1 }}>{d.name}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#f1f5f9' }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Network health over 24h */}
        <div className="glass-card" style={{ padding: 20 }}>
          <div className="section-title" style={{ marginBottom: 16 }}>
            <Activity size={15} color="#22c55e" /> 24-Hour Network Health
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={networkHealth} margin={{ left: -20, right: 5 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="hour" tick={{ fontSize: 9 }} interval={3} />
              <YAxis domain={[85, 100]} tick={{ fontSize: 9 }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="health" name="Health %" stroke="#22c55e" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Zone comparison */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div className="section-title" style={{ marginBottom: 16 }}>
          <BarChart3 size={15} color="#f59e0b" /> Zone-wise Node & Alert Distribution
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={zoneData} margin={{ left: -20, right: 5 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="zone" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 9 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="nodes" name="Nodes" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="alerts" name="Alerts" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
