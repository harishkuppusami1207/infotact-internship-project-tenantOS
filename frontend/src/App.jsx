import { Routes, Route, Navigate } from "react-router-dom";
import useTenant from "./hooks/useTenant";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { BrandingProvider } from "./context/BrandingContext";
import SettingsPage from "./pages/SettingPage";
import { can } from "./utils/permissions";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import EmployeesPage from "./pages/EmployeesPage";
import ProjectsPage from "./pages/ProjectsPage";
import TenantError from "./pages/TenantError";

function AdminOnly({ children }) {
  const { user } = useAuth();
  return can(user.role, "settings.manage") ? children : <Navigate to="/dashboard" replace />;
}

export default function App() {
  const { status, tenant, error } = useTenant();

  if (status === "none") return <LandingPage />;
  if (status === "loading") return <div className="card"><p>Loading company...</p></div>;
  if (status === "error") return <TenantError error={error} />;

  return (
    <BrandingProvider>
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage tenant={tenant} />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage tenant={tenant} /></ProtectedRoute>} />
        <Route path="/projects" element={<ProtectedRoute><ProjectsPage tenant={tenant} /></ProtectedRoute>} />
        <Route path="/employees" element={<ProtectedRoute><EmployeesPage tenant={tenant} /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><AdminOnly><SettingsPage tenant={tenant} /></AdminOnly></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
    </BrandingProvider>
  );
}
