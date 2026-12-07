import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data: sampleImgs } = await supabase
    .from("event_images")
    .select("storage_path, thumb_path")
    .eq("is_sample", true);

  const storagePaths = [];
  for (const img of sampleImgs || []) {
    if (img.storage_path) storagePaths.push(img.storage_path);
    if (img.thumb_path) storagePaths.push(img.thumb_path);
  }
  storagePaths.push(
    "sample/sapling-lg.webp",
    "sample/sapling-sm.webp",
    "sample/garden-lg.webp",
    "sample/garden-sm.webp"
  );

  if (storagePaths.length > 0) {
    await supabase.storage
      .from("media")
      .remove([...new Set(storagePaths)]);
  }

  await supabase.from("event_images").delete().eq("is_sample", true);
  await supabase.from("testimonials").delete().eq("is_sample", true);
  await supabase.from("impact_stats").delete().eq("is_sample", true);
  await supabase.from("events").delete().eq("is_sample", true);

  console.log("Cleared all sample rows and sample storage files.");
}

main().catch((err) => {
  console.error("Failed clearing sample data:", err.message || err);
  process.exit(1);
});
