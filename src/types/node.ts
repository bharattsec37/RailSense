export type NodeStatus = 'online' | 'warning' | 'critical' | 'offline';
export type NodeMountType = 'track' | 'sleeper' | 'bogie';

export interface SensorNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  zone: string;
  line: string;
  trackSection: string;
  status: NodeStatus;
  battery: number;         // 0-100%
  signal: number;          // 0-100% LoRa signal
  uptime: number;          // hours
  lastPing: Date;
  firmwareVersion: string;
  mountType: NodeMountType;
  alertCount: number;
  installDate: Date;
  currentReadings: {
    vibration: number;
    temperature: number;
    acoustic: number;
    strain: number;
  };
}
