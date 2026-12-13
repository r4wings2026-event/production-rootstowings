"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Eye,
  Plus,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { SingleImageUploader } from "@/components/admin/ImageUploader";
import { QuestionBuilder } from "@/components/admin/QuestionBuilder";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SortableEventPhotos } from "@/components/admin/SortableEventPhotos";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { Field, Switch } from "@/components/ui/Field";
import { Input, Select, Textarea } from "@/components/ui/FormInputs";
import { cn } from "@/lib/utils/cn";
import { toSlug } from "@/lib/utils/slug";
import { publicImageUrl } from "@/lib/utils/images";
import { normalizeWhatsAppGroupUrl } from "@/lib/utils/whatsapp";
import { formatEventDate, formatEventTimeRange } from "@/lib/utils/dates";
import {
  createInlineCategory,
  saveEvent,
} from "@/server/actions/events";
import type {
  EventCategoryRow,
  EventImageRow,
  EventRow,
  EventStatus,
  RegistrationQuestion,
} from "@/types/database";

function toLocalDatetimeInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function fromLocalDatetimeInput(val: string): string | null {
  if (!val) return null;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function StringListEditor({
  label,
  items,
  onChange,
  placeholder,
  disabled,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [it] = copy.splice(idx, 1);
    copy.splice(target, 0, it);
    onChange(copy);
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-charcoal">{label}</label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => onChange([...items, ""])}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </Button>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-muted">None added yet.</p>
      ) : (
        <div className="space-y-2">
          {items.map((val, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <Input
                disabled={disabled}
                value={val}
                placeholder={placeholder}
                onChange={(e) =>
                  onChange(items.map((x, i) => (i === idx ? e.target.value : x)))
                }
              />
              <button
                type="button"
                disabled={disabled || idx === 0}
                onClick={() => move(idx, -1)}
                aria-label="Move up"
                className="rounded-lg p-2 text-muted hover:bg-paper disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={disabled || idx === items.length - 1}
                onClick={() => move(idx, 1)}
                aria-label="Move down"
                className="rounded-lg p-2 text-muted hover:bg-paper disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                aria-label="Remove item"
                className="rounded-lg p-2 text-red-700 hover:bg-red-50 disabled:opacity-30 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EventEditor({
  event,
  initialCategories,
  initialImages = [],
  disabled,
}: {
  event?: EventRow | null;
  initialCategories: EventCategoryRow[];
  initialImages?: EventImageRow[];
  disabled?: boolean;
}) {
  const router = useRouter();
  const isEditing = Boolean(event?.id);
  const [activeTab, setActiveTab] = React.useState<"details" | "photos">(
    "details"
  );
  const [saving, setSaving] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);

  const [categories, setCategories] =
    React.useState<EventCategoryRow[]>(initialCategories);
  const [newCatOpen, setNewCatOpen] = React.useState(false);
  const [newCatName, setNewCatName] = React.useState("");

  // Form State
  const [title, setTitle] = React.useState(event?.title || "");
  const [slug, setSlug] = React.useState(event?.slug || "");
  const [slugManuallyEdited, setSlugManuallyEdited] = React.useState(
    Boolean(event?.id)
  );
  const [categoryId, setCategoryId] = React.useState(event?.category_id || "");
  const [shortDescription, setShortDescription] = React.useState(
    event?.short_description || ""
  );
  const [description, setDescription] = React.useState(
    event?.description || ""
  );
  const [eventDate, setEventDate] = React.useState(event?.event_date || "");
  const [startTime, setStartTime] = React.useState(
    event?.start_time?.slice(0, 5) || ""
  );
  const [endTime, setEndTime] = React.useState(
    event?.end_time?.slice(0, 5) || ""
  );
  const [venue, setVenue] = React.useState(event?.venue || "");
  const [location, setLocation] = React.useState(event?.location || "");
  const [mapUrl, setMapUrl] = React.useState(event?.map_url || "");
  const [coverImagePath, setCoverImagePath] = React.useState<string | null>(
    event?.cover_image_path || null
  );
  const [coverImageAlt, setCoverImageAlt] = React.useState(
    event?.cover_image_alt || ""
  );
  const [activities, setActivities] = React.useState<string[]>(
    event?.activities || []
  );
  const [highlights, setHighlights] = React.useState<string[]>(
    event?.highlights || []
  );
  const [whoCanAttend, setWhoCanAttend] = React.useState(
    event?.who_can_attend || ""
  );
  const [registrationInfo, setRegistrationInfo] = React.useState(
    event?.registration_info || ""
  );
  const [whatsappGroupUrl, setWhatsappGroupUrl] = React.useState(
    event?.whatsapp_group_url || ""
  );
  const [organizerName, setOrganizerName] = React.useState(
    event?.organizer_name || ""
  );
  const [organizerEmail, setOrganizerEmail] = React.useState(
    event?.organizer_email || ""
  );
  const [organizerPhone, setOrganizerPhone] = React.useState(
    event?.organizer_phone || ""
  );
  const [registrationEnabled, setRegistrationEnabled] = React.useState(
    event?.registration_enabled ?? true
  );
  const [regOpensAt, setRegOpensAt] = React.useState(
    toLocalDatetimeInput(event?.registration_opens_at)
  );
  const [regClosesAt, setRegClosesAt] = React.useState(
    toLocalDatetimeInput(event?.registration_closes_at)
  );
  const [maxAttendees, setMaxAttendees] = React.useState<string>(
    event?.max_attendees ? String(event.max_attendees) : ""
  );
  const [allowWaitlist, setAllowWaitlist] = React.useState(
    event?.allow_waitlist ?? true
  );
  const [isChildEvent, setIsChildEvent] = React.useState(
    event?.is_child_event ?? false
  );
  const [questions, setQuestions] = React.useState<RegistrationQuestion[]>(
    event?.registration_questions || []
  );
  const [status, setStatus] = React.useState<EventStatus>(
    event?.status || "draft"
  );
  const [publishAt, setPublishAt] = React.useState(
    toLocalDatetimeInput(event?.publish_at)
  );
  const [isFeatured, setIsFeatured] = React.useState(
    event?.is_featured ?? false
  );
  const [seoTitle, setSeoTitle] = React.useState(event?.seo_title || "");
  const [seoDescription, setSeoDescription] = React.useState(
    event?.seo_description || ""
  );

  // Warn on unsaved changes
  React.useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function markDirty() {
    if (!dirty) setDirty(true);
  }

  async function handleSave(overrideStatus?: EventStatus) {
    if (disabled) return;
    setSaving(true);
    const nextStatus = overrideStatus || status;

    const res = await saveEvent({
      id: event?.id,
      title,
      slug: slug || toSlug(title),
      category_id: categoryId || null,
      short_description: shortDescription,
      description,
      event_date: eventDate,
      start_time: startTime || null,
      end_time: endTime || null,
      timezone: "Asia/Kolkata",
      venue,
      location,
      map_url: mapUrl || null,
      cover_image_path: coverImagePath,
      cover_image_alt: coverImageAlt,
      activities,
      highlights,
      who_can_attend: whoCanAttend,
      registration_info: registrationInfo,
      whatsapp_group_url: whatsappGroupUrl.trim() || null,
      organizer_name: organizerName,
      organizer_email: organizerEmail,
      organizer_phone: organizerPhone,
      registration_enabled: registrationEnabled,
      registration_opens_at: fromLocalDatetimeInput(regOpensAt),
      registration_closes_at: fromLocalDatetimeInput(regClosesAt),
      max_attendees: maxAttendees ? Number(maxAttendees) : null,
      allow_waitlist: allowWaitlist,
      is_child_event: isChildEvent,
      registration_questions: questions,
      status: nextStatus,
      publish_at: fromLocalDatetimeInput(publishAt),
      is_featured: isFeatured,
      seo_title: seoTitle || null,
      seo_description: seoDescription || null,
    });

    setSaving(false);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }

    setStatus(nextStatus);
    setDirty(false);
    toast.success(res.message);

    if (!isEditing && res.id) {
      router.push(`/admin/events/${res.id}`);
    } else {
      router.refresh();
    }
  }

  async function handleCreateCategory() {
    const res = await createInlineCategory(newCatName);
    if (!res.ok || !res.category) {
      toast.error(res.message || "Could not create category.");
      return;
    }
    setCategories((prev) => [...prev, res.category!]);
    setCategoryId(res.category.id);
    setNewCatName("");
    setNewCatOpen(false);
    markDirty();
    toast.success(`Created category "${res.category.name}".`);
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1.5 rounded-full border border-sage/50 bg-white px-3.5 py-1.5 text-xs font-medium text-charcoal hover:bg-paper"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Events</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest-deep truncate">
            {isEditing ? event?.title : "New Event"}
          </h1>
          <Badge
            tone={
              status === "published"
                ? "sage"
                : status === "completed"
                ? "neutral"
                : "outline"
            }
          >
            {status}
          </Badge>
        </div>

        {isEditing ? (
          <div className="flex items-center gap-2">
            <ButtonLink
              href={`/admin/events/${event!.id}/preview`}
              variant="outline"
              size="sm"
            >
              <Eye className="h-4 w-4" />
              <span>Preview</span>
            </ButtonLink>
            <ButtonLink
              href={`/admin/registrations?event=${event!.id}`}
              variant="secondary"
              size="sm"
            >
              <Users className="h-4 w-4" />
              <span>Attendees ({event?.seats_taken ?? 0})</span>
            </ButtonLink>
          </div>
        ) : null}
      </div>

      {/* Tabs (Details vs Photos) */}
      <div className="flex items-center gap-2 border-b border-sage/30 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("details")}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
            activeTab === "details"
              ? "bg-forest text-ivory"
              : "bg-paper text-charcoal hover:bg-sage-soft/70"
          )}
        >
          Event Details
        </button>
        <button
          type="button"
          disabled={!isEditing}
          onClick={() => setActiveTab("photos")}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed",
            activeTab === "photos"
              ? "bg-forest text-ivory"
              : "bg-paper text-charcoal hover:bg-sage-soft/70"
          )}
        >
          Photos ({initialImages.length})
        </button>
      </div>

      {activeTab === "photos" && isEditing ? (
        <Card className="p-6 sm:p-8">
          <SortableEventPhotos
            eventId={event!.id}
            categoryId={categoryId || null}
            initialImages={initialImages}
            disabled={disabled}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-semibold text-forest-deep">
                Basics
              </h2>
              <Field label="Event Title" htmlFor="ev-title" required>
                <Input
                  id="ev-title"
                  disabled={disabled}
                  value={title}
                  placeholder="e.g., Sunday Intergenerational Gardening Morning"
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    if (!slugManuallyEdited) {
                      setSlug(toSlug(val));
                    }
                    markDirty();
                  }}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="URL Slug"
                  htmlFor="ev-slug"
                  help="Unique URL path: /events/your-slug"
                  required
                >
                  <Input
                    id="ev-slug"
                    disabled={disabled}
                    value={slug}
                    placeholder="sunday-gardening-morning"
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      setSlug(toSlug(e.target.value));
                      markDirty();
                    }}
                  />
                </Field>

                <Field label="Audience Category" htmlFor="ev-category">
                  <div className="flex gap-2">
                    <Select
                      id="ev-category"
                      disabled={disabled}
                      value={categoryId}
                      onChange={(e) => {
                        setCategoryId(e.target.value);
                        markDirty();
                      }}
                    >
                      <option value="">Uncategorized</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                    {!disabled ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setNewCatOpen(true)}
                        title="Create new category"
                        className="shrink-0 h-[42px]"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </div>
                </Field>
              </div>

              <Field
                label="Short Description"
                htmlFor="ev-short"
                help="Shown on event cards and previews."
              >
                <Textarea
                  id="ev-short"
                  rows={2}
                  disabled={disabled}
                  value={shortDescription}
                  placeholder="A warm 1-2 sentence overview of the experience..."
                  onChange={(e) => {
                    setShortDescription(e.target.value);
                    markDirty();
                  }}
                />
              </Field>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-charcoal">
                  Full Description
                </label>
                <RichTextEditor
                  value={description}
                  onChange={(html) => {
                    setDescription(html);
                    markDirty();
                  }}
                  disabled={disabled}
                />
              </div>
            </Card>

            <Card className="p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-semibold text-forest-deep">
                Date, Time &amp; Venue
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Event Date" htmlFor="ev-date" required>
                  <Input
                    id="ev-date"
                    type="date"
                    disabled={disabled}
                    value={eventDate}
                    onChange={(e) => {
                      setEventDate(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
                <Field label="Start Time" htmlFor="ev-start">
                  <Input
                    id="ev-start"
                    type="time"
                    disabled={disabled}
                    value={startTime}
                    onChange={(e) => {
                      setStartTime(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
                <Field label="End Time" htmlFor="ev-end">
                  <Input
                    id="ev-end"
                    type="time"
                    disabled={disabled}
                    value={endTime}
                    onChange={(e) => {
                      setEndTime(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Venue Name" htmlFor="ev-venue">
                  <Input
                    id="ev-venue"
                    disabled={disabled}
                    value={venue}
                    placeholder="e.g., Banyan Courtyard"
                    onChange={(e) => {
                      setVenue(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
                <Field label="Location / Area" htmlFor="ev-location">
                  <Input
                    id="ev-location"
                    disabled={disabled}
                    value={location}
                    placeholder="Neighborhood or full address"
                    onChange={(e) => {
                      setLocation(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
              </div>

              <Field label="Map Link (Optional)" htmlFor="ev-map">
                <Input
                  id="ev-map"
                  type="url"
                  disabled={disabled}
                  value={mapUrl}
                  placeholder="https://maps.google.com/..."
                  onChange={(e) => {
                    setMapUrl(e.target.value);
                    markDirty();
                  }}
                />
              </Field>
            </Card>

            <Card className="p-6 sm:p-8 space-y-6">
              <h2 className="font-display text-xl font-semibold text-forest-deep">
                Experience Details
              </h2>
              <StringListEditor
                label="Activities"
                items={activities}
                onChange={(next) => {
                  setActivities(next);
                  markDirty();
                }}
                placeholder="e.g., Guided clay leaf printing"
                disabled={disabled}
              />
              <StringListEditor
                label="Highlights"
                items={highlights}
                onChange={(next) => {
                  setHighlights(next);
                  markDirty();
                }}
                placeholder="e.g., All materials & warm refreshments included"
                disabled={disabled}
              />
              <Field label="Who Can Attend" htmlFor="ev-who">
                <Textarea
                  id="ev-who"
                  rows={2}
                  disabled={disabled}
                  value={whoCanAttend}
                  placeholder="e.g., Children aged 4–9 accompanied by a parent or grandparent"
                  onChange={(e) => {
                    setWhoCanAttend(e.target.value);
                    markDirty();
                  }}
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-sage/25">
                <Field label="Organizer Name" htmlFor="ev-org-name">
                  <Input
                    id="ev-org-name"
                    disabled={disabled}
                    value={organizerName}
                    onChange={(e) => {
                      setOrganizerName(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
                <Field label="Organizer Email" htmlFor="ev-org-email">
                  <Input
                    id="ev-org-email"
                    type="email"
                    disabled={disabled}
                    value={organizerEmail}
                    onChange={(e) => {
                      setOrganizerEmail(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
                <Field label="Organizer Phone" htmlFor="ev-org-phone">
                  <Input
                    id="ev-org-phone"
                    disabled={disabled}
                    value={organizerPhone}
                    onChange={(e) => {
                      setOrganizerPhone(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
              </div>
            </Card>

            <Card className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-forest-deep">
                  Registration Settings
                </h2>
                <Switch
                  checked={registrationEnabled}
                  disabled={disabled}
                  label="Enable Registration"
                  onCheckedChange={(v) => {
                    setRegistrationEnabled(v);
                    markDirty();
                  }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Max Attendees" htmlFor="ev-max">
                  <Input
                    id="ev-max"
                    type="number"
                    min={1}
                    disabled={disabled}
                    value={maxAttendees}
                    placeholder="Unlimited"
                    onChange={(e) => {
                      setMaxAttendees(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
                <Field label="Registration Opens" htmlFor="ev-opens">
                  <Input
                    id="ev-opens"
                    type="datetime-local"
                    disabled={disabled}
                    value={regOpensAt}
                    onChange={(e) => {
                      setRegOpensAt(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
                <Field label="Registration Closes" htmlFor="ev-closes">
                  <Input
                    id="ev-closes"
                    type="datetime-local"
                    disabled={disabled}
                    value={regClosesAt}
                    onChange={(e) => {
                      setRegClosesAt(e.target.value);
                      markDirty();
                    }}
                  />
                </Field>
              </div>

              <div className="flex flex-wrap gap-6">
                <Switch
                  checked={allowWaitlist}
                  disabled={disabled}
                  label="Allow waitlist when full"
                  onCheckedChange={(v) => {
                    setAllowWaitlist(v);
                    markDirty();
                  }}
                />
                <Switch
                  checked={isChildEvent}
                  disabled={disabled}
                  label="Child event (guardian registration mode)"
                  onCheckedChange={(v) => {
                    setIsChildEvent(v);
                    markDirty();
                  }}
                />
              </div>

              <Field
                label="WhatsApp group invite link"
                htmlFor="ev-whatsapp-group"
                help="Paste this event's group invite link. Visitors will join that group for registration and payment instructions instead of using the website form. Leave blank to use website registration. The link will be public. Group joins do not create website registrations or mark payments as received."
                error={whatsappGroupUrl.trim() && !normalizeWhatsAppGroupUrl(whatsappGroupUrl) ? "Use a group invite link starting with https://chat.whatsapp.com/." : undefined}
              >
                <Input
                  id="ev-whatsapp-group"
                  type="url"
                  maxLength={500}
                  disabled={disabled}
                  value={whatsappGroupUrl}
                  placeholder="https://chat.whatsapp.com/your-group-invite-code"
                  onChange={(e) => {
                    setWhatsappGroupUrl(e.target.value);
                    markDirty();
                  }}
                />
              </Field>

              <Field label="Registration Information Note" htmlFor="ev-reg-info">
                <Textarea
                  id="ev-reg-info"
                  rows={2}
                  disabled={disabled}
                  value={registrationInfo}
                  placeholder="Optional note shown in the registration sidebar..."
                  onChange={(e) => {
                    setRegistrationInfo(e.target.value);
                    markDirty();
                  }}
                />
              </Field>

              <div className="pt-4 border-t border-sage/25">
                <QuestionBuilder
                  questions={questions}
                  onChange={(next) => {
                    setQuestions(next);
                    markDirty();
                  }}
                  disabled={disabled}
                />
              </div>
            </Card>

            <Card className="p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-xl font-semibold text-forest-deep">
                SEO &amp; Search Preview
              </h2>
              <Field label="SEO Title" htmlFor="ev-seo-title">
                <Input
                  id="ev-seo-title"
                  disabled={disabled}
                  value={seoTitle}
                  placeholder={title || "Event SEO title"}
                  onChange={(e) => {
                    setSeoTitle(e.target.value);
                    markDirty();
                  }}
                />
              </Field>
              <Field label="SEO Description" htmlFor="ev-seo-desc">
                <Textarea
                  id="ev-seo-desc"
                  rows={2}
                  disabled={disabled}
                  value={seoDescription}
                  placeholder={shortDescription || "Search snippet description..."}
                  onChange={(e) => {
                    setSeoDescription(e.target.value);
                    markDirty();
                  }}
                />
              </Field>

              <div className="rounded-2xl border border-sage/35 bg-paper/50 p-4 space-y-1">
                <p className="text-xs text-muted">
                  rootstowings.club › events › {slug || "event-slug"}
                </p>
                <p className="text-base font-medium text-blue-800 truncate">
                  {seoTitle || title || "Event Title"} | Roots to Wings Club
                </p>
                <p className="text-xs text-charcoal/80 line-clamp-2">
                  {seoDescription ||
                    shortDescription ||
                    "Creating joyful experiences, meaningful connections, and lasting memories for every generation."}
                </p>
              </div>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            <Card className="draft-preview overflow-hidden">
              <div className="p-5 border-b border-sage/35">
                <h2>Live event preview</h2>
                <p className="mt-1 text-xs text-muted">Your edits appear here before you save.</p>
              </div>
              {coverImagePath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={publicImageUrl(coverImagePath)} alt={coverImageAlt || "Event cover preview"} className="aspect-[16/10] w-full object-cover" />
              ) : null}
              <div className="p-5 space-y-4" aria-live="polite" aria-atomic="true">
                {categoryId ? <p className="text-xs text-muted">{categories.find((category) => category.id === categoryId)?.name}</p> : null}
                <h3 className="draft-preview-title">{title || "Your event title"}</h3>
                {shortDescription ? <p className="text-sm text-muted leading-relaxed">{shortDescription}</p> : null}
                <div className="text-sm text-forest space-y-1">
                  {eventDate ? <p>{formatEventDate(eventDate)}</p> : null}
                  {startTime ? <p>{formatEventTimeRange(startTime, endTime || null)}</p> : null}
                  {venue || location ? <p>{[venue, location].filter(Boolean).join(", ")}</p> : null}
                </div>
                <p className="text-xs text-muted">{registrationEnabled ? "Registration enabled" : "Registration disabled"}{maxAttendees ? `, capacity ${maxAttendees}` : ""}</p>
              </div>
            </Card>
            <Card className="p-6 space-y-5">
              <h2 className="font-display text-lg font-semibold text-forest-deep">
                Publishing
              </h2>

              <Field label="Status" htmlFor="ev-status">
                <Select
                  id="ev-status"
                  disabled={disabled}
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value as EventStatus);
                    markDirty();
                  }}
                >
                  <option value="draft">Draft (hidden from public)</option>
                  <option value="published">Published (live)</option>
                  <option value="completed">Completed (shows memories)</option>
                </Select>
              </Field>

              <Field
                label="Schedule Publication (Optional)"
                htmlFor="ev-publish-at"
                help="Leave blank to publish immediately."
              >
                <Input
                  id="ev-publish-at"
                  type="datetime-local"
                  disabled={disabled}
                  value={publishAt}
                  onChange={(e) => {
                    setPublishAt(e.target.value);
                    markDirty();
                  }}
                />
              </Field>

              <Switch
                checked={isFeatured}
                disabled={disabled}
                label="Feature this event"
                onCheckedChange={(v) => {
                  setIsFeatured(v);
                  markDirty();
                }}
              />

              {!disabled ? (
                <div className="space-y-2.5 pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    className="w-full"
                    loading={saving}
                    onClick={() => handleSave()}
                  >
                    <Save className="h-4 w-4" />
                    <span>Save Changes</span>
                  </Button>

                  <div className="grid grid-cols-2 gap-2">
                    {status !== "published" ? (
                      <Button
                        type="button"
                        variant="terracotta"
                        size="sm"
                        loading={saving}
                        onClick={() => handleSave("published")}
                      >
                        Publish Now
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        loading={saving}
                        onClick={() => handleSave("draft")}
                      >
                        Unpublish
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      loading={saving}
                      onClick={() => handleSave("completed")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Complete</span>
                    </Button>
                  </div>
                </div>
              ) : null}
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-forest-deep">
                Cover Photograph
              </h2>
              <SingleImageUploader
                value={coverImagePath}
                onChange={(path) => {
                  setCoverImagePath(path);
                  markDirty();
                }}
                purpose="cover"
                eventId={event?.id}
                disabled={disabled}
                label="Upload Cover Image"
              />
              <Field label="Cover Alt Text" htmlFor="ev-cover-alt">
                <Input
                  id="ev-cover-alt"
                  disabled={disabled}
                  value={coverImageAlt}
                  placeholder="Describe the cover image for accessibility"
                  onChange={(e) => {
                    setCoverImageAlt(e.target.value);
                    markDirty();
                  }}
                />
              </Field>
            </Card>
          </div>
        </div>
      )}

      <Dialog
        open={newCatOpen}
        onClose={() => setNewCatOpen(false)}
        title="New Audience Category"
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <Field label="Category Name" htmlFor="new-cat-name" required>
            <Input
              id="new-cat-name"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="e.g., Creative Teens"
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setNewCatOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleCreateCategory}
            >
              Create
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
