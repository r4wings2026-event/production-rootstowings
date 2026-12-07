import { createClient } from "@supabase/supabase-js";

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const val = argv[i + 1];
      if (!val || val.startsWith("--")) {
        out[key] = true;
      } else {
        out[key] = val;
        i += 1;
      }
    }
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const email = String(args.email || "").trim().toLowerCase();
  const password = String(args.password || "");
  const fullName = String(args.name || "Club Administrator").trim();
  const role = String(args.role || "owner").trim();

  if (!email || !password || password.length < 8) {
    console.error(
      'Usage: npm run admin:create -- --email admin@example.com --password "StrongPassword123!" --name "Your Name" --role owner'
    );
    process.exit(1);
  }

  if (!["owner", "editor", "viewer"].includes(role)) {
    console.error("Role must be one of: owner, editor, viewer");
    process.exit(1);
  }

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

  // Check if auth user already exists
  let userId = null;
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (listErr) {
    throw listErr;
  }

  const existing = listData.users.find(
    (u) => (u.email || "").toLowerCase() === email
  );

  if (existing) {
    userId = existing.id;
    const { error: updateErr } = await supabase.auth.admin.updateUserById(
      userId,
      {
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      }
    );
    if (updateErr) throw updateErr;
    console.log(`Updated existing Auth user: ${email} (${userId})`);
  } else {
    const { data: created, error: createErr } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });
    if (createErr || !created.user) {
      throw createErr || new Error("Failed to create user");
    }
    userId = created.user.id;
    console.log(`Created Auth user: ${email} (${userId})`);
  }

  const { error: upsertErr } = await supabase.from("admin_users").upsert(
    {
      id: userId,
      email,
      full_name: fullName,
      role,
    },
    { onConflict: "id" }
  );

  if (upsertErr) {
    throw upsertErr;
  }

  console.log(`Admin record ready in public.admin_users (${role}).`);
}

main().catch((err) => {
  console.error("Failed creating admin:", err.message || err);
  process.exit(1);
});
