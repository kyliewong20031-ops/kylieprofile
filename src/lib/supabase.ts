import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase project for the site. The publishable key is meant to be public:
 * the database only lets visitors read, and only the admin email can write
 * (enforced by row-level security in the database itself).
 */
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://lpulbdkiogtlfhgqsdvl.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_bxRdbmWIsaGn9Ojdghz2-w_Z54TMxw3";

/** Set CONTENT_SOURCE=local to use the files in src/content instead of the database. */
export const useDatabase = process.env.CONTENT_SOURCE !== "local";

export const PHOTO_BUCKET = "photos";

/** Read-only client for the public pages (no session). */
export function publicClient(accessToken?: string): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
  });
}

let browser: SupabaseClient | null = null;
/** Client for the admin page in the browser (keeps the login session). */
export function browserClient(): SupabaseClient {
  if (!browser) {
    browser = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: "kylie-admin" },
    });
  }
  return browser;
}
