import { ArrowRight } from "lucide-react";
import { GalleryMasonry } from "@/components/gallery/GalleryMasonry";
import { ButtonLink } from "@/components/ui/Button";
import type { GalleryImageWithEvent } from "@/types/database";

export function MemoriesSection({
  images,
}: {
  images: GalleryImageWithEvent[];
}) {
  return (
    <section className="py-20 sm:py-24 bg-paper/65 border-t border-sage/25">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
              Memories From Our Events
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-forest-deep">
              Moments That Stay With Us
            </h2>
            <p className="mt-3 text-base text-muted">
              A living album of laughter, gentle curiosity, and shared moments
              from our gatherings.
            </p>
          </div>
          <ButtonLink href="/gallery" variant="outline" size="md">
            <span>Explore Full Gallery</span>
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>

        <GalleryMasonry images={images} showEventFilter={images.length > 0} />
      </div>
    </section>
  );
}
