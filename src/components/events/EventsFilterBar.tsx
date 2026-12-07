"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { EventCategoryRow } from "@/types/database";

export function EventsFilterBar({
  categories,
  activeTab,
  activeCategory,
  activeQ,
  activeFrom,
  activeTo,
}: {
  categories: EventCategoryRow[];
  activeTab: "upcoming" | "past";
  activeCategory: string;
  activeQ: string;
  activeFrom: string;
  activeTo: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = React.useState(activeQ);
  const [from, setFrom] = React.useState(activeFrom);
  const [to, setTo] = React.useState(activeTo);

  const pushParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (!v || v === "all") {
          next.delete(k);
        } else {
          next.set(k, v);
        }
      }
      const qs = next.toString();
      router.push(qs ? `/events?${qs}` : "/events", { scroll: false });
    },
    [router, searchParams]
  );

  // Debounce search query
  React.useEffect(() => {
    if (q === activeQ) return;
    const id = setTimeout(() => {
      pushParams({ q: q.trim() || null });
    }, 300);
    return () => clearTimeout(id);
  }, [q, activeQ, pushParams]);

  const hasFilters = Boolean(
    activeQ || (activeCategory && activeCategory !== "all") || activeFrom || activeTo
  );

  return (
    <div className="space-y-6">
      {/* Upcoming / Past tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sage/30 pb-4">
        <div
          role="tablist"
          aria-label="Event timeframe"
          className="inline-flex rounded-full bg-paper p-1 border border-sage/35"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "upcoming"}
            onClick={() => pushParams({ tab: null })}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-medium transition-colors cursor-pointer",
              activeTab === "upcoming"
                ? "bg-forest text-ivory shadow-sm"
                : "text-charcoal hover:text-forest"
            )}
          >
            Upcoming Events
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "past"}
            onClick={() => pushParams({ tab: "past" })}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-medium transition-colors cursor-pointer",
              activeTab === "past"
                ? "bg-forest text-ivory shadow-sm"
                : "text-charcoal hover:text-forest"
            )}
          >
            Past Events
          </button>
        </div>

        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setFrom("");
              setTo("");
              pushParams({ q: null, category: null, from: null, to: null });
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta-deep hover:underline cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>Clear filters</span>
          </button>
        ) : null}
      </div>

      {/* Search & date filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
        <div className="md:col-span-6 relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <label htmlFor="events-search" className="sr-only">
            Search events
          </label>
          <input
            id="events-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by event name, venue, or description..."
            className="w-full h-11 rounded-full border border-sage/55 bg-white pl-10 pr-4 text-sm text-charcoal placeholder:text-muted/75 focus:border-forest focus:outline-none"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <label
            htmlFor="events-from"
            className="text-xs font-medium text-muted shrink-0"
          >
            From
          </label>
          <input
            id="events-from"
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              pushParams({ from: e.target.value || null });
            }}
            className="w-full h-11 rounded-full border border-sage/55 bg-white px-3.5 text-sm text-charcoal focus:border-forest focus:outline-none"
          />
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <label
            htmlFor="events-to"
            className="text-xs font-medium text-muted shrink-0"
          >
            To
          </label>
          <input
            id="events-to"
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              pushParams({ to: e.target.value || null });
            }}
            className="w-full h-11 rounded-full border border-sage/55 bg-white px-3.5 text-sm text-charcoal focus:border-forest focus:outline-none"
          />
        </div>
      </div>

      {/* Category chips */}
      {categories.length > 0 ? (
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter by category"
        >
          <button
            type="button"
            onClick={() => pushParams({ category: null })}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
              !activeCategory || activeCategory === "all"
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
              onClick={() => pushParams({ category: cat.slug })}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                activeCategory === cat.slug
                  ? "bg-forest text-ivory"
                  : "bg-paper text-charcoal hover:bg-sage-soft/70"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
