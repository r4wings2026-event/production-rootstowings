"use client";

import * as React from "react";
import { Download, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { Select, Textarea } from "@/components/ui/FormInputs";
import {
  bulkUpdateRegistrationStatus,
  deleteRegistration,
  updateRegistrationNotes,
  updateRegistrationStatus,
} from "@/server/actions/registrations";
import type {
  EventRow,
  RegistrationStatus,
  RegistrationWithEvent,
} from "@/types/database";

const STATUS_TONE: Record<RegistrationStatus, BadgeTone> = {
  confirmed: "sage",
  attended: "forest",
  waitlisted: "honey",
  cancelled: "neutral",
};

export function RegistrationsClient({
  initialRegistrations,
  events,
  initialEventFilter = "all",
  disabled,
}: {
  initialRegistrations: RegistrationWithEvent[];
  events: Array<
    Pick<EventRow, "id" | "title" | "max_attendees" | "seats_taken">
  >;
  initialEventFilter?: string;
  disabled?: boolean;
}) {
  const [rows, setRows] = React.useState(initialRegistrations);
  const [q, setQ] = React.useState("");
  const [eventFilter, setEventFilter] = React.useState(initialEventFilter);
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const [activeRow, setActiveRow] =
    React.useState<RegistrationWithEvent | null>(null);
  const [notesDraft, setNotesDraft] = React.useState("");
  const [deleteTarget, setDeleteTarget] =
    React.useState<RegistrationWithEvent | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const filtered = React.useMemo(() => {
    return rows.filter((r) => {
      if (eventFilter !== "all" && r.event_id !== eventFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (q.trim()) {
        const term = q.trim().toLowerCase();
        const hay =
          `${r.full_name} ${r.email} ${r.phone} ${r.reference_code}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [rows, q, eventFilter, statusFilter]);

  const activeEventSummary = React.useMemo(() => {
    if (eventFilter === "all") return null;
    const ev = events.find((e) => e.id === eventFilter);
    if (!ev) return null;
    const waitlisted = rows
      .filter((r) => r.event_id === ev.id && r.status === "waitlisted")
      .reduce((acc, r) => acc + r.attendees_count, 0);
    return { ...ev, waitlisted };
  }, [eventFilter, events, rows]);

  async function handleStatusChange(id: string, status: RegistrationStatus) {
    const res = await updateRegistrationStatus(id, status);
    if (res.ok) {
      setRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      if (activeRow?.id === id) {
        setActiveRow({ ...activeRow, status });
      }
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  async function handleBulk(status: RegistrationStatus) {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    const res = await bulkUpdateRegistrationStatus(ids, status);
    if (res.ok) {
      setRows((prev) =>
        prev.map((r) => (selectedIds.has(r.id) ? { ...r, status } : r))
      );
      setSelectedIds(new Set());
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  async function saveNotes() {
    if (!activeRow) return;
    const res = await updateRegistrationNotes(activeRow.id, notesDraft);
    if (res.ok) {
      setRows((prev) =>
        prev.map((r) =>
          r.id === activeRow.id ? { ...r, admin_notes: notesDraft } : r
        )
      );
      setActiveRow({ ...activeRow, admin_notes: notesDraft });
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteRegistration(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setRows((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      if (activeRow?.id === deleteTarget.id) setActiveRow(null);
      setDeleteTarget(null);
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  const exportUrl = `/api/admin/registrations/export?event=${encodeURIComponent(
    eventFilter
  )}&status=${encodeURIComponent(statusFilter)}&q=${encodeURIComponent(q)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-forest-deep">
            Registrations
          </h1>
          <p className="mt-1 text-sm text-muted">
            View attendee details, manage attendance status, and export CSV
            rosters.
          </p>
        </div>

        <a
          href={exportUrl}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-forest/35 bg-white px-5 text-sm font-medium text-forest hover:bg-paper transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </a>
      </div>

      {/* Filters */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, email, phone, or reference code..."
              className="w-full h-10 rounded-xl border border-sage/55 bg-white pl-10 pr-3.5 text-sm focus:border-forest focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <Select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
            >
              <option value="all">All Events</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.seats_taken}
                  {ev.max_attendees ? `/${ev.max_attendees}` : ""})
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="attended">Attended</option>
              <option value="waitlisted">Waitlisted</option>
              <option value="cancelled">Cancelled</option>
            </Select>
          </div>
        </div>

        {activeEventSummary ? (
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted pt-1">
            <span>
              <strong className="text-forest-deep">
                {activeEventSummary.seats_taken}
              </strong>
              {activeEventSummary.max_attendees
                ? ` / ${activeEventSummary.max_attendees}`
                : ""}{" "}
              confirmed/attended seats
            </span>
            <span>
              <strong className="text-terracotta-deep">
                {activeEventSummary.waitlisted}
              </strong>{" "}
              waitlisted
            </span>
          </div>
        ) : null}

        {!disabled && selectedIds.size > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-sage/25">
            <span className="text-xs font-medium text-muted mr-2">
              {selectedIds.size} selected:
            </span>
            <Button size="sm" onClick={() => handleBulk("confirmed")}>
              Mark Confirmed
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleBulk("attended")}
            >
              Mark Attended
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulk("waitlisted")}
            >
              Waitlist
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulk("cancelled")}
            >
              Cancel
            </Button>
          </div>
        ) : null}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card
          className={
            activeRow
              ? "lg:col-span-7 overflow-hidden"
              : "lg:col-span-12 overflow-hidden"
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-paper/80 border-b border-sage/35 text-xs font-semibold uppercase tracking-wider text-muted">
                <tr>
                  {!disabled ? <th className="px-4 py-3.5 w-10" /> : null}
                  <th className="px-4 py-3.5">Attendee</th>
                  <th className="px-4 py-3.5">Event</th>
                  <th className="px-4 py-3.5">Seats</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage/25">
                {filtered.length > 0 ? (
                  filtered.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => {
                        setActiveRow(r);
                        setNotesDraft(r.admin_notes || "");
                      }}
                      className="hover:bg-paper/45 cursor-pointer"
                    >
                      {!disabled ? (
                        <td
                          className="px-4 py-3.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={selectedIds.has(r.id)}
                            onChange={() =>
                              setSelectedIds((prev) => {
                                const next = new Set(prev);
                                if (next.has(r.id)) next.delete(r.id);
                                else next.add(r.id);
                                return next;
                              })
                            }
                            aria-label={`Select ${r.full_name}`}
                            className="h-4 w-4 rounded border-sage text-forest"
                          />
                        </td>
                      ) : null}
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-forest-deep">
                          {r.full_name}
                        </p>
                        <p className="text-xs text-muted">{r.email}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-charcoal">
                        {r.event?.title || "—"}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums">
                        {r.attendees_count}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone={STATUS_TONE[r.status]}>{r.status}</Badge>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-muted">
                        {r.reference_code}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-sm text-muted"
                    >
                      No registrations found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {activeRow ? (
          <Card className="lg:col-span-5 p-6 space-y-5 lg:sticky lg:top-20">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-muted">
                  Ref: {activeRow.reference_code}
                </p>
                <h2 className="font-display text-xl font-semibold text-forest-deep">
                  {activeRow.full_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveRow(null)}
                aria-label="Close detail panel"
                className="rounded-full p-1.5 text-muted hover:bg-paper cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-sm">
              <p>
                <span className="text-muted">Email:</span> {activeRow.email}
              </p>
              <p>
                <span className="text-muted">Phone:</span> {activeRow.phone}
              </p>
              <p>
                <span className="text-muted">Event:</span>{" "}
                {activeRow.event?.title}
              </p>
              <p>
                <span className="text-muted">Attendees:</span>{" "}
                {activeRow.attendees_count} ({activeRow.registrant_type})
              </p>
              <p>
                <span className="text-muted">Registered:</span>{" "}
                {new Date(activeRow.created_at).toLocaleString("en-IN")}
              </p>
            </div>

            {activeRow.participants?.length > 0 ? (
              <div className="rounded-xl bg-paper/65 p-3.5 space-y-1.5 text-xs">
                <p className="font-semibold text-forest-deep">Participants</p>
                {activeRow.participants.map((p, i) => (
                  <p key={i}>
                    {p.name}
                    {p.age ? ` (Age: ${p.age})` : ""}
                  </p>
                ))}
              </div>
            ) : null}

            {Object.keys(activeRow.answers || {}).length > 0 ? (
              <div className="rounded-xl bg-paper/65 p-3.5 space-y-1.5 text-xs">
                <p className="font-semibold text-forest-deep">
                  Custom Answers
                </p>
                {Object.entries(activeRow.answers).map(([k, v]) => (
                  <p key={k}>
                    <span className="text-muted">{k}:</span> {String(v)}
                  </p>
                ))}
              </div>
            ) : null}

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Attendance Status
              </label>
              <Select
                disabled={disabled}
                value={activeRow.status}
                onChange={(e) =>
                  handleStatusChange(
                    activeRow.id,
                    e.target.value as RegistrationStatus
                  )
                }
              >
                <option value="confirmed">Confirmed</option>
                <option value="attended">Attended</option>
                <option value="waitlisted">Waitlisted</option>
                <option value="cancelled">Cancelled</option>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Admin Notes
              </label>
              <Textarea
                rows={3}
                disabled={disabled}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
              />
              {!disabled ? (
                <div className="flex items-center justify-between pt-1">
                  <Button size="sm" variant="primary" onClick={saveNotes}>
                    Save Notes
                  </Button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(activeRow)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              ) : null}
            </div>
          </Card>
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Registration"
        message={`Permanently delete registration ${deleteTarget?.reference_code} for ${deleteTarget?.full_name}?`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
