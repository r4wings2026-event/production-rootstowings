import Link from "next/link";
import { Calendar, Clock, MapPin, ArrowRight } from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { PLACEHOLDER_IMAGES } from "@/lib/constants";
import {
  formatEventDate,
  formatEventTimeRange,
  getEventRegistrationStatus,
  type RegistrationBadgeState,
} from "@/lib/utils/dates";
import { publicImageUrl } from "@/lib/utils/images";
import type { EventWithCategory } from "@/types/database";

const STATUS_TONE: Record<RegistrationBadgeState, BadgeTone> = {
  open: "sage",
  few_left: "terracotta",
  waitlist: "honey",
  full: "neutral",
  opens_soon: "outline",
  closed: "neutral",
  past: "neutral",
};

export function EventCard({ event }: { event: EventWithCategory }) {
  const regStatus = getEventRegistrationStatus(event);
  const coverSrc = publicImageUrl(
    event.cover_image_path,
    PLACEHOLDER_IMAGES.eventFallback
  );
  const timeRange = formatEventTimeRange(event.start_time, event.end_time);

  return (
    <article data-c-reveal className="event-editorial group flex flex-col overflow-hidden">
      <Link
        href={`/events/${event.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-paper block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverSrc}
          alt={event.cover_image_alt || event.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          loading="lazy"
        />
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
          {event.category ? (
            <Badge tone="forest" className="shadow-sm">
              {event.category.name}
            </Badge>
          ) : null}
          {event.is_sample ? (
            <Badge tone="honey" className="shadow-sm">
              Sample
            </Badge>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col py-6">
        <div className="flex items-center justify-between gap-2">
          <Badge tone={STATUS_TONE[regStatus.state]}>{regStatus.label}</Badge>
          {event.is_featured ? (
            <span className="text-xs font-medium text-terracotta-deep">
              Featured
            </span>
          ) : null}
        </div>
        {event.price_cents !== null ? <p className="c-event-price">{event.price_cents === 0 ? "Free entry" : new Intl.NumberFormat("en-IN", { style: "currency", currency: event.currency || "INR" }).format(event.price_cents / 100)}</p> : null}

        <h3 className="mt-3.5 font-display text-xl font-semibold text-forest-deep leading-snug group-hover:text-forest transition-colors">
          <Link href={`/events/${event.slug}`}>{event.title}</Link>
        </h3>

        <div className="mt-3 space-y-1.5 text-sm text-muted">
          <p className="event-card-date flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-terracotta-deep" />
            <time dateTime={event.event_date}>{formatEventDate(event.event_date)}</time>
          </p>
          {timeRange ? (
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-terracotta-deep" />
              <span>{timeRange}</span>
            </p>
          ) : null}
          {event.venue || event.location ? (
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-terracotta-deep" />
              <span className="truncate">
                {[event.venue, event.location].filter(Boolean).join(", ")}
              </span>
            </p>
          ) : null}
        </div>

        {event.short_description ? (
          <p className="mt-4 text-sm leading-relaxed text-charcoal/85 line-clamp-3">
            {event.short_description}
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <Link
            href={`/events/${event.slug}`}
            className="c-event-register inline-flex items-center gap-2 text-sm font-semibold text-forest hover:text-terracotta-deep transition-colors"
          >
            <span>{regStatus.state === "open" || regStatus.state === "few_left" ? "Explore & register" : "View event details"}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
