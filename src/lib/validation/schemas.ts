import { z } from "zod";
import type { RegistrationQuestion } from "@/types/database";
import { normalizeWhatsAppGroupUrl } from "@/lib/utils/whatsapp";
import { safeWebUrl } from "@/lib/utils/safe-url";

const optionalTimestamp = z.union([z.iso.datetime({ offset: true }), z.literal("")]).nullable().optional();
const optionalTime = z.union([z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Enter a valid time."), z.literal("")]).nullable().optional();

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  website: z.string().max(0).optional(), // honeypot
});

export const contactMessageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(120, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(40, "Phone number is too long.").optional().default(""),
  subject: z.string().trim().max(200, "Subject is too long.").optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please share a short message (at least 10 characters).")
    .max(4000, "Message is too long."),
  website: z.string().max(0).optional(), // honeypot
});

export function buildRegistrationSchema(
  questions: RegistrationQuestion[],
  options: { isChildEvent: boolean; maxAllowedAttendees?: number }
) {
  const maxAttendees = Math.min(
    20,
    options.maxAllowedAttendees && options.maxAllowedAttendees > 0
      ? options.maxAllowedAttendees
      : 20
  );

  const answersShape: Record<string, z.ZodTypeAny> = {};
  for (const q of questions) {
    if (q.type === "checkbox") {
      answersShape[q.id] = q.required
        ? z.boolean().refine((v) => v === true, `${q.label} is required.`)
        : z.boolean().optional().default(false);
    } else if (q.type === "number") {
      const numberAnswer = z.string().trim().max(100).refine(v => !v || (Number.isFinite(Number(v)) && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)), `${q.label} must be a number.`);
      answersShape[q.id] = q.required
        ? numberAnswer.refine(v => v.length > 0, `${q.label} is required.`)
        : numberAnswer.optional().default("");
    } else if (q.type === "select") {
      answersShape[q.id] = z.string().trim().max(4000)
        .refine(v => (!v && !q.required) || (q.options || []).includes(v), `Choose a valid option for ${q.label}.`)
        .optional().default("").refine(v => !q.required || v.length > 0, `${q.label} is required.`);
    } else {
      answersShape[q.id] = q.required
        ? z.string().trim().min(1, `${q.label} is required.`).max(4000)
        : z.string().trim().max(4000).optional().default("");
    }
  }

  return z
    .object({
      full_name: z
        .string()
        .trim()
        .min(2, "Please enter your full name.")
        .max(120, "Name is too long."),
      email: z.string().trim().email("Please enter a valid email address."),
      phone: z
        .string()
        .trim()
        .min(7, "Please enter a valid phone number.")
        .max(30, "Phone number is too long.")
        .refine(v => /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15, "Please enter a valid phone number."),
      attendees_count: z.coerce
        .number()
        .int()
        .min(1, "At least 1 attendee is required.")
        .max(
          maxAttendees,
          `Maximum ${maxAttendees} attendees allowed for this registration.`
        ),
      registrant_type: z.enum(["self", "guardian"]).default("self"),
      participants: z
        .array(
          z.object({
            name: z.string().trim().max(100),
            age: z.string().trim().max(20).optional().default(""),
          })
        )
        .max(20).default([]),
      answers: z.object(answersShape).prefault({}),
      consent: z
        .boolean()
        .refine((v) => v === true, "Please accept the privacy policy to register."),
      website: z.string().max(0).optional(), // honeypot
    })
    .superRefine((val, ctx) => {
      if (options.isChildEvent || val.registrant_type === "guardian") {
        if (val.participants.length < val.attendees_count) {
          ctx.addIssue({
            code: "custom",
            path: ["participants"],
            message: "Please enter details for each child/participant.",
          });
          return;
        }
        for (let i = 0; i < val.attendees_count; i += 1) {
          if (!val.participants[i]?.name?.trim()) {
            ctx.addIssue({
              code: "custom",
              path: ["participants", i, "name"],
              message: "Participant name is required.",
            });
          }
        }
      }
    });
}

export const registrationQuestionSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1, "Question label is required."),
  type: z.enum(["text", "textarea", "select", "checkbox", "number"]),
  required: z.boolean().default(false),
  options: z.array(z.string().trim()).optional(),
  help: z.string().trim().optional(),
});

