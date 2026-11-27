import type { Metadata } from "next";
import { AdminApp } from "./admin-app";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  // The publishable key is designed to be public; access is enforced by Row Level Security.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";
  return (
    <main id="main" className="min-h-svh bg-ivory">
      <AdminApp url={url} supabaseKey={key} />
    </main>
  );
}
