import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventDetailView } from "@/components/events/EventDetailView";
import { PLACEHOLDER_IMAGES } from "@/lib/constants";
import {
  getAllPublicEventSlugs,
  getEventBySlug,
  getEventGalleryImages,
} from "@/lib/data/events";
import { publicImageUrl } from "@/lib/utils/images";
import { sanitizeEditorialHtml } from "@/lib/utils/sanitize";
import { serializeJsonLd } from "@/lib/utils/json-ld";

export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getAllPublicEventSlugs();
  return slugs.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    return { title: "Event Not Found" };
  }

  const title = event.seo_title || event.title;
  const description = event.seo_description || event.short_description;
  const image = publicImageUrl(
    event.cover_image_path,
    PLACEHOLDER_IMAGES.eventFallback
  );

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: image ? [{ url: image, alt: event.cover_image_alt || title }] : [],
    },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    notFound();
  }

  const images = await getEventGalleryImages(event.id);
  const cleanHtml = sanitizeEditorialHtml(event.description);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.short_description,
    startDate: event.start_time
      ? `${event.event_date}T${event.start_time}`
      : event.event_date,
    endDate:
      event.end_time
        ? `${event.event_date}T${event.end_time}`
        : undefined,
    eventStatus: "https://schema.org/EventScheduled",
    location:
      event.venue || event.location
        ? {
            "@type": "Place",
            name: event.venue || event.location,
            address: event.location || event.venue,
          }
        : undefined,
    image: publicImageUrl(
      event.cover_image_path,
      PLACEHOLDER_IMAGES.eventFallback
    ),
    url: `${siteUrl}/events/${event.slug}`,
    organizer: {
      "@type": "Organization",
      name: event.organizer_name || "Roots to Wings Club",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <EventDetailView
        event={event}
        cleanDescriptionHtml={cleanHtml}
        images={images}
      />
    </>
  );
}
