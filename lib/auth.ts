import { getEntitlements } from "@/lib/plans";
import type { Entitlements } from "@/types";

export function anonymousEntitlements(): Entitlements {
  return getEntitlements({ isAuthenticated: false, status: "free" });
}
