import { SITE_TIMEZONE } from "@/lib/constants";
import type { EventRow } from "@/types/database";

/**
 * Returns today's YYYY-MM-DD date string in Asia/Kolkata.
 */
export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SITE_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function formatEventDate(
  dateStr: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }
): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-IN", {
    ...options,
    timeZone: "UTC",
  }).format(dt);
}

export function formatTimeShort(timeStr: string | null | undefined): string {
  if (!timeStr) return "";
  const [hh, mm] = timeStr.split(":").map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return "";
  const dt = new Date(Date.UTC(2026, 0, 1, hh, mm, 0));
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(dt);
}

export function formatEventTimeRange(
  start: string | null | undefined,
  end: string | null | undefined
): string {
  const s = formatTimeShort(start);
  const e = formatTimeShort(end);
  if (s && e) return `${s} – ${e}`;
  return s || e || "";
}

export type RegistrationBadgeState =
  | "open"
  | "few_left"
  | "waitlist"
  | "full"
  | "opens_soon"
  | "closed"
  | "past";

export interface RegistrationStatusInfo {
  state: RegistrationBadgeState;
  label: string;
  canRegister: boolean;
  spotsRemaining: number | null;
}

export function getEventRegistrationStatus(
  event: Pick<
    EventRow,
    | "status"
    | "event_date"
    | "registration_enabled"
    | "registration_opens_at"
    | "registration_closes_at"
    | "max_attendees"
    | "seats_taken"
    | "allow_waitlist"
  >
): RegistrationStatusInfo {
  const today = getTodayIST();
  const isPast = event.status === "completed" || event.event_date < today;

  if (isPast) {
    return {
      state: "past",
      label: "Completed",
      canRegister: false,
      spotsRemaining: 0,
    };
  }

  if (!event.registration_enabled) {
    return {
      state: "closed",
      label: "Registration Closed",
      canRegister: false,
      spotsRemaining: null,
    };
  }

  const now = Date.now();
  if (event.registration_opens_at) {
    const opensAt = Date.parse(event.registration_opens_at);
    if (!Number.isNaN(opensAt) && now < opensAt) {
      return {
        state: "opens_soon",
        label: "Opens Soon",
        canRegister: false,
        spotsRemaining: event.max_attendees,
      };
    }
  }

  if (event.registration_closes_at) {
    const closesAt = Date.parse(event.registration_closes_at);
    if (!Number.isNaN(closesAt) && now > closesAt) {
      return {
        state: "closed",
        label: "Registration Closed",
        canRegister: false,
        spotsRemaining: 0,
      };
    }
  }

  if (event.max_attendees !== null && event.max_attendees > 0) {
    const remaining = Math.max(0, event.max_attendees - event.seats_taken);
    if (remaining === 0) {
      if (event.allow_waitlist) {
        return {
          state: "waitlist",
          label: "Waitlist Open",
          canRegister: true,
          spotsRemaining: 0,
        };
      }
      return {
        state: "full",
        label: "Full",
        canRegister: false,
        spotsRemaining: 0,
      };
    }

    if (remaining / event.max_attendees <= 0.2) {
      return {
        state: "few_left",
        label: `Few spots left (${remaining})`,
        canRegister: true,
        spotsRemaining: remaining,
      };
    }

    return {
      state: "open",
      label: "Open for Registration",
      canRegister: true,
      spotsRemaining: remaining,
    };
  }

  return {
    state: "open",
    label: "Open for Registration",
    canRegister: true,
    spotsRemaining: null,
  };
}
