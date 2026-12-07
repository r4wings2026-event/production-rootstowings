import type { Metadata } from "next";
import { AudiencesSection } from "@/components/home/AudiencesSection";
import { ClosingCtaSection } from "@/components/home/ClosingCtaSection";
import { FadeIn } from "@/components/motion/MotionPrimitives";
import { PLACEHOLDER_IMAGES } from "@/lib/constants";
import { getHomepageCategories } from "@/lib/data/categories";
import { getSettings } from "@/lib/data/settings";
import { publicImageUrl } from "@/lib/utils/images";
import { sanitizeEditorialHtml } from "@/lib/utils/sanitize";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the story, mission, and values behind Roots to Wings Club.",
};

export default async function AboutPage() {
  const [settings, categories] = await Promise.all([
    getSettings(),
    getHomepageCategories(),
  ]);

  const aboutImage = publicImageUrl(settings.about.image, PLACEHOLDER_IMAGES.about);
  const cleanStory = sanitizeEditorialHtml(settings.about.story);

  return (
    <>
      <section className="py-16 sm:py-24 bg-ivory">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <FadeIn className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
                About Roots to Wings Club
              </p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.1] text-forest-deep">
                {settings.about.headline}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-muted">
                {settings.about.lead}
              </p>
              <div
                className="editorial-prose mt-7"
                dangerouslySetInnerHTML={{ __html: cleanStory }}
              />
            </FadeIn>

            <FadeIn delay={0.12} className="lg:col-span-6">
              <div className="overflow-hidden rounded-[2rem] border border-sage/35 bg-paper shadow-[var(--shadow-soft)] aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={aboutImage}
                  alt={settings.about.imageAlt || "Roots to Wings Club community"}
                  className="h-full w-full object-cover"
                />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-paper/75 border-t border-sage/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FadeIn className="rounded-3xl border border-sage/35 bg-ivory p-8 sm:p-10 shadow-[var(--shadow-card)]">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
                Direction
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-forest-deep">
                {settings.mission.missionTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-charcoal/85">
                {settings.mission.missionBody}
              </p>
            </FadeIn>

            <FadeIn
              delay={0.1}
              className="rounded-3xl border border-sage/35 bg-forest text-ivory p-8 sm:p-10 shadow-[var(--shadow-card)]"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage">
                Horizon
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-ivory">
                {settings.mission.visionTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ivory/85">
                {settings.mission.visionBody}
              </p>
            </FadeIn>
          </div>

          {settings.mission.values?.length > 0 ? (
            <div className="mt-14">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-forest-deep">
                What Guides Every Gathering
              </h2>
              <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">
                {settings.mission.values.map((val, idx) => (
                  <FadeIn
                    key={val.title}
                    delay={0.08 * idx}
                    className="rounded-3xl border border-sage/35 bg-ivory p-7"
                  >
                    <h3 className="font-display text-xl font-semibold text-forest-deep">
                      {val.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      {val.description}
                    </p>
                  </FadeIn>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <AudiencesSection categories={categories} />
      <ClosingCtaSection cta={settings.cta} />
    </>
  );
}
