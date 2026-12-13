"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { RegistrationDialog } from "@/components/events/RegistrationDialog";
import { ShareEventButton } from "@/components/events/ShareEventButton";
import { GalleryMasonry } from "@/components/gallery/GalleryMasonry";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { normalizeWhatsAppGroupUrl } from "@/lib/utils/whatsapp";
import { safeWebUrl } from "@/lib/utils/safe-url";
import { PLACEHOLDER_IMAGES } from "@/lib/constants";
import {
  formatEventDate,
  formatEventTimeRange,
  getEventRegistrationStatus,
  type RegistrationBadgeState,
} from "@/lib/utils/dates";
import { publicImageUrl } from "@/lib/utils/images";
import type {
  EventImageRow,
  EventWithCategory,
  GalleryImageWithEvent,
} from "@/types/database";

const STATUS_TONE: Record<RegistrationBadgeState, BadgeTone> = {
  open: "sage",
  few_left: "terracotta",
  waitlist: "honey",
  full: "neutral",
  opens_soon: "outline",
  closed: "neutral",
  past: "neutral",
};

export function EventDetailView({
  event,
  cleanDescriptionHtml,
  images,
  isPreview = false,
}: {
  event: EventWithCategory;
  cleanDescriptionHtml: string;
  images: EventImageRow[];
  isPreview?: boolean;
}) {
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const regStatus = getEventRegistrationStatus(event);
  const isPast = regStatus.state === "past";
  const whatsappGroupUrl = normalizeWhatsAppGroupUrl(event.whatsapp_group_url);
  const coverSrc = publicImageUrl(
    event.cover_image_path,
    PLACEHOLDER_IMAGES.eventFallback
  );
  const timeRange = formatEventTimeRange(event.start_time, event.end_time);

  const galleryItems: GalleryImageWithEvent[] = images.map((img) => ({
    ...img,
    event: {
      id: event.id,
      title: event.title,
      slug: event.slug,
      event_date: event.event_date,
    },
    category: event.category
      ? {
          id: event.category.id,
          name: event.category.name,
          slug: event.category.slug,
        }
      : null,
  }));

  return (
    <div className="bg-ivory flex-1 pb-20">
      {isPreview ? (
        <div className="bg-honey/40 border-b border-honey px-4 py-2.5 text-center text-sm font-medium text-charcoal">
          Admin Preview Mode — Status:{" "}
          <span className="font-semibold">{event.status}</span>
          {event.publish_at ? ` (Scheduled: ${event.publish_at})` : ""}
        </div>
      ) : null}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <Link
          href={isPreview ? `/admin/events/${event.id}` : "/events"}
          className="inline-flex items-center gap-2 text-sm font-medium text-forest hover:text-terracotta-deep transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isPreview ? "Back to Event Editor" : "All Events"}</span>
        </Link>

        {/* Cover & Header */}
        <div className="mt-6 overflow-hidden rounded-[2rem] border border-sage/35 bg-white shadow-[var(--shadow-soft)]">
          <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full bg-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverSrc}
              alt={event.cover_image_alt || event.title}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                {event.category ? (
                  <Badge tone="forest">{event.category.name}</Badge>
                ) : null}
                <Badge tone={STATUS_TONE[regStatus.state]}>
                  {regStatus.label}
                </Badge>
                {event.is_sample ? <Badge tone="honey">Sample</Badge> : null}
              </div>

              <ShareEventButton
                title={event.title}
                shortDescription={event.short_description}
              />
            </div>

            <h1 className="mt-5 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-forest-deep leading-[1.1]">
              {event.title}
            </h1>

            {event.short_description ? (
              <p className="mt-4 text-lg text-muted max-w-3xl leading-relaxed">
                {event.short_description}
              </p>
            ) : null}

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-sage/25 text-sm">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-terracotta-deep shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold r text-muted">
                    Date
                  </p>
                  <p className="mt-0.5 font-medium text-charcoal">
                    {formatEventDate(event.event_date, {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              {timeRange ? (
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-terracotta-deep shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold r text-muted">
                      Time
                    </p>
                    <p className="mt-0.5 font-medium text-charcoal">
                      {timeRange}
                    </p>
                  </div>
                </div>
              ) : null}

              {event.venue || event.location ? (
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-terracotta-deep shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold r text-muted">
                      Venue
                    </p>
                    <p className="mt-0.5 font-medium text-charcoal">
                      {[event.venue, event.location].filter(Boolean).join(", ")}
                    </p>
                    {safeWebUrl(event.map_url) ? (
                      <a
                        href={safeWebUrl(event.map_url)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
                      >
                        <span>View Map</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Main Content + Sidebar */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-10">
            {cleanDescriptionHtml ? (
              <section className="rounded-3xl border border-sage/35 bg-white p-7 sm:p-9 shadow-[var(--shadow-card)]">
                <h2 className="font-display text-2xl font-semibold text-forest-deep mb-4">
                  About This Experience
                </h2>
                <div
                  className="editorial-prose"
                  dangerouslySetInnerHTML={{ __html: cleanDescriptionHtml }}
                />
              </section>
            ) : null}

            {(event.activities?.length > 0 || event.highlights?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {event.activities?.length > 0 ? (
                  <section className="rounded-3xl border border-sage/35 bg-paper/75 p-7">
                    <h2 className="font-display text-xl font-semibold text-forest-deep flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-terracotta-deep" />
                      <span>Activities</span>
                    </h2>
                    <ul className="mt-4 space-y-2.5 text-sm text-charcoal">
                      {event.activities.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-terracotta shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {event.highlights?.length > 0 ? (
                  <section className="rounded-3xl border border-sage/35 bg-paper/75 p-7">
                    <h2 className="font-display text-xl font-semibold text-forest-deep flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-forest" />
                      <span>Highlights</span>
                    </h2>
                    <ul className="mt-4 space-y-2.5 text-sm text-charcoal">
                      {event.highlights.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-forest mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>
            )}

            {event.who_can_attend ? (
              <section className="rounded-3xl border border-sage/35 bg-white p-7">
                <h2 className="font-display text-xl font-semibold text-forest-deep flex items-center gap-2">
                  <Users className="h-5 w-5 text-terracotta-deep" />
                  <span>Who Can Attend</span>
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-charcoal/85">
                  {event.who_can_attend}
                </p>
              </section>
            ) : null}

            {/* Completed / Past event photo gallery */}
            {isPast ? (
              <section className="pt-4">
                <div className="mb-6">
                  <p className="text-xs font-semibold  text-terracotta-deep">
                    Event Gallery
                  </p>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-forest-deep">
                    Memories From This Gathering
                  </h2>
                </div>
                <GalleryMasonry
                  images={galleryItems}
                  showEventFilter={false}
                  emptyTitle="Photos Coming Soon"
                  emptyDescription="Photographs from this completed gathering have not been published yet."
                />
              </section>
            ) : null}
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {!isPast ? (
              <div className="rounded-3xl border border-sage/45 bg-white p-7 shadow-[var(--shadow-soft)]">
                <Badge tone={STATUS_TONE[regStatus.state]}>
                  {regStatus.label}
                </Badge>
                <h2 className="mt-4 font-display text-2xl font-semibold text-forest-deep">
                  {whatsappGroupUrl ? "Join this event on WhatsApp" : "Reserve Your Spot"}
                </h2>

                {event.max_attendees && !whatsappGroupUrl ? (
                  <p className="mt-2 text-sm text-muted">
                    {regStatus.spotsRemaining && regStatus.spotsRemaining > 0
                      ? `${regStatus.spotsRemaining} of ${event.max_attendees} spots remaining`
                      : event.allow_waitlist
                      ? "All spots filled — waitlist registration is open."
                      : "All spots for this gathering are currently filled."}
                  </p>
                ) : null}

                {event.registration_info ? (
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/85">
                    {event.registration_info}
                  </p>
                ) : null}

                {whatsappGroupUrl ? (
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/85">
                    Join this event&apos;s WhatsApp group for registration and payment instructions.
                    The organizer will confirm availability and your booking after payment.
                  </p>
                ) : null}

                <div className="mt-6">
                  {regStatus.canRegister && !isPreview && whatsappGroupUrl ? (
                    <ButtonLink
                      href={whatsappGroupUrl}
                      variant="primary"
                      size="lg"
                      className="w-full"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Join WhatsApp to register
                    </ButtonLink>
                  ) : regStatus.canRegister && !isPreview ? (
                    <Button
                      variant="terracotta"
                      size="lg"
                      className="w-full"
                      onClick={(event) => { event.currentTarget.focus(); setDialogOpen(true); }}
                    >
                      {regStatus.state === "waitlist"
                        ? "Join Waitlist"
                        : "Register Now"}
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="lg"
                      className="w-full"
                      disabled
                    >
                      {isPreview
                        ? "Registration Disabled in Preview"
                        : regStatus.label}
                    </Button>
                  )}
                </div>

                {event.is_child_event && !whatsappGroupUrl ? (
                  <p className="mt-3 text-xs text-muted">
                    Parents or guardians may register on behalf of children.
                  </p>
                ) : null}
              </div>
            ) : null}

            {(event.organizer_name ||
              event.organizer_email ||
              event.organizer_phone) && (
              <div className="rounded-3xl border border-sage/35 bg-paper/75 p-7 space-y-3">
                <h3 className="font-display text-lg font-semibold text-forest-deep">
                  Event Organizer
                </h3>
                {event.organizer_name ? (
                  <p className="flex items-center gap-2.5 text-sm text-charcoal">
                    <User className="h-4 w-4 text-terracotta-deep shrink-0" />
                    <span>{event.organizer_name}</span>
                  </p>
                ) : null}
                {event.organizer_email ? (
                  <p className="flex items-center gap-2.5 text-sm text-charcoal">
                    <Mail className="h-4 w-4 text-terracotta-deep shrink-0" />
                    <a
                      href={`mailto:${event.organizer_email}`}
                      className="text-forest hover:underline break-all"
                    >
                      {event.organizer_email}
                    </a>
                  </p>
                ) : null}
                {event.organizer_phone ? (
                  <p className="flex items-center gap-2.5 text-sm text-charcoal">
                    <Phone className="h-4 w-4 text-terracotta-deep shrink-0" />
                    <a
                      href={`tel:${event.organizer_phone}`}
                      className="text-forest hover:underline"
                    >
                      {event.organizer_phone}
                    </a>
                  </p>
                ) : null}
              </div>
            )}
          </aside>
        </div>
      </div>

      {!isPreview && !whatsappGroupUrl ? (
        <RegistrationDialog
          event={event}
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
        />
      ) : null}
    </div>
  );
}
