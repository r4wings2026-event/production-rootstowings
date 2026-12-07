"use client";

import * as React from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import { publicImageUrl } from "@/lib/utils/images";
import type { TestimonialRow } from "@/types/database";

export function TestimonialsCarousel({
  testimonials,
}: {
  testimonials: TestimonialRow[];
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: testimonials.length > 1,
    align: "start",
  });
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  React.useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  if (testimonials.length === 0) return null;

  return (
    <section
      className="py-20 sm:py-24 bg-ivory"
      aria-label="Community testimonials"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
              Voices From the Circle
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
              Shared by Families &amp; Neighbors
            </h2>
          </div>

          {testimonials.length > 1 ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => emblaApi?.scrollPrev()}
                aria-label="Previous testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-sage/50 bg-paper text-forest hover:bg-sage-soft transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => emblaApi?.scrollNext()}
                aria-label="Next testimonial"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-sage/50 bg-paper text-forest hover:bg-sage-soft transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          ) : null}
        </div>

        <div
          ref={emblaRef}
          className="mt-10 overflow-hidden"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") emblaApi?.scrollPrev();
            if (e.key === "ArrowRight") emblaApi?.scrollNext();
          }}
        >
          <div className="flex -ml-6">
            {testimonials.map((t) => {
              const photo = t.photo_path ? publicImageUrl(t.photo_path) : "";
              return (
                <div
                  key={t.id}
                  className="pl-6 min-w-0 flex-[0_0_100%] md:flex-[0_0_50%]"
                >
                  <blockquote className="flex h-full flex-col justify-between rounded-3xl border border-sage/35 bg-paper/70 p-8 shadow-[var(--shadow-card)]">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Quote className="h-7 w-7 text-terracotta" />
                        {t.is_sample ? <Badge tone="honey">Sample</Badge> : null}
                      </div>
                      <p className="mt-4 font-display text-lg sm:text-xl leading-relaxed text-forest-deep">
                        “{t.quote}”
                      </p>
                    </div>
                    <footer className="mt-6 pt-5 border-t border-sage/30 flex items-center gap-3.5">
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={photo}
                          alt={t.author_name}
                          className="h-11 w-11 rounded-full object-cover border border-sage/40"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-soft font-display font-semibold text-forest">
                          {t.author_name.slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-charcoal">
                          {t.author_name}
                        </p>
                        {t.author_relation ? (
                          <p className="text-xs text-muted">
                            {t.author_relation}
                          </p>
                        ) : null}
                      </div>
                    </footer>
                  </blockquote>
                </div>
              );
            })}
          </div>
        </div>

        {testimonials.length > 1 ? (
          <div className="mt-6 flex justify-center gap-2">
            {testimonials.map((t, i) => (
              <button
                key={t.id}
                type="button"
                aria-label={`Go to testimonial ${i + 1}`}
                onClick={() => emblaApi?.scrollTo(i)}
                className={cn(
                  "h-2.5 rounded-full transition-all cursor-pointer",
                  selectedIndex === i
                    ? "w-7 bg-forest"
                    : "w-2.5 bg-sage/60 hover:bg-sage"
                )}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
