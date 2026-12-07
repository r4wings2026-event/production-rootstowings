"use client";

import * as React from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import type { EventWithCategory } from "@/types/database";

export function RegistrationDialog({
  event,
  open,
  onClose,
}: {
  event: EventWithCategory;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Register for ${event.title}`}
      description="Registration form is being finalized in Stage 5."
    >
      <p className="text-sm text-muted">
        Event registration will be wired to the transactional Supabase RPC in
        Stage 5.
      </p>
      <div className="mt-6 flex justify-end">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
    </Dialog>
  );
}
