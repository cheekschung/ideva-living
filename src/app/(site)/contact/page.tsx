import type { Metadata } from "next";
import Image from "next/image";
import { InquiryForm } from "@/components/inquiry-form";
import { Marker } from "@/components/ui";
import { catalogues } from "@/lib/site";
import { getContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact — Consultation, Samples, Quotations & Catalogues",
  description: "Book a consultation, request samples, a quotation or a catalogue from IDEVA Living. Call, email or message us on LINE.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { collections, products, settings } = await getContent();
  const site = { contact: { phones: settings.phones, email: settings.email, line: { href: settings.lineUrl }, address: { en: settings.addressEn, th: settings.addressTh }, hours: settings.hours, map: settings.mapUrl } };
  return (
    <>
      <section className="wrap grid gap-16 pb-24 pt-32 md:pt-40 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Marker>Contact</Marker>
          <h1 className="display mt-8 text-[clamp(3rem,7vw,6.5rem)]">
            Start with a <em>conversation.</em>
          </h1>
          <div className="mt-12 space-y-8 text-sm">
            <div>
              <p className="label text-ash">Call</p>
              {site.contact.phones.map((p) => (
                <a key={p.href} href={p.href} className="display block text-3xl hover:text-terracotta">
                  {p.label}
                </a>
              ))}
            </div>
            <div>
              <p className="label text-ash">Email</p>
              <a href={`mailto:${site.contact.email}`} className="link-u mt-1 inline-block text-lg">
                {site.contact.email}
              </a>
            </div>
            <div>
              <p className="label text-ash">LINE Official Account</p>
              <a href={site.contact.line.href} target="_blank" rel="noopener noreferrer" className="btn btn-solid mt-3">
                Chat on LINE ↗
              </a>
            </div>
            <div>
              <p className="label text-ash">Showroom & office</p>
              <address className="mt-1 not-italic leading-relaxed text-graphite">
                {site.contact.address.en}
                <br />
                <span lang="th">{site.contact.address.th}</span>
              </address>
              <p className="mt-2 text-graphite">{site.contact.hours}</p>
              <a href={site.contact.map} target="_blank" rel="noopener noreferrer" className="link-u mt-2 inline-block">
                Open in Google Maps ↗
              </a>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <InquiryForm collections={collections} products={products} settings={settings} />
        </div>
      </section>

      <section id="catalogues" className="bg-bone/60 py-24">
        <div className="wrap">
          <Marker>Catalogue library</Marker>
          <h2 className="display mt-6 text-5xl md:text-6xl">
            Download, or ask for a <em>printed copy.</em>
          </h2>
          <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 lg:grid-cols-5">
            {catalogues
              .filter((c) => c.cover)
              .map((c) => (
                <li key={c.file}>
                  <a href={c.file} target="_blank" rel="noopener noreferrer" className="group block">
                    <div className="relative aspect-[595/842] overflow-hidden bg-stone shadow-[0_20px_40px_-20px_rgba(0,0,0,.35)] transition-transform duration-700 group-hover:-translate-y-2">
                      <Image src={c.cover!} alt={`${c.title} catalogue cover`} fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover" />
                    </div>
                    <p className="mt-4 text-sm">{c.title}</p>
                    <p className="label text-ash">PDF ↗</p>
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </>
  );
}
