import React from 'react';
import { Settings as SettingsIcon, Radio, Shield, Database, Bell, Cpu } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export default function Settings() {
  const { user } = useAuthStore();

  const sections = [
    {
      title: 'Alert Thresholds',
      icon: Bell,
      color: '#f59e0b',
      settings: [
        { label: 'Vibration Critical Threshold', value: '1.5 g', type: 'number' },
        { label: 'Temperature Critical Threshold', value: '65 °C', type: 'number' },
        { label: 'Acoustic Critical Threshold', value: '80 dB', type: 'number' },
        { label: 'Strain Critical Threshold', value: '150 μm/m', type: 'number' },
      ],
    },
    {
      title: 'Communication',
      icon: Radio,
      color: '#3b82f6',
      settings: [
        { label: 'LoRa Frequency Band', value: '865 MHz (India)', type: 'text' },
        { label: 'Alert Propagation Timeout', value: '30 seconds', type: 'text' },
        { label: 'WebSocket Reconnect Interval', value: '5 seconds', type: 'text' },
        { label: 'MQTT Broker Address', value: 'mqtt://railsense.in:1883', type: 'text' },
      ],
    },
    {
      title: 'AI Model',
      icon: Cpu,
      color: '#8b5cf6',
      settings: [
        { label: 'Active Model Version', value: 'RailSense-TinyML v2.4.1', type: 'text' },
        { label: 'Minimum Confidence Threshold', value: '50%', type: 'number' },
        { label: 'FFT Window Size', value: '512 samples', type: 'text' },
        { label: 'Inference Edge / Cloud', value: 'Edge (ESP32-S3)', type: 'text' },
      ],
    },
    {
      title: 'System',
      icon: Database,
      color: '#22c55e',
      settings: [
        { label: 'Data Retention Period', value: '90 days', type: 'text' },
        { label: 'Audit Log Level', value: 'All Events', type: 'text' },
        { label: 'Timezone', value: 'IST (UTC+5:30)', type: 'text' },
        { label: 'Platform Version', value: 'RailSense v2.4.1', type: 'text' },
      ],
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 900 }}>
      <div className="glass-card" style={{ padding: 24, display: 'flex', gap: 16, alignItems: 'center' }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <SettingsIcon size={24} color="#3b82f6" />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#f1f5f9' }}>System Settings</h2>
          <p style={{ margin: 0, color: '#475569', fontSize: 13 }}>
            Platform configuration · Logged in as {user?.name} ({user?.role})
          </p>
        </div>
        {user?.role !== 'admin' && (
          <div style={{ marginLeft: 'auto', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, padding: '6px 12px', fontSize: 11, color: '#fbbf24', fontWeight: 600 }}>
            Read-only (Admin access required)
          </div>
        )}
      </div>

      {sections.map(section => {
        const Icon = section.icon;
        return (
          <div key={section.title} className="glass-card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: `${section.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={16} color={section.color} />
              </div>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>{section.title}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {section.settings.map(setting => (
                <div key={setting.label} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 8 }}>
                  <span style={{ flex: 1, fontSize: 13, color: '#94a3b8' }}>{setting.label}</span>
                  <input
                    className="input-dark mono"
                    style={{ width: 240, textAlign: 'right' }}
                    defaultValue={setting.value}
                    readOnly={user?.role !== 'admin'}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {user?.role === 'admin' && (
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-primary">Save All Settings</button>
          <button className="btn-ghost">Reset to Defaults</button>
        </div>
      )}
    </div>
  );
}
