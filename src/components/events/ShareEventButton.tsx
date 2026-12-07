"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";

export function ShareEventButton({
  title,
  shortDescription,
}: {
  title: string;
  shortDescription?: string;
}) {
  async function handleShare() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (!url) return;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: shortDescription || title,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Event link copied to clipboard.");
    } catch {
      toast.info("Copy the URL from your browser bar to share this event.");
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleShare}>
      <Share2 className="h-4 w-4" />
      <span>Share Event</span>
    </Button>
  );
}
