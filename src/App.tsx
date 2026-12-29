import { useEffect } from "react";
import type { ReactElement } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "./contexts/AuthContext";
import { useBusiness } from "./contexts/BusinessContext";
import DashboardLayout from "./layouts/DashboardLayout";
import AdminLayout from "./layouts/AdminLayout";
import AuthLayout from "./layouts/AuthLayout";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import PaymentsPage from "./pages/payments/PaymentsPage";
import CustomerBalancesPage from "./pages/customers/CustomerBalancesPage";
import JoinPage from "./pages/auth/JoinPage";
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
import InvoicesPage from "./pages/invoices/InvoicesPage";
import InvoiceFormPage from "./pages/invoices/InvoiceFormPage";
import InvoiceDetailPage from "./pages/invoices/InvoiceDetailPage";
import StaffPage from "./pages/staff/StaffPage";
import InviteStaffPage from "./pages/staff/InviteStaffPage";
import StaffDetailPage from "./pages/staff/StaffDetailPage";
import ReportsPage from "./pages/reports/ReportsPage";
import SettingsPage from "./pages/settings/SettingsPage";
import BusinessPage from "./pages/business/BusinessPage";
import AdminOverviewPage from "./pages/admin/AdminOverviewPage";
import AdminBusinessesPage from "./pages/admin/AdminBusinessesPage";
import AdminBusinessDetailPage from "./pages/admin/AdminBusinessDetailPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminUserDetailPage from "./pages/admin/AdminUserDetailPage";
import AdminActivityPage from "./pages/admin/AdminActivityPage";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage";
import NotFoundPage from "./pages/NotFoundPage";
import { Card, CardContent } from "./components/ui/Card";
import { Button } from "./components/ui/Button";
import { usePermissions } from "./hooks/usePermissions";
import type { Permission } from "./types";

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
  // Nobody without the platform role ever sees the console.
  if (!user?.isSuperAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

/** Hides a section the role (or the member's tailored permissions) cannot use. */
function RequirePermission({ permission, children }: { permission: Permission; children: ReactElement }) {
  const { currentBusiness, isLoading } = useBusiness();
  const { can } = usePermissions();

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-2xl border border-ink-200/70 bg-white shadow-card" />;
  }

  if (!can(permission)) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <p className="mt-4 text-sm font-semibold text-ink-900">This section is not available to you</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-500">
            Your role in {currentBusiness?.name ?? "this business"} does not include this page. Ask the
            business owner if you need access.
          </p>
          <Link to="/dashboard" className="mt-4">
            <Button variant="secondary" size="sm">
              Back to overview
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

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

        {/* Invitation links are public: the invitee creates or connects their account. */}
        <Route path="/join/:token" element={<AuthLayout />}>
          <Route index element={<JoinPage />} />
        </Route>

        <Route
          element={
            <RequireBusinessUser>
              <DashboardLayout />
            </RequireBusinessUser>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/sales" element={<RequirePermission permission="sales:view"><SalesPage /></RequirePermission>} />
          <Route path="/sales/new" element={<RequirePermission permission="sales:write"><NewSalePage /></RequirePermission>} />
          <Route path="/sales/:id" element={<RequirePermission permission="sales:view"><SaleDetailPage /></RequirePermission>} />
          <Route path="/products" element={<RequirePermission permission="products:view"><ProductsPage /></RequirePermission>} />
          <Route path="/products/new" element={<RequirePermission permission="products:write"><ProductFormPage /></RequirePermission>} />
          <Route path="/products/:id" element={<RequirePermission permission="products:view"><ProductDetailPage /></RequirePermission>} />
          <Route path="/products/:id/edit" element={<RequirePermission permission="products:write"><ProductFormPage /></RequirePermission>} />
          <Route path="/inventory" element={<RequirePermission permission="inventory:view"><InventoryPage /></RequirePermission>} />
          <Route path="/customers" element={<RequirePermission permission="customers:view"><CustomersPage /></RequirePermission>} />
          <Route path="/customers/new" element={<RequirePermission permission="customers:write"><CustomerFormPage /></RequirePermission>} />
          <Route path="/customers/:id" element={<RequirePermission permission="customers:view"><CustomerDetailPage /></RequirePermission>} />
          <Route path="/customers/:id/edit" element={<RequirePermission permission="customers:write"><CustomerFormPage /></RequirePermission>} />
          <Route path="/expenses" element={<RequirePermission permission="expenses:view"><ExpensesPage /></RequirePermission>} />
          <Route path="/expenses/new" element={<RequirePermission permission="expenses:write"><ExpenseFormPage /></RequirePermission>} />
          <Route path="/expenses/:id" element={<RequirePermission permission="expenses:view"><ExpenseDetailPage /></RequirePermission>} />
          <Route path="/expenses/:id/edit" element={<RequirePermission permission="expenses:write"><ExpenseFormPage /></RequirePermission>} />
          <Route path="/invoices" element={<RequirePermission permission="invoices:view"><InvoicesPage /></RequirePermission>} />
          <Route path="/invoices/new" element={<RequirePermission permission="invoices:write"><InvoiceFormPage /></RequirePermission>} />
          <Route path="/invoices/:id" element={<RequirePermission permission="invoices:view"><InvoiceDetailPage /></RequirePermission>} />
          <Route path="/invoices/:id/edit" element={<RequirePermission permission="invoices:write"><InvoiceFormPage /></RequirePermission>} />
          <Route path="/payments" element={<RequirePermission permission="payments:view"><PaymentsPage /></RequirePermission>} />
          <Route path="/balances" element={<RequirePermission permission="customers:view"><CustomerBalancesPage /></RequirePermission>} />
          <Route path="/staff" element={<RequirePermission permission="staff:view"><StaffPage /></RequirePermission>} />
          <Route path="/staff/invite" element={<RequirePermission permission="staff:manage"><InviteStaffPage /></RequirePermission>} />
          <Route path="/staff/:id" element={<RequirePermission permission="staff:view"><StaffDetailPage /></RequirePermission>} />
          <Route path="/reports" element={<RequirePermission permission="reports:view"><ReportsPage /></RequirePermission>} />
          <Route path="/business" element={<RequirePermission permission="settings:manage"><BusinessPage /></RequirePermission>} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/:section" element={<SettingsPage />} />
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
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="users/:id" element={<AdminUserDetailPage />} />
          <Route path="activity" element={<AdminActivityPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
