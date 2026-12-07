import fs from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const { Client } = pg;

const dbUrl = process.env.SUPABASE_DB_URL;
if (!dbUrl) {
  console.error(
    "Missing SUPABASE_DB_URL in environment (.env.local). Copy the Postgres connection string from Supabase Project Settings -> Database."
  );
  process.exit(1);
}

const MIGRATIONS_DIR = path.resolve(process.cwd(), "supabase", "migrations");

async function main() {
  const client = new Client({
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false },
  });

  await client.connect();

  try {
    await client.query(`
      create table if not exists public._migrations (
        name text primary key,
        applied_at timestamptz not null default now()
      );
    `);

    const files = (await fs.readdir(MIGRATIONS_DIR))
      .filter((f) => f.endsWith(".sql"))
      .sort();

    const { rows: appliedRows } = await client.query(
      "select name from public._migrations"
    );
    const applied = new Set(appliedRows.map((r) => r.name));

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`Skipping already applied migration: ${file}`);
        continue;
      }

      const sql = await fs.readFile(path.join(MIGRATIONS_DIR, file), "utf8");
      console.log(`Applying migration: ${file}...`);

      await client.query("begin");
      try {
        await client.query(sql);
        await client.query("insert into public._migrations (name) values ($1)", [
          file,
        ]);
        await client.query("commit");
        console.log(`Applied ${file}`);
      } catch (err) {
        await client.query("rollback");
        console.error(`Failed applying ${file}:`, err.message);
        throw err;
      }
    }

    console.log("All migrations up to date.");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
