import { usePermissions } from "@/hooks/usePermissions";
import OwnerDashboard from "./OwnerDashboard";
import AccountantDashboard from "./AccountantDashboard";
import StaffDashboard from "./StaffDashboard";

/**
 * One dashboard route, three workspaces. Every role uses the same BizFlow
 * product, but the page is shaped around what that person is responsible for:
 * the owner and administrators get the full operational overview, accountants
 * get a finance workspace, staff get a simple counter view.
 */
export default function DashboardPage() {
  const { role } = usePermissions();

  if (role === "STAFF") return <StaffDashboard />;
  if (role === "ACCOUNTANT") return <AccountantDashboard />;
  return <OwnerDashboard />;
}
