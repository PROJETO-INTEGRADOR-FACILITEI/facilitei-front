import { Outlet, useLocation } from "react-router-dom";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobilePanelNav } from "./MobilePanelNav";
import { LegalReacceptDialog } from "../../features/legal/LegalReacceptDialog";
import { useAuthStore } from "../../store/useAuthStore";

export function MainLayout() {
  const { pathname } = useLocation();
  const isPanelArea = pathname.startsWith("/painel") || pathname.startsWith("/admin");
  const isChat = pathname.startsWith("/painel/chat/");
  const showFooter = !isPanelArea;
  const { isAuthenticated, legalStatus, legalCheckState } = useAuthStore();
  const isLegalDocument = ["/termos", "/privacidade", "/assinatura-cancelamento"].includes(pathname);
  const showLegalGate = isAuthenticated
    && !isLegalDocument
    && (legalCheckState === "loading"
      || legalCheckState === "error"
      || Boolean(legalStatus?.requiresReaccept));

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main
        className={`mx-auto w-full max-w-7xl flex-grow px-4 pt-[calc(5rem+env(safe-area-inset-top))] sm:px-6 sm:pt-[calc(6rem+env(safe-area-inset-top))] lg:px-8 lg:pt-28 ${
          isChat
            ? "flex min-h-0 pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pb-8"
            : isPanelArea
              ? "pb-[calc(7rem+env(safe-area-inset-bottom))] lg:pb-20"
              : "pb-14 sm:pb-20"
        }`}
      >
        <Outlet />
      </main>
      {isPanelArea && <MobilePanelNav />}
      {showFooter && <Footer />}
      {showLegalGate && <LegalReacceptDialog />}
    </div>
  );
}
