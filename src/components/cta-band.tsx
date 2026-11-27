import Link from "next/link";
import { getContent } from "@/lib/data";
import { Arrow, Marker } from "./ui";

const ctaItems = [
  { intent: "catalogue", title: "Request a catalogue", text: "Digital or printed collection books." },
  { intent: "sample", title: "Request samples", text: "Up to eight tiles, delivered." },
  { intent: "quotation", title: "Request a quotation", text: "Send quantities and drawings." },
  { intent: "consultation", title: "Book a consultation", text: "Showroom, site or video call." },
];

export async function CtaBand({ title = "Let's talk about your surface." }: { title?: string }) {
  const { settings } = await getContent();
  return (
    <section className="bg-char text-ivory">
      <div className="wrap py-20 md:py-28">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Marker className="text-ivory/60">Start a project</Marker>
            <h2 className="display mt-6 text-5xl md:text-7xl">{title}</h2>
            <p className="mt-6 max-w-md text-ivory/60">
              Architects, designers, developers and homeowners — tell us what you are building and we will come back with
              materials, samples and a plan.
            </p>
            <a
              href={settings.lineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-line mt-8 text-ivory"
            >
              <span>Chat on LINE</span> <Arrow />
            </a>
          </div>
          <ul className="grid gap-px bg-ivory/10 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {ctaItems.map((c, i) => (
              <li key={c.intent} className="bg-char">
                <Link
                  href={`/contact?intent=${c.intent}`}
                  className="group flex h-full min-h-44 flex-col justify-between p-6 transition-colors duration-500 hover:bg-ivory hover:text-char md:p-8"
                >
                  <span className="label opacity-50">0{i + 1}</span>
                  <span>
                    <span className="display block text-3xl">{c.title}</span>
                    <span className="mt-2 flex items-center justify-between text-sm opacity-60">
                      {c.text} <Arrow className="transition-transform duration-500 group-hover:translate-x-1" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

