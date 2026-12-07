import type { Metadata } from "next";
import { EventCard } from "@/components/events/EventCard";
import { ClosingCtaSection } from "@/components/home/ClosingCtaSection";
import { ImpactSection } from "@/components/home/ImpactSection";
import { TestimonialsCarousel } from "@/components/home/TestimonialsCarousel";
import { EmptyState } from "@/components/ui/EmptyState";
import { Sparkles } from "lucide-react";
import { getImpactStats, getTestimonials } from "@/lib/data/community";
import { getPastEvents } from "@/lib/data/events";
import { getSettings } from "@/lib/data/settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Our Impact",
  description:
    "Explore the community milestones, voices, and past gatherings of Roots to Wings Club.",
};

export default async function ImpactPage() {
  const [stats, testimonials, pastEvents, settings] = await Promise.all([
    getImpactStats(),
    getTestimonials(),
    getPastEvents({ limit: 6 }),
    getSettings(),
  ]);

  return (
    <>
      <section className="py-14 sm:py-20 bg-ivory border-b border-sage/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
            Community Impact
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-forest-deep">
            Every Shared Moment Counts
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            We believe impact lives in real laughter, new friendships across
            generations, and memories families carry home.
          </p>
        </div>
      </section>

      <ImpactSection stats={stats} />
      <TestimonialsCarousel testimonials={testimonials} />

      <section className="py-20 bg-paper/65 border-t border-sage/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
              Completed Gatherings
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
              Experiences We Have Shared
            </h2>
          </div>

          {pastEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {pastEvents.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Sparkles className="h-6 w-6" />}
              title="Our First Memories Are Unfolding"
              description="Completed events and their photo stories will be archived here once our upcoming gatherings wrap up."
            />
          )}
        </div>
      </section>

      <ClosingCtaSection cta={settings.cta} />
    </>
  );
}
