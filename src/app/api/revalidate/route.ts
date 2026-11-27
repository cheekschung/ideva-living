import { revalidateTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";

/**
 * Called by /admin after every save. Verifies the caller is a signed-in admin
 * (via the is_admin() database function, using their own access token), then
 * expires the "content" cache so the next visit shows the change.
 */
export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!token || !url || !key) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const sb = createClient(url, key, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: isAdmin, error } = await sb.rpc("is_admin");
  if (error || isAdmin !== true) return Response.json({ error: "Forbidden" }, { status: 403 });

  revalidateTag("content", { expire: 0 });
  return Response.json({ ok: true });
}
