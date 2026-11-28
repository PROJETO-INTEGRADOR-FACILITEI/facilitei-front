import { useAuthStore } from '../store/useAuthStore';
import { DashboardClientePage } from './DashboardClientePage';
import { DashboardTrabalhadorPage } from './DashboardTrabalhadorPage';

export function DashboardRootPage() {
  const { user } = useAuthStore();

  // Profissional logado vê o painel dele.
  if (user?.role === 'trabalhador') {
    return <DashboardTrabalhadorPage />;
  }
  
  // Cliente logado ou visitante: DashboardClientePage (tem modo público e privado).
  return <DashboardClientePage />;
}