// System permission dictionary
export const PERMISSIONS = {
  COLLABORATOR_MANAGE: "collaborator:manage",
  OPERATOR_MANAGE: "operator:manage",
  EQUIPMENT_CREATE: "equipment:create",
  EQUIPMENT_VIEW: "equipment:view",
  WORK_ORDER_CREATE: "work_order:create",
  WORK_ORDER_MANAGE: "work_order:manage",
  WORK_ORDER_EXECUTE: "work_order:execute",
  METRICS_VIEW: "metrics:view",
} as const;

// Union type derived from PERMISSIONS values
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

// Full permission list granted to management and COA roles
const ALL_PERMISSIONS: readonly Permission[] = Object.values(PERMISSIONS);

// Role-to-permission mapping using normalized role keys
export const ROLE_PERMISSIONS: Record<string, readonly Permission[]> = {
  // Management and COA roles with unrestricted access
  admin: ALL_PERMISSIONS,
  gerente: ALL_PERMISSIONS,
  supervisor: ALL_PERMISSIONS,
  lider: ALL_PERMISSIONS,
  coa: ALL_PERMISSIONS,

  // Field roles restricted to viewing equipment and executing maintenance
  tecnico: [PERMISSIONS.EQUIPMENT_VIEW, PERMISSIONS.WORK_ORDER_EXECUTE],
  auxiliar: [PERMISSIONS.EQUIPMENT_VIEW, PERMISSIONS.WORK_ORDER_EXECUTE],
};

// Normalizes a role string by removing accents, extra spaces, and uppercase letters
export function normalizeRole(role?: string): string {
  if (!role) return "";

  return role
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// Checks whether a given role grants the requested permission
export function hasPermission(role?: string, permission?: Permission): boolean {
  if (!role || !permission) return false;

  const normalizedRole = normalizeRole(role);
  const userPermissions = ROLE_PERMISSIONS[normalizedRole] ?? [];

  return userPermissions.includes(permission);
}