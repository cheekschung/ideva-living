"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { defaultRows, type Kind } from "@/lib/defaults";
import { sections, slugify, type Field, type Section } from "./schema";

type Entry = { id: string; kind: Kind; slug: string; data: Record<string, unknown>; sort: number; published: boolean; updated_at: string };
type Inquiry = Record<string, unknown> & { id: string; created_at: string; status: string };
type View = { tab: "overview" | "inquiries" | Kind; editing?: Entry | "new" };

const STATUSES = ["new", "contacted", "quoted", "won", "closed"];

export function AdminApp({ url, supabaseKey }: { url: string; supabaseKey: string }) {
  const sb = useMemo(() => (url && supabaseKey ? createClient(url, supabaseKey) : null), [url, supabaseKey]);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!sb || !session) return;
    sb.rpc("is_admin").then(({ data, error }) => setAdmin(!error && data === true));
  }, [sb, session]);

  if (!sb) return <Center>Supabase is not configured for this deployment.</Center>;
  if (!ready) return <Center>Loading…</Center>;
  if (!session) return <Login sb={sb} />;
  if (admin === null) return <Center>Checking access…</Center>;
  if (!admin)
    return (
      <Center>
        <p className="display text-4xl">No admin access</p>
        <p className="mt-4 max-w-md text-graphite">
          You are signed in as <b>{session.user.email}</b>, but this email is not in the admins list. In Supabase → SQL
          Editor, run:
        </p>
        <pre className="mt-4 overflow-x-auto bg-char p-4 text-left text-xs text-ivory">
          {`insert into public.admins (email) values ('${session.user.email}');`}
        </pre>
        <button onClick={() => sb.auth.signOut()} className="btn btn-line mt-6">
          <span>Sign out</span>
        </button>
      </Center>
    );
  return <Dashboard sb={sb} session={session} />;
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="grid min-h-svh place-items-center p-6 text-center"><div>{children}</div></div>;
}

/* ---------------- login ---------------- */

