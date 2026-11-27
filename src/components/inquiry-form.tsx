"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Collection, Product } from "@/lib/catalog";
import type { Settings } from "@/lib/defaults";
import { useSampleTray } from "./sample-tray";
import { Arrow } from "./ui";
import { useLenis } from "lenis/react";

const ENDPOINT = process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT || "/api/inquiry";

export const INTENTS = [
  { value: "consultation", label: "Book a consultation" },
  { value: "quotation", label: "Request a quotation" },
  { value: "sample", label: "Request samples" },
  { value: "catalogue", label: "Request a catalogue" },
  { value: "general", label: "General enquiry" },
] as const;

const CUSTOMER = ["Architect", "Interior designer", "Landscape designer", "Homeowner", "Property developer", "Hotel / hospitality group", "Pool contractor", "Other"];
const PROJECT = ["Swimming pool", "Residential", "Hotel / resort", "Commercial / retail", "Heritage / restoration", "Religious building", "Landscape", "Other"];

type Status = "idle" | "sending" | "done" | "error";

export function InquiryForm({ collections, products, settings: site }: { collections: Collection[]; products: Product[]; settings: Settings }) {
  const { codes, toggle, clear } = useSampleTray();
  const lenis = useLenis();
  const [intent, setIntent] = useState<string>("consultation");
  const [collection, setCollection] = useState("");
  const [finish, setFinish] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const i = q.get("intent");
    /* eslint-disable react-hooks/set-state-in-effect -- prefill from URL once */
    if (i && INTENTS.some((x) => x.value === i)) setIntent(i);
    if (q.get("collection")) setCollection(q.get("collection")!);
    if (q.get("finish")) setFinish(q.get("finish")!);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          intent,
          samples: intent === "sample" || codes.length ? codes : [],
          finish,
          source_page: window.location.pathname + window.location.search,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong.");
      setStatus("done");
      if (codes.length) clear();
      lenis?.scrollTo(0);
      // Analytics hook (GA4) — fires only when NEXT_PUBLIC_GA_ID is configured.
      (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.("event", "generate_lead", { intent });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (status === "done") {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border border-char/15 p-8 md:p-14" role="status">
        <p className="label text-terracotta">Received</p>
        <p className="display mt-6 text-5xl md:text-6xl">Thank you — we&apos;ll be in touch.</p>
        <p className="mt-6 max-w-lg text-graphite">
          A material specialist will reply within working hours ({site.hours}). For anything urgent, call{" "}
          <a href={site.phones[0]?.href} className="link-u text-char">
            {site.phones[0]?.label}
          </a>{" "}
          or message us on{" "}
          <a href={site.lineUrl} target="_blank" rel="noopener noreferrer" className="link-u text-char">
            LINE
          </a>
          .
        </p>
      </motion.div>
    );
  }

  const trayProducts = codes.map((c) => products.find((p) => p.code === c)).filter(Boolean);

  return (
    <form onSubmit={submit} className="space-y-12" noValidate={false}>
      <fieldset>
        <legend className="label mb-4 text-ash">01 — How can we help?</legend>
        <div className="flex flex-wrap gap-2">
          {INTENTS.map((i) => (
            <button
              type="button"
              key={i.value}
              onClick={() => setIntent(i.value)}
              aria-pressed={intent === i.value}
              className={`border px-4 py-2.5 text-sm transition-colors ${intent === i.value ? "border-char bg-char text-ivory" : "border-char/20 hover:border-char"}`}
            >
              {i.label}
            </button>
          ))}
        </div>
      </fieldset>

      <AnimatePresence>
        {(intent === "sample" || codes.length > 0) && (
          <motion.fieldset initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <legend className="label mb-4 text-ash">Sample tray · {codes.length}/8</legend>
            {trayProducts.length ? (
              <ul className="flex flex-wrap gap-3">
                {trayProducts.map((p) => (
                  <li key={p!.code} className="flex items-center gap-3 border border-char/15 py-1.5 pl-1.5 pr-3">
                    <span className="relative h-10 w-10 overflow-hidden">
                      <Image src={p!.image} alt="" fill sizes="40px" className="object-cover" />
                    </span>
                    <span className="text-sm">{p!.code}</span>
                    <button type="button" onClick={() => toggle(p!.code)} className="label text-ash hover:text-char" aria-label={`Remove ${p!.code}`}>
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-graphite">
                Your tray is empty — add tiles from <Link href="/collections" className="link-u text-char">Collections</Link> or the{" "}
                <Link href="/studio" className="link-u text-char">Tile Studio</Link>, or describe what you need below.
              </p>
            )}
          </motion.fieldset>
        )}
      </AnimatePresence>

      <fieldset className="grid gap-x-8 gap-y-7 md:grid-cols-2">
        <legend className="label mb-4 text-ash md:col-span-2">02 — About you</legend>
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Company" name="company" autoComplete="organization" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Telephone" name="phone" type="tel" autoComplete="tel" />
        <Select label="I am a…" name="customer_type" options={CUSTOMER} required />
      </fieldset>

      <fieldset className="grid gap-x-8 gap-y-7 md:grid-cols-2">
        <legend className="label mb-4 text-ash md:col-span-2">03 — Your project</legend>
        <Select label="Project type" name="project_type" options={PROJECT} />
        <label className="block">
          <span className="label text-ash">Interested collection</span>
          <select name="collection" value={collection} onChange={(e) => setCollection(e.target.value)} className="field">
            <option value="">Not sure yet</option>
            {collections.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name} — {c.short}
              </option>
            ))}
          </select>
        </label>
        <Field label="Project location" name="location" placeholder="City / province" />
        {finish && (
          <label className="block">
            <span className="label text-ash">Finish of interest</span>
            <input name="finish_display" value={finish} readOnly className="field" />
          </label>
        )}
        <label className="block md:col-span-2">
          <span className="label text-ash">Estimated requirements</span>
          <input name="requirements" className="field" placeholder="e.g. pool 10 × 4 m, ~120 m² wall area, timeline" />
        </label>
        <label className="block md:col-span-2">
          <span className="label text-ash">Message</span>
          <textarea name="message" rows={4} className="field resize-y" placeholder="Tell us about the space, the look you want, drawings you can share…" />
        </label>
      </fieldset>

      {/* honeypot */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="flex items-start gap-3 text-sm text-graphite">
        <input type="checkbox" name="consent" required value="yes" className="mt-1 h-4 w-4 accent-[var(--color-char)]" />
        <span>I agree that IDEVA Living may use these details to respond to my enquiry.</span>
      </label>

      <div className="flex flex-wrap items-center gap-6">
        <button type="submit" disabled={status === "sending"} className="btn btn-solid disabled:opacity-60">
          {status === "sending" ? "Sending…" : "Send enquiry"} <Arrow />
        </button>
        <a href={site.lineUrl} target="_blank" rel="noopener noreferrer" className="label link-u">
          Prefer LINE? Message us ↗
        </a>
      </div>
      {status === "error" && (
        <p role="alert" className="border-l-2 border-terracotta pl-4 text-sm">
          {error} You can also email{" "}
          <a href={`mailto:${site.email}`} className="link-u">
            {site.email}
          </a>{" "}
          or call {site.phones[0]?.label}.
        </p>
      )}
    </form>
  );
}

function Field({ label, ...p }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="label text-ash">
        {label}
        {p.required && <span className="text-terracotta"> *</span>}
      </span>
      <input {...p} className="field" />
    </label>
  );
}

function Select({ label, name, options, required }: { label: string; name: string; options: string[]; required?: boolean }) {
  return (
    <label className="block">
      <span className="label text-ash">
        {label}
        {required && <span className="text-terracotta"> *</span>}
      </span>
      <select name={name} required={required} defaultValue="" className="field">
        <option value="" disabled>
          Select…
        </option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
