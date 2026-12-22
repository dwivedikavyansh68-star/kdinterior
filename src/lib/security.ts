import path from "path";

/**
 * Simple honeypot & timing spam check.
 * Rejects submissions where a hidden `website` trap field is filled
 * or where a form was posted impossibly fast (< 800ms after render).
 */
export function isLikelySpam(payload: {
  website?: string | null;
  formStartedAt?: number | null;
}): boolean {
  if (payload.website && payload.website.trim().length > 0) {
    return true;
  }
  if (typeof payload.formStartedAt === "number" && payload.formStartedAt > 0) {
    const elapsed = Date.now() - payload.formStartedAt;
    if (elapsed < 600) {
      return true;
    }
  }
  return false;
}

/**
 * Prevent CSV formula injection when exporting enquiries to Excel/Sheets.
 */
export function csvEscape(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

/**
 * Sanitise user-provided filename to safe display label.
 */
export function sanitizeDisplayFilename(name: string): string {
  const base = path.basename(name);
  return base.replace(/[^\w.\- ()]/g, "_").slice(0, 120) || "file";
}

/**
 * Normalize Indian phone number to last 10 digits for flexible matching.
 */
export function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

/**
 * Safely parse JSON strings stored in Prisma SQLite/PostgreSQL text columns.
 */
export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Generate a human-friendly request ID like KD-2026-48219.
 */
export function generateRequestId(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(10000 + Math.random() * 89999);
  return `KD-${year}-${num}`;
}

/**
 * Validate safe URLs (prevents javascript: XSS).
 */
export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
