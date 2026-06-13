import type { Alert, AlertSeverity, FaultType, SensorContribution } from '../types/alert';
import type { SensorNode } from '../types/node';
import type { Incident } from '../types/incident';

// ─── Indian Railway zones and track data ───
const ZONES = ['Northern', 'Southern', 'Eastern', 'Western', 'Central', 'South Central', 'Northeast Frontier'];
const LINES: Record<string, string[]> = {
  Northern: ['Delhi-Ambala Line', 'Delhi-Mathura Line', 'Ambala-Kalka Line'],
  Southern: ['Chennai-Coimbatore Line', 'Chennai-Bengaluru Line', 'Salem Line'],
  Eastern: ['Howrah-Asansol Line', 'Howrah-Bardhaman Line'],
  Western: ['Mumbai-Ahmedabad Line', 'Mumbai-Pune Line', 'Surat Line'],
  Central: ['Mumbai-Nagpur Line', 'Nagpur-Itarsi Line'],
  'South Central': ['Hyderabad-Secunderabad', 'Vijayawada Line'],
  'Northeast Frontier': ['Guwahati-Dibrugarh', 'Lumding Line'],
};

const FAULT_TYPES: FaultType[] = [
  'micro_crack', 'joint_fatigue', 'thermal_buckling',
  'structural_degradation', 'abnormal_vibration', 'track_warping', 'derailment_risk'
];

const FAULT_LABELS: Record<FaultType, string> = {
  micro_crack: 'Micro-Crack Detected',
  joint_fatigue: 'Joint Fatigue',
  thermal_buckling: 'Thermal Buckling (Sun Kink)',
  structural_degradation: 'Structural Degradation',
  abnormal_vibration: 'Abnormal Vibration Pattern',
  track_warping: 'Track Warping',
  derailment_risk: 'Derailment Risk',
};

const MAINTENANCE_TEAMS = [
  'Track Team Alpha', 'Track Team Bravo', 'Emergency Response Unit',
  'Zone Maintenance Crew', 'Rapid Response Team',
];

const MAINTENANCE_ENGINEERS = [
  'Rajesh Kumar', 'Priya Sharma', 'Amit Singh', 'Sunita Patel',
  'Vikram Rao', 'Ananya Nair', 'Deepak Gupta',
];

