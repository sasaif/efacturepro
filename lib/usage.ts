import { FREE_DAILY_GENERATIONS } from "@/lib/plans";

const KEY = "fxf_usage_v1";

export interface UsageState {
  date: string;
  count: number;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function readUsage(): UsageState {
  if (typeof window === "undefined") return { date: todayKey(), count: 0 };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { date: todayKey(), count: 0 };
    const parsed = JSON.parse(raw) as UsageState;
    if (parsed.date !== todayKey()) return { date: todayKey(), count: 0 };
    return parsed;
  } catch {
    return { date: todayKey(), count: 0 };
  }
}

export function incrementUsage(): UsageState {
  const next = { date: todayKey(), count: readUsage().count + 1 };
  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(next));
    document.cookie = `${KEY}=${next.date}:${next.count}; path=/; max-age=172800; SameSite=Lax`;
  }
  return next;
}

export function remainingFree(limit = FREE_DAILY_GENERATIONS) {
  return Math.max(limit - readUsage().count, 0);
}

export function canGenerateFree(limit = FREE_DAILY_GENERATIONS) {
  return remainingFree(limit) > 0;
}

export function parseUsageCookie(cookieHeader: string | null): UsageState {
  if (!cookieHeader) return { date: todayKey(), count: 0 };
  const match = cookieHeader.match(new RegExp(`${KEY}=([^;]+)`));
  if (!match) return { date: todayKey(), count: 0 };
  const [date, count] = match[1].split(":");
  if (date !== todayKey()) return { date: todayKey(), count: 0 };
  return { date, count: Number(count) || 0 };
}
