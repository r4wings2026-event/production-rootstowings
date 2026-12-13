"use client";

import * as React from "react";
import { Calendar, ArrowRight } from "lucide-react";
import { InstagramIcon } from "@/components/brand/SocialIcons";
import { EventCard } from "@/components/events/EventCard";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { DEFAULT_INSTAGRAM_URL } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";
import type { EventCategoryRow, EventWithCategory } from "@/types/database";

export function UpcomingEventsSection({
  events,
  categories,
  instagramUrl,
}: {
  events: EventWithCategory[];
  categories: EventCategoryRow[];
  instagramUrl?: string;
}) {
  const [selectedSlug, setSelectedSlug] = React.useState<string>("all");

  const filtered = React.useMemo(() => {
    if (selectedSlug === "all") return events;
    return events.filter((ev) => ev.category?.slug === selectedSlug);
  }, [events, selectedSlug]);

  return (
    <section className={cn("gatherings-section py-20 sm:py-24 bg-ivory", events.length === 0 && "has-empty-journal")}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
              Join Us Around the Table
            </h2>
            <p className="mt-3 text-base text-muted">
              Browse open community gatherings and reserve a spot for yourself
              or your family.
            </p>
          </div>
          <ButtonLink href="/events" variant="outline" size="md">
            <span>View All Events</span>
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>

        {events.length > 0 && categories.length > 0 ? (
          <div
            className="mt-8 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter upcoming events by audience category"
          >
            <button
              type="button"
              aria-pressed={selectedSlug === "all"}
              onClick={() => setSelectedSlug("all")}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                selectedSlug === "all"
                  ? "bg-forest text-ivory"
                  : "bg-paper text-charcoal hover:bg-sage-soft/70"
              )}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={selectedSlug === cat.slug}
                onClick={() => setSelectedSlug(cat.slug)}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                  selectedSlug === cat.slug
                    ? "bg-forest text-ivory"
                    : "bg-paper text-charcoal hover:bg-sage-soft/70"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        ) : null}

        <div className="mt-10">
          {filtered.length > 0 ? (
            <div className="event-feature-grid grid grid-cols-1 md:grid-cols-2 gap-7">
              {filtered.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Calendar className="h-6 w-6" />}
              title={
                events.length === 0
                  ? "New gatherings are being planned"
                  : "No upcoming events in this category yet"
              }
              description={
                events.length === 0
                  ? "We are thoughtfully preparing our next seasonal experiences. Follow our Instagram or join our newsletter to hear the moment dates open."
                  : "Try selecting another category or view past gatherings in our archive."
              }
              action={
                events.length === 0 ? (
                  <ButtonLink
                    href={instagramUrl || DEFAULT_INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="terracotta"
                    size="md"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    <span>Follow @roots_to_wings_club</span>
                  </ButtonLink>
                ) : (
                  <button
                    type="button"
                    aria-pressed={selectedSlug === "all"}
              onClick={() => setSelectedSlug("all")}
                    className="rounded-full bg-forest px-5 py-2.5 text-sm font-medium text-ivory hover:bg-forest-deep cursor-pointer"
                  >
                    Show All Upcoming Events
                  </button>
                )
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}
