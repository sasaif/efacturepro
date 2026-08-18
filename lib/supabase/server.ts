import { createServerClient as createSSRClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { getEntitlements } from "@/lib/plans";
import type { Profile } from "@/types";

export async function createServerClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Variables Supabase manquantes.");
  }

  return createSSRClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component — middleware refreshes the session.
        }
      },
    },
  });
}

export async function getCurrentUser() {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) return user;

    const auth = (await headers()).get("authorization");
    const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!token) return null;
    const { data } = await supabase.auth.getUser(token);
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function getUserProfile(): Promise<(Profile & { entitlements: ReturnType<typeof getEntitlements> }) | null> {
  try {
    const user = await getCurrentUser();
    if (!user) return null;

    let supabase;
    try {
      const { createAdminClient } = await import("@/lib/supabase/admin");
      supabase = createAdminClient();
    } catch {
      supabase = await createServerClient();
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (profile) {
      return {
        ...(profile as Profile),
        entitlements: getEntitlements({
          isAuthenticated: true,
          status: profile.subscription_status,
          currentPeriodEnd: profile.current_period_end,
        }),
      };
    }

    if (error && error.code !== "PGRST116") {
      console.error(error);
    }

    const { data: created } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name ?? null,
        subscription_status: "free",
      })
      .select()
      .single();

    if (!created) return null;

    return {
      ...(created as Profile),
      entitlements: getEntitlements({ isAuthenticated: true, status: "free" }),
    };
  } catch {
    return null;
  }
}
