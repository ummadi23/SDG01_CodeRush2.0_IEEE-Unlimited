import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const ROLES = {
  RESIDENT: 'resident',
  OPERATOR: 'operator',
  MANAGER: 'manager',
  ADMIN: 'admin',
}

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isLoggedIn: false,
      login: (name, role) => set({
        user: { id: `user-${Date.now()}`, name, role },
        isLoggedIn: true,
      }),
      logout: () => set({ user: null, isLoggedIn: false }),
    }),
    { name: 'gramseva-auth' }
  )
)
