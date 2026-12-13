"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { requireEditor, requireOwner } from "@/lib/auth/requireAdmin";
import { revalidatePublic } from "@/lib/revalidate";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import { sanitizeEditorialHtml } from "@/lib/utils/sanitize";
import { safeWebUrl } from "@/lib/utils/safe-url";
import { toSlug } from "@/lib/utils/slug";
import {
  adminRoleSchema,
  adminUserCreateSchema,
  instagramPostInputSchema,
  siteSettingKeySchema,
  validateSiteSettingUrls,
} from "@/lib/validation/schemas";
import type { AdminRole } from "@/types/database";

export async function saveSiteSetting(
  key: string,
  value: Record<string, unknown>
) {
  const { supabase, user } = await requireEditor();

  const parsedKey = siteSettingKeySchema.safeParse(key);
  if (!parsedKey.success || !value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, message: "Invalid website content section." };
  }

  const urlError = validateSiteSettingUrls(parsedKey.data, value);
  if (urlError) {
    return { ok: false, message: urlError };
  }

  const sanitized = structuredClone(value);
  if (parsedKey.data === "about" && typeof sanitized.story === "string") {
    sanitized.story = sanitizeEditorialHtml(sanitized.story);
  }
  if (parsedKey.data === "privacy" && typeof sanitized.body === "string") {
    sanitized.body = sanitizeEditorialHtml(sanitized.body);
  }
  if (parsedKey.data === "social") {
    for (const field of ["instagram", "facebook", "youtube", "whatsapp"]) {
      if (typeof sanitized[field] === "string") {
        sanitized[field] = sanitized[field].trim() ? safeWebUrl(sanitized[field]) || "" : "";
      }
    }
  }
  if (parsedKey.data === "instagram" && typeof sanitized.profileUrl === "string") {
    sanitized.profileUrl = sanitized.profileUrl.trim() ? safeWebUrl(sanitized.profileUrl) || "" : "";
  }

  const { error } = await supabase.from("site_settings").upsert(
    {
      key: parsedKey.data,
      value: sanitized,
      updated_by: user.id,
    },
    { onConflict: "key" }
  );

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePublic();
  return { ok: true, message: "Website content saved and published." };
}

const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Category name is required."),
  slug: z.string().trim().min(2),
  tagline: z.string().trim().default(""),
  description: z.string().trim().default(""),
  image_path: z.string().nullable().optional(),
  color: z.string().trim().default("#294B3B"),
  show_on_homepage: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(0),
});

export async function saveCategory(payload: unknown) {
  const { supabase } = await requireEditor();
  const parsed = categorySchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid category.",
    };
  }
  const d = parsed.data;
  const slug = toSlug(d.slug || d.name);

  if (d.id) {
    const { data, error } = await supabase
      .from("event_categories")
      .update({
        name: d.name,
        slug,
        tagline: d.tagline,
        description: d.description,
        image_path: d.image_path || null,
        color: d.color,
        show_on_homepage: d.show_on_homepage,
        sort_order: d.sort_order,
      })
      .eq("id", d.id)
      .select("*")
      .single();
    if (error) return { ok: false, message: error.message };
    revalidatePublic();
    return { ok: true, message: "Category updated.", row: data };
  } else {
    const { data, error } = await supabase
      .from("event_categories")
      .insert({
        name: d.name,
        slug,
        tagline: d.tagline,
        description: d.description,
        image_path: d.image_path || null,
        color: d.color,
        show_on_homepage: d.show_on_homepage,
        sort_order: d.sort_order,
      })
      .select("*")
      .single();
    if (error) return { ok: false, message: error.message };
    revalidatePublic();
    return { ok: true, message: "Category created.", row: data };
  }
}

export async function deleteCategory(id: string) {
  const { supabase } = await requireEditor();
  const { error } = await supabase
    .from("event_categories")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Category deleted." };
}

const testimonialSchema = z.object({
  id: z.string().uuid().optional(),
  quote: z.string().trim().min(5, "Quote is required."),
  author_name: z.string().trim().min(2, "Author name is required."),
  author_relation: z.string().trim().default(""),
  photo_path: z.string().nullable().optional(),
  event_id: z.string().uuid().nullable().optional(),
  is_published: z.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
});

export async function saveTestimonial(payload: unknown) {
  const { supabase } = await requireEditor();
  const parsed = testimonialSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid testimonial.",
    };
  }
  const d = parsed.data;
  const row = {
    quote: d.quote,
    author_name: d.author_name,
    author_relation: d.author_relation,
    photo_path: d.photo_path || null,
    event_id: d.event_id || null,
    is_published: d.is_published,
    sort_order: d.sort_order,
  };

  if (d.id) {
    const { data, error } = await supabase
      .from("testimonials")
      .update(row)
      .eq("id", d.id)
      .select("*")
      .single();
    if (error) return { ok: false, message: error.message };
    revalidatePublic();
    return { ok: true, message: "Testimonial saved.", row: data };
  } else {
    const { data, error } = await supabase
      .from("testimonials")
      .insert(row)
      .select("*")
      .single();
    if (error) return { ok: false, message: error.message };
    revalidatePublic();
    return { ok: true, message: "Testimonial added.", row: data };
  }
}

