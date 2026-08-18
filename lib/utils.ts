import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEur(amount: number, currency = "EUR") {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

/** Montants PDF (Helvetica) : pas d'espace insécable ni de symbole hors WinAnsi. */
export function formatEurPdf(amount: number) {
  const body = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(amount)
    .replace(/[\u00A0\u202F\u2007\u2009]/g, " ");
  return `${body} EUR`;
}

export function formatDateFr(iso: string) {
  if (!iso) return "—";
  const d = new Date(iso.includes("T") ? iso : `${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function toIsoDate(d: Date = new Date()) {
  return d.toISOString().slice(0, 10);
}

export function toCiiDate(iso: string) {
  return iso.replaceAll("-", "");
}

export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function onlyDigits(value: string) {
  return value.replace(/\D/g, "");
}

/** Contrôle de Luhn utilisé pour SIRET. */
export function isValidLuhn(value: string) {
  const digits = onlyDigits(value);
  if (!digits) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function isValidSiren(value: string) {
  const d = onlyDigits(value);
  return d.length === 9 && isValidLuhn(d);
}

export function isValidSiret(value: string) {
  const d = onlyDigits(value);
  return d.length === 14 && isValidLuhn(d);
}

/** Clé TVA intracommunautaire française à partir du SIREN. */
export function vatFromSiren(siren: string) {
  const d = onlyDigits(siren);
  if (d.length !== 9) return "";
  const key = (12 + 3 * (Number(d) % 97)) % 97;
  return `FR${String(key).padStart(2, "0")}${d}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2_000);
}

export function todayPlusDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
