// Roles authorized to perform management and COA actions
export const MANAGEMENT_ROLES = [
  "lider",
  "gerente",
  "supervisor",
  "coa",
  "admin",
] as const;

// Normalizes a role string by removing accents, lowercasing, and trimming
export function normalizeRole(role?: string | undefined): string {
  if (!role) return "";

  return role
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Checks whether a given role belongs to management roles
export function isManagement(role?: string | undefined): boolean {
  const normalizedRole = normalizeRole(role);
  return (MANAGEMENT_ROLES as readonly string[]).includes(normalizedRole);
}