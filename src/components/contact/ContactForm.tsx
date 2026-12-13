"use client";

import * as React from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input, Textarea } from "@/components/ui/FormInputs";
import { submitContactMessage } from "@/server/actions/public";

export function ContactForm() {
  const [pending, setPending] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>(
    {}
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setPending(true);
    setFieldErrors({});
    try {
      const fd = new FormData(form);
      const res = await submitContactMessage(null, fd);
      if (res.ok) {
        toast.success(res.message);
        setSubmitted(true);
        form.reset();
      } else {
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
        toast.error(res.message);
      }
    } catch {
      toast.error("Could not send your message right now. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-sage/45 bg-paper/75 p-8 sm:p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-forest">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="mt-4 font-display text-2xl font-semibold text-forest-deep">
          Message Received
        </h3>
        <p className="mt-2 text-sm text-muted max-w-md mx-auto leading-relaxed">
          Thank you for writing to Roots to Wings Club. One of our community
          organizers will reply to you soon.
        </p>
        <Button
          variant="outline"
          size="md"
          className="mt-6"
          onClick={() => setSubmitted(false)}
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field
          label="Full Name"
          htmlFor="contact-name"
          required
          error={fieldErrors.name?.[0]}
        >
          <Input
            id="contact-name"
            name="name"
            required
            placeholder="Your full name"
          />
        </Field>
        <Field
          label="Email Address"
          htmlFor="contact-email"
          required
          error={fieldErrors.email?.[0]}
        >
          <Input
            id="contact-email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field
          label="Phone Number (Optional)"
          htmlFor="contact-phone"
          error={fieldErrors.phone?.[0]}
        >
          <Input
            id="contact-phone"
            name="phone"
            type="tel"
            placeholder="+91 ..."
          />
        </Field>
        <Field
          label="Subject (Optional)"
          htmlFor="contact-subject"
          error={fieldErrors.subject?.[0]}
        >
          <Input
            id="contact-subject"
            name="subject"
            placeholder="Event question, collaboration, or feedback"
          />
        </Field>
      </div>

      <Field
        label="Message"
        htmlFor="contact-message"
        required
        error={fieldErrors.message?.[0]}
      >
        <Textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder="Tell us how we can help or how you would love to participate..."
        />
      </Field>

      <Button type="submit" variant="primary" size="lg" loading={pending}>
        Send Message
      </Button>
    </form>
  );
}
