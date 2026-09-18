import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { api, ensureCsrfToken, refreshCsrfToken } from "../../lib/api";
import { useAuthStore } from "../../store/useAuthStore";
import { Avatar } from "../ui/Avatar";
import { Button } from "../ui/Button";
import { ArrowUpRightIcon, MenuIcon, XMarkIcon } from "../ui/Icons";
import { Logo } from "../ui/Logo";
import { ThemeToggle } from "../theme/ThemeToggle";

const links = [
  { to: "/", label: "Início" },
  { to: "/dashboard", label: "Profissionais" },
  { to: "/about", label: "Como funciona" },
  { to: "/faq", label: "Ajuda" },
];

export function Header() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await ensureCsrfToken();
      await api.post("/auth/logout");
    } catch {
      // O backend pode não expor logout por sessão; o estado local ainda é limpo.
    } finally {
      logout();
      await refreshCsrfToken().catch(() => undefined);
      setIsMenuOpen(false);
      navigate("/");
    }
  };

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${isScrolled ? "border-b border-primary/10 bg-dark-background/90 py-3 shadow-sm backdrop-blur-xl" : "py-5"}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"} className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition-colors ${isActive ? "bg-primary/10 text-primary" : "text-dark-subtle hover:bg-primary/5 hover:text-dark-text"}`}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            {isAuthenticated && user ? (
              <>
                {user.role === "trabalhador" && (
                  <Link to="/dashboard/assinatura" className="rounded-full px-3 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent/10">
                    Assinatura
                  </Link>
                )}
                <Link to={user.role === "cliente" ? `/cliente/${user.id}` : `/trabalhador/${user.id}`} className="ml-2 flex items-center gap-3 rounded-full border border-primary/10 bg-dark-surface py-1 pl-1 pr-4">
                  <Avatar src={user.avatarUrl} name={user.nome} className="h-9 w-9 rounded-full" />
                  <span className="text-sm font-bold text-dark-text">{user.nome.split(" ")[0]}</span>
                </Link>
                <Button size="sm" variant="ghost" onClick={handleLogout}>Sair</Button>
              </>
            ) : (
              <>
                <Button size="sm" variant="ghost" onClick={() => navigate("/login")}>Entrar</Button>
                <Button size="sm" onClick={() => navigate("/cadastro")}>Criar conta</Button>
              </>
            )}
          </div>
          <button type="button" onClick={() => setIsMenuOpen(true)} aria-label="Abrir menu" className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/15 bg-dark-surface text-dark-text lg:hidden">
            <MenuIcon className="h-6 w-6" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-[#102D27] p-5 text-[#F5F1E8]">
            <div className="mx-auto flex h-full max-w-7xl flex-col">
              <div className="flex items-center justify-between">
                <Logo inverted />
                <button type="button" onClick={() => setIsMenuOpen(false)} aria-label="Fechar menu" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F5F1E8]/20">
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              <nav className="my-auto flex flex-col">
                {links.map((link, index) => (
                  <motion.div key={link.to} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.06 }}>
                    <Link to={link.to} onClick={() => setIsMenuOpen(false)} className="flex items-center justify-between border-b border-[#F5F1E8]/15 py-5 font-display text-3xl font-bold tracking-tight">
                      {link.label}<ArrowUpRightIcon className="h-6 w-6 text-[#C7F36B]" />
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="flex items-center gap-3">
                <ThemeToggle />
                {isAuthenticated ? (
                  <div className="flex flex-1 gap-3">
                    {user?.role === "trabalhador" && (
                      <Button className="flex-1" variant="outline" onClick={() => { navigate("/dashboard/assinatura"); setIsMenuOpen(false); }}>Assinatura</Button>
                    )}
                    <Button className="flex-1" variant="secondary" onClick={handleLogout}>Sair da conta</Button>
                  </div>
                ) : (
                  <>
                    <Button className="flex-1 !border-[#F5F1E8]/30 !text-[#F5F1E8]" variant="outline" onClick={() => { navigate("/login"); setIsMenuOpen(false); }}>Entrar</Button>
                    <Button className="flex-1" variant="secondary" onClick={() => { navigate("/cadastro"); setIsMenuOpen(false); }}>Criar conta</Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
