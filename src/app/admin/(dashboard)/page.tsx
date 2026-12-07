import Link from "next/link";
import {
  Calendar,
  FileEdit,
  ImagePlus,
  Plus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { formatEventDate, getTodayIST } from "@/lib/utils/dates";
import type { EventRow, RegistrationWithEvent } from "@/types/database";

export default async function AdminOverviewPage() {
  const { supabase, role } = await requireAdmin();
  const today = getTodayIST();
  const isViewer = role === "viewer";

  const [
    { data: eventsData },
    { count: totalRegistrations },
    { data: recentRegsData },
  ] = await Promise.all([
    supabase
      .from("events")
      .select("id, title, slug, event_date, status, seats_taken, max_attendees, published_at")
      .order("event_date", { ascending: false }),
    supabase.from("registrations").select("*", { count: "exact", head: true }),
    supabase
      .from("registrations")
      .select("*, event:events(id, title, slug, event_date, max_attendees)")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const events = (eventsData || []) as Array<
    Pick<
      EventRow,
      | "id"
      | "title"
      | "slug"
      | "event_date"
      | "status"
      | "seats_taken"
      | "max_attendees"
      | "published_at"
    >
  >;

  const totalEvents = events.length;
  const upcomingEvents = events.filter(
    (e) => e.status === "published" && e.event_date >= today
  ).length;
  const completedEvents = events.filter(
    (e) => e.status === "completed" || (e.status === "published" && e.event_date < today)
  ).length;

  const recentPublished = events
    .filter((e) => e.status === "published" || e.status === "completed")
    .slice(0, 6);

  const recentRegistrations = (recentRegsData ||
    []) as unknown as RegistrationWithEvent[];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-forest-deep">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage events, memories, registrations, and website content in one
            place.
          </p>
        </div>

        {!isViewer ? (
          <div className="flex flex-wrap gap-2.5">
            <ButtonLink href="/admin/events/new" variant="primary" size="md">
              <Plus className="h-4 w-4" />
              <span>Create Event</span>
            </ButtonLink>
          </div>
        ) : null}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Total Events
          </p>
          <p className="mt-2 font-display text-4xl font-semibold text-forest-deep">
            {totalEvents}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Upcoming Published
          </p>
          <p className="mt-2 font-display text-4xl font-semibold text-forest">
            {upcomingEvents}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Completed Events
          </p>
          <p className="mt-2 font-display text-4xl font-semibold text-terracotta-deep">
            {completedEvents}
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Total Registrations
          </p>
          <p className="mt-2 font-display text-4xl font-semibold text-charcoal">
            {totalRegistrations ?? 0}
          </p>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/admin/events/new"
          className="flex items-center gap-3 rounded-2xl border border-sage/45 bg-white p-4 hover:border-forest transition-colors"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-forest">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-forest-deep">
              Create Event
            </p>
            <p className="text-xs text-muted">Draft or publish a gathering</p>
          </div>
        </Link>

        <Link
          href="/admin/gallery"
          className="flex items-center gap-3 rounded-2xl border border-sage/45 bg-white p-4 hover:border-forest transition-colors"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-forest">
            <ImagePlus className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-forest-deep">
              Upload Event Photos
            </p>
            <p className="text-xs text-muted">Add memories to the gallery</p>
          </div>
        </Link>

        <Link
          href="/admin/registrations"
          className="flex items-center gap-3 rounded-2xl border border-sage/45 bg-white p-4 hover:border-forest transition-colors"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-forest">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-forest-deep">
              View Registrations
            </p>
            <p className="text-xs text-muted">Manage attendees &amp; export</p>
          </div>
        </Link>

        <Link
          href="/admin/content"
          className="flex items-center gap-3 rounded-2xl border border-sage/45 bg-white p-4 hover:border-forest transition-colors"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-forest">
            <FileEdit className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-forest-deep">
              Edit Website Content
            </p>
            <p className="text-xs text-muted">Update hero, about &amp; contact</p>
          </div>
        </Link>
      </div>

      {/* Recent Registrations & Recently Published Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-forest-deep">
              Recent Registrations
            </h2>
            <Link
              href="/admin/registrations"
              className="text-xs font-semibold text-forest hover:underline"
            >
              View all
            </Link>
          </div>

          {recentRegistrations.length > 0 ? (
            <div className="divide-y divide-sage/25">
              {recentRegistrations.map((reg) => (
                <div
                  key={reg.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-charcoal truncate">
                      {reg.full_name}{" "}
                      <span className="text-xs text-muted">
                        ({reg.attendees_count})
                      </span>
                    </p>
                    <p className="text-xs text-muted truncate">
                      {reg.event?.title || "Event"} · {reg.reference_code}
                    </p>
                  </div>
                  <Badge
                    tone={
                      reg.status === "confirmed" || reg.status === "attended"
                        ? "sage"
                        : reg.status === "waitlisted"
                        ? "honey"
                        : "neutral"
                    }
                  >
                    {reg.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted py-6 text-center">
              No registrations recorded yet.
            </p>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-forest-deep">
              Recently Published Events
            </h2>
            <Link
              href="/admin/events"
              className="text-xs font-semibold text-forest hover:underline"
            >
              Manage events
            </Link>
          </div>

          {recentPublished.length > 0 ? (
            <div className="divide-y divide-sage/25">
              {recentPublished.map((ev) => (
                <div
                  key={ev.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/events/${ev.id}`}
                      className="text-sm font-medium text-forest-deep hover:underline truncate block"
                    >
                      {ev.title}
                    </Link>
                    <p className="text-xs text-muted">
                      {formatEventDate(ev.event_date)} · {ev.seats_taken}
                      {ev.max_attendees ? ` / ${ev.max_attendees}` : ""} seats
                    </p>
                  </div>
                  <Badge tone={ev.status === "completed" ? "neutral" : "sage"}>
                    {ev.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted py-6 text-center">
              No published events yet.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
