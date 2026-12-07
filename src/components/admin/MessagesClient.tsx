"use client";

import * as React from "react";
import { Check, MailOpen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { deleteMessage, toggleMessageRead } from "@/server/actions/cms";
import type { ContactMessageRow } from "@/types/database";

export function MessagesClient({
  initialMessages,
  disabled,
}: {
  initialMessages: ContactMessageRow[];
  disabled?: boolean;
}) {
  const [messages, setMessages] = React.useState(initialMessages);
  const [deleteTarget, setDeleteTarget] =
    React.useState<ContactMessageRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  async function handleToggle(msg: ContactMessageRow) {
    const next = !msg.is_read;
    const res = await toggleMessageRead(msg.id, next);
    if (res.ok) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: next } : m))
      );
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteMessage(deleteTarget.id);
    setDeleting(false);
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-forest-deep">
          Contact Messages
        </h1>
        <p className="mt-1 text-sm text-muted">
          Inquiries and notes submitted through the public Contact page.
        </p>
      </div>

      {messages.length > 0 ? (
        <div className="space-y-4">
          {messages.map((m) => (
            <Card key={m.id} className="p-6 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Badge tone={m.is_read ? "neutral" : "terracotta"}>
                    {m.is_read ? "Read" : "Unread"}
                  </Badge>
                  <h2 className="font-display text-lg font-semibold text-forest-deep">
                    {m.subject || "General Inquiry"}
                  </h2>
                </div>
                <span className="text-xs text-muted">
                  {new Date(m.created_at).toLocaleString("en-IN")}
                </span>
              </div>

              <p className="text-sm text-charcoal leading-relaxed whitespace-pre-wrap">
                {m.message}
              </p>

              <div className="pt-3 border-t border-sage/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-muted">
                <div>
                  <span className="font-semibold text-charcoal">{m.name}</span>{" "}
                  ·{" "}
                  <a
                    href={`mailto:${m.email}`}
                    className="text-forest hover:underline"
                  >
                    {m.email}
                  </a>
                  {m.phone ? ` · ${m.phone}` : ""}
                </div>
                {!disabled ? (
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleToggle(m)}
                    >
                      {m.is_read ? (
                        <>
                          <MailOpen className="h-3.5 w-3.5" />
                          <span>Mark Unread</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Mark Read</span>
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-700"
                      onClick={() => setDeleteTarget(m)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center text-sm text-muted">
          No contact messages yet.
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Message"
        message={`Delete message from ${deleteTarget?.name}?`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
