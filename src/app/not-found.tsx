import Link from "next/link";
import { Arrow, Marker } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="wrap flex min-h-[80svh] flex-col justify-center pt-24">
      <Marker>404</Marker>
      <h1 className="display mt-8 text-[clamp(3rem,9vw,8rem)]">
        This surface <em>isn&apos;t here.</em>
      </h1>
      <Link href="/collections" className="btn btn-solid mt-10 self-start">
        Browse collections <Arrow />
      </Link>
    </section>
  );
}
