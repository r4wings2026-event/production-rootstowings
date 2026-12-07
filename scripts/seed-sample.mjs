import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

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

function futureDate(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

async function uploadPlaceholder(localRelPath, storageFolder, name) {
  const fullPath = path.resolve(process.cwd(), "public", localRelPath);
  const raw = await fs.readFile(fullPath);

  const lgBuffer = await sharp(raw)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  const smBuffer = await sharp(raw)
    .rotate()
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();

  const meta = await sharp(lgBuffer).metadata();
  const blurBuf = await sharp(lgBuffer)
    .resize(16, 16, { fit: "inside" })
    .webp({ quality: 40 })
    .toBuffer();

  const lgPath = `${storageFolder}/${name}-lg.webp`;
  const smPath = `${storageFolder}/${name}-sm.webp`;

  const { error: up1 } = await supabase.storage
    .from("media")
    .upload(lgPath, lgBuffer, { contentType: "image/webp", upsert: true });
  if (up1) throw up1;

  const { error: up2 } = await supabase.storage
    .from("media")
    .upload(smPath, smBuffer, { contentType: "image/webp", upsert: true });
  if (up2) throw up2;

  return {
    storagePath: lgPath,
    thumbPath: smPath,
    width: meta.width || 1600,
    height: meta.height || 1066,
    blurDataUrl: `data:image/webp;base64,${blurBuf.toString("base64")}`,
  };
}

async function main() {
  const { data: categories, error: catErr } = await supabase
    .from("event_categories")
    .select("id, slug");
  if (catErr) throw catErr;

  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  const saplingImg = await uploadPlaceholder(
    "images/placeholders/purpose-sapling.jpg",
    "sample",
    "sapling"
  );
  const gardenImg = await uploadPlaceholder(
    "images/placeholders/community-garden.jpg",
    "sample",
    "garden"
  );

  const sampleEvents = [
    {
      title: "[Sample] Little Hands Nature & Clay Morning",
      slug: "sample-little-hands-nature-clay",
      category_id: catBySlug["little-explorers"] || null,
      short_description:
        "A joyful tactile morning of leaf printing, natural clay shaping, and outdoor storytelling for young explorers.",
      description:
        "<p><strong>Sample development event.</strong> Designed to showcase how upcoming children's workshops look and behave across the site.</p><p>Children explore leaves, clay, and stories in a calm outdoor setting with parents or guardians nearby.</p>",
      event_date: futureDate(14),
      start_time: "09:30:00",
      end_time: "11:30:00",
      venue: "Banyan Courtyard",
      location: "Community Garden Annex",
      cover_image_path: gardenImg.storagePath,
      cover_image_alt: "Hands planting a green seedling in garden soil",
      activities: [
        "Nature treasure walk",
        "Air-dry leaf clay impressions",
        "Group story circle under the shade",
      ],
      highlights: [
        "All natural craft materials provided",
        "Parent/guardian welcome lounge nearby",
        "Light seasonal fruit refreshments",
      ],
      who_can_attend: "Children aged 4 to 9 years accompanied by a parent or guardian.",
      registration_info: "Limited to 18 children so each table stays calm and personal.",
      organizer_name: "Roots to Wings Team",
      organizer_email: "",
      organizer_phone: "",
      registration_enabled: true,
      max_attendees: 18,
      allow_waitlist: true,
      is_child_event: true,
      registration_questions: [
        {
          id: "q_allergy",
          label: "Any food or material allergies we should be mindful of?",
          type: "text",
          required: false,
        },
      ],
      status: "published",
      published_at: new Date().toISOString(),
      is_featured: true,
      is_sample: true,
    },
    {
      title: "[Sample] Calm Nest Circle for Expecting Mothers",
      slug: "sample-calm-nest-circle",
      category_id: catBySlug["growing-together"] || null,
      short_description:
        "An unhurried morning of gentle breathwork, herbal tea, and warm conversation for parents-to-be.",
      description:
        "<p><strong>Sample development event.</strong> A welcoming space for expecting mothers and partners to slow down, share, and connect.</p>",
      event_date: futureDate(21),
      start_time: "10:30:00",
      end_time: "12:30:00",
      venue: "Sunlit Conservatory",
      location: "Meadow Pavilion",
      cover_image_path: saplingImg.storagePath,
      cover_image_alt: "Hands cradling a young sapling in soil",
      activities: [
        "Guided relaxation & gentle stretching",
        "Memory keepsake journaling",
        "Warm herbal tea circle",
      ],
      highlights: [
        "Cushioned seating and calm acoustics",
        "Small intimate group size",
      ],
      who_can_attend: "Expecting mothers at any trimester and supporting partners.",
      registration_info: "Complimentary sample gathering for development testing.",
      organizer_name: "Roots to Wings Team",
      registration_enabled: true,
      max_attendees: 14,
      allow_waitlist: true,
      is_child_event: false,
      registration_questions: [
        {
          id: "q_trimester",
          label: "Which stage are you currently in?",
          type: "select",
          required: false,
          options: ["First trimester", "Second trimester", "Third trimester", "Partner / Family"],
        },
      ],
      status: "published",
      published_at: new Date().toISOString(),
      is_featured: false,
      is_sample: true,
    },
    {
      title: "[Sample] Sunday Intergenerational Sapling & Tea Gathering",
      slug: "sample-intergenerational-sapling-tea",
      category_id: catBySlug["together-as-one"] || null,
      short_description:
        "Grandparents, parents, and children plant herbs together and share favorite family recipes over afternoon tea.",
      description:
        "<p><strong>Sample development event.</strong> Celebrating the bond between generations through shared soil, stories, and music.</p>",
      event_date: futureDate(28),
      start_time: "16:00:00",
      end_time: "18:30:00",
      venue: "The Grove Lawn",
      location: "Main Community Park",
      cover_image_path: saplingImg.storagePath,
      cover_image_alt: "Hands gently holding a sapling",
      activities: [
        "Partnered herb potting (elder + child pairs)",
        "Acoustic tea-time singalong",
        "Story cards exchange",
      ],
      highlights: [
        "Wheelchair-accessible lawn paths and shaded seating",
        "Take-home potted herb for every family",
      ],
      who_can_attend: "Open to seniors, families, expecting parents, and children of all ages.",
      registration_info: "Register your family group so we prepare enough pots and seating.",
      organizer_name: "Roots to Wings Team",
      registration_enabled: true,
      max_attendees: 30,
      allow_waitlist: true,
      is_child_event: false,
      registration_questions: [],
      status: "published",
      published_at: new Date().toISOString(),
      is_featured: true,
      is_sample: true,
    },
    {
      title: "[Sample] Autumn Storytelling & Tea Afternoon",
      slug: "sample-autumn-storytelling-tea",
      category_id: catBySlug["golden-moments"] || null,
      short_description:
        "A completed sample gathering of elder storytellers, warm tea, and acoustic music shared with neighborhood families.",
      description:
        "<p><strong>Sample completed event.</strong> Demonstrates how completed events display their memories gallery and highlights.</p>",
      event_date: futureDate(-14),
      start_time: "16:30:00",
      end_time: "18:30:00",
      venue: "Verandah Hall",
      location: "Heritage Courtyard",
      cover_image_path: gardenImg.storagePath,
      cover_image_alt: "Community garden gathering",
      activities: [
        "Oral storytelling circle",
        "Handwritten postcard keepsakes",
        "Chai and homemade snacks",
      ],
      highlights: [
        "Three generations gathered at one long table",
        "Every guest took home a handwritten memory card",
      ],
      who_can_attend: "Senior citizens and accompanying family members.",
      registration_enabled: false,
      status: "completed",
      published_at: new Date().toISOString(),
      is_featured: false,
      is_sample: true,
    },
  ];

  const insertedEvents = [];
  for (const ev of sampleEvents) {
    const { data, error } = await supabase
      .from("events")
      .upsert(ev, { onConflict: "slug" })
      .select("id, slug, event_date")
      .single();
    if (error) throw error;
    insertedEvents.push(data);
  }

  const completedEvent = insertedEvents.find(
    (e) => e.slug === "sample-autumn-storytelling-tea"
  );

  // Clear previous sample images/testimonials/stats before re-inserting cleanly
  await supabase.from("event_images").delete().eq("is_sample", true);
  await supabase.from("testimonials").delete().eq("is_sample", true);
  await supabase.from("impact_stats").delete().eq("is_sample", true);

  await supabase.from("event_images").insert([
    {
      event_id: completedEvent?.id || null,
      category_id: catBySlug["golden-moments"] || null,
      storage_path: saplingImg.storagePath,
      thumb_path: saplingImg.thumbPath,
      width: saplingImg.width,
      height: saplingImg.height,
      blur_data_url: saplingImg.blurDataUrl,
      caption: "[Sample] Planting new roots together in the courtyard",
      alt_text: "Hands holding a young sapling in soil",
      taken_on: completedEvent?.event_date || futureDate(-14),
      sort_order: 1,
      is_published: true,
      show_in_gallery: true,
      is_sample: true,
    },
    {
      event_id: completedEvent?.id || null,
      category_id: catBySlug["together-as-one"] || null,
      storage_path: gardenImg.storagePath,
      thumb_path: gardenImg.thumbPath,
      width: gardenImg.width,
      height: gardenImg.height,
      blur_data_url: gardenImg.blurDataUrl,
      caption: "[Sample] Sharing a quiet garden moment between activities",
      alt_text: "Hands tending a green seedling in garden soil",
      taken_on: completedEvent?.event_date || futureDate(-14),
      sort_order: 2,
      is_published: true,
      show_in_gallery: true,
      is_sample: true,
    },
  ]);

  await supabase.from("testimonials").insert([
    {
      quote:
        "Sample testimonial: Watching my daughter sit beside her grandfather learning clay work was the highlight of our entire month.",
      author_name: "Sample Parent",
      author_relation: "Sample testimonial — Little Explorers",
      event_id: completedEvent?.id || null,
      is_published: true,
      sort_order: 1,
      is_sample: true,
    },
    {
      quote:
        "Sample testimonial: Everyone felt genuinely welcomed from the first minute — unhurried, warm, and thoughtfully arranged.",
      author_name: "Sample Community Member",
      author_relation: "Sample testimonial — Golden Moments",
      event_id: completedEvent?.id || null,
      is_published: true,
      sort_order: 2,
      is_sample: true,
    },
  ]);

  await supabase.from("impact_stats").insert([
    {
      label: "Sample: Gatherings Held",
      value: 12,
      suffix: "+",
      description: "Sample development figure — replace with real club metrics",
      sort_order: 1,
      is_published: true,
      is_sample: true,
    },
    {
      label: "Sample: Community Guests",
      value: 240,
      suffix: "+",
      description: "Sample development figure — replace with real club metrics",
      sort_order: 2,
      is_published: true,
      is_sample: true,
    },
    {
      label: "Sample: Generations Connected",
      value: 4,
      suffix: "",
      description: "Sample development figure — children, parents, expectant moms, seniors",
      sort_order: 3,
      is_published: true,
      is_sample: true,
    },
  ]);

  console.log("Seeded clearly labelled sample data (is_sample=true).");
}

main().catch((err) => {
  console.error("Failed seeding sample data:", err.message || err);
  process.exit(1);
});
