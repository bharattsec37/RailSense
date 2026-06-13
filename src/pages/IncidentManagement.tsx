import React, { useState } from 'react';
import { Clock, MapPin, User, ChevronRight, Plus, CheckCircle, AlertTriangle, X } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import type { Incident } from '../types/incident';
import { formatDistanceToNow, format } from 'date-fns';
import { MAINTENANCE_ENGINEERS, MAINTENANCE_TEAMS } from '../services/mockData';

const STATUS_CFG = {
  new:         { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.2)', label: 'New' },
  assigned:    { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)',  border: 'rgba(59,130,246,0.25)', label: 'Assigned' },
  in_progress: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.25)', label: 'In Progress' },
  resolved:    { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.25)', label: 'Resolved' },
};

const PRIORITY_CFG = {
  low:      { color: '#94a3b8', label: 'Low' },
  medium:   { color: '#3b82f6', label: 'Medium' },
  high:     { color: '#f59e0b', label: 'High' },
  critical: { color: '#ef4444', label: 'Critical' },
};

function IncidentCard({ incident, onClick }: { incident: Incident; onClick: () => void }) {
  const scfg = STATUS_CFG[incident.status];
  const pcfg = PRIORITY_CFG[incident.priority];
  return (
    <div className="glass-card" style={{ padding: 14, cursor: 'pointer', marginBottom: 10 }} onClick={onClick}>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 9, fontWeight: 700, color: pcfg.color, background: `${pcfg.color}18`, border: `1px solid ${pcfg.color}40`, borderRadius: 4, padding: '1px 6px' }}>
          {pcfg.label}
        </span>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#f1f5f9', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {incident.title}
        </span>
      </div>
      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {incident.id} · {incident.trackSection}
      </div>
      {incident.assignedTo && (
        <div style={{ fontSize: 10, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
          <User size={9} /> {incident.assignedTo}
        </div>
      )}
      <div style={{ fontSize: 10, color: '#334155', marginTop: 6 }}>
        {formatDistanceToNow(incident.createdAt, { addSuffix: true })}
      </div>
    </div>
  );
}

