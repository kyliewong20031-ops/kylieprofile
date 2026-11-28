import { revalidatePath } from "next/cache";
import { publicClient } from "@/lib/supabase";

/**
 * Called by the admin page after saving, so the public site updates right away.
 * Only works for the signed-in admin (checked against the database).
 */
export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ error: "not signed in" }, { status: 401 });

  const { data, error } = await publicClient(token).rpc("am_i_admin");
  if (error || data !== true) return Response.json({ error: "not allowed" }, { status: 403 });

  revalidatePath("/[lang]", "layout");
  return Response.json({ ok: true });
}
