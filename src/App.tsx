import { useEffect } from "react";
import type { ReactElement } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import DashboardLayout from "./layouts/DashboardLayout";
import AdminLayout from "./layouts/AdminLayout";
import AuthLayout from "./layouts/AuthLayout";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import DashboardPage from "./pages/DashboardPage";
import ProductsPage from "./pages/products/ProductsPage";
import ProductFormPage from "./pages/products/ProductFormPage";
import ProductDetailPage from "./pages/products/ProductDetailPage";
import InventoryPage from "./pages/inventory/InventoryPage";
import CustomersPage from "./pages/customers/CustomersPage";
import CustomerFormPage from "./pages/customers/CustomerFormPage";
import CustomerDetailPage from "./pages/customers/CustomerDetailPage";
import SalesPage from "./pages/sales/SalesPage";
import NewSalePage from "./pages/sales/NewSalePage";
import SaleDetailPage from "./pages/sales/SaleDetailPage";
import ExpensesPage from "./pages/expenses/ExpensesPage";
import ExpenseFormPage from "./pages/expenses/ExpenseFormPage";
import ExpenseDetailPage from "./pages/expenses/ExpenseDetailPage";
import StaffPage from "./pages/staff/StaffPage";
import InviteStaffPage from "./pages/staff/InviteStaffPage";
import StaffDetailPage from "./pages/staff/StaffDetailPage";
import ReportsPage from "./pages/reports/ReportsPage";
import SettingsPage from "./pages/settings/SettingsPage";
import BusinessPage from "./pages/business/BusinessPage";
import AdminOverviewPage from "./pages/admin/AdminOverviewPage";
import AdminBusinessesPage from "./pages/admin/AdminBusinessesPage";
import AdminBusinessDetailPage from "./pages/admin/AdminBusinessDetailPage";
import NotFoundPage from "./pages/NotFoundPage";

/** Where a signed-in account belongs: the platform console or a business workspace. */
function homePath(isSuperAdmin?: boolean) {
  return isSuperAdmin ? "/admin" : "/dashboard";
}

function RequireBusinessUser({ children }: { children: ReactElement }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  // The platform operator works from the super admin console, not a business workspace.
  if (user?.isSuperAdmin) return <Navigate to="/admin" replace />;
  return children;
}

function RequireSuperAdmin({ children }: { children: ReactElement }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!user?.isSuperAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function GuestOnly({ children }: { children: ReactElement }) {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated) return <Navigate to={homePath(user?.isSuperAdmin)} replace />;
  return children;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route
          element={
            <GuestOnly>
              <AuthLayout />
            </GuestOnly>
          }
        >
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        <Route
          element={
            <RequireBusinessUser>
              <DashboardLayout />
            </RequireBusinessUser>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/sales" element={<SalesPage />} />
          <Route path="/sales/new" element={<NewSalePage />} />
          <Route path="/sales/:id" element={<SaleDetailPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/new" element={<ProductFormPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/products/:id/edit" element={<ProductFormPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/new" element={<CustomerFormPage />} />
          <Route path="/customers/:id" element={<CustomerDetailPage />} />
          <Route path="/customers/:id/edit" element={<CustomerFormPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/expenses/new" element={<ExpenseFormPage />} />
          <Route path="/expenses/:id" element={<ExpenseDetailPage />} />
          <Route path="/expenses/:id/edit" element={<ExpenseFormPage />} />
          <Route path="/staff" element={<StaffPage />} />
          <Route path="/staff/invite" element={<InviteStaffPage />} />
          <Route path="/staff/:id" element={<StaffDetailPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/:section" element={<SettingsPage />} />
          <Route path="/business" element={<BusinessPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <RequireSuperAdmin>
              <AdminLayout />
            </RequireSuperAdmin>
          }
        >
          <Route index element={<AdminOverviewPage />} />
          <Route path="businesses" element={<AdminBusinessesPage />} />
          <Route path="businesses/:id" element={<AdminBusinessDetailPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
