"use client";

import * as React from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Input, Select, Textarea } from "@/components/ui/FormInputs";
import { formatEventDate } from "@/lib/utils/dates";
import { buildRegistrationSchema } from "@/lib/validation/schemas";
import {
  registerForEvent,
  type RegistrationConfirmation,
} from "@/server/actions/public";
import type { EventWithCategory, ParticipantDetail } from "@/types/database";

interface FormValues {
  full_name: string;
  email: string;
  phone: string;
  attendees_count: number;
  registrant_type: "self" | "guardian";
  participants: ParticipantDetail[];
  answers: Record<string, string | boolean>;
  consent: boolean;
  website: string;
}

export function RegistrationDialog({
  event,
  open,
  onClose,
}: {
  event: EventWithCategory;
  open: boolean;
  onClose: () => void;
}) {
  const [confirmation, setConfirmation] =
    React.useState<RegistrationConfirmation | null>(null);
  const [serverError, setServerError] = React.useState<string>("");

  const remaining =
    event.max_attendees !== null
      ? Math.max(0, event.max_attendees - event.seats_taken)
      : null;

  const maxAllowedAttendees =
    !event.allow_waitlist && remaining !== null
      ? Math.max(1, remaining)
      : 20;

  const questions = React.useMemo(
    () => event.registration_questions || [],
    [event.registration_questions]
  );

  const defaultAnswers = React.useMemo(() => {
    const out: Record<string, string | boolean> = {};
    for (const q of questions) {
      out[q.id] = q.type === "checkbox" ? false : "";
    }
    return out;
  }, [questions]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      attendees_count: 1,
      registrant_type: event.is_child_event ? "guardian" : "self",
      participants: [{ name: "", age: "" }],
      answers: defaultAnswers,
      consent: false,
      website: "",
    },
  });

  const watchedCount = useWatch({ control, name: "attendees_count" });
  const attendeesCount = Number(watchedCount || 1);
  const registrantType = useWatch({ control, name: "registrant_type" });
  const showParticipants = event.is_child_event || registrantType === "guardian";

  function handleClose() {
    if (confirmation) {
      setConfirmation(null);
      reset();
    }
    setServerError("");
    onClose();
  }

  async function onSubmit(values: FormValues) {
    setServerError("");
    const schema = buildRegistrationSchema(questions, {
      isChildEvent: event.is_child_event,
      maxAllowedAttendees,
    });

    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setServerError(
        parsed.error.issues[0]?.message ||
          "Please fill in all required fields correctly."
      );
      return;
    }

    const res = await registerForEvent(event.id, parsed.data);
    if (!res.ok || !res.data) {
      setServerError(res.message);
      toast.error(res.message);
      return;
    }

    setConfirmation(res.data);
    toast.success(res.message);
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={confirmation ? "Registration Status" : `Register for ${event.title}`}
      description={
        confirmation
          ? undefined
          : `${formatEventDate(event.event_date)}${
              event.venue ? ` · ${event.venue}` : ""
            }`
      }
      maxWidth="max-w-xl"
    >
      {confirmation ? (
        <div className="rounded-2xl border border-sage/45 bg-paper/70 p-6 sm:p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-forest">
            {confirmation.status === "waitlisted" ? (
              <Clock className="h-7 w-7 text-terracotta-deep" />
            ) : (
              <CheckCircle2 className="h-7 w-7" />
            )}
          </div>
          <h3 className="mt-4 font-display text-2xl font-semibold text-forest-deep">
            {confirmation.status === "waitlisted"
              ? "You Are on the Waitlist"
              : "Spot Confirmed!"}
          </h3>
          <p className="mt-2 text-sm text-muted leading-relaxed">
            {confirmation.status === "waitlisted"
              ? "This gathering is currently full, so we placed you on the priority waitlist. Our team will reach out if a seat opens."
              : "We are delighted to welcome you. Please save your reference code below."}
          </p>

          <div className="mt-6 inline-block rounded-2xl border border-sage/50 bg-white px-6 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Reference Code
            </p>
            <p className="mt-1 font-mono text-xl font-bold tracking-widest text-forest-deep">
              {confirmation.referenceCode}
            </p>
          </div>

          <div className="mt-7">
            <Button variant="primary" size="md" onClick={handleClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Honeypot */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
            {...register("website")}
          />

          {serverError ? (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {serverError}
            </div>
          ) : null}

          {event.is_child_event ? (
            <Field label="Who is registering?" htmlFor="reg-type" required>
              <Select
                id="reg-type"
                value={registrantType}
                onChange={(e) =>
                  setValue(
                    "registrant_type",
                    e.target.value as "self" | "guardian"
                  )
                }
              >
                <option value="guardian">
                  Parent or Guardian registering for child(ren)
                </option>
                <option value="self">Adult attendee</option>
              </Select>
            </Field>
          ) : null}

          <Field
            label={
              registrantType === "guardian"
                ? "Parent / Guardian Full Name"
                : "Full Name"
            }
            htmlFor="reg-fullname"
            required
          >
            <Input
              id="reg-fullname"
              required
              placeholder="Your full name"
              {...register("full_name")}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Email Address" htmlFor="reg-email" required>
              <Input
                id="reg-email"
                type="email"
                required
                placeholder="you@example.com"
                {...register("email")}
              />
            </Field>

            <Field label="Phone Number" htmlFor="reg-phone" required>
              <Input
                id="reg-phone"
                type="tel"
                required
                placeholder="+91 ..."
                {...register("phone")}
              />
            </Field>
          </div>

          <Field
            label={
              event.is_child_event
                ? "Number of Participating Children / Attendees"
                : "Number of Attendees"
            }
            htmlFor="reg-count"
            help={
              remaining !== null && !event.allow_waitlist
                ? `Up to ${maxAllowedAttendees} spot(s) available`
                : "Up to 20 attendees per registration"
            }
            required
          >
            <Input
              id="reg-count"
              type="number"
              min={1}
              max={maxAllowedAttendees}
              required
              {...register("attendees_count", { valueAsNumber: true })}
            />
          </Field>

          {showParticipants ? (
            <div className="rounded-2xl border border-sage/40 bg-paper/65 p-4 space-y-3">
              <p className="text-sm font-semibold text-forest-deep">
                Participant Details
              </p>
              {Array.from({
                length: Math.min(20, Math.max(1, attendeesCount)),
              }).map((_, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`part-name-${idx}`}
                      className="sr-only"
                    >
                      Participant {idx + 1} name
                    </label>
                    <Input
                      id={`part-name-${idx}`}
                      required
                      placeholder={`Child / Participant ${idx + 1} name *`}
                      {...register(`participants.${idx}.name`)}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`part-age-${idx}`}
                      className="sr-only"
                    >
                      Participant {idx + 1} age
                    </label>
                    <Input
                      id={`part-age-${idx}`}
                      placeholder="Age (optional)"
                      {...register(`participants.${idx}.age`)}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {questions.length > 0 ? (
            <div className="space-y-4 pt-2 border-t border-sage/30">
              {questions.map((q) => (
                <Field
                  key={q.id}
                  label={q.label}
                  htmlFor={`q-${q.id}`}
                  required={q.required}
                  help={q.help}
                >
                  {q.type === "textarea" ? (
                    <Textarea
                      id={`q-${q.id}`}
                      rows={3}
                      required={q.required}
                      {...register(`answers.${q.id}`)}
                    />
                  ) : q.type === "select" ? (
                    <Select
                      id={`q-${q.id}`}
                      required={q.required}
                      {...register(`answers.${q.id}`)}
                    >
                      <option value="">Select an option...</option>
                      {(q.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  ) : q.type === "checkbox" ? (
                    <label className="inline-flex items-center gap-2.5 text-sm text-charcoal cursor-pointer">
                      <input
                        id={`q-${q.id}`}
                        type="checkbox"
                        className="h-4 w-4 rounded border-sage text-forest focus:ring-forest"
                        {...register(`answers.${q.id}`)}
                      />
                      <span>Yes</span>
                    </label>
                  ) : (
                    <Input
                      id={`q-${q.id}`}
                      type={q.type === "number" ? "number" : "text"}
                      required={q.required}
                      {...register(`answers.${q.id}`)}
                    />
                  )}
                </Field>
              ))}
            </div>
          ) : null}

          <label className="flex items-start gap-3 text-xs sm:text-sm text-charcoal pt-2 cursor-pointer">
            <input
              type="checkbox"
              required
              className="mt-0.5 h-4 w-4 rounded border-sage text-forest focus:ring-forest shrink-0"
              {...register("consent")}
            />
            <span>
              I agree to the{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="font-medium text-forest underline underline-offset-2 hover:text-terracotta-deep"
              >
                Privacy Policy
              </Link>{" "}
              and consent to Roots to Wings Club using these details solely to
              coordinate this event.
            </span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="terracotta"
              size="lg"
              loading={isSubmitting}
            >
              {remaining === 0 && event.allow_waitlist
                ? "Join Waitlist"
                : "Complete Registration"}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
