import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '../types/user';

const DEMO_USERS: User[] = [
  { id: 'u1', name: 'Arjun Mehta', role: 'operator', zone: 'Northern', avatar: 'AM', email: 'arjun.mehta@railsense.in' },
  { id: 'u2', name: 'Priya Sharma', role: 'engineer', zone: 'Western', avatar: 'PS', email: 'priya.sharma@railsense.in' },
  { id: 'u3', name: 'Ramesh Iyer', role: 'station_master', zone: 'Southern', avatar: 'RI', email: 'ramesh.iyer@railsense.in' },
  { id: 'u4', name: 'Kavya Reddy', role: 'admin', zone: 'All Zones', avatar: 'KR', email: 'kavya.reddy@railsense.in' },
];

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (role: UserRole) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (role) => {
        const user = DEMO_USERS.find(u => u.role === role) || DEMO_USERS[0];
        set({ user, isAuthenticated: true });
      },
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    { name: 'railsense-auth' }
  )
);

export { DEMO_USERS };