function IncidentDetailModal({ incident, onClose }: { incident: Incident; onClose: () => void }) {
  const { user } = useAuthStore();
  const { updateIncidentStatus, assignIncident, addIncidentNote } = useAppStore();
  const [note, setNote] = useState('');
  const [assignTo, setAssignTo] = useState(incident.assignedTo || '');
  const [assignTeam, setAssignTeam] = useState(incident.assignedTeam || '');
  const scfg = STATUS_CFG[incident.status];
  const pcfg = PRIORITY_CFG[incident.priority];

  const nextStatus: Record<Incident['status'], Incident['status'] | null> = {
    new: 'assigned',
    assigned: 'in_progress',
    in_progress: 'resolved',
    resolved: null,
  };
  const next = nextStatus[incident.status];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: 720 }}>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: scfg.color, background: scfg.bg, border: `1px solid ${scfg.border}`, borderRadius: 4, padding: '2px 8px' }}>{scfg.label}</span>
              <span style={{ fontSize: 10, fontWeight: 700, color: pcfg.color, background: `${pcfg.color}18`, border: `1px solid ${pcfg.color}30`, borderRadius: 4, padding: '2px 8px' }}>{pcfg.label} Priority</span>
              <span style={{ fontSize: 10, color: '#475569', padding: '2px 8px' }}>{incident.id}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#f1f5f9' }}>{incident.title}</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#475569' }}><X size={18} /></button>
        </div>

        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: 13 }}>{incident.description}</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            {[
              ['Zone', incident.zone],
              ['Track Section', incident.trackSection],
              ['Fault Type', incident.faultType],
              ['Created', format(incident.createdAt, 'dd MMM HH:mm')],
              ['Updated', format(incident.updatedAt, 'dd MMM HH:mm')],
              ['ETA', incident.estimatedETA ? `${incident.estimatedETA} min` : 'TBD'],
            ].map(([k, v]) => (
              <div key={k as string} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '8px 10px' }}>
                <div style={{ fontSize: 9, color: '#475569', fontWeight: 600, marginBottom: 2 }}>{k}</div>
                <div style={{ fontSize: 12, color: '#f1f5f9', fontWeight: 600 }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Assignment */}
          {incident.status !== 'resolved' && (
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 10 }}>Assignment</div>
              <div style={{ display: 'flex', gap: 10 }}>
                <select className="input-dark" value={assignTo} onChange={e => setAssignTo(e.target.value)}>
                  <option value="">Select Engineer...</option>
                  {MAINTENANCE_ENGINEERS.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
                <select className="input-dark" value={assignTeam} onChange={e => setAssignTeam(e.target.value)}>
                  <option value="">Select Team...</option>
                  {MAINTENANCE_TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <button className="btn-primary" onClick={() => assignIncident(incident.id, assignTo, assignTeam)} style={{ whiteSpace: 'nowrap' }}>
                  Assign
                </button>
              </div>
            </div>
          )}

          {/* Notes timeline */}
          {incident.notes.length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 10 }}>Activity Log</div>
              {incident.notes.map(note => (
                <div key={note.id} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <User size={12} color="#3b82f6" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#f1f5f9', marginBottom: 2 }}>{note.author}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 2 }}>{note.text}</div>
                    <div style={{ fontSize: 10, color: '#334155' }}>{formatDistanceToNow(note.createdAt, { addSuffix: true })}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add note */}
          {incident.status !== 'resolved' && (
            <div style={{ display: 'flex', gap: 10 }}>
              <input
                className="input-dark"
                placeholder="Add a note..."
                value={note}
                onChange={e => setNote(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && note.trim()) {
                    addIncidentNote(incident.id, user?.name || 'Operator', note.trim());
                    setNote('');
                  }
                }}
              />
              <button className="btn-ghost" onClick={() => { if (note.trim()) { addIncidentNote(incident.id, user?.name || 'Operator', note.trim()); setNote(''); } }}>
                <Plus size={14} />
              </button>
            </div>
          )}

          {/* Status advance */}
          {next && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn-ghost" onClick={onClose}>Cancel</button>
              <button className="btn-primary" onClick={() => { updateIncidentStatus(incident.id, next); onClose(); }}>
                Move to: {STATUS_CFG[next].label} <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function IncidentManagement() {
  const incidents = useAppStore(s => s.incidents);
  const [modalIncident, setModalIncident] = useState<Incident | null>(null);

  const cols: Incident['status'][] = ['new', 'assigned', 'in_progress', 'resolved'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, height: '100%' }}>
      {modalIncident && <IncidentDetailModal incident={modalIncident} onClose={() => setModalIncident(null)} />}

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {cols.map(s => {
          const cfg = STATUS_CFG[s];
          const count = incidents.filter(i => i.status === s).length;
          return (
            <div key={s} className="kpi-card" style={{ padding: 16 }}>
              <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>
                {cfg.label}
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, color: cfg.color }}>{count}</div>
            </div>
          );
        })}
      </div>

      {/* Kanban Board */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, flex: 1 }}>
        {cols.map(status => {
          const cfg = STATUS_CFG[status];
          const col = incidents.filter(i => i.status === status);
          return (
            <div key={status} className="kanban-col">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.color }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: cfg.color }}>{cfg.label}</span>
                <span style={{ marginLeft: 'auto', fontSize: 11, background: `${cfg.color}18`, color: cfg.color, border: `1px solid ${cfg.border}`, borderRadius: 10, padding: '0 7px' }}>
                  {col.length}
                </span>
              </div>
              <div style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 340px)' }}>
                {col.map(inc => (
                  <IncidentCard key={inc.id} incident={inc} onClick={() => setModalIncident(inc)} />
                ))}
                {col.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '24px 0', color: '#334155', fontSize: 12 }}>
                    No incidents
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
