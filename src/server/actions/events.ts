"use server";

import { requireEditor } from "@/lib/auth/requireAdmin";
import { revalidatePublic } from "@/lib/revalidate";
import { sanitizeEditorialHtml } from "@/lib/utils/sanitize";
import { toSlug } from "@/lib/utils/slug";
import { eventInputSchema } from "@/lib/validation/schemas";
import type { EventCategoryRow, EventStatus } from "@/types/database";

function eventSaveError(message: string | undefined, fallback: string) {
  if (message?.includes("whatsapp_group_url") && /column|schema cache/i.test(message)) {
    return "The WhatsApp event field is not installed in the database yet. Apply the add_event_whatsapp_group_url migration, then save again.";
  }
  if (message?.includes("CAPACITY_EXCEEDED")) {
    return "Maximum attendees cannot be set below the number of already confirmed or attended participants.";
  }
  return message || fallback;
}

export async function saveEvent(payload: unknown) {
  const { supabase, user } = await requireEditor();

  const parsed = eventInputSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid event fields.",
    };
  }

  const data = parsed.data;
  const cleanDescription = sanitizeEditorialHtml(data.description);

  // Check slug uniqueness
  let slugQuery = supabase
    .from("events")
    .select("id")
    .eq("slug", data.slug);
  if (data.id) {
    slugQuery = slugQuery.neq("id", data.id);
  }
  const { data: existingSlug } = await slugQuery.maybeSingle();
  if (existingSlug) {
    return {
      ok: false,
      message: "That event slug is already in use. Please choose another.",
    };
  }

  const row = {
    title: data.title,
    slug: data.slug,
    category_id: data.category_id || null,
    short_description: data.short_description,
    description: cleanDescription,
    event_date: data.event_date,
    start_time: data.start_time || null,
    end_time: data.end_time || null,
    timezone: data.timezone || "Asia/Kolkata",
    venue: data.venue,
    location: data.location,
    map_url: data.map_url || null,
    cover_image_path: data.cover_image_path || null,
    cover_image_alt: data.cover_image_alt,
    activities: data.activities.filter(Boolean),
    highlights: data.highlights.filter(Boolean),
    who_can_attend: data.who_can_attend,
    registration_info: data.registration_info,
    whatsapp_group_url: data.whatsapp_group_url,
    organizer_name: data.organizer_name,
    organizer_email: data.organizer_email,
    organizer_phone: data.organizer_phone,
    registration_enabled: data.registration_enabled,
    registration_opens_at: data.registration_opens_at || null,
    registration_closes_at: data.registration_closes_at || null,
    max_attendees: data.max_attendees ?? null,
    allow_waitlist: data.allow_waitlist,
    is_child_event: data.is_child_event,
    registration_questions: data.registration_questions,
    status: data.status,
    publish_at: data.publish_at || null,
    published_at:
      data.status === "published" ? new Date().toISOString() : undefined,
    is_featured: data.is_featured,
    seo_title: data.seo_title || null,
    seo_description: data.seo_description || null,
  };

  if (data.id) {
    const { data: updated, error } = await supabase
      .from("events")
      .update(row)
      .eq("id", data.id)
      .select("id, slug")
      .single();

    if (error || !updated) {
      return {
        ok: false,
        message: eventSaveError(error?.message, "Failed updating event."),
      };
    }

    revalidatePublic();
    return {
      ok: true,
      message: "Event saved.",
      id: updated.id,
      slug: updated.slug,
    };
  } else {
    const { data: inserted, error } = await supabase
      .from("events")
      .insert({
        ...row,
        created_by: user.id,
      })
      .select("id, slug")
      .single();

    if (error || !inserted) {
      return {
        ok: false,
        message: eventSaveError(error?.message, "Failed creating event."),
      };
    }

    revalidatePublic();
    return {
      ok: true,
      message: "Event created.",
      id: inserted.id,
      slug: inserted.slug,
    };
  }
}

export async function updateEventStatus(id: string, status: EventStatus) {
  const { supabase } = await requireEditor();

  const update: Record<string, unknown> = { status };
  if (status === "published") {
    update.published_at = new Date().toISOString();
  }

  const { error } = await supabase.from("events").update(update).eq("id", id);
  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePublic();
  return { ok: true, message: `Event marked as ${status}.` };
}

export async function duplicateEvent(id: string) {
  const { supabase, user } = await requireEditor();

  const { data: src, error: fetchErr } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchErr || !src) {
    return { ok: false, message: "Source event not found." };
  }

  const suffix = Date.now().toString(36).slice(-4);
  const newSlug = `${src.slug}-copy-${suffix}`.slice(0, 95);

  const { data: created, error: insErr } = await supabase
    .from("events")
    .insert({
      title: `${src.title} (Copy)`,
      slug: newSlug,
      category_id: src.category_id,
      short_description: src.short_description,
      description: src.description,
      event_date: src.event_date,
      start_time: src.start_time,
      end_time: src.end_time,
      timezone: src.timezone,
      venue: src.venue,
      location: src.location,
      map_url: src.map_url,
      cover_image_path: src.cover_image_path,
      cover_image_alt: src.cover_image_alt,
      activities: src.activities,
      highlights: src.highlights,
      who_can_attend: src.who_can_attend,
      registration_info: src.registration_info,
      // A duplicated event needs its own group; never reuse the original invite.
      whatsapp_group_url: null,
      organizer_name: src.organizer_name,
      organizer_email: src.organizer_email,
      organizer_phone: src.organizer_phone,
      registration_enabled: src.registration_enabled,
      max_attendees: src.max_attendees,
      allow_waitlist: src.allow_waitlist,
      is_child_event: src.is_child_event,
      registration_questions: src.registration_questions,
      status: "draft",
      is_featured: false,
      seo_title: src.seo_title,
      seo_description: src.seo_description,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (insErr || !created) {
    return { ok: false, message: insErr?.message || "Duplicate failed." };
  }

  revalidatePublic();
  return { ok: true, message: "Event duplicated as draft.", id: created.id };
}

export async function deleteEvent(id: string) {
  const { supabase } = await requireEditor();

  const { count, error: registrationError } = await supabase
    .from("registrations")
    .select("id", { count: "exact", head: true })
    .eq("event_id", id);
  if (registrationError) return { ok: false, message: "Unable to check event registration history. Please try again." };
  if (count === null || count > 0) {
    return { ok: false, message: "This event has registration history. Mark it completed instead of deleting it." };
  }

  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePublic();
  return { ok: true, message: "Event deleted." };
}

export async function createInlineCategory(name: string) {
  const { supabase } = await requireEditor();
  const cleanName = name.trim();
  if (cleanName.length < 2) {
    return { ok: false, message: "Category name is too short." };
  }

  const slug = toSlug(cleanName) || `category-${Date.now().toString(36)}`;
  const { data, error } = await supabase
    .from("event_categories")
    .insert({
      name: cleanName,
      slug,
      show_on_homepage: false,
      sort_order: 99,
    })
    .select("*")
    .single<EventCategoryRow>();

  if (error || !data) {
    return {
      ok: false,
      message: error?.message || "Could not create category.",
    };
  }

  revalidatePublic();
  return { ok: true, category: data };
}
