import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/motion/MotionPrimitives";
import { PLACEHOLDER_IMAGES } from "@/lib/constants";
import { publicImageUrl } from "@/lib/utils/images";
import type { EventCategoryRow } from "@/types/database";

export function AudiencesSection({
  categories,
}: {
  categories: EventCategoryRow[];
}) {
  if (categories.length === 0) return null;

  return (
    <section className="py-20 sm:py-24 bg-paper/70 border-y border-sage/25">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
            Who We Gather For
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
            Experiences Crafted for Every Stage of Life
          </h2>
          <p className="mt-3 text-base text-muted leading-relaxed">
            From curious little hands to wise storytellers, each circle is
            shaped with care — and our doors stay open to new community groups
            all year round.
          </p>
        </FadeIn>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, idx) => {
            const fallback =
              PLACEHOLDER_IMAGES.categories[
                cat.slug as keyof typeof PLACEHOLDER_IMAGES.categories
              ] || PLACEHOLDER_IMAGES.eventFallback;
            const imgSrc = publicImageUrl(cat.image_path, fallback);

            return (
              <FadeIn key={cat.id} delay={0.07 * idx}>
                <Link
                  href={`/events?category=${encodeURIComponent(cat.slug)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-sage/35 bg-ivory shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgSrc}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 left-3 h-2.5 w-8 rounded-full"
                      style={{ backgroundColor: cat.color || "#294B3B" }}
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    {cat.tagline ? (
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta-deep">
                        {cat.tagline}
                      </span>
                    ) : null}
                    <h3 className="mt-1.5 font-display text-xl font-semibold text-forest-deep group-hover:text-forest">
                      {cat.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted flex-1">
                      {cat.description}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-forest group-hover:text-terracotta-deep transition-colors">
                      <span>Explore events</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </FadeIn>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-muted">
          Looking to co-create an experience for another community group?{" "}
          <Link
            href="/contact"
            className="font-medium text-forest underline underline-offset-4 hover:text-terracotta-deep"
          >
            Reach out to collaborate with us
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
