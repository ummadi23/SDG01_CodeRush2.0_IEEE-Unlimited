/**
 * Authentication Store (Zustand)
 * Production-ready with Supabase integration
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const ROLES = {
  RESIDENT: 'resident',
  OFFICER: 'officer',
  DEPARTMENT_WORKER: 'department_worker',
  DISPATCHER: 'dispatcher',
  ADMIN: 'admin',
};

interface User {
  id: string;
  email?: string;
  phone?: string;
}

interface Profile {
  id: string;
  role: 'resident' | 'officer' | 'department_worker' | 'dispatcher' | 'admin';
  full_name: string | null;
  phone: string | null;
  language: string;
  department_id: string | null;
  ward_ids: string[] | null;
  is_active: boolean;
}

interface AuthState {
  user: User | null;
  profile: Profile | null;
  isLoggedIn: boolean;
  selectedRole: string | null; // For role selection screen
  setUser: (user: User | null) => void;
  setProfile: (profile: Profile | null) => void;
  setSelectedRole: (role: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      profile: null,
      isLoggedIn: false,
      selectedRole: null,

      setUser: (user) => set({ user, isLoggedIn: !!user }),
      
      setProfile: (profile) => set({ profile }),
      
      setSelectedRole: (role) => set({ selectedRole: role }),
      
      clearAuth: () =>
        set({
          user: null,
          profile: null,
          isLoggedIn: false,
          selectedRole: null,
        }),
    }),
    {
      name: 'gramseva-auth',
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        isLoggedIn: state.isLoggedIn,
      }),
    }
  )
);
