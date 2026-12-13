import type { Metadata } from "next";
import { AudiencesSection } from "@/components/home/AudiencesSection";
import { ClosingCtaSection } from "@/components/home/ClosingCtaSection";
import { FadeIn } from "@/components/motion/MotionPrimitives";
import { EXPERIENCE_IMAGES, experienceSrcSet } from "@/lib/experience-images";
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

  const standIn = !settings.about.image || settings.about.image.includes("/placeholders/");
  const aboutImage = standIn ? EXPERIENCE_IMAGES.community.src : publicImageUrl(settings.about.image);
  const cleanStory = sanitizeEditorialHtml(settings.about.story);

  return (
    <>
      <section className="page-story py-16 sm:py-24 bg-ivory">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <FadeIn className="lg:col-span-6">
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
                  srcSet={standIn ? experienceSrcSet(aboutImage) : undefined}
                  sizes="(max-width:1023px) 90vw, 45vw"
                  alt={standIn ? EXPERIENCE_IMAGES.community.alt : settings.about.imageAlt || "Roots to Wings Club community"}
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
            <FadeIn className="mission-block border-t border-sage p-8 sm:p-10">
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-forest-deep">
                {settings.mission.missionTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-charcoal/85">
                {settings.mission.missionBody}
              </p>
            </FadeIn>

            <FadeIn
              delay={0.1}
              className="mission-block bg-forest text-ivory p-8 sm:p-10"
            >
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
                    className="value-statement border-t border-sage/50 py-7"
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
