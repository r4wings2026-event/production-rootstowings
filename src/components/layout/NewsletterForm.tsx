"use client";

import * as React from "react";
import { toast } from "sonner";
import { subscribeNewsletter } from "@/server/actions/public";
import { Button } from "@/components/ui/Button";

export function NewsletterForm() {
  const [email, setEmail] = React.useState("");
  const [pending, setPending] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) return;
    setPending(true);
    try {
      const fd = new FormData(e.currentTarget);
      const res = await subscribeNewsletter(null, fd);
      if (res.ok) {
        toast.success(res.message);
        setEmail("");
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-2.5">
      <label htmlFor="footer-newsletter-email" className="sr-only">
        Email address
      </label>
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <input
        id="footer-newsletter-email"
        name="email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        className="h-11 flex-1 rounded-full border border-ivory/25 bg-white/10 px-4 text-sm text-ivory placeholder:text-ivory/60 focus:border-ivory focus:bg-white/15 focus:outline-none"
      />
      <Button
        type="submit"
        variant="terracotta"
        size="md"
        loading={pending}
        className="shrink-0"
      >
        Subscribe
      </Button>
    </form>
  );
}
