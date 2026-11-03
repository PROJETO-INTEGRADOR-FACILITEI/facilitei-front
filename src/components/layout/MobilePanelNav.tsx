import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import {
  CogIcon,
  CreditCardIcon,
  DashboardIcon,
  SearchIcon,
  ShieldCheckIcon,
  UserIcon,
} from "../ui/Icons";
import { getMobilePanelLinks, type MobilePanelLink } from "./panelNavigation";

const iconByName: Record<MobilePanelLink["icon"], typeof DashboardIcon> = {
  dashboard: DashboardIcon,
  search: SearchIcon,
  "credit-card": CreditCardIcon,
  shield: ShieldCheckIcon,
  user: UserIcon,
  cog: CogIcon,
};

export function MobilePanelNav() {
  const { user } = useAuthStore();

  if (!user) return null;

  const links = getMobilePanelLinks(user);

  return (
    <nav
      aria-label="Navegação rápida do painel"
      className="safe-bottom fixed inset-x-2 bottom-2 z-40 grid grid-cols-4 rounded-[1.35rem] border border-primary/15 bg-dark-surface/95 px-1 pt-1.5 shadow-[0_18px_60px_-18px_rgba(0,0,0,.55)] backdrop-blur-xl min-[380px]:inset-x-3 min-[380px]:px-1.5 lg:hidden"
    >
      {links.map(({ to, label, icon, end }) => {
        const Icon = iconByName[icon];
        return (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-0.5 text-[9px] font-bold transition-colors min-[380px]:px-1 min-[380px]:text-[10px] ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-dark-subtle active:bg-primary/5"
              }`
            }
          >
            <Icon className="h-5 w-5" />
            <span className="max-w-full truncate">{label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
