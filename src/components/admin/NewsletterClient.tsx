"use client";

import * as React from "react";
import { Download, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { deleteSubscriber } from "@/server/actions/cms";
import type { NewsletterSubscriberRow } from "@/types/database";

export function NewsletterClient({
  initialSubscribers,
  disabled,
}: {
  initialSubscribers: NewsletterSubscriberRow[];
  disabled?: boolean;
}) {
  const [items, setItems] = React.useState(initialSubscribers);
  const [deleteTarget, setDeleteTarget] =
    React.useState<NewsletterSubscriberRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  function exportCsv() {
    const lines = ["Email,Source,Subscribed At"];
    for (const s of items) {
      const safeEmail = /^[=+\-@\t\r]/.test(s.email) ? `'${s.email}` : s.email;
      lines.push(
        `"${safeEmail.replace(/"/g, '""')}","${s.source}","${s.created_at}"`
      );
    }
    const blob = new Blob([lines.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `newsletter-subscribers-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteSubscriber(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setItems((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-forest-deep">
            Newsletter Subscribers
          </h1>
          <p className="mt-1 text-sm text-muted">
            {items.length} subscriber(s) signed up for Roots to Wings updates.
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv} disabled={items.length === 0}>
          <Download className="h-4 w-4" />
          <span>Export CSV</span>
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper/80 border-b border-sage/35 text-xs font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Source</th>
                <th className="px-5 py-3.5">Subscribed</th>
                {!disabled ? <th className="px-5 py-3.5 text-right">Action</th> : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-sage/25">
              {items.length > 0 ? (
                items.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3.5 font-medium text-charcoal">
                      {s.email}
                    </td>
                    <td className="px-5 py-3.5 text-muted">{s.source}</td>
                    <td className="px-5 py-3.5 text-muted">
                      {new Date(s.created_at).toLocaleDateString("en-IN")}
                    </td>
                    {!disabled ? (
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(s)}
                          aria-label="Remove subscriber"
                          className="rounded-lg p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    ) : null}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-sm text-muted"
                  >
                    No subscribers yet.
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
        title="Remove Subscriber"
        message={`Remove ${deleteTarget?.email} from the newsletter list?`}
        confirmLabel="Remove"
        loading={deleting}
      />
    </div>
  );
}