function Login({ sb }: { sb: SupabaseClient }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="hidden bg-ink p-12 text-ivory lg:flex lg:flex-col lg:justify-between">
        <p className="display text-3xl">IDEVA <span className="label opacity-60">Living</span></p>
        <p className="display text-7xl">
          Site <em className="text-stone">editor.</em>
        </p>
        <p className="label text-ivory/40">Products · Collections · Projects · Journal · Enquiries</p>
      </div>
      <form
        className="flex flex-col justify-center gap-6 p-8 md:p-16"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setMsg("");
          const { error } = await sb.auth.signInWithPassword({ email, password });
          setBusy(false);
          if (error) setMsg(error.message);
        }}
      >
        <p className="label text-ash">Admin sign in</p>
        <h1 className="display text-5xl">Welcome back.</h1>
        <label className="block max-w-sm">
          <span className="label text-ash">Email</span>
          <input className="field" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block max-w-sm">
          <span className="label text-ash">Password</span>
          <input className="field" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <div className="flex items-center gap-6">
          <button disabled={busy} className="btn btn-solid disabled:opacity-60">{busy ? "Signing in…" : "Sign in"}</button>
          <button
            type="button"
            className="label link-u"
            onClick={async () => {
              if (!email) return setMsg("Enter your email first.");
              const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin` });
              setMsg(error ? error.message : "Password reset email sent.");
            }}
          >
            Forgot password
          </button>
        </div>
        {msg && <p role="alert" className="border-l-2 border-terracotta pl-3 text-sm">{msg}</p>}
      </form>
    </div>
  );
}

/* ---------------- dashboard ---------------- */

function Dashboard({ sb, session }: { sb: SupabaseClient; session: Session }) {
  const [view, setView] = useState<View>({ tab: "overview" });
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [menu, setMenu] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await sb.from("entries").select("*").order("sort").limit(5000);
    setLoading(false);
    if (error) setToast(`Could not load content: ${error.message}`);
    else setEntries(data as Entry[]);
  }, [sb]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
  useEffect(() => void load(), [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  const publish = useCallback(async () => {
    const res = await fetch("/api/revalidate", { method: "POST", headers: { Authorization: `Bearer ${session.access_token}` } });
    return res.ok;
  }, [session]);

  const notify = (m: string) => setToast(m);
  const nav: { tab: View["tab"]; label: string; count?: number }[] = [
    { tab: "overview", label: "Overview" },
    { tab: "inquiries", label: "Enquiries" },
    ...sections.map((s) => ({ tab: s.kind, label: s.label, count: s.kind === "settings" ? undefined : entries.filter((e) => e.kind === s.kind).length })),
  ];

  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[16rem_1fr]">
      <aside className="bg-ink text-ivory lg:sticky lg:top-0 lg:h-svh">
        <div className="flex items-center justify-between p-5 lg:block lg:p-7">
          <Link href="/" className="display text-2xl">IDEVA <span className="label opacity-50">Admin</span></Link>
          <button className="label lg:hidden" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>Menu</button>
        </div>
        <nav className={`${menu ? "block" : "hidden"} px-3 pb-5 lg:block`} aria-label="Admin">
          {nav.map((n) => (
            <button
              key={n.tab}
              onClick={() => { setView({ tab: n.tab }); setMenu(false); }}
              className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${view.tab === n.tab ? "bg-ivory text-char" : "text-ivory/70 hover:bg-ivory/10"}`}
            >
              {n.label}
              {n.count !== undefined && <span className="label opacity-50">{n.count}</span>}
            </button>
          ))}
          <div className="mt-8 border-t border-ivory/10 px-4 pt-5 text-xs text-ivory/50">
            <p className="truncate">{session.user.email}</p>
            <div className="mt-3 flex gap-4">
              <a href="/" target="_blank" className="link-u">View site ↗</a>
              <button className="link-u" onClick={() => sb.auth.signOut()}>Sign out</button>
            </div>
          </div>
        </nav>
      </aside>

      <section className="min-w-0 p-5 md:p-10">
        {loading ? (
          <p className="label text-ash">Loading…</p>
        ) : view.tab === "overview" ? (
          <Overview sb={sb} entries={entries} reload={load} publish={publish} notify={notify} go={(tab) => setView({ tab })} />
        ) : view.tab === "inquiries" ? (
          <Inquiries sb={sb} notify={notify} />
        ) : (
          <SectionView
            key={view.tab}
            sb={sb}
            section={sections.find((s) => s.kind === view.tab)!}
            entries={entries}
            editing={view.editing}
            setEditing={(e) => setView({ tab: view.tab, editing: e })}
            reload={load}
            publish={publish}
            notify={notify}
          />
        )}
      </section>

      {toast && (
        <div role="status" className="fixed bottom-5 right-5 z-50 max-w-sm bg-char px-5 py-4 text-sm text-ivory shadow-2xl">{toast}</div>
      )}
    </div>
  );
}

/* ---------------- overview / import ---------------- */

