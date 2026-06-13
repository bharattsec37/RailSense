import { create } from 'zustand';
import type { Alert } from '../types/alert';
import type { SensorNode } from '../types/node';
import type { Incident } from '../types/incident';
import {
  generateNodes,
  generateAlerts,
  generateIncidents,
  generateAlertHistory,
  generateVibrationTimeSeries,
  generateNetworkHealthHistory,
  generateFaultTypeDistribution,
} from '../services/mockData';

const initialNodes = generateNodes();
const initialAlerts = generateAlerts(initialNodes);
const initialIncidents = generateIncidents(initialAlerts);

interface AppState {
  nodes: SensorNode[];
  alerts: Alert[];
  incidents: Incident[];
  alertHistory: ReturnType<typeof generateAlertHistory>;
  vibrationSeries: ReturnType<typeof generateVibrationTimeSeries>;
  networkHealth: ReturnType<typeof generateNetworkHealthHistory>;
  faultDistribution: ReturnType<typeof generateFaultTypeDistribution>;
  selectedAlert: Alert | null;
  selectedNode: SensorNode | null;
  selectedIncident: Incident | null;
  demoMode: boolean;
  demoStep: number;
  liveAlertCount: number;

  // Actions
  setSelectedAlert: (a: Alert | null) => void;
  setSelectedNode: (n: SensorNode | null) => void;
  setSelectedIncident: (i: Incident | null) => void;
  acknowledgeAlert: (id: string, by: string) => void;
  resolveAlert: (id: string) => void;
  updateIncidentStatus: (id: string, status: Incident['status']) => void;
  assignIncident: (id: string, to: string, team: string) => void;
  addIncidentNote: (id: string, author: string, text: string) => void;
  setDemoMode: (v: boolean) => void;
  setDemoStep: (s: number) => void;
  pushLiveAlert: (alert: Alert) => void;
  refreshData: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  nodes: initialNodes,
  alerts: initialAlerts,
  incidents: initialIncidents,
  alertHistory: generateAlertHistory(),
  vibrationSeries: generateVibrationTimeSeries(),
  networkHealth: generateNetworkHealthHistory(),
  faultDistribution: generateFaultTypeDistribution(),
  selectedAlert: null,
  selectedNode: null,
  selectedIncident: null,
  demoMode: false,
  demoStep: 0,
  liveAlertCount: initialAlerts.filter(a => a.status === 'active').length,

  setSelectedAlert: (a) => set({ selectedAlert: a }),
  setSelectedNode: (n) => set({ selectedNode: n }),
  setSelectedIncident: (i) => set({ selectedIncident: i }),

  acknowledgeAlert: (id, by) =>
    set((s) => ({
      alerts: s.alerts.map(a =>
        a.id === id ? { ...a, status: 'acknowledged', acknowledgedBy: by, acknowledgedAt: new Date() } : a
      ),
    })),

  resolveAlert: (id) =>
    set((s) => ({
      alerts: s.alerts.map(a =>
        a.id === id ? { ...a, status: 'resolved' } : a
      ),
      liveAlertCount: s.liveAlertCount - 1,
    })),

  updateIncidentStatus: (id, status) =>
    set((s) => ({
      incidents: s.incidents.map(i =>
        i.id === id ? { ...i, status, updatedAt: new Date(), resolvedAt: status === 'resolved' ? new Date() : undefined } : i
      ),
    })),

  assignIncident: (id, to, team) =>
    set((s) => ({
      incidents: s.incidents.map(i =>
        i.id === id ? { ...i, assignedTo: to, assignedTeam: team, status: 'assigned', updatedAt: new Date() } : i
      ),
    })),

  addIncidentNote: (id, author, text) =>
    set((s) => ({
      incidents: s.incidents.map(i =>
        i.id === id
          ? { ...i, notes: [...i.notes, { id: Math.random().toString(36).slice(2), author, text, createdAt: new Date() }], updatedAt: new Date() }
          : i
      ),
    })),

  setDemoMode: (v) => set({ demoMode: v, demoStep: 0 }),
  setDemoStep: (s) => set({ demoStep: s }),

  pushLiveAlert: (alert) =>
    set((s) => ({
      alerts: [alert, ...s.alerts],
      liveAlertCount: s.liveAlertCount + 1,
    })),

  refreshData: () => {
    const nodes = generateNodes();
    const alerts = generateAlerts(nodes);
    set({
      nodes,
      alerts,
      incidents: generateIncidents(alerts),
      liveAlertCount: alerts.filter(a => a.status === 'active').length,
    });
  },
}));
