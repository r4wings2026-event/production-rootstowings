import { Toaster } from "sonner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { MotionProvider } from "@/components/motion/MotionPrimitives";
import { getSettings } from "@/lib/data/settings";
import { PublicExperience } from "@/components/motion/PublicExperience";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();

  return (
    <MotionProvider>
      <style>{`/* Hallmark · job: join · hero: Stage · posture: restrained · theme: brand (by request) */`}</style>
      <PublicExperience>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-forest focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-ivory"
        >
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1 flex flex-col">
          {children}
        </main>
        <SiteFooter settings={settings} />
        <Toaster position="bottom-right" richColors />
      </PublicExperience>
    </MotionProvider>
  );
}
