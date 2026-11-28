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

// Usuário e isAuthenticated ficam salvos no localStorage (facilitei-auth) para sobreviver ao F5.
// O status do aceite legal não é salvo: é conferido de novo a cada sessão.
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isInitialized: false,
      legalStatus: null,
      legalCheckState: 'idle',
      // Se for o mesmo usuário já validado (ex.: perfil recarregado), mantém o aceite.
      // Só um login novo volta a checar os documentos.
      login: (user) =>
        set((state) =>
          state.isAuthenticated
          && state.user
          && String(state.user.id) === String(user.id)
          && state.legalCheckState === 'ready'
            ? { user: { ...state.user, ...user } }
            : { user, isAuthenticated: true, legalCheckState: 'loading' },
        ),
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
