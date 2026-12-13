"use client";

import * as React from "react";
import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import { Camera } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatEventDate } from "@/lib/utils/dates";
import { publicImageUrl } from "@/lib/utils/images";
import { cn } from "@/lib/utils/cn";
import { motion, useReducedMotion } from "motion/react";
import type { GalleryImageWithEvent } from "@/types/database";

export function GalleryMasonry({
  images,
  showEventFilter = true,
  emptyTitle = "Our Memories Wall is Ready",
  emptyDescription = "Photographs from Roots to Wings Club gatherings will appear here as our community events unfold.",
}: {
  images: GalleryImageWithEvent[];
  showEventFilter?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [selectedEvent, setSelectedEvent] = React.useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = React.useState<number>(-1);
  const reduceMotion = useReducedMotion();

  const eventChips = React.useMemo(() => {
    const map = new Map<string, { slug: string; title: string }>();
    for (const img of images) {
      if (img.event) {
        map.set(img.event.slug, {
          slug: img.event.slug,
          title: img.event.title,
        });
      }
    }
    return Array.from(map.values());
  }, [images]);

  const filtered = React.useMemo(() => {
    if (selectedEvent === "all") return images;
    return images.filter((img) => img.event?.slug === selectedEvent);
  }, [images, selectedEvent]);

  const slides = React.useMemo(
    () =>
      filtered.map((img) => ({
        src: publicImageUrl(img.storage_path),
        alt: img.alt_text || img.caption || img.event?.title || "Event memory",
        title: img.event?.title || "Roots to Wings Club",
        description: [
          img.event?.event_date ? formatEventDate(img.event.event_date) : "",
          img.caption,
        ]
          .filter(Boolean)
          .join(" — "),
      })),
    [filtered]
  );

  if (images.length === 0) {
    return (
      <EmptyState
        icon={<Camera className="h-6 w-6" />}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div>
      {showEventFilter && eventChips.length > 0 ? (
        <div
          className="mb-8 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter photographs by event"
        >
          <button
            type="button"
            onClick={() => setSelectedEvent("all")}
            aria-pressed={selectedEvent === "all"}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
              selectedEvent === "all"
                ? "bg-forest text-ivory"
                : "bg-paper text-charcoal hover:bg-sage-soft/70"
            )}
          >
            All Gatherings
          </button>
          {eventChips.map((ev) => (
            <button
              key={ev.slug}
              type="button"
              onClick={() => setSelectedEvent(ev.slug)}
              aria-pressed={selectedEvent === ev.slug}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                selectedEvent === ev.slug
                  ? "bg-forest text-ivory"
                  : "bg-paper text-charcoal hover:bg-sage-soft/70"
              )}
            >
              {ev.title}
            </button>
          ))}
        </div>
      ) : null}

      <div className="memory-grid columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
        {filtered.map((img, idx) => {
          const thumbSrc = publicImageUrl(img.thumb_path || img.storage_path);
          return (
            <motion.figure
              key={img.id}
              initial={false}
              data-c-reveal
              layout={reduceMotion ? false : "position"}
              transition={{ duration: 0.22 }}
              className="memory-frame break-inside-avoid group"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="relative block w-full text-left cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                aria-label={`Open photograph: ${
                  img.caption || img.alt_text || img.event?.title || "Memory"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbSrc}
                  alt={
                    img.alt_text ||
                    img.caption ||
                    img.event?.title ||
                    "Roots to Wings memory"
                  }
                  className="w-full h-auto object-cover"
                  loading="lazy"
                />
                {img.is_sample ? (
                  <span className="absolute top-3 left-3">
                    <Badge tone="honey">Sample</Badge>
                  </span>
                ) : null}
              </button>

              {(img.event || img.caption) && (
                <figcaption className="py-4 space-y-1.5">
                  {img.event ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                      <span className="font-semibold text-forest">
                        {img.event.title}
                      </span>
                      <span>{formatEventDate(img.event.event_date)}</span>
                    </div>
                  ) : img.taken_on ? (
                    <p className="text-xs text-muted">
                      {formatEventDate(img.taken_on)}
                    </p>
                  ) : null}
                  {img.caption ? (
                    <p className="text-sm text-charcoal leading-relaxed">
                      {img.caption}
                    </p>
                  ) : null}
                </figcaption>
              )}
            </motion.figure>
          );
        })}
      </div>

      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={slides}
        plugins={[Captions]}
        animation={{ fade: reduceMotion ? 0 : 220, swipe: reduceMotion ? 0 : 300 }}
      />
    </div>
  );
}
