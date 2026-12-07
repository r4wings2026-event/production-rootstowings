"use server";

import { requireEditor } from "@/lib/auth/requireAdmin";
import { revalidatePublic } from "@/lib/revalidate";

export async function updateImage(
  id: string,
  patch: {
    caption?: string;
    alt_text?: string;
    event_id?: string | null;
    category_id?: string | null;
    is_published?: boolean;
    show_in_gallery?: boolean;
  }
) {
  const { supabase } = await requireEditor();

  const { error } = await supabase
    .from("event_images")
    .update(patch)
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePublic();
  return { ok: true, message: "Image updated." };
}

export async function reorderImages(orderedIds: string[]) {
  const { supabase } = await requireEditor();

  for (let i = 0; i < orderedIds.length; i += 1) {
    const { error } = await supabase
      .from("event_images")
      .update({ sort_order: i })
      .eq("id", orderedIds[i]);
    if (error) {
      return { ok: false, message: error.message };
    }
  }

  revalidatePublic();
  return { ok: true, message: "Photo order saved." };
}

export async function bulkPublishImages(ids: string[], isPublished: boolean) {
  const { supabase } = await requireEditor();
  if (ids.length === 0) return { ok: true, message: "Nothing selected." };

  const { error } = await supabase
    .from("event_images")
    .update({ is_published: isPublished })
    .in("id", ids);

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePublic();
  return {
    ok: true,
    message: isPublished
      ? `Published ${ids.length} photo(s).`
      : `Unpublished ${ids.length} photo(s).`,
  };
}

export async function deleteImage(id: string) {
  const { supabase } = await requireEditor();

  const { data: row, error: fetchErr } = await supabase
    .from("event_images")
    .select("storage_path, thumb_path")
    .eq("id", id)
    .single();

  if (fetchErr || !row) {
    return { ok: false, message: "Image not found." };
  }

  const { error: delErr } = await supabase
    .from("event_images")
    .delete()
    .eq("id", id);

  if (delErr) {
    return { ok: false, message: delErr.message };
  }

  const paths = [row.storage_path, row.thumb_path].filter(
    (p): p is string => Boolean(p && !p.startsWith("/"))
  );
  if (paths.length > 0) {
    await supabase.storage.from("media").remove(paths);
  }

  revalidatePublic();
  return { ok: true, message: "Image deleted." };
}
