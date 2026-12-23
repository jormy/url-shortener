export const EXPIRY_OPTIONS = [
  { value: "1h", label: "1h", ms: 60 * 60 * 1000 },
  { value: "1d", label: "1d", ms: 24 * 60 * 60 * 1000 },
  { value: "7d", label: "7d", ms: 7 * 24 * 60 * 60 * 1000 },
  { value: "30d", label: "30d", ms: 30 * 24 * 60 * 60 * 1000 },
  { value: "never", label: "never", ms: null },
] as const;

export type ExpiryOption = (typeof EXPIRY_OPTIONS)[number]["value"];

export function isExpiryOption(value: unknown): value is ExpiryOption {
  return (
    typeof value === "string" &&
    EXPIRY_OPTIONS.some((option) => option.value === value)
  );
}

export function computeExpiresAt(option: ExpiryOption): Date | null {
  const match = EXPIRY_OPTIONS.find((item) => item.value === option);
  if (!match || match.ms === null) return null;
  return new Date(Date.now() + match.ms);
}

export function isExpired(
  expiresAt: string | Date | null | undefined,
): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() <= Date.now();
}

export function formatExpiry(
  expiresAt: string | null | undefined,
): string | null {
  if (!expiresAt) return null;

  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return "expired";

  const totalMinutes = Math.ceil(diff / (1000 * 60));
  if (totalMinutes < 60) return `expires in ${totalMinutes}m`;

  const totalHours = Math.round(totalMinutes / 60);
  if (totalHours < 24) return `expires in ${totalHours}h`;

  const totalDays = Math.round(totalHours / 24);
  return `expires in ${totalDays}d`;
}
