import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "aurum_admin_token";
export const DEMO_ADMIN_TOKEN = "aurum_demo_admin_session";
export const DEMO_ADMIN_EMAIL = "admin@aurum.pk";

export function isLocalPreviewAuthEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (list.length === 0) return false;
  return list.includes(email.toLowerCase());
}

export async function getAuthenticatedAdmin(): Promise<{
  email: string;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  if (isLocalPreviewAuthEnabled() && token === DEMO_ADMIN_TOKEN) {
    return { email: DEMO_ADMIN_EMAIL };
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user?.email) return null;

  if (!isAdminEmail(data.user.email)) return null;
  return { email: data.user.email };
}
