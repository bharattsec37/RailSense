export type UserRole = 'operator' | 'engineer' | 'station_master' | 'admin';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  zone: string;
  avatar: string;
  email: string;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  operator: 'Control Room Operator',
  engineer: 'Maintenance Engineer',
  station_master: 'Station Master',
  admin: 'System Administrator',
};

export const ROLE_COLORS: Record<UserRole, string> = {
  operator: '#3b82f6',
  engineer: '#22c55e',
  station_master: '#f59e0b',
  admin: '#8b5cf6',
};