// Node locations scattered across India's rail network
const NODE_POSITIONS: { lat: number; lng: number; zone: string; line: string; section: string }[] = [
  { lat: 28.6139, lng: 77.2090, zone: 'Northern', line: 'Delhi-Ambala Line', section: 'KP-001' },
  { lat: 28.9845, lng: 77.7064, zone: 'Northern', line: 'Delhi-Ambala Line', section: 'KP-047' },
  { lat: 30.3398, lng: 76.3869, zone: 'Northern', line: 'Delhi-Ambala Line', section: 'KP-112' },
  { lat: 22.5726, lng: 88.3639, zone: 'Eastern', line: 'Howrah-Asansol Line', section: 'HW-023' },
  { lat: 23.2324, lng: 87.8615, zone: 'Eastern', line: 'Howrah-Bardhaman Line', section: 'HW-078' },
  { lat: 19.0760, lng: 72.8777, zone: 'Western', line: 'Mumbai-Ahmedabad Line', section: 'MB-015' },
  { lat: 21.1702, lng: 72.8311, zone: 'Western', line: 'Mumbai-Ahmedabad Line', section: 'MB-089' },
  { lat: 23.0225, lng: 72.5714, zone: 'Western', line: 'Mumbai-Ahmedabad Line', section: 'MB-156' },
  { lat: 13.0827, lng: 80.2707, zone: 'Southern', line: 'Chennai-Coimbatore Line', section: 'CH-034' },
  { lat: 11.0168, lng: 76.9558, zone: 'Southern', line: 'Chennai-Coimbatore Line', section: 'CH-201' },
  { lat: 12.9716, lng: 77.5946, zone: 'Southern', line: 'Chennai-Bengaluru Line', section: 'BN-067' },
  { lat: 21.1458, lng: 79.0882, zone: 'Central', line: 'Mumbai-Nagpur Line', section: 'NG-044' },
  { lat: 17.3850, lng: 78.4867, zone: 'South Central', line: 'Hyderabad-Secunderabad', section: 'HY-011' },
  { lat: 26.1445, lng: 91.7362, zone: 'Northeast Frontier', line: 'Guwahati-Dibrugarh', section: 'GW-029' },
  { lat: 25.5788, lng: 85.1214, zone: 'Eastern', line: 'Howrah-Bardhaman Line', section: 'PT-055' },
  { lat: 26.8467, lng: 80.9462, zone: 'Northern', line: 'Delhi-Mathura Line', section: 'LK-088' },
  { lat: 18.5204, lng: 73.8567, zone: 'Central', line: 'Mumbai-Pune Line', section: 'PN-003' },
  { lat: 22.3072, lng: 73.1812, zone: 'Western', line: 'Surat Line', section: 'VD-091' },
  { lat: 15.3173, lng: 75.7139, zone: 'Southern', line: 'Salem Line', section: 'HB-037' },
  { lat: 27.1767, lng: 78.0081, zone: 'Northern', line: 'Delhi-Mathura Line', section: 'AG-122' },
];

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
function randInt(min: number, max: number) {
  return Math.floor(rand(min, max + 1));
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function genId(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

function hoursAgo(h: number): Date {
  return new Date(Date.now() - h * 3600000);
}

// ─── Generate Sensor Nodes ───
export function generateNodes(): SensorNode[] {
  return NODE_POSITIONS.map((pos, i) => {
    const statuses: SensorNode['status'][] = ['online', 'online', 'online', 'warning', 'critical', 'offline'];
    const status = statuses[Math.floor(Math.random() * (i < 14 ? 3 : statuses.length))];
    return {
      id: `NODE-${String(i + 1).padStart(3, '0')}`,
      name: `RS-${pos.section}`,
      lat: pos.lat + (Math.random() - 0.5) * 0.05,
      lng: pos.lng + (Math.random() - 0.5) * 0.05,
      zone: pos.zone,
      line: pos.line,
      trackSection: pos.section,
      status,
      battery: status === 'offline' ? randInt(0, 15) : randInt(35, 100),
      signal: status === 'offline' ? 0 : randInt(40, 100),
      uptime: status === 'offline' ? 0 : randInt(24, 8760),
      lastPing: status === 'offline' ? hoursAgo(randInt(12, 72)) : new Date(Date.now() - randInt(1000, 60000)),
      firmwareVersion: `v${randInt(2, 3)}.${randInt(0, 9)}.${randInt(0, 20)}`,
      mountType: pick(['track', 'sleeper', 'bogie']),
      alertCount: randInt(0, 25),
      installDate: hoursAgo(randInt(720, 8760)),
      currentReadings: {
        vibration: parseFloat(rand(0.1, 2.5).toFixed(2)),
        temperature: parseFloat(rand(22, 75).toFixed(1)),
        acoustic: parseFloat(rand(40, 95).toFixed(1)),
        strain: parseFloat(rand(10, 180).toFixed(0)),
      },
    };
  });
}

// ─── Generate AI explanation for a fault ───
function genAIExplanation(fault: FaultType, reading: { vibration: number; temperature: number; acoustic: number; strain: number }) {
  const contribs: SensorContribution[] = [
    {
      sensor: 'IMU Vibration',
      value: reading.vibration,
      unit: 'g',
      threshold: 1.5,
      contribution: Math.min(100, (reading.vibration / 1.5) * 50 + randInt(0, 30)),
      status: reading.vibration > 1.5 ? 'critical' : reading.vibration > 1.0 ? 'elevated' : 'normal',
    },
    {
      sensor: 'Thermal Sensor',
      value: reading.temperature,
      unit: '°C',
      threshold: 65,
      contribution: Math.min(100, (reading.temperature / 65) * 40 + randInt(0, 20)),
      status: reading.temperature > 65 ? 'critical' : reading.temperature > 50 ? 'elevated' : 'normal',
    },
    {
      sensor: 'Acoustic Sensor',
      value: reading.acoustic,
      unit: 'dB',
      threshold: 80,
      contribution: Math.min(100, (reading.acoustic / 80) * 35 + randInt(0, 20)),
      status: reading.acoustic > 80 ? 'critical' : reading.acoustic > 65 ? 'elevated' : 'normal',
    },
    {
      sensor: 'Strain Gauge',
      value: reading.strain,
      unit: 'μm/m',
      threshold: 150,
      contribution: Math.min(100, (reading.strain / 150) * 30 + randInt(0, 20)),
      status: reading.strain > 150 ? 'critical' : reading.strain > 100 ? 'elevated' : 'normal',
    },
  ];

  const fftPoints = Array.from({ length: 20 }, (_, i) => ({
    frequency: (i + 1) * 5,
    amplitude: i === 2 ? rand(0.8, 1.2) : rand(0.02, 0.2),
  }));

  const recommendations: Record<FaultType, string> = {
    micro_crack: 'Immediate ultrasonic inspection required. Restrict train speed to 30 km/h.',
    joint_fatigue: 'Schedule bolted joint inspection within 4 hours. Apply torque check.',
    thermal_buckling: 'Deploy emergency track cooling. Halt trains on affected section.',
    structural_degradation: 'Full structural assessment required. Replace degraded components.',
    abnormal_vibration: 'Inspect ballast and rail fasteners. Check for loose components.',
    track_warping: 'Geometric survey needed. Apply tamping machine to affected section.',
    derailment_risk: 'EMERGENCY: Stop all trains. Dispatch track inspection unit immediately.',
  };

  return {
    primaryTrigger: `${contribs.sort((a, b) => b.contribution - a.contribution)[0].sensor} exceeded safety threshold`,
    sensorContributions: contribs,
    fftAnalysis: fftPoints,
    riskFactors: [
      'Multi-sensor anomaly correlation: HIGH',
      'Historical fault frequency: ' + randInt(1, 8) + ' events in 30 days',
      'Adjacent node status: ' + pick(['Normal', 'Elevated', 'Warning']),
      'Last maintenance: ' + randInt(15, 90) + ' days ago',
    ],
    recommendation: recommendations[fault],
    modelVersion: 'RailSense-TinyML v2.4.1',
    inferenceTimeMs: randInt(12, 48),
  };
}

// ─── Generate Alerts ───
export function generateAlerts(nodes: SensorNode[]): Alert[] {
  const alerts: Alert[] = [];
  const onlineNodes = nodes.filter(n => n.status !== 'offline');

  // Critical alert
  const critNode = onlineNodes[1];
  const critReading = { vibration: 2.34, temperature: 87.5, acoustic: 91.2, strain: 167 };
  alerts.push({
    id: `ALT-${genId()}`,
    nodeId: critNode.id,
    nodeName: critNode.name,
    severity: 'critical',
    faultType: 'thermal_buckling',
    confidence: 94.2,
    sensorData: { ...critReading, fftPeak: 12.4 },
    lat: critNode.lat,
    lng: critNode.lng,
    zone: critNode.zone,
    trackSection: critNode.trackSection,
    createdAt: new Date(Date.now() - 180000),
    status: 'active',
    aiExplanation: genAIExplanation('thermal_buckling', critReading),
  });

  // Caution alerts
  for (let i = 0; i < 4; i++) {
    const node = onlineNodes[(i + 3) % onlineNodes.length];
    const fault = pick(FAULT_TYPES.slice(0, 5));
    const reading = {
      vibration: parseFloat(rand(0.8, 1.6).toFixed(2)),
      temperature: parseFloat(rand(45, 68).toFixed(1)),
      acoustic: parseFloat(rand(60, 82).toFixed(1)),
      strain: parseFloat(rand(80, 155).toFixed(0)),
    };
    alerts.push({
      id: `ALT-${genId()}`,
      nodeId: node.id,
      nodeName: node.name,
      severity: 'caution',
      faultType: fault,
      confidence: parseFloat(rand(65, 85).toFixed(1)),
      sensorData: { ...reading, fftPeak: parseFloat(rand(8, 20).toFixed(1)) },
      lat: node.lat + (Math.random() - 0.5) * 0.01,
      lng: node.lng + (Math.random() - 0.5) * 0.01,
      zone: node.zone,
      trackSection: node.trackSection,
      createdAt: hoursAgo(parseFloat(rand(0.5, 8).toFixed(1))),
      status: pick(['active', 'acknowledged'] as AlertStatus[]),
      aiExplanation: genAIExplanation(fault, reading),
    });
  }

  // Watch alerts
  for (let i = 0; i < 8; i++) {
    const node = onlineNodes[(i + 7) % onlineNodes.length];
    const fault = pick(FAULT_TYPES);
    const reading = {
      vibration: parseFloat(rand(0.3, 1.0).toFixed(2)),
      temperature: parseFloat(rand(30, 52).toFixed(1)),
      acoustic: parseFloat(rand(45, 65).toFixed(1)),
      strain: parseFloat(rand(20, 90).toFixed(0)),
    };
    alerts.push({
      id: `ALT-${genId()}`,
      nodeId: node.id,
      nodeName: node.name,
      severity: 'watch',
      faultType: fault,
      confidence: parseFloat(rand(50, 72).toFixed(1)),
      sensorData: { ...reading, fftPeak: parseFloat(rand(5, 15).toFixed(1)) },
      lat: node.lat + (Math.random() - 0.5) * 0.02,
      lng: node.lng + (Math.random() - 0.5) * 0.02,
      zone: node.zone,
      trackSection: node.trackSection,
      createdAt: hoursAgo(parseFloat(rand(1, 48).toFixed(1))),
      status: pick(['active', 'acknowledged', 'resolved'] as AlertStatus[]),
      aiExplanation: genAIExplanation(fault, reading),
    });
  }

  return alerts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// ─── Generate Incidents ───
export function generateIncidents(alerts: Alert[]): Incident[] {
  return alerts.slice(0, 7).map((alert, i) => {
    const statusFlow: Incident['status'][] = ['new', 'assigned', 'in_progress', 'resolved'];
    const status = statusFlow[Math.min(i, 3)];
    const priority: Incident['priority'] =
      alert.severity === 'critical' ? 'critical' :
      alert.severity === 'caution' ? 'high' : 'medium';

    return {
      id: `INC-${String(1000 + i + 1)}`,
      alertId: alert.id,
      title: FAULT_LABELS[alert.faultType],
      description: `Anomaly detected at ${alert.trackSection}. ${alert.aiExplanation.recommendation}`,
      status,
      priority,
      assignedTo: status !== 'new' ? pick(MAINTENANCE_ENGINEERS) : undefined,
      assignedTeam: status !== 'new' ? pick(MAINTENANCE_TEAMS) : undefined,
      zone: alert.zone,
      trackSection: alert.trackSection,
      lat: alert.lat,
      lng: alert.lng,
      faultType: FAULT_LABELS[alert.faultType],
      estimatedETA: status === 'in_progress' ? randInt(15, 90) : undefined,
      notes: status !== 'new' ? [
        {
          id: genId(),
          author: pick(MAINTENANCE_ENGINEERS),
          text: 'Team dispatched to site. Visual inspection in progress.',
          createdAt: hoursAgo(parseFloat(rand(0.2, 2).toFixed(1))),
        }
      ] : [],
      createdAt: alert.createdAt,
      updatedAt: new Date(alert.createdAt.getTime() + randInt(600000, 3600000)),
      resolvedAt: status === 'resolved' ? hoursAgo(parseFloat(rand(0.1, 4).toFixed(1))) : undefined,
      resolvedBy: status === 'resolved' ? pick(MAINTENANCE_ENGINEERS) : undefined,
    };
  });
}

// ─── Generate historical chart data ───
export function generateAlertHistory() {
  const now = new Date();
  return Array.from({ length: 30 }, (_, i) => {
    const date = new Date(now.getTime() - (29 - i) * 86400000);
    return {
      date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      critical: randInt(0, 4),
      caution: randInt(1, 10),
      watch: randInt(3, 18),
    };
  });
}

export function generateVibrationTimeSeries() {
  return Array.from({ length: 60 }, (_, i) => ({
    time: `${String(Math.floor(i / 6)).padStart(2, '0')}:${String((i % 6) * 10).padStart(2, '0')}`,
    normal: parseFloat(rand(0.1, 0.5).toFixed(2)),
    current: parseFloat((i >= 45 ? rand(1.2, 2.5) : rand(0.1, 0.5)).toFixed(2)),
  }));
}

export function generateNetworkHealthHistory() {
  return Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2, '0')}:00`,
    health: parseFloat(rand(88, 99.9).toFixed(1)),
    nodesOnline: randInt(15, 20),
  }));
}

export function generateFaultTypeDistribution() {
  return FAULT_TYPES.map(ft => ({
    name: FAULT_LABELS[ft].replace(' Detected', '').substring(0, 20),
    value: randInt(2, 25),
  }));
}

export { FAULT_LABELS, MAINTENANCE_ENGINEERS, MAINTENANCE_TEAMS };
export type { AlertStatus };
