import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useUIStore = create(
  persist(
    (set) => ({
      bigText: false,
      highContrast: false,
      demoHighlight: null,
      toggleBigText: () => set((s) => {
        const next = !s.bigText
        document.documentElement.classList.toggle('big-text', next)
        return { bigText: next }
      }),
      toggleHighContrast: () => set((s) => {
        const next = !s.highContrast
        document.documentElement.classList.toggle('high-contrast', next)
        return { highContrast: next }
      }),
      setDemoHighlight: (id) => set({ demoHighlight: id }),
      initAccessibility: (bigText, highContrast) => {
        if (bigText) document.documentElement.classList.add('big-text')
        if (highContrast) document.documentElement.classList.add('high-contrast')
      }
    }),
    { name: 'gramseva-ui' }
  )
)
