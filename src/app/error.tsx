"use client";

import { Button } from "@/components/ui/Button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-20 text-center bg-ivory">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
        Something went wrong
      </p>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-forest-deep">
        We Hit an Unexpected Bump
      </h1>
      <p className="mt-3 text-base text-muted max-w-md">
        Please try refreshing this view. If the issue persists, let our team
        know.
      </p>
      <Button variant="primary" size="md" className="mt-6" onClick={reset}>
        Try Again
      </Button>
    </div>
  );
}
