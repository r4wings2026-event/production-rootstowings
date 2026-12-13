import { z } from "zod";
import type { RegistrationQuestion } from "@/types/database";
import { normalizeWhatsAppGroupUrl } from "@/lib/utils/whatsapp";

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
      answersShape[q.id] = q.required
        ? z.string().trim().min(1, `${q.label} is required.`)
        : z.string().trim().optional().default("");
    } else {
      answersShape[q.id] = q.required
        ? z.string().trim().min(1, `${q.label} is required.`)
        : z.string().trim().optional().default("");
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
        .max(30, "Phone number is too long."),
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
        .default([]),
      answers: z.object(answersShape).default({}),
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
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid event date is required."),
  start_time: z.string().nullable().optional(),
  end_time: z.string().nullable().optional(),
  timezone: z.string().default("Asia/Kolkata"),
  venue: z.string().trim().max(200).default(""),
  location: z.string().trim().max(240).default(""),
  map_url: z.string().trim().max(500).nullable().optional(),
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
  registration_opens_at: z.string().nullable().optional(),
  registration_closes_at: z.string().nullable().optional(),
  max_attendees: z.number().int().positive().nullable().optional(),
  allow_waitlist: z.boolean().default(true),
  is_child_event: z.boolean().default(false),
  registration_questions: z.array(registrationQuestionSchema).default([]),
  status: z.enum(["draft", "published", "completed"]).default("draft"),
  publish_at: z.string().nullable().optional(),
  is_featured: z.boolean().default(false),
  seo_title: z.string().trim().max(160).nullable().optional(),
  seo_description: z.string().trim().max(320).nullable().optional(),
});
