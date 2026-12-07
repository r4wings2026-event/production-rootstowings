import { TestimonialsClient } from "@/components/admin/TestimonialsClient";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import type { EventRow, TestimonialRow } from "@/types/database";

export default async function AdminTestimonialsPage() {
  const { supabase, role } = await requireAdmin();
  const [{ data: items }, { data: events }] = await Promise.all([
    supabase
      .from("testimonials")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("events")
      .select("id, title")
      .order("event_date", { ascending: false }),
  ]);

  return (
    <TestimonialsClient
      initialItems={(items || []) as TestimonialRow[]}
      events={(events || []) as Array<Pick<EventRow, "id" | "title">>}
      disabled={role === "viewer"}
    />
  );
}
