import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Cliente, Trabalhador } from '../types/api';
import type { LegalStatus } from '../features/legal/legalAcceptanceApi';

type User = (Cliente | Trabalhador) & {
  role: 'cliente' | 'trabalhador';
  admin?: boolean;
};

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  legalStatus: LegalStatus | null;
  legalCheckState: 'idle' | 'loading' | 'ready' | 'error';
  login: (user: User) => void;
  /** Atualiza dados do perfil sem refazer o login (mantém admin e o estado do aceite legal). */
  updateUser: (patch: Partial<Cliente & Trabalhador>) => void;
  logout: () => void;
  markInitialized: () => void;
  setLegalStatus: (status: LegalStatus) => void;
  setLegalCheckState: (state: AuthState['legalCheckState']) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isInitialized: false,
      legalStatus: null,
      legalCheckState: 'idle',
      login: (user) => set({ user, isAuthenticated: true, legalCheckState: 'loading' }),
      updateUser: (patch) =>
        set((state) => (state.user ? { user: { ...state.user, ...patch } as User } : {})),
      logout: () => set({ user: null, isAuthenticated: false, legalStatus: null, legalCheckState: 'idle' }),
      markInitialized: () => set({ isInitialized: true }),
      setLegalStatus: (legalStatus) => set({ legalStatus, legalCheckState: 'ready' }),
      setLegalCheckState: (legalCheckState) => set({ legalCheckState }),
    }),
    {
      name: 'facilitei-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
