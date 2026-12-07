import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Calendar } from "lucide-react";
import { InstagramIcon } from "@/components/brand/SocialIcons";
import { EventCard } from "@/components/events/EventCard";
import { EventsFilterBar } from "@/components/events/EventsFilterBar";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { DEFAULT_INSTAGRAM_URL } from "@/lib/constants";
import { getCategories } from "@/lib/data/categories";
import { searchEvents } from "@/lib/data/events";
import { getSettings } from "@/lib/data/settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Our Events",
  description:
    "Explore upcoming and past experiences at Roots to Wings Club for children, families, expecting mothers, and senior citizens.",
};

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    category?: string;
    q?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const sp = await searchParams;
  const tab = sp.tab === "past" ? "past" : "upcoming";
  const category = sp.category || "all";
  const q = sp.q || "";
  const from = sp.from || "";
  const to = sp.to || "";

  const [events, categories, settings] = await Promise.all([
    searchEvents({ tab, category, q, from, to }),
    getCategories(),
    getSettings(),
  ]);

  return (
    <section className="py-14 sm:py-20 bg-ivory flex-1">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
            Gatherings &amp; Workshops
          </p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-forest-deep">
            Our Events
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Thoughtfully crafted experiences for every stage of life. Filter by
            audience, search by name, or revisit memories from past gatherings.
          </p>
        </div>

        <div className="mt-10">
          <Suspense fallback={null}>
            <EventsFilterBar
              categories={categories}
              activeTab={tab}
              activeCategory={category}
              activeQ={q}
              activeFrom={from}
              activeTo={to}
            />
          </Suspense>
        </div>

        <div className="mt-10">
          {events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Calendar className="h-6 w-6" />}
              title={
                tab === "past"
                  ? "No past events match your filters"
                  : "New gatherings are being planned"
              }
              description={
                q || category !== "all" || from || to
                  ? "Try clearing your search or choosing another category to see all available gatherings."
                  : "Check back soon or follow Roots to Wings Club on Instagram to hear as soon as registration opens."
              }
              action={
                q || category !== "all" || from || to ? (
                  <Link
                    href="/events"
                    className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-ivory hover:bg-forest-deep"
                  >
                    Reset Filters
                  </Link>
                ) : (
                  <ButtonLink
                    href={settings.social.instagram || DEFAULT_INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="terracotta"
                    size="md"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    <span>Follow on Instagram</span>
                  </ButtonLink>
                )
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}
