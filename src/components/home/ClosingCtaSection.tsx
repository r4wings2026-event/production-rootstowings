import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/motion/MotionPrimitives";
import { ButtonLink } from "@/components/ui/Button";
import type { SiteSettingsMap } from "@/types/database";

export function ClosingCtaSection({ cta }: { cta: SiteSettingsMap["cta"] }) {
  return (
    <section className="py-20 sm:py-24 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="relative overflow-hidden rounded-[2.25rem] bg-sage-soft/55 border border-sage/45 px-6 py-14 sm:px-12 sm:py-20 text-center">
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest-deep leading-[1.12]">
              {cta.headline}
            </h2>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-charcoal/85">
              {cta.subtext}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <ButtonLink href="/events" variant="primary" size="lg">
                <span>{cta.primaryLabel || "Explore Events"}</span>
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/contact" variant="terracotta" size="lg">
                {cta.secondaryLabel || "Get in Touch"}
              </ButtonLink>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
