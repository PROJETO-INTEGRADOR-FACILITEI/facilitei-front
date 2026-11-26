import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, createBrowserRouter } from "react-router-dom";
import { MainLayout } from "../components/layout/MainLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { LegacyChatRedirect } from "./LegacyChatRedirect";
import { AdminRoute } from "./AdminRoute";
import { RouteError } from "./RouteError";

const HomePage = lazy(() => import("../pages/HomePage").then((module) => ({ default: module.HomePage })));
const AboutPage = lazy(() => import("../pages/AboutPage").then((module) => ({ default: module.AboutPage })));
const FAQPage = lazy(() => import("../pages/FAQPage").then((module) => ({ default: module.FAQPage })));
const LoginPage = lazy(() => import("../pages/LoginPage").then((module) => ({ default: module.LoginPage })));
const ForgotPasswordPage = lazy(() => import("../pages/ForgotPasswordPage").then((module) => ({ default: module.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import("../pages/ResetPasswordPage").then((module) => ({ default: module.ResetPasswordPage })));
const RegisterPage = lazy(() => import("../pages/RegisterPage").then((module) => ({ default: module.RegisterPage })));
const SolicitarServicoPage = lazy(() => import("../pages/SolicitarServicoPage").then((module) => ({ default: module.SolicitarServicoPage })));
const TrabalhadorProfilePage = lazy(() => import("../pages/TrabalhadorProfilePage").then((module) => ({ default: module.TrabalhadorProfilePage })));
const ClienteProfilePage = lazy(() => import("../pages/ClienteProfilePage").then((module) => ({ default: module.ClienteProfilePage })));
const DashboardRootPage = lazy(() => import("../pages/DashboardRootPage").then((module) => ({ default: module.DashboardRootPage })));
const MyProfilePage = lazy(() => import("../pages/MyProfilePage").then((module) => ({ default: module.MyProfilePage })));
const SettingsRootPage = lazy(() => import("../pages/SettingsRootPage").then((module) => ({ default: module.SettingsRootPage })));
const AssinaturaPrestadorPage = lazy(() => import("../pages/AssinaturaPrestadorPage").then((module) => ({ default: module.AssinaturaPrestadorPage })));
const ChatPage = lazy(() => import("../pages/ChatPage").then((module) => ({ default: module.ChatPage })));
const SupportCenterPage = lazy(() => import("../pages/SupportCenterPage").then((module) => ({ default: module.SupportCenterPage })));
const SupportCasePage = lazy(() => import("../pages/SupportCasePage").then((module) => ({ default: module.SupportCasePage })));
const AdminDashboardPage = lazy(() => import("../pages/AdminDashboardPage").then((module) => ({ default: module.AdminDashboardPage })));
const AdminSupportCasePage = lazy(() => import("../pages/AdminSupportCasePage").then((module) => ({ default: module.AdminSupportCasePage })));
const TermosPage = lazy(() => import("../pages/TermosPage").then((module) => ({ default: module.TermosPage })));
const PrivacidadePage = lazy(() => import("../pages/PrivacidadePage").then((module) => ({ default: module.PrivacidadePage })));
const ContaSuspensaPage = lazy(() => import("../pages/ContaSuspensaPage").then((module) => ({ default: module.ContaSuspensaPage })));
const AdminUsersPage = lazy(() => import("../pages/AdminUsersPage").then((module) => ({ default: module.AdminUsersPage })));
const AdminServicesPage = lazy(() => import("../pages/AdminServicesPage").then((module) => ({ default: module.AdminServicesPage })));
const AssinaturaCancelamentoPage = lazy(() => import("../pages/AssinaturaCancelamentoPage").then((module) => ({ default: module.AssinaturaCancelamentoPage })));

const page = (element: ReactNode) => (
  <Suspense
    fallback={(
      <div className="grid min-h-[45dvh] place-items-center" role="status" aria-live="polite">
        <div className="flex items-center gap-3 text-sm font-semibold text-dark-subtle">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
          Carregando...
        </div>
      </div>
    )}
  >
    {element}
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: page(<HomePage />) },
      { path: "about", element: page(<AboutPage />) },
      { path: "faq", element: page(<FAQPage />) },
      { path: "login", element: page(<LoginPage />) },
      { path: "recuperar-senha", element: page(<ForgotPasswordPage />) },
      { path: "reset-password", element: page(<ResetPasswordPage />) },
      { path: "redefinir-senha", element: page(<ResetPasswordPage />) },
      { path: "cadastro", element: page(<RegisterPage />) },
      { path: "termos", element: page(<TermosPage />) },
      { path: "privacidade", element: page(<PrivacidadePage />) },
      { path: "conta-suspensa", element: page(<ContaSuspensaPage />) },
      { path: "assinatura-cancelamento", element: page(<AssinaturaCancelamentoPage />) },

      // Área pública.
      { path: "profissionais", element: page(<SolicitarServicoPage />) },
      { path: "trabalhador/:id", element: page(<TrabalhadorProfilePage />) },
      { path: "cliente/:id", element: page(<ClienteProfilePage />) },

      // Área autenticada.
      {
        path: "painel",
        element: <ProtectedRoute />,
        children: [
          { index: true, element: page(<DashboardRootPage />) },
          { path: "profissionais", element: page(<SolicitarServicoPage />) },
          { path: "profissionais/:id", element: page(<TrabalhadorProfilePage />) },
          { path: "perfil", element: page(<MyProfilePage />) },
          { path: "configuracoes", element: page(<SettingsRootPage />) },
          { path: "assinatura", element: page(<AssinaturaPrestadorPage />) },
          { path: "chat/:servicoId", element: page(<ChatPage />) },
          { path: "suporte", element: page(<SupportCenterPage />) },
          { path: "suporte/:caseId", element: page(<SupportCasePage />) },
        ],
      },

      {
        path: "admin",
        element: <AdminRoute />,
        children: [
          { index: true, element: page(<AdminDashboardPage />) },
          { path: "suporte/:caseId", element: page(<AdminSupportCasePage />) },
          { path: "usuarios", element: page(<AdminUsersPage />) },
          { path: "servicos", element: page(<AdminServicesPage />) },
        ],
      },

      // Compatibilidade com URLs publicadas antes da reorganização.
      { path: "dashboard", element: <Navigate to="/painel" replace /> },
      {
        path: "dashboard/solicitar",
        element: <Navigate to="/profissionais" replace />,
      },
      {
        path: "dashboard/configuracoes",
        element: <Navigate to="/painel/configuracoes" replace />,
      },
      {
        path: "dashboard/assinatura",
        element: <Navigate to="/painel/assinatura" replace />,
      },
      {
        path: "dashboard/chat/:servicoId",
        element: <LegacyChatRedirect />,
      },
    ],
  },
]);
