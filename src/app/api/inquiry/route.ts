import { createClient } from "@supabase/supabase-js";

/**
 * Inquiry endpoint.
 * Stores leads in Supabase (table `public.inquiries`, insert-only RLS) when
 * NEXT_PUBLIC_SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY are set, and/or forwards
 * the JSON to INQUIRY_WEBHOOK_URL (e.g. Zapier, Make, a LINE Notify relay).
 */

const MAX = { short: 200, long: 4000 };
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const INTENTS = new Set(["consultation", "quotation", "sample", "catalogue", "general"]);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill hidden fields. Pretend success.
  if (clip(body.website, 10)) return Response.json({ ok: true });

  const row = {
    intent: INTENTS.has(String(body.intent)) ? String(body.intent) : "general",
    name: clip(body.name, MAX.short),
    company: clip(body.company, MAX.short) || null,
    email: clip(body.email, MAX.short).toLowerCase(),
    phone: clip(body.phone, 40) || null,
    customer_type: clip(body.customer_type, MAX.short) || null,
    project_type: clip(body.project_type, MAX.short) || null,
    collection: clip(body.collection, 60) || null,
    finish: clip(body.finish, 60) || null,
    location: clip(body.location, MAX.short) || null,
    requirements: clip(body.requirements, MAX.long) || null,
    message: clip(body.message, MAX.long) || null,
    samples: Array.isArray(body.samples) ? body.samples.slice(0, 8).map((s) => clip(s, 30)).filter(Boolean) : [],
    source_page: clip(body.source_page, 300) || null,
    consent: body.consent === "yes",
  };

  if (!row.name || !emailOk(row.email)) {
    return Response.json({ error: "Please add your name and a valid email." }, { status: 422 });
  }
  if (!row.consent) {
    return Response.json({ error: "Please confirm we may contact you." }, { status: 422 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const hook = process.env.INQUIRY_WEBHOOK_URL;

  if (!url && !hook) {
    console.warn("[inquiry] No storage configured (set NEXT_PUBLIC_SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY or INQUIRY_WEBHOOK_URL).", row.intent);
    return Response.json({ error: "Our enquiry system is being set up." }, { status: 503 });
  }

  if (url && key) {
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { error } = await supabase.from("inquiries").insert(row);
    if (error) {
      console.error("[inquiry] supabase insert failed", error.message);
      return Response.json({ error: "We couldn't save your enquiry." }, { status: 500 });
    }
  }

  if (hook) {
    await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row) }).catch((e) =>
      console.error("[inquiry] webhook failed", e),
    );
  }

  return Response.json({ ok: true });
}
