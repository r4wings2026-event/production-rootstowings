import { FadeIn } from "@/components/motion/MotionPrimitives";
import { PLACEHOLDER_IMAGES } from "@/lib/constants";
import { publicImageUrl } from "@/lib/utils/images";
import type { SiteSettingsMap } from "@/types/database";

function PillarIcon({ index }: { index: number }) {
  if (index === 0) {
    // Sprouting leaves
    return (
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M14 23V12M14 15C10 15 7 12 7 8C11 8 14 10.5 14 15ZM14 13C14 9 17 6 21 6C21 10 18 13 14 13Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (index === 1) {
    // Keepsake sun / spark
    return (
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="14"
          cy="14"
          r="5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M14 4V6.5M14 21.5V24M4 14H6.5M21.5 14H24M7 7L8.8 8.8M19.2 19.2L21 21M21 7L19.2 8.8M8.8 19.2L7 21"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  // Interlocking circles for generational connection
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="11"
        cy="14"
        r="5.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle
        cx="17.5"
        cy="14"
        r="5.5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function PurposeSection({
  purpose,
}: {
  purpose: SiteSettingsMap["purpose"];
}) {
  const imageSrc = publicImageUrl(purpose.image, PLACEHOLDER_IMAGES.purpose);

  return (
    <section className="py-20 sm:py-24 bg-ivory">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <FadeIn className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] bg-paper shadow-[var(--shadow-soft)] aspect-[4/5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageSrc}
                alt={
                  purpose.imageAlt ||
                  "Hands cradling a young sapling representing growth and care"
                }
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          </FadeIn>

          <div className="lg:col-span-7">
            <FadeIn>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
                {purpose.eyebrow || "Our Purpose"}
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold tracking-tight leading-[1.15] text-forest-deep">
                {purpose.headline}
              </h2>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-muted max-w-2xl">
                {purpose.body}
              </p>
            </FadeIn>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {(purpose.pillars || []).map((pillar, index) => (
                <FadeIn key={pillar.title} delay={0.08 * (index + 1)}>
                  <div className="h-full rounded-2xl border border-sage/35 bg-paper/65 p-5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-soft text-forest">
                      <PillarIcon index={index} />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-forest-deep">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {pillar.description}
                    </p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
