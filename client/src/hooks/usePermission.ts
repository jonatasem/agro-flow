import { useCallback } from "react";
import { useAuth } from "./useAuth";
import {
  normalizeRole,
  ROLE_PERMISSIONS,
  type Permission,
} from "@/utils/permission";

// Evaluates RBAC permissions against the authenticated user's normalized role
export function usePermission() {
  const { user } = useAuth();
  const role = user?.role ? normalizeRole(user.role) : "";

  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      if (!role) return false;
      return (ROLE_PERMISSIONS[role] ?? []).includes(permission);
    },
    [role],
  );

  const hasAnyPermission = useCallback(
    (permissions: readonly Permission[]): boolean => {
      return permissions.some((permission) => hasPermission(permission));
    },
    [hasPermission],
  );

  return { hasPermission, hasAnyPermission, role };
}