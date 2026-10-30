import { useEffect, type ReactNode } from "react";
import {
  api,
  ensureCsrfToken,
  isOptionalAuthEndpointUnavailable,
} from "../../lib/api";
import axios from "axios";
import { useAuthStore } from "../../store/useAuthStore";
import { loadLegalStatus } from "../../features/legal/legalAcceptanceApi";

type AuthBootstrapProps = {
  children: ReactNode;
};

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const {
    isInitialized,
    login,
    logout,
    markInitialized,
    setLegalStatus,
    setLegalCheckState,
  } = useAuthStore();

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        await ensureCsrfToken();
        const { data } = await api.get("/auth/session");
        if (active && data.user && data.role) {
          login({ ...data.user, role: data.role, admin: Boolean(data.admin) });
          try {
            const legalStatus = await loadLegalStatus();
            if (active) setLegalStatus(legalStatus);
          } catch (legalError) {
            if (active) setLegalCheckState("error");
            console.warn("Não foi possível validar os aceites jurídicos.", legalError);
          }
        }
      } catch (error) {
        const status = axios.isAxiosError(error) ? error.response?.status : 0;
        if (active && (status === 401 || status === 403)) {
          logout();
        } else if (!isOptionalAuthEndpointUnavailable(error)) {
          console.warn("Não foi possível validar a sessão atual.", error);
        }
      } finally {
        if (active) markInitialized();
      }
    };

    initialize();
    return () => {
      active = false;
    };
  }, [login, logout, markInitialized, setLegalCheckState, setLegalStatus]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen grid place-items-center bg-dark-background text-white">
        Verificando sessao...
      </div>
    );
  }

  return children;
}
