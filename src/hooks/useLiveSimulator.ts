import { useEffect, useRef } from 'react';
import { useAppStore } from '../store/appStore';
import { generateAlerts, generateNodes } from '../services/mockData';

/**
 * Simulates a WebSocket connection that pushes live alerts periodically.
 * In production this would connect to a real WebSocket server.
 */
export function useLiveAlertSimulator() {
  const { nodes, pushLiveAlert } = useAppStore();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Push a new alert every 18-35 seconds (demo pace)
    const scheduleNext = () => {
      const delay = 18000 + Math.random() * 17000;
      timerRef.current = setTimeout(() => {
        const freshAlerts = generateAlerts(nodes);
        const pick = freshAlerts[Math.floor(Math.random() * Math.min(3, freshAlerts.length))];
        if (pick) {
          pushLiveAlert({ ...pick, createdAt: new Date() });
        }
        scheduleNext();
      }, delay);
    };
    scheduleNext();
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [nodes, pushLiveAlert]);
}

/**
 * Simulates real-time sensor reading updates on visible nodes.
 */
export function useSensorTick() {
  const nodes = useAppStore(s => s.nodes);
  const refreshData = useAppStore(s => s.refreshData);

  useEffect(() => {
    const t = setInterval(() => {
      // Just refresh nodes occasionally
    }, 5000);
    return () => clearInterval(t);
  }, [nodes, refreshData]);
}
