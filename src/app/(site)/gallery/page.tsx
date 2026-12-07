import type { Metadata } from "next";
import Link from "next/link";
import { GalleryMasonry } from "@/components/gallery/GalleryMasonry";
import { ClosingCtaSection } from "@/components/home/ClosingCtaSection";
import { getGalleryEvents, getGalleryImages } from "@/lib/data/gallery";
import { getSettings } from "@/lib/data/settings";
import { cn } from "@/lib/utils/cn";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Photo Gallery",
  description:
    "Explore moments and memories captured at Roots to Wings Club gatherings.",
};

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const sp = await searchParams;
  const activeEvent = sp.event || "all";

  const [images, events, settings] = await Promise.all([
    getGalleryImages({ eventSlug: activeEvent }),
    getGalleryEvents(),
    getSettings(),
  ]);

  return (
    <>
      <section className="py-14 sm:py-20 bg-ivory border-b border-sage/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
              Memories Gallery
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-forest-deep">
              Snapshots of Connection &amp; Joy
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Browse photographs uploaded by our organizers from community
              mornings, workshops, and intergenerational circles.
            </p>
          </div>

          {events.length > 0 ? (
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <Link
                href="/gallery"
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  activeEvent === "all"
                    ? "bg-forest text-ivory"
                    : "bg-paper text-charcoal hover:bg-sage-soft/70"
                )}
              >
                All Gatherings
              </Link>
              {events.map((ev) => (
                <Link
                  key={ev.id}
                  href={`/gallery?event=${encodeURIComponent(ev.slug)}`}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    activeEvent === ev.slug
                      ? "bg-forest text-ivory"
                      : "bg-paper text-charcoal hover:bg-sage-soft/70"
                  )}
                >
                  {ev.title}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="py-16 bg-ivory">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GalleryMasonry images={images} showEventFilter={false} />
        </div>
      </section>

      <ClosingCtaSection cta={settings.cta} />
    </>
  );
}
