import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { getAdminContext } from "@/lib/auth/requireAdmin";
import { revalidatePublic } from "@/lib/revalidate";
import { inspectUploadImage, parseUploadMetadata } from "@/lib/utils/upload-image";

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  try {
    const context = await getAdminContext();
    if (!context) return NextResponse.json({ error: "Sign in to upload photographs." }, { status: 401 });
    if (context.role !== "owner" && context.role !== "editor") {
      return NextResponse.json({ error: "Editor permissions are required." }, { status: 403 });
    }
    const { supabase } = context;
    const formData = await request.formData();

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Missing image file." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported image format. Please upload JPEG, PNG, WebP, or AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image exceeds the 10MB upload limit." },
        { status: 400 }
      );
    }

    let metadataFields;
    try {
      metadataFields = parseUploadMetadata(formData);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Invalid upload parameters." },
        { status: 400 }
      );
    }
    const { purpose, eventId, categoryId, caption, altText, isPublished } = metadataFields;

    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);
    try {
      await inspectUploadImage(inputBuffer, file.type);
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid image." }, { status: 400 });
    }

    const lgBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 2000, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    const smBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer();

    const meta = await sharp(lgBuffer).metadata();
    const blurBuf = await sharp(lgBuffer)
      .resize(16, 16, { fit: "inside" })
      .webp({ quality: 40 })
      .toBuffer();
    const blurDataUrl = `data:image/webp;base64,${blurBuf.toString("base64")}`;

    const folder = eventId ? `events/${eventId}` : "events/gallery";
    const baseName = randomUUID();
    const lgPath = `${folder}/${baseName}-lg.webp`;
    const smPath = `${folder}/${baseName}-sm.webp`;

    const { error: up1Err } = await supabase.storage
      .from("media")
      .upload(lgPath, lgBuffer, {
        contentType: "image/webp",
        upsert: false,
      });

    if (up1Err) {
      return NextResponse.json(
        { error: `Storage upload failed: ${up1Err.message}` },
        { status: 500 }
      );
    }

    const { error: up2Err } = await supabase.storage
      .from("media")
      .upload(smPath, smBuffer, {
        contentType: "image/webp",
        upsert: false,
      });

    if (up2Err) {
      await supabase.storage.from("media").remove([lgPath]);
      return NextResponse.json(
        { error: `Thumbnail upload failed: ${up2Err.message}` },
        { status: 500 }
      );
    }

    if (purpose === "gallery" || purpose === "event") {
      const { data: row, error: dbErr } = await supabase
        .from("event_images")
        .insert({
          event_id: eventId,
          category_id: categoryId,
          storage_path: lgPath,
          thumb_path: smPath,
          width: meta.width || null,
          height: meta.height || null,
          blur_data_url: blurDataUrl,
          caption,
          alt_text: altText,
          is_published: isPublished,
          show_in_gallery: true,
        })
        .select("*")
        .single();

      if (dbErr) {
        await supabase.storage.from("media").remove([lgPath, smPath]);
        return NextResponse.json(
          { error: `Database insert failed: ${dbErr.message}` },
          { status: 500 }
        );
      }

      revalidatePublic();
      return NextResponse.json({
        ok: true,
        image: row,
        storagePath: lgPath,
        thumbPath: smPath,
        width: meta.width || null,
        height: meta.height || null,
        blurDataUrl,
      });
    }

    return NextResponse.json({
      ok: true,
      storagePath: lgPath,
      thumbPath: smPath,
      width: meta.width || null,
      height: meta.height || null,
      blurDataUrl,
    });
  } catch {
    return NextResponse.json({ error: "Unable to upload this photograph. Please try again." }, { status: 500 });
  }
}
