"use server";

import { revalidatePath } from "next/cache";
import { sendRegistrationNotification } from "@/lib/notifications";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import {
  buildRegistrationSchema,
  contactMessageSchema,
  newsletterSchema,
} from "@/lib/validation/schemas";
import type { EventRow } from "@/types/database";
import { normalizeWhatsAppGroupUrl } from "@/lib/utils/whatsapp";

export interface ActionResult<T = unknown> {
  ok: boolean;
  message: string;
  data?: T;
  fieldErrors?: Record<string, string[]>;
}

export async function subscribeNewsletter(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    email: String(formData.get("email") || ""),
    website: String(formData.get("website") || ""),
  };

  if (raw.website) {
    return { ok: true, message: "Thank you for joining our circle." };
  }

  const parsed = newsletterSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Please enter a valid email.",
    };
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Newsletter signup will be active once Supabase is connected.",
    };
  }

  const { error } = await supabase.rpc("subscribe_newsletter", {
    p_email: parsed.data.email,
    p_source: "footer",
  });

  if (error) {
    return {
      ok: false,
      message: "We could not save your subscription right now. Please try again.",
    };
  }

  return {
    ok: true,
    message: "You are in the circle! We will keep you posted on new gatherings.",
  };
}

export async function submitContactMessage(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    name: String(formData.get("name") || ""),
    email: String(formData.get("email") || ""),
    phone: String(formData.get("phone") || ""),
    subject: String(formData.get("subject") || ""),
    message: String(formData.get("message") || ""),
    website: String(formData.get("website") || ""),
  };

  if (raw.website) {
    return {
      ok: true,
      message: "Thank you for reaching out. We have received your message.",
    };
  }

  const parsed = contactMessageSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form");
      fieldErrors[key] = [...(fieldErrors[key] || []), issue.message];
    }
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Please check your details.",
      fieldErrors,
    };
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Contact form will be active once Supabase is connected.",
    };
  }

  const { error } = await supabase.rpc("submit_contact_message", {
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_phone: parsed.data.phone || "",
    p_subject: parsed.data.subject || "",
    p_message: parsed.data.message,
  });

  if (error) {
    return {
      ok: false,
      message: "Could not send your message right now. Please try again shortly.",
    };
  }

  return {
    ok: true,
    message: "Thank you for writing to us! Our team will get back to you warmly.",
  };
}

export interface RegistrationConfirmation {
  registrationId: string;
  referenceCode: string;
  status: "confirmed" | "waitlisted";
}

function mapRegistrationError(errorMessage: string): string {
  if (errorMessage.includes("DUPLICATE")) {
    return "An active registration already exists for this email address on this event.";
  }
  if (errorMessage.includes("FULL")) {
    return "This gathering has reached full capacity and waitlist is not enabled.";
  }
  if (errorMessage.includes("REGISTRATION_CLOSED")) {
    return "Registration for this event has closed.";
  }
  if (errorMessage.includes("REGISTRATION_NOT_OPEN")) {
    return "Registration for this event has not opened yet.";
  }
  if (errorMessage.includes("REGISTRATION_DISABLED")) {
    return "Online registration is currently disabled for this event.";
  }
  if (errorMessage.includes("EVENT_PAST")) {
    return "This event has already taken place.";
  }
  if (errorMessage.includes("EVENT_NOT_FOUND")) {
    return "This event could not be found or is no longer open.";
  }
  if (errorMessage.includes("CONSENT_REQUIRED")) {
    return "Please accept the privacy policy to complete your registration.";
  }
  if (errorMessage.includes("WHATSAPP_REGISTRATION")) {
    return "Registration for this event is handled in its WhatsApp group.";
  }
  return "We could not complete your registration right now. Please try again.";
}

export async function registerForEvent(
  eventId: string,
  payload: unknown
): Promise<ActionResult<RegistrationConfirmation>> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Event registration requires a connected Supabase backend.",
    };
  }

  // Honeypot check
  if (
    payload &&
    typeof payload === "object" &&
    "website" in payload &&
    String((payload as { website?: string }).website || "").trim().length > 0
  ) {
    return {
      ok: true,
      message: "Registration received.",
      data: {
        registrationId: "ignored",
        referenceCode: "RTW00000",
        status: "confirmed",
      },
    };
  }

  const nowIso = new Date().toISOString();
  const { data: event, error: eventErr } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .in("status", ["published", "completed"])
    .or(`publish_at.is.null,publish_at.lte.${nowIso}`)
    .maybeSingle<EventRow>();

  if (eventErr || !event) {
    return {
      ok: false,
      message: "This event could not be found or is no longer available.",
    };
  }

  if (normalizeWhatsAppGroupUrl(event.whatsapp_group_url)) {
    return {
      ok: false,
      message: "Registration for this event is handled in its WhatsApp group. Join the group from the event page for registration and payment instructions.",
    };
  }

  const remaining =
    event.max_attendees !== null
      ? Math.max(0, event.max_attendees - event.seats_taken)
      : undefined;

  const maxAllowedAttendees =
    !event.allow_waitlist && remaining !== undefined
      ? Math.max(1, remaining)
      : 20;

  const schema = buildRegistrationSchema(event.registration_questions || [], {
    isChildEvent: event.is_child_event,
    maxAllowedAttendees,
  });

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ||
        "Please check the highlighted registration fields.",
    };
  }

  const data = parsed.data;
  const trimmedParticipants = data.participants
    .slice(0, data.attendees_count)
    .map((p) => ({
      name: p.name.trim(),
      age: (p.age || "").trim(),
    }));

  // TODO: When event.price_cents > 0 is enabled in a future release,
  // create a pending payment intent and redirect to checkout before confirming.

  const { data: rpcRows, error: rpcErr } = await supabase.rpc(
    "register_for_event",
    {
      p_event_id: event.id,
      p_full_name: data.full_name,
      p_email: data.email,
      p_phone: data.phone,
      p_attendees: data.attendees_count,
      p_registrant_type: data.registrant_type,
      p_participants: trimmedParticipants,
      p_answers: data.answers || {},
      p_consent: data.consent,
    }
  );

  if (rpcErr || !rpcRows || !Array.isArray(rpcRows) || rpcRows.length === 0) {
    return {
      ok: false,
      message: mapRegistrationError(rpcErr?.message || ""),
    };
  }

  const row = rpcRows[0] as {
    registration_id: string;
    reference_code: string;
    status: "confirmed" | "waitlisted";
  };

  await sendRegistrationNotification({
    eventTitle: event.title,
    eventDate: event.event_date,
    attendeeName: data.full_name,
    attendeeEmail: data.email,
    referenceCode: row.reference_code,
    status: row.status,
  });

  revalidatePath(`/events/${event.slug}`);
  revalidatePath("/events");

  return {
    ok: true,
    message:
      row.status === "waitlisted"
        ? "You have been added to the waitlist."
        : "Your registration is confirmed!",
    data: {
      registrationId: row.registration_id,
      referenceCode: row.reference_code,
      status: row.status,
    },
  };
}
