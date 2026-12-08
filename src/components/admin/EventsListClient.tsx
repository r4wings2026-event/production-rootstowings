"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { Select } from "@/components/ui/FormInputs";
import { formatEventDate } from "@/lib/utils/dates";
import { deleteEvent, duplicateEvent } from "@/server/actions/events";
import type { EventCategoryRow, EventWithCategory } from "@/types/database";

function getAdminStatusBadge(ev: EventWithCategory): {
  label: string;
  tone: BadgeTone;
} {
  if (ev.status === "completed") return { label: "Completed", tone: "neutral" };
  if (ev.status === "published") {
    if (ev.publish_at && Date.parse(ev.publish_at) > Date.now()) {
      return { label: "Scheduled", tone: "honey" };
    }
    return { label: "Published", tone: "sage" };
  }
  return { label: "Draft", tone: "outline" };
}

export function EventsListClient({
  initialEvents,
  categories,
  disabled,
}: {
  initialEvents: EventWithCategory[];
  categories: EventCategoryRow[];
  disabled?: boolean;
}) {
  const router = useRouter();
  const [events, setEvents] = React.useState(initialEvents);
  const [q, setQ] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [catFilter, setCatFilter] = React.useState("all");
  const [deleteTarget, setDeleteTarget] = React.useState<EventWithCategory | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);

  const filtered = React.useMemo(() => {
    return events.filter((ev) => {
      if (statusFilter !== "all" && ev.status !== statusFilter) return false;
      if (catFilter !== "all" && ev.category_id !== catFilter) return false;
      if (q.trim()) {
        const term = q.trim().toLowerCase();
        const hay = `${ev.title} ${ev.venue} ${ev.location}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [events, q, statusFilter, catFilter]);

  async function handleDuplicate(id: string) {
    const res = await duplicateEvent(id);
    if (res.ok) {
      toast.success(res.message);
      router.refresh();
      if (res.id) router.push(`/admin/events/${res.id}`);
    } else {
      toast.error(res.message);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteEvent(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
      toast.success(res.message);
      setDeleteTarget(null);
      router.refresh();
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-forest-deep">
            Events
          </h1>
          <p className="mt-1 text-sm text-muted">
            Create, schedule, publish, and manage community gatherings.
          </p>
        </div>

        {!disabled ? (
          <ButtonLink href="/admin/events/new" variant="primary" size="md">
            <Plus className="h-4 w-4" />
            <span>Create Event</span>
          </ButtonLink>
        ) : null}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search events by title or venue..."
              className="w-full h-10 rounded-xl border border-sage/55 bg-white pl-10 pr-3.5 text-sm focus:border-forest focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="completed">Completed</option>
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper/80 border-b border-sage/35 text-xs font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3.5">Event</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5 hidden xl:table-cell">Category</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Seats</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/25">
              {filtered.length > 0 ? (
                filtered.map((ev) => {
                  const badge = getAdminStatusBadge(ev);
                  return (
                    <tr key={ev.id} className="hover:bg-paper/35">
                      <td className="px-4 py-3.5 max-w-[260px]">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/events/${ev.id}`}
                            className="font-semibold text-forest-deep hover:underline truncate"
                          >
                            {ev.title}
                          </Link>
                          {ev.is_sample ? (
                            <Badge tone="honey" className="shrink-0">
                              Sample
                            </Badge>
                          ) : null}
                        </div>
                        <p className="text-xs text-muted mt-0.5 truncate">
                          {ev.venue || ev.location || "No venue set"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-charcoal">
                        {formatEventDate(ev.event_date)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-charcoal hidden xl:table-cell">
                        {ev.category?.name || "—"}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap tabular-nums text-charcoal">
                        {ev.seats_taken}
                        {ev.max_attendees ? ` / ${ev.max_attendees}` : ""}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-0.5">
                          <Link
                            href={`/admin/events/${ev.id}`}
                            title="Edit"
                            className="rounded-lg p-2 text-forest hover:bg-paper"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/admin/events/${ev.id}/preview`}
                            title="Preview"
                            className="rounded-lg p-2 text-charcoal hover:bg-paper"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          {ev.status !== "draft" ? (
                            <Link
                              href={`/events/${ev.slug}`}
                              target="_blank"
                              title="View public page"
                              className="rounded-lg p-2 text-charcoal hover:bg-paper"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          ) : null}
                          <Link
                            href={`/admin/registrations?event=${ev.id}`}
                            title="View registrations"
                            className="rounded-lg p-2 text-charcoal hover:bg-paper"
                          >
                            <Users className="h-4 w-4" />
                          </Link>
                          {!disabled ? (
                            <>
                              <button
                                type="button"
                                title="Duplicate"
                                onClick={() => handleDuplicate(ev.id)}
                                className="rounded-lg p-2 text-charcoal hover:bg-paper cursor-pointer"
                              >
                                <Copy className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                title="Delete"
                                onClick={() => setDeleteTarget(ev)}
                                className="rounded-lg p-2 text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-muted"
                  >
                    No events match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Event"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? Existing registrations for this event will also be removed.`}
        confirmLabel="Delete Event"
        loading={deleting}
      />
    </div>
  );
}