function Overview({
  sb, entries, reload, publish, notify, go,
}: {
  sb: SupabaseClient; entries: Entry[]; reload: () => Promise<void>; publish: () => Promise<boolean>; notify: (m: string) => void; go: (t: Kind | "inquiries") => void;
}) {
  const [busy, setBusy] = useState(false);
  const [newLeads, setNewLeads] = useState<number | null>(null);
  useEffect(() => {
    sb.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new").then(({ count }) => setNewLeads(count ?? 0));
  }, [sb]);

  const missing = sections.filter((s) => !entries.some((e) => e.kind === s.kind));

  async function importDefaults() {
    setBusy(true);
    const rows = defaultRows().filter((r) => missing.some((m) => m.kind === r.kind));
    const { error } = await sb.from("entries").upsert(rows, { onConflict: "kind,slug", ignoreDuplicates: true });
    setBusy(false);
    if (error) return notify(`Import failed: ${error.message}`);
    await reload();
    await publish();
    notify("Website content imported — you can now edit everything.");
  }

  return (
    <div className="max-w-4xl">
      <p className="label text-ash">Overview</p>
      <h1 className="display mt-3 text-5xl md:text-6xl">Your website</h1>

      {missing.length > 0 && (
        <div className="mt-10 border border-terracotta/40 bg-terracotta/5 p-6 md:p-8">
          <p className="display text-3xl">Import the current website content</p>
          <p className="mt-3 max-w-xl text-graphite">
            {missing.map((m) => m.label).join(", ")} {missing.length === 1 ? "is" : "are"} still using the built-in content.
            Import it once to start editing — the live site will look exactly the same afterwards.
          </p>
          <button onClick={importDefaults} disabled={busy} className="btn btn-solid mt-6 disabled:opacity-60">
            {busy ? "Importing…" : "Import content"}
          </button>
        </div>
      )}

      <div className="mt-10 grid gap-px bg-char/10 sm:grid-cols-2 lg:grid-cols-3">
        <Tile label="New enquiries" value={newLeads ?? "…"} onClick={() => go("inquiries")} />
        {sections.filter((s) => s.kind !== "settings").map((s) => (
          <Tile key={s.kind} label={s.label} value={entries.filter((e) => e.kind === s.kind).length} onClick={() => go(s.kind)} />
        ))}
        <Tile label="Contact & settings" value="Edit" onClick={() => go("settings")} />
      </div>

      <div className="mt-12 space-y-3 text-sm text-graphite">
        <p className="label text-ash">How publishing works</p>
        <p>Every save goes live on the website within a few seconds. Untick “Published” to hide an item without deleting it.</p>
        <p>Photos you upload are stored in your Supabase “media” bucket.</p>
      </div>
    </div>
  );
}

function Tile({ label, value, onClick }: { label: string; value: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="bg-ivory p-6 text-left transition-colors hover:bg-bone">
      <p className="label text-ash">{label}</p>
      <p className="display mt-3 text-5xl">{value}</p>
    </button>
  );
}

/* ---------------- list + editor ---------------- */

