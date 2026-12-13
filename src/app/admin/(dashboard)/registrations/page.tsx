import { RegistrationsClient } from "@/components/admin/RegistrationsClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { EventRow, RegistrationWithEvent } from "@/types/database";
import { fetchAllRows } from "@/lib/utils/pagination";

export default async function AdminRegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const sp = await searchParams;
  const { supabase, role } = await requireAdmin();

  const [{ data: regsData }, { data: eventsData }] = await Promise.all([
    fetchAllRows((from, to) => supabase
      .from("registrations")
      .select("*, event:events(id, title, slug, event_date, max_attendees)")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to)),
    supabase
      .from("events")
      .select("id, title, max_attendees, seats_taken")
      .order("event_date", { ascending: false }),
  ]);

  return (
    <RegistrationsClient
      initialRegistrations={
        (regsData || []) as unknown as RegistrationWithEvent[]
      }
      events={
        (eventsData || []) as Array<
          Pick<EventRow, "id" | "title" | "max_attendees" | "seats_taken">
        >
      }
      initialEventFilter={sp.event || "all"}
      disabled={role === "viewer"}
    />
  );
}
