import type { Account } from "./mockDb";

/**
 * The BizFlow platform operator.
 *
 * This is NOT a business role: a super admin oversees every business on the
 * platform and never appears in a business workspace. There is no public
 * sign-up for it — the account below is the only way in until the Express API
 * owns platform authentication (and hashes the password server-side).
 *
 * Both values can be replaced per deployment with VITE_SUPER_ADMIN_EMAIL and
 * VITE_SUPER_ADMIN_PASSWORD, so access can be limited to the people who need it.
 */
export const SUPER_ADMIN_EMAIL = (import.meta.env.VITE_SUPER_ADMIN_EMAIL ?? "admin@bizflow.app").toLowerCase();

const SUPER_ADMIN_PASSWORD = import.meta.env.VITE_SUPER_ADMIN_PASSWORD ?? "Bizflow@2026";

export const SUPER_ADMIN_ACCOUNT: Omit<Account, "memberships"> = {
  id: "usr-platform",
  name: "Platform Admin",
  email: SUPER_ADMIN_EMAIL,
  password: SUPER_ADMIN_PASSWORD,
  status: "ACTIVE",
  isSuperAdmin: true,
  createdAt: "2024-01-01T08:00:00.000Z",
  lastActiveAt: "2024-01-01T08:00:00.000Z",
};