function SectionView({
  sb, section, entries, editing, setEditing, reload, publish, notify,
}: {
  sb: SupabaseClient; section: Section; entries: Entry[]; editing?: Entry | "new"; setEditing: (e?: Entry | "new") => void;
  reload: () => Promise<void>; publish: () => Promise<boolean>; notify: (m: string) => void;
}) {
  const [q, setQ] = useState("");
  const [coll, setColl] = useState("");
  const rows = entries.filter((e) => e.kind === section.kind);
  const collections = entries.filter((e) => e.kind === "collection").map((e) => ({ slug: e.slug, name: String(e.data.name ?? e.slug) }));

  if (section.kind === "settings") {
    const row = rows[0];
    if (!row) return <EmptyImport label={section.label} />;
    return <Editor sb={sb} section={section} entry={row} collections={collections} siblings={rows} onDone={() => {}} reload={reload} publish={publish} notify={notify} />;
  }
  if (editing) {
    return (
      <Editor
        sb={sb}
        section={section}
        entry={editing === "new" ? undefined : editing}
        collections={collections}
        siblings={rows}
        onDone={() => setEditing(undefined)}
        reload={reload}
        publish={publish}
        notify={notify}
      />
    );
  }

  const shown = rows.filter((r) => {
    const text = JSON.stringify(r.data).toLowerCase() + r.slug;
    return (!q || text.includes(q.toLowerCase())) && (!coll || r.data.collection === coll);
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-ash">Content</p>
          <h1 className="display mt-2 text-5xl">{section.label}</h1>
        </div>
        <button onClick={() => setEditing("new")} className="btn btn-solid">+ New {section.singular}</button>
      </div>
      {!rows.length && <EmptyImport label={section.label} />}
      {rows.length > 0 && (
        <>
          <div className="mt-8 flex flex-wrap gap-4">
            <input className="field max-w-xs" placeholder={`Search ${section.label.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} />
            {section.kind === "product" && (
              <select className="field max-w-xs" value={coll} onChange={(e) => setColl(e.target.value)}>
                <option value="">All collections</option>
                {collections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            )}
          </div>
          <p className="label mt-6 text-ash">{shown.length} shown</p>
          <ul className="mt-3 divide-y divide-char/10 border-y border-char/10">
            {shown.map((r) => {
              const img = section.imageKey ? String(r.data[section.imageKey] ?? "") : "";
              return (
                <li key={r.id}>
                  <button onClick={() => setEditing(r)} className="flex w-full items-center gap-4 py-3 text-left hover:bg-bone/60">
                    <span className="h-14 w-14 shrink-0 overflow-hidden bg-bone">
                      {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnails of arbitrary URLs */}
                      {img && <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base">{String(r.data[section.titleKey] ?? r.slug)}</span>
                      <span className="label block truncate text-ash">{section.subtitle?.(r.data)}</span>
                    </span>
                    {!r.published && <span className="label bg-char/10 px-2 py-1">Hidden</span>}
                    <span className="label hidden text-ash sm:block">Edit →</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

function EmptyImport({ label }: { label: string }) {
  return (
    <p className="mt-10 max-w-lg text-graphite">
      {label} haven&apos;t been imported yet. Go to <b>Overview</b> and click <b>Import content</b> to start editing.
    </p>
  );
}

function Editor({
  sb, section, entry, collections, siblings, onDone, reload, publish, notify,
}: {
  sb: SupabaseClient; section: Section; entry?: Entry; collections: { slug: string; name: string }[]; siblings: Entry[];
  onDone: () => void; reload: () => Promise<void>; publish: () => Promise<boolean>; notify: (m: string) => void;
}) {
  const [data, setData] = useState<Record<string, unknown>>(() => structuredClone(entry?.data ?? {}));
  const [slug, setSlug] = useState(entry?.slug ?? "");
  const [published, setPublished] = useState(entry?.published ?? true);
  const [sort, setSort] = useState(entry?.sort ?? (siblings.length ? Math.max(...siblings.map((s) => s.sort)) + 1 : 0));
  const [busy, setBusy] = useState(false);
  const isNew = !entry;
  const finalSlug = section.kind === "settings" ? "site" : section.slugEditable ? slug || slugify(String(data[section.slugFrom] ?? "")) : slugify(String(data[section.slugFrom] ?? ""));

  async function save() {
    const missing = section.fields.filter((f) => "required" in f && f.required && !String(data[f.key] ?? "").trim());
    if (missing.length) return notify(`Please fill in: ${missing.map((f) => f.label).join(", ")}`);
    if (!finalSlug) return notify("Please add a name/code first.");
    setBusy(true);
    const row = { kind: section.kind, slug: finalSlug, data, sort: Number(sort) || 0, published, updated_at: new Date().toISOString() };
    const { error } = entry ? await sb.from("entries").update(row).eq("id", entry.id) : await sb.from("entries").insert(row);
    if (error) {
      setBusy(false);
      return notify(error.code === "23505" ? `Another ${section.singular} already uses “${finalSlug}”.` : `Save failed: ${error.message}`);
    }
    await reload();
    const ok = await publish();
    setBusy(false);
    notify(ok ? "Saved — live on the website in a few seconds." : "Saved. (The site will update within the hour.)");
    if (isNew) onDone();
  }

  async function remove() {
    if (!entry || !confirm(`Delete “${String(data[section.titleKey] ?? entry.slug)}” permanently? This cannot be undone. Tip: untick Published to hide it instead.`)) return;
    setBusy(true);
    const { error } = await sb.from("entries").delete().eq("id", entry.id);
    setBusy(false);
    if (error) return notify(`Delete failed: ${error.message}`);
    await reload();
    await publish();
    notify("Deleted.");
    onDone();
  }

  const path = section.publicPath?.(finalSlug);

  return (
    <div className="max-w-3xl">
      {section.kind !== "settings" && (
        <button onClick={onDone} className="label link-u text-ash">← All {section.label.toLowerCase()}</button>
      )}
      <h1 className="display mt-3 text-5xl">
        {section.kind === "settings" ? section.label : isNew ? `New ${section.singular}` : String(data[section.titleKey] ?? entry?.slug)}
      </h1>

      <div className="mt-10 space-y-8">
        {section.fields.map((f) => (
          <FieldInput key={f.key} sb={sb} field={f} value={data[f.key]} collections={collections} onChange={(v) => setData((d) => ({ ...d, [f.key]: v }))} />
        ))}

        {section.kind !== "settings" && (
          <div className="grid gap-6 border-t border-char/15 pt-8 sm:grid-cols-3">
            {section.slugEditable && (
              <label className="block sm:col-span-2">
                <span className="label text-ash">Web address</span>
                <div className="flex items-baseline gap-1 text-sm text-ash">
                  <span>{section.publicPath?.("").replace(/\/$/, "")}/</span>
                  <input className="field" value={slug} placeholder={slugify(String(data[section.slugFrom] ?? "")) || "auto"} onChange={(e) => setSlug(slugify(e.target.value))} />
                </div>
                {!isNew && slug !== entry?.slug && <span className="mt-1 block text-xs text-terracotta">Changing this changes the page link.</span>}
              </label>
            )}
            <label className="block">
              <span className="label text-ash">Order</span>
              <input className="field" type="number" value={sort} onChange={(e) => setSort(Number(e.target.value))} />
            </label>
            <label className="flex items-center gap-3 sm:col-span-3">
              <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-4 w-4 accent-[var(--color-char)]" />
              <span>Published (visible on the website)</span>
            </label>
          </div>
        )}
      </div>

      <div className="sticky bottom-0 mt-10 flex flex-wrap items-center gap-4 border-t border-char/15 bg-ivory/95 py-5 backdrop-blur">
        <button onClick={save} disabled={busy} className="btn btn-solid disabled:opacity-60">{busy ? "Saving…" : "Save & publish"}</button>
        {path && !isNew && <a href={path} target="_blank" className="label link-u">View on site ↗</a>}
        {entry && section.kind !== "settings" && (
          <button onClick={remove} disabled={busy} className="label ml-auto text-terracotta hover:underline">Delete</button>
        )}
      </div>
    </div>
  );
}

/* ---------------- field inputs ---------------- */

function FieldInput({
  sb, field: f, value, onChange, collections,
}: {
  sb: SupabaseClient; field: Field; value: unknown; onChange: (v: unknown) => void; collections: { slug: string; name: string }[];
}) {
  const head = (
    <span className="label text-ash">
      {f.label}
      {"required" in f && f.required && <span className="text-terracotta"> *</span>}
    </span>
  );
  const help = f.help && <span className="mt-1 block text-xs text-ash">{f.help}</span>;
  const s = typeof value === "string" ? value : value == null ? "" : String(value);

  switch (f.type) {
    case "text":
    case "number":
      return <label className="block">{head}<input className="field" type={f.type} value={s} onChange={(e) => onChange(e.target.value)} />{help}</label>;
    case "textarea":
      return <label className="block">{head}<textarea className="field resize-y" rows={f.rows ?? 3} value={s} onChange={(e) => onChange(e.target.value)} />{help}</label>;
    case "bool":
      return (
        <label className="flex items-start gap-3">
          <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-4 w-4 accent-[var(--color-char)]" />
          <span>{f.label}{help}</span>
        </label>
      );
    case "select": {
      const opts = f.options === "collections" ? collections.map((c) => ({ v: c.slug, l: c.name })) : f.options.map((o) => ({ v: o, l: o }));
      return (
        <label className="block">{head}
          <select className="field" value={s} onChange={(e) => onChange(e.target.value)}>
            <option value="">—</option>
            {opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
          </select>{help}
        </label>
      );
    }
    case "multi": {
      const cur = Array.isArray(value) ? (value as string[]) : [];
      return (
        <fieldset>
          <legend>{head}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {f.options.map((o) => {
              const on = cur.includes(o);
              return (
                <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? cur.filter((x) => x !== o) : [...cur, o])}
                  className={`border px-3 py-1.5 text-sm ${on ? "border-char bg-char text-ivory" : "border-char/20 hover:border-char"}`}>
                  {o}
                </button>
              );
            })}
          </div>{help}
        </fieldset>
      );
    }
    case "image":
      return <ImageInput sb={sb} label={head} help={help} value={s} onChange={onChange} />;
    case "list": {
      const items = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
      const set = (i: number, k: string, v: unknown) => onChange(items.map((it, j) => (j === i ? { ...it, [k]: v } : it)));
      const move = (i: number, d: number) => {
        const n = [...items];
        const [x] = n.splice(i, 1);
        n.splice(i + d, 0, x);
        onChange(n);
      };
      return (
        <fieldset>
          <legend>{head}</legend>
          <ol className="mt-3 space-y-4">
            {items.map((it, i) => (
              <li key={i} className="border border-char/15 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {f.of.map((sub) => (
                    <div key={sub.key} className={sub.type === "image" || sub.type === "textarea" ? "sm:col-span-2" : ""}>
                      <FieldInput sb={sb} field={sub} value={it[sub.key]} collections={collections} onChange={(v) => set(i, sub.key, v)} />
                    </div>
                  ))}
                </div>
                <div className="label mt-3 flex gap-4 text-ash">
                  {i > 0 && <button type="button" onClick={() => move(i, -1)} className="hover:text-char">↑ Up</button>}
                  {i < items.length - 1 && <button type="button" onClick={() => move(i, 1)} className="hover:text-char">↓ Down</button>}
                  <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="ml-auto text-terracotta">Remove</button>
                </div>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => onChange([...items, {}])} className="btn btn-line mt-3 py-2 text-xs"><span>+ {f.addLabel ?? "Add"}</span></button>
          {help}
        </fieldset>
      );
    }
  }
}

function ImageInput({ sb, label, help, value, onChange }: { sb: SupabaseClient; label: React.ReactNode; help: React.ReactNode; value: string; onChange: (v: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function upload(file: File) {
    if (file.size > 8 * 1024 * 1024) return setErr("Please use an image under 8 MB.");
    setBusy(true);
    setErr("");
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `uploads/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, "")) || "image"}.${ext}`;
    const { error } = await sb.storage.from("media").upload(path, file, { cacheControl: "31536000", contentType: file.type });
    setBusy(false);
    if (error) return setErr(error.message);
    onChange(sb.storage.from("media").getPublicUrl(path).data.publicUrl);
  }
  return (
    <div>
      {label}
      <div className="mt-2 flex items-start gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden bg-bone">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value && <img src={value} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <label className="btn btn-line cursor-pointer py-2 text-xs">
            <span>{busy ? "Uploading…" : value ? "Replace photo" : "Upload photo"}</span>
            <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          <input className="field text-xs" placeholder="…or paste an image link" value={value} onChange={(e) => onChange(e.target.value)} />
          {err && <p className="text-xs text-terracotta">{err}</p>}
          {help}
        </div>
      </div>
    </div>
  );
}

/* ---------------- enquiries ---------------- */

function Inquiries({ sb, notify }: { sb: SupabaseClient; notify: (m: string) => void }) {
  const [rows, setRows] = useState<Inquiry[] | null>(null);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("inquiries").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) notify(`Could not load enquiries: ${error.message}`);
    setRows((data as Inquiry[]) ?? []);
  }, [sb, notify]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
  useEffect(() => void load(), [load]);

  async function setStatus(id: string, status: string) {
    const { error } = await sb.from("inquiries").update({ status }).eq("id", id);
    if (error) return notify(error.message);
    setRows((r) => r?.map((x) => (x.id === id ? { ...x, status } : x)) ?? null);
  }
  async function remove(id: string) {
    if (!confirm("Delete this enquiry permanently? This cannot be undone.")) return;
    const { error } = await sb.from("inquiries").delete().eq("id", id);
    if (error) return notify(error.message);
    setRows((r) => r?.filter((x) => x.id !== id) ?? null);
  }
  function exportCsv() {
    if (!rows?.length) return;
    const cols = ["created_at", "status", "intent", "name", "company", "email", "phone", "customer_type", "project_type", "collection", "finish", "location", "requirements", "message", "samples", "source_page"];
    const esc = (v: unknown) => `"${String(Array.isArray(v) ? v.join(" ") : v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `ideva-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  const shown = (rows ?? []).filter((r) => filter === "all" || r.status === filter);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-ash">Leads</p>
          <h1 className="display mt-2 text-5xl">Enquiries</h1>
        </div>
        <button onClick={exportCsv} className="btn btn-line"><span>Export CSV</span></button>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {["all", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s}
            className={`label border px-3 py-1.5 ${filter === s ? "border-char bg-char text-ivory" : "border-char/20"}`}>
            {s} {rows && `(${s === "all" ? rows.length : rows.filter((r) => r.status === s).length})`}
          </button>
        ))}
      </div>
      {rows === null ? <p className="label mt-8 text-ash">Loading…</p> : !shown.length ? <p className="mt-8 text-graphite">No enquiries here yet.</p> : (
        <ul className="mt-6 divide-y divide-char/10 border-y border-char/10">
          {shown.map((r) => (
            <li key={r.id} className="py-4">
              <div className="flex flex-wrap items-center gap-4">
                <button onClick={() => setOpen(open === r.id ? null : r.id)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate">
                    <b className="font-medium">{String(r.name)}</b>
                    {r.company ? <span className="text-ash"> · {String(r.company)}</span> : null}
                  </span>
                  <span className="label block text-ash">
                    {new Date(r.created_at).toLocaleString()} · {String(r.intent)}
                    {Array.isArray(r.samples) && r.samples.length ? ` · ${r.samples.length} samples` : ""}
                  </span>
                </button>
                <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} className="field w-32 py-1 text-sm" aria-label="Status">
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              {open === r.id && (
                <dl className="mt-4 grid gap-x-6 gap-y-2 bg-bone/50 p-4 text-sm sm:grid-cols-[10rem_1fr]">
                  {["email", "phone", "customer_type", "project_type", "collection", "finish", "location", "requirements", "message", "samples", "source_page"].map((k) =>
                    r[k] && (!Array.isArray(r[k]) || (r[k] as unknown[]).length) ? (
                      <div key={k} className="contents">
                        <dt className="label pt-0.5 text-ash">{k.replace("_", " ")}</dt>
                        <dd className="whitespace-pre-wrap break-words">
                          {k === "email" ? <a className="link-u" href={`mailto:${r[k]}`}>{String(r[k])}</a>
                            : k === "phone" ? <a className="link-u" href={`tel:${r[k]}`}>{String(r[k])}</a>
                            : Array.isArray(r[k]) ? (r[k] as string[]).join(", ") : String(r[k])}
                        </dd>
                      </div>
                    ) : null,
                  )}
                  <div className="sm:col-span-2"><button onClick={() => remove(r.id)} className="label mt-2 text-terracotta">Delete enquiry</button></div>
                </dl>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
