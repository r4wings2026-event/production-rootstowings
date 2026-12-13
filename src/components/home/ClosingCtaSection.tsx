import { Stack } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/motion/MotionPrimitives";
import { ButtonLink } from "@/components/ui/Button";
import type { SiteSettingsMap } from "@/types/database";
import { BotanicalFigure } from "@/components/brand/BotanicalFigure";

export function ClosingCtaSection({ cta }: { cta: SiteSettingsMap["cta"] }) {
  return (
    <section className="invitation-section py-20 sm:py-24 bg-ivory">
      <Stack gap={0} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="invitation-layout">
          <Stack gap={0} className="relative z-10 max-w-2xl mx-auto">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest-deep leading-[1.12]">
              {cta.headline}
            </h2>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-charcoal/85">
              {cta.subtext}
            </p>
            <Stack gap={0} className="mt-9 flex flex-wrap items-center gap-4">
              <ButtonLink href="/events" variant="primary" size="lg">
                <Text type="inherit" color="inherit">{cta.primaryLabel || "Explore Events"}</Text>
                <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/contact" variant="outline" size="lg">
                {cta.secondaryLabel || "Get in Touch"}
              </ButtonLink>
            </Stack>
          </Stack>
          <BotanicalFigure className="c-closing-botanical"/>
        </FadeIn>
      </Stack>
    </section>
  );
}
