import { Navigate, Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { AuthPage } from "./pages/AuthPage";
import { CatalogPage } from "./pages/CatalogPage";
import { ConfigurationsPage } from "./pages/ConfigurationsPage";
import { ReportPage } from "./pages/ReportPage";
import { PlanPage } from "./pages/PlanPage";
import { ProviderWorkspacePage } from "./pages/ProviderWorkspacePage";
import { AdminWorkspacePage } from "./pages/AdminWorkspacePage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/catalog" element={<CatalogPage />} />
      <Route path="/configurations" element={<ConfigurationsPage />} />
      <Route path="/configurations/:id" element={<ReportPage />} />
      <Route path="/configurations/:id/plan" element={<PlanPage />} />
      <Route
        path="/provider/services"
        element={<ProviderWorkspacePage mode="services" />}
      />
      <Route
        path="/provider/profile"
        element={<ProviderWorkspacePage mode="profile" />}
      />
      <Route path="/admin" element={<AdminWorkspacePage tab="dashboard" />} />
      <Route
        path="/admin/moderation"
        element={<AdminWorkspacePage tab="moderation" />}
      />
      <Route
        path="/admin/taxonomy"
        element={<AdminWorkspacePage tab="taxonomy" />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}