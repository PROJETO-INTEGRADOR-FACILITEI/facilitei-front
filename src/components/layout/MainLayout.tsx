import { Outlet, useLocation } from "react-router-dom";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function MainLayout() {
  const { pathname } = useLocation();
  const showFooter = !pathname.startsWith("/dashboard");

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-grow px-5 pb-14 pt-24 sm:px-8 sm:pb-20 sm:pt-28">
        <Outlet />
      </main>
      {showFooter && <Footer />}
    </div>
  );
}