export const eventInputSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, "Event title must be at least 3 characters.").max(180),
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters.")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  category_id: z.string().uuid().nullable().optional(),
  short_description: z.string().trim().max(400).default(""),
  description: z.string().default(""),
  event_date: z.iso.date("Valid event date is required."),
  start_time: optionalTime,
  end_time: optionalTime,
  timezone: z.string().default("Asia/Kolkata"),
  venue: z.string().trim().max(200).default(""),
  location: z.string().trim().max(240).default(""),
  map_url: z.string().trim().max(500).refine(v => !v || safeWebUrl(v) !== null, "Enter an http:// or https:// map link.").nullable().optional(),
  cover_image_path: z.string().trim().nullable().optional(),
  cover_image_alt: z.string().trim().max(240).default(""),
  activities: z.array(z.string().trim()).default([]),
  highlights: z.array(z.string().trim()).default([]),
  who_can_attend: z.string().trim().max(500).default(""),
  registration_info: z.string().trim().max(500).default(""),
  whatsapp_group_url: z.string().trim().max(500)
    .refine(value => !value || normalizeWhatsAppGroupUrl(value) !== null, "Enter a WhatsApp group invite link starting with https://chat.whatsapp.com/.")
    .nullable().optional()
    .transform(value => value ? normalizeWhatsAppGroupUrl(value) : null),
  organizer_name: z.string().trim().max(120).default(""),
  organizer_email: z.string().trim().max(160).default(""),
  organizer_phone: z.string().trim().max(40).default(""),
  registration_enabled: z.boolean().default(true),
  registration_opens_at: optionalTimestamp,
  registration_closes_at: optionalTimestamp,
  max_attendees: z.number().int().positive().nullable().optional(),
  allow_waitlist: z.boolean().default(true),
  is_child_event: z.boolean().default(false),
  registration_questions: z.array(registrationQuestionSchema).default([]),
  status: z.enum(["draft", "published", "completed"]).default("draft"),
  publish_at: optionalTimestamp,
  is_featured: z.boolean().default(false),
  seo_title: z.string().trim().max(160).nullable().optional(),
  seo_description: z.string().trim().max(320).nullable().optional(),
}).superRefine((value, ctx) => {
  if (value.registration_opens_at && value.registration_closes_at && Date.parse(value.registration_opens_at) >= Date.parse(value.registration_closes_at)) {
    ctx.addIssue({code: "custom", path: ["registration_closes_at"], message: "Registration must close after it opens."});
  }
  if (value.start_time && value.end_time && value.end_time.slice(0, 5) <= value.start_time.slice(0, 5)) {
    ctx.addIssue({code: "custom", path: ["end_time"], message: "End time must be after start time on the event date."});
  }
});

export const instagramPostInputSchema = z.object({
  id: z.string().uuid().optional(),
  image_path: z.string().trim().min(1, "Image is required.").max(500),
  permalink: z
    .string()
    .trim()
    .max(500)
    .refine((v) => safeWebUrl(v) !== null, "Enter a valid http:// or https:// Instagram post URL.")
    .transform((v) => safeWebUrl(v)!),
  caption: z.string().trim().max(1000).default(""),
  is_published: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(0),
});

export const adminRoleSchema = z.enum(["owner", "editor", "viewer"]);

export const adminUserCreateSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email is required.").max(254),
  fullName: z.string().trim().max(120).default(""),
  role: adminRoleSchema,
});

export const siteSettingKeySchema = z.enum([
  "hero",
  "purpose",
  "about",
  "mission",
  "contact",
  "social",
  "cta",
  "footer",
  "privacy",
  "seo",
  "instagram",
]);

export function validateSiteSettingUrls(
  key: z.infer<typeof siteSettingKeySchema>,
  value: Record<string, unknown>
): string | null {
  const urlFields: Record<string, string[]> = {
    social: ["instagram", "facebook", "youtube", "whatsapp"],
    instagram: ["profileUrl"],
  };
  for (const field of urlFields[key] || []) {
    const raw = value[field];
    if (typeof raw === "string" && raw.trim() && safeWebUrl(raw) === null) {
      return `Enter a valid http:// or https:// link for ${field}.`;
    }
  }
  return null;
}
