import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SampleTrayProvider } from "@/components/sample-tray";
import { MotionProvider } from "@/components/motion-provider";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollFx } from "@/components/scroll-fx";
import { getContent } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { settings } = await getContent();
  return (
    <MotionProvider>
      <SmoothScroll>
        <SampleTrayProvider>
          <Header settings={settings} />
          <main id="main">{children}</main>
          <Footer />
          <ScrollFx />
        </SampleTrayProvider>
      </SmoothScroll>
    </MotionProvider>
  );
}
