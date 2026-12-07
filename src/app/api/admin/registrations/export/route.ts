import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { RegistrationWithEvent } from "@/types/database";

function csvCell(val: unknown): string {
  let str = val === null || val === undefined ? "" : String(val);
  // Prevent CSV formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const { supabase } = await requireAdmin();
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("event") || "";
  const status = searchParams.get("status") || "";
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  let query = supabase
    .from("registrations")
    .select("*, event:events(id, title, slug, event_date, max_attendees)")
    .order("created_at", { ascending: false });

  if (eventId && eventId !== "all") {
    query = query.eq("event_id", eventId);
  }
  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let rows = (data || []) as unknown as RegistrationWithEvent[];
  if (q) {
    rows = rows.filter((r) => {
      const hay =
        `${r.full_name} ${r.email} ${r.phone} ${r.reference_code}`.toLowerCase();
      return hay.includes(q);
    });
  }

  // Collect all custom answer keys across exported rows
  const answerKeys = Array.from(
    new Set(rows.flatMap((r) => Object.keys(r.answers || {})))
  );

  const headers = [
    "Reference Code",
    "Event",
    "Event Date",
    "Full Name",
    "Email",
    "Phone",
    "Attendees",
    "Registrant Type",
    "Participants",
    "Status",
    "Registered At",
    "Admin Notes",
    ...answerKeys.map((k) => `Answer: ${k}`),
  ];

  const lines = [headers.map(csvCell).join(",")];

  for (const r of rows) {
    const participantsStr = (r.participants || [])
      .map((p) => (p.age ? `${p.name} (${p.age})` : p.name))
      .join("; ");

    const base = [
      r.reference_code,
      r.event?.title || "",
      r.event?.event_date || "",
      r.full_name,
      r.email,
      r.phone,
      r.attendees_count,
      r.registrant_type,
      participantsStr,
      r.status,
      r.created_at,
      r.admin_notes,
    ];

    const ansCols = answerKeys.map((k) => r.answers?.[k] ?? "");
    lines.push([...base, ...ansCols].map(csvCell).join(","));
  }

  return new NextResponse(lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="registrations-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
