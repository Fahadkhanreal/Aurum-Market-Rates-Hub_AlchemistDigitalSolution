import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_TOKEN,
  isAdminEmail,
  isLocalPreviewAuthEnabled,
} from "@/lib/auth/admin";
import { createServiceSupabase } from "@/lib/supabase/server";

// Simple in-memory rate limiter per IP (max 10 attempts / 15 min)
const attempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt < now) {
    attempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 10) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait 15 minutes." },
      { status: 429 }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const remember = Boolean(body?.remember);

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  if (isLocalPreviewAuthEnabled()) {
    if (email.toLowerCase() === DEMO_ADMIN_EMAIL && password === "AurumAdmin123!") {
      const res = NextResponse.json({ ok: true, email: DEMO_ADMIN_EMAIL });
      res.cookies.set(ADMIN_COOKIE_NAME, DEMO_ADMIN_TOKEN, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        ...(remember ? { maxAge: 60 * 60 * 24 * 7 } : {}),
      });
      return res;
    }
    return NextResponse.json(
      { error: "Invalid preview credentials. Use admin@aurum.pk / AurumAdmin123!" },
      { status: 401 }
    );
  }

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session || !data.user) {
    return NextResponse.json(
      { error: error?.message ?? "Invalid email or password." },
      { status: 401 }
    );
  }

  if (!isAdminEmail(data.user.email)) {
    return NextResponse.json(
      { error: "Not authorized" },
      { status: 403 }
    );
  }

  const service = createServiceSupabase();
  if (service) {
    await service.from("audit_log").insert({
      admin_email: data.user.email ?? email,
      action: "Signed in",
      details: "New session",
    });
  }

  const res = NextResponse.json({ ok: true, email: data.user.email });
  res.cookies.set(ADMIN_COOKIE_NAME, data.session.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(remember ? { maxAge: 60 * 60 * 24 * 7 } : {}),
  });

  return res;
}
