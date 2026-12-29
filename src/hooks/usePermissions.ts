import { useCallback } from "react";
import type { Permission, Role } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { useBusiness } from "@/contexts/BusinessContext";
import { can, effectivePermissions } from "@/utils/permissions";

/**
 * The signed-in user's role and effective permissions inside the business they
 * are currently working in. Switching business changes both, because each
 * membership carries its own role (and possibly its own permission list).
 */
export function usePermissions() {
  const { user } = useAuth();
  const { currentBusiness } = useBusiness();

  const role: Role | undefined = currentBusiness?.role ?? user?.role;
  const permissions = currentBusiness?.permissions;
  const granted = effectivePermissions(role, permissions);

  const allow = useCallback(
    (permission: Permission) => can(role, permission, permissions),
    [role, permissions],
  );

  return { role, permissions: granted, can: allow };
}
