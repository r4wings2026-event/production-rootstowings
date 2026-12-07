"use server";

import { createPublicSupabaseClient } from "@/lib/supabase/public";
import {
  contactMessageSchema,
  newsletterSchema,
} from "@/lib/validation/schemas";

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
