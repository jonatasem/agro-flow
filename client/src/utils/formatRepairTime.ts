// Formats a total number of minutes into a human-readable duration (days, hours, minutes)
export function formatRepairTime(minutes?: number | null): string {
  if (minutes == null || !Number.isFinite(minutes)) {
    return "-";
  }

  const safeMinutes = Math.max(0, Math.floor(minutes));

  // 1440 minutes = 24 hours * 60 minutes
  const days = Math.floor(safeMinutes / 1440);
  const hours = Math.floor((safeMinutes % 1440) / 60);
  const mins = safeMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${mins}min`;
  }

  if (hours > 0) {
    return `${hours}h ${mins}min`;
  }

  return `${mins}min`;
}