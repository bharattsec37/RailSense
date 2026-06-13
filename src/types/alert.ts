export type AlertSeverity = 'watch' | 'caution' | 'critical';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';
export type FaultType =
  | 'micro_crack'
  | 'joint_fatigue'
  | 'thermal_buckling'
  | 'structural_degradation'
  | 'abnormal_vibration'
  | 'track_warping'
  | 'derailment_risk';

export interface SensorReading {
  vibration: number;       // g-force
  temperature: number;     // °C
  acoustic: number;        // dB
  strain: number;          // μm/m
  fftPeak: number;         // Hz dominant frequency
}

export interface Alert {
  id: string;
  nodeId: string;
  nodeName: string;
  severity: AlertSeverity;
  faultType: FaultType;
  confidence: number;       // 0-100
  sensorData: SensorReading;
  lat: number;
  lng: number;
  zone: string;
  trackSection: string;
  createdAt: Date;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  status: AlertStatus;
  aiExplanation: AIExplanation;
}

export interface AIExplanation {
  primaryTrigger: string;
  sensorContributions: SensorContribution[];
  fftAnalysis: { frequency: number; amplitude: number }[];
  riskFactors: string[];
  recommendation: string;
  modelVersion: string;
  inferenceTimeMs: number;
}

export interface SensorContribution {
  sensor: string;
  value: number;
  unit: string;
  threshold: number;
  contribution: number;    // 0-100 percentage
  status: 'normal' | 'elevated' | 'critical';
}