export async function deleteTestimonial(id: string) {
  const { supabase } = await requireEditor();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Testimonial deleted." };
}

const impactSchema = z.object({
  id: z.string().uuid().optional(),
  label: z.string().trim().min(2, "Label is required."),
  value: z.coerce.number().int().min(0, "Value must be 0 or greater."),
  suffix: z.string().trim().default(""),
  description: z.string().trim().default(""),
  is_published: z.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
});

export async function saveImpactStat(payload: unknown) {
  const { supabase } = await requireEditor();
  const parsed = impactSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid statistic.",
    };
  }
  const d = parsed.data;
  const row = {
    label: d.label,
    value: d.value,
    suffix: d.suffix,
    description: d.description,
    is_published: d.is_published,
    sort_order: d.sort_order,
  };

  if (d.id) {
    const { data, error } = await supabase
      .from("impact_stats")
      .update(row)
      .eq("id", d.id)
      .select("*")
      .single();
    if (error) return { ok: false, message: error.message };
    revalidatePublic();
    return { ok: true, message: "Impact statistic updated.", row: data };
  } else {
    const { data, error } = await supabase
      .from("impact_stats")
      .insert(row)
      .select("*")
      .single();
    if (error) return { ok: false, message: error.message };
    revalidatePublic();
    return { ok: true, message: "Impact statistic added.", row: data };
  }
}

export async function deleteImpactStat(id: string) {
  const { supabase } = await requireEditor();
  const { error } = await supabase.from("impact_stats").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Statistic deleted." };
}

export async function saveInstagramPost(payload: unknown) {
  const { supabase } = await requireEditor();
  const parsed = instagramPostInputSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid Instagram post.",
    };
  }
  const d = parsed.data;
  const row = {
    image_path: d.image_path,
    permalink: d.permalink,
    caption: d.caption,
    is_published: d.is_published,
    sort_order: d.sort_order,
  };

  if (d.id) {
    const { data, error } = await supabase
      .from("instagram_posts")
      .update(row)
      .eq("id", d.id)
      .select("*")
      .single();
    if (error) return { ok: false, message: error.message };
    revalidatePublic();
    return { ok: true, message: "Post updated.", row: data };
  } else {
    const { data, error } = await supabase
      .from("instagram_posts")
      .insert(row)
      .select("*")
      .single();
    if (error) return { ok: false, message: error.message };
    revalidatePublic();
    return { ok: true, message: "Post added.", row: data };
  }
}

export async function deleteInstagramPost(id: string) {
  const { supabase } = await requireEditor();
  const { error } = await supabase
    .from("instagram_posts")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePublic();
  return { ok: true, message: "Post deleted." };
}

export async function toggleMessageRead(id: string, isRead: boolean) {
  const { supabase } = await requireEditor();
  const { error } = await supabase
    .from("contact_messages")
    .update({ is_read: isRead })
    .eq("id", id);
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: isRead ? "Marked as read." : "Marked unread." };
}

export async function deleteMessage(id: string) {
  const { supabase } = await requireEditor();
  const { error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Message deleted." };
}

export async function deleteSubscriber(id: string) {
  const { supabase } = await requireEditor();
  const { error } = await supabase
    .from("newsletter_subscribers")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Subscriber removed." };
}

export async function createAdminUser(payload: {
  email: string;
  fullName: string;
  role: AdminRole;
}) {
  await requireOwner();
  const parsed = adminUserCreateSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Valid administrator details are required.",
    };
  }
  const { email, fullName, role } = parsed.data;

  const service = createServiceSupabaseClient();
  const tempPassword = `${randomBytes(9).toString("base64url")}!9A`;

  const { data: created, error: authErr } =
    await service.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

  if (authErr || !created.user) {
    return {
      ok: false,
      message: authErr?.message || "Could not create auth user.",
    };
  }

  const { data: adminRow, error: dbErr } = await service
    .from("admin_users")
    .upsert(
      {
        id: created.user.id,
        email,
        full_name: fullName,
        role,
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (dbErr) {
    await service.auth.admin.deleteUser(created.user.id).catch(() => undefined);
    return { ok: false, message: dbErr.message };
  }

  return {
    ok: true,
    message: "Administrator created.",
    row: adminRow,
    tempPassword,
  };
}

export async function updateAdminRole(id: string, role: AdminRole) {
  const { user } = await requireOwner();
  const parsedRole = adminRoleSchema.safeParse(role);
  if (!parsedRole.success) {
    return { ok: false, message: "Invalid administrator role." };
  }
  if (id === user.id && parsedRole.data !== "owner") {
    return {
      ok: false,
      message: "You cannot demote your own owner account.",
    };
  }

  const service = createServiceSupabaseClient();
  const { error } = await service
    .from("admin_users")
    .update({ role: parsedRole.data })
    .eq("id", id);

  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Role updated." };
}

export async function removeAdminUser(id: string) {
  const { user } = await requireOwner();
  if (id === user.id) {
    return { ok: false, message: "You cannot remove yourself." };
  }

  const service = createServiceSupabaseClient();
  const { error } = await service.from("admin_users").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Admin access removed." };
}
