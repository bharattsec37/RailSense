export type IncidentStatus = 'new' | 'assigned' | 'in_progress' | 'resolved';
export type IncidentPriority = 'low' | 'medium' | 'high' | 'critical';

export interface IncidentNote {
  id: string;
  author: string;
  text: string;
  createdAt: Date;
}

export interface Incident {
  id: string;
  alertId: string;
  title: string;
  description: string;
  status: IncidentStatus;
  priority: IncidentPriority;
  assignedTo?: string;
  assignedTeam?: string;
  zone: string;
  trackSection: string;
  lat: number;
  lng: number;
  faultType: string;
  estimatedETA?: number;   // minutes
  notes: IncidentNote[];
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
}
