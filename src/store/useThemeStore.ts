import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ThemeMode } from '../types/library';

interface ThemeState {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: (origin?: { x: number; y: number }) => void;
}

const applyThemeToDom = (theme: ThemeMode): void => {
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#09090b' : '#f7f5f0');
  }
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'dark',
      setTheme: (theme) => {
        applyThemeToDom(theme);
        set({ theme });
      },
      toggleTheme: (origin) => {
        const nextTheme: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
        const root = document.documentElement;

        if (origin) {
          root.style.setProperty('--theme-x', `${origin.x}px`);
          root.style.setProperty('--theme-y', `${origin.y}px`);
        }

        const docWithTransition = document as Document & {
          startViewTransition?: (cb: () => void) => void;
        };

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (typeof docWithTransition.startViewTransition === 'function' && !prefersReduced) {
          docWithTransition.startViewTransition(() => {
            applyThemeToDom(nextTheme);
            set({ theme: nextTheme });
          });
        } else {
          applyThemeToDom(nextTheme);
          set({ theme: nextTheme });
        }
      },
    }),
    {
      name: 'exploreflix-theme-v1',
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyThemeToDom(state.theme);
        }
      },
    },
  ),
);
