import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminEmail = process.env.SMOKE_ADMIN_EMAIL;
const adminPassword = process.env.SMOKE_ADMIN_PASSWORD;

if (!supabaseUrl || !anonKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY."
  );
  process.exit(1);
}

const anon = createClient(supabaseUrl, anonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function getPrivilegedClient() {
  if (serviceKey) {
    return createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  if (adminEmail && adminPassword) {
    const client = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error } = await client.auth.signInWithPassword({
      email: adminEmail,
      password: adminPassword,
    });
    if (error) throw error;
    return client;
  }
  throw new Error(
    "Provide either SUPABASE_SERVICE_ROLE_KEY or SMOKE_ADMIN_EMAIL + SMOKE_ADMIN_PASSWORD."
  );
}

function dateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

async function main() {
  const admin = await getPrivilegedClient();
  const suffix = Date.now().toString(36);
  const createdEventIds = [];
  const createdStoragePaths = [];

  try {
    console.log("1. Checking RLS & privileges block anon reads on private tables...");
    const regCheck = await anon.from("registrations").select("id");
    assert.equal(
      (regCheck.data || []).length,
      0,
      "Anon must not read registrations"
    );

    const adminCheck = await anon.from("admin_users").select("id");
    assert.equal(
      (adminCheck.data || []).length,
      0,
      "Anon must not read admin_users"
    );

    const msgCheck = await anon.from("contact_messages").select("id");
    assert.equal(
      (msgCheck.data || []).length,
      0,
      "Anon must not read contact_messages"
    );

    console.log("2. Creating temporary draft, published, and closed events...");
    const { data: draftEv, error: draftErr } = await admin
      .from("events")
      .insert({
        title: `[Sample] Smoke Draft ${suffix}`,
        slug: `smoke-draft-${suffix}`,
        event_date: dateOffset(10),
        status: "draft",
        is_sample: true,
      })
      .select("id")
      .single();
    if (draftErr) throw draftErr;
    createdEventIds.push(draftEv.id);

    const { data: pubEv, error: pubErr } = await admin
      .from("events")
      .insert({
        title: `[Sample] Smoke Published ${suffix}`,
        slug: `smoke-pub-${suffix}`,
        event_date: dateOffset(10),
        status: "published",
        max_attendees: 1,
        allow_waitlist: true,
        registration_enabled: true,
        is_sample: true,
      })
      .select("id")
      .single();
    if (pubErr) throw pubErr;
    createdEventIds.push(pubEv.id);

    const { data: closedEv, error: closedErr } = await admin
      .from("events")
      .insert({
        title: `[Sample] Smoke Closed ${suffix}`,
        slug: `smoke-closed-${suffix}`,
        event_date: dateOffset(10),
        status: "published",
        registration_enabled: true,
        registration_closes_at: new Date(Date.now() - 3600_000).toISOString(),
        is_sample: true,
      })
      .select("id")
      .single();
    if (closedErr) throw closedErr;
    createdEventIds.push(closedEv.id);

    console.log("3. Checking anon cannot see draft event, but can see published event...");
    const { data: anonDraft } = await anon
      .from("events")
      .select("id")
      .eq("id", draftEv.id);
    assert.equal((anonDraft || []).length, 0, "Anon must not see draft events");

    const { data: anonPub } = await anon
      .from("events")
      .select("id")
      .eq("id", pubEv.id);
    assert.equal((anonPub || []).length, 1, "Anon must see published event");

    console.log("4. Testing registration capacity, waitlist, duplicate, and closed window...");
    const r1 = await anon.rpc("register_for_event", {
      p_event_id: pubEv.id,
      p_full_name: "First Guest",
      p_email: `first-${suffix}@example.com`,
      p_phone: "9999999999",
      p_attendees: 1,
      p_registrant_type: "self",
      p_participants: [],
      p_answers: {},
      p_consent: true,
    });
    assert.ifError(r1.error);
    assert.equal(r1.data[0].status, "confirmed");

    // Verify seats_taken trigger updated seats_taken to 1
    const { data: afterR1 } = await anon
      .from("events")
      .select("seats_taken")
      .eq("id", pubEv.id)
      .single();
    assert.equal(afterR1.seats_taken, 1, "seats_taken must increment to 1");

    // Duplicate check (case-insensitive email)
    const rDup = await anon.rpc("register_for_event", {
      p_event_id: pubEv.id,
      p_full_name: "First Guest Again",
      p_email: `FIRST-${suffix}@example.com`,
      p_phone: "9999999999",
      p_attendees: 1,
      p_registrant_type: "self",
      p_participants: [],
      p_answers: {},
      p_consent: true,
    });
    assert.ok(
      rDup.error && rDup.error.message.includes("DUPLICATE"),
      "Duplicate email must be rejected"
    );

    // Waitlist check (max_attendees=1 is now taken)
    const r2 = await anon.rpc("register_for_event", {
      p_event_id: pubEv.id,
      p_full_name: "Second Guest",
      p_email: `second-${suffix}@example.com`,
      p_phone: "8888888888",
      p_attendees: 1,
      p_registrant_type: "self",
      p_participants: [],
      p_answers: {},
      p_consent: true,
    });
    assert.ifError(r2.error);
    assert.equal(r2.data[0].status, "waitlisted");

    // Closed window check
    const rClosed = await anon.rpc("register_for_event", {
      p_event_id: closedEv.id,
      p_full_name: "Late Guest",
      p_email: `late-${suffix}@example.com`,
      p_phone: "7777777777",
      p_attendees: 1,
      p_registrant_type: "self",
      p_participants: [],
      p_answers: {},
      p_consent: true,
    });
    assert.ok(
      rClosed.error && rClosed.error.message.includes("REGISTRATION_CLOSED"),
      "Closed registration window must be rejected"
    );

    console.log("5. Testing Storage 'media' bucket RLS (anon blocked, editor allowed)...");
    const rawImg = await fs.readFile(
      path.resolve(process.cwd(), "public/images/placeholders/purpose-sapling.jpg")
    );
    const webpBuf = await sharp(rawImg).resize(400).webp({ quality: 75 }).toBuffer();
    const testPath = `events/smoke-${suffix}.webp`;

    const anonUp = await anon.storage
      .from("media")
      .upload(testPath, webpBuf, { contentType: "image/webp" });
    assert.ok(anonUp.error, "Anon upload to media bucket must be rejected");

    const adminUp = await admin.storage
      .from("media")
      .upload(testPath, webpBuf, { contentType: "image/webp" });
    assert.ifError(adminUp.error);
    createdStoragePaths.push(testPath);

    const { data: imgRow, error: imgDbErr } = await admin
      .from("event_images")
      .insert({
        event_id: pubEv.id,
        storage_path: testPath,
        thumb_path: testPath,
        caption: "Smoke test photo",
        is_published: true,
        show_in_gallery: true,
        is_sample: true,
      })
      .select("id")
      .single();
    if (imgDbErr) throw imgDbErr;

    const { data: anonGallery } = await anon
      .from("event_images")
      .select("id")
      .eq("id", imgRow.id);
    assert.equal(
      (anonGallery || []).length,
      1,
      "Published gallery image must be visible to anon"
    );

    await admin.from("event_images").delete().eq("id", imgRow.id);

    console.log("All database, Storage, RPC, and RLS smoke assertions PASSED.");
  } finally {
    if (createdStoragePaths.length > 0) {
      await admin.storage.from("media").remove(createdStoragePaths);
    }
    if (createdEventIds.length > 0) {
      await admin.from("events").delete().in("id", createdEventIds);
      console.log("Cleaned up temporary smoke test rows and storage files.");
    }
  }
}

main().catch((err) => {
  console.error("Smoke test FAILED:", err);
  process.exit(1);
});
