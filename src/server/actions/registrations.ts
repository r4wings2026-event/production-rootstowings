"use server";

import { requireEditor } from "@/lib/auth/requireAdmin";
import { revalidatePublic } from "@/lib/revalidate";
import type { RegistrationStatus } from "@/types/database";

const VALID_REGISTRATION_STATUSES = new Set<RegistrationStatus>([
  "confirmed",
  "waitlisted",
  "cancelled",
  "attended",
]);

function formatRegistrationActionError(message: string): string {
  if (message.includes("CAPACITY_EXCEEDED")) {
    return "Cannot confirm or mark attended because this event has already reached its maximum attendee capacity.";
  }
  return message;
}

export async function updateRegistrationStatus(
  id: string,
  status: RegistrationStatus
) {
  const { supabase } = await requireEditor();
  if (!VALID_REGISTRATION_STATUSES.has(status)) {
    return { ok: false, message: "Invalid registration status." };
  }

  const { error } = await supabase
    .from("registrations")
    .update({ status })
    .eq("id", id);

  if (error) {
    return { ok: false, message: formatRegistrationActionError(error.message) };
  }

  revalidatePublic();
  return { ok: true, message: `Status updated to ${status}.` };
}

export async function bulkUpdateRegistrationStatus(
  ids: string[],
  status: RegistrationStatus
) {
  const { supabase } = await requireEditor();
  if (!VALID_REGISTRATION_STATUSES.has(status)) {
    return { ok: false, message: "Invalid registration status." };
  }
  if (ids.length === 0) return { ok: true, message: "No rows selected." };

  const { error } = await supabase
    .from("registrations")
    .update({ status })
    .in("id", ids);

  if (error) {
    return { ok: false, message: formatRegistrationActionError(error.message) };
  }

  revalidatePublic();
  return { ok: true, message: `Updated ${ids.length} registration(s).` };
}

export async function updateRegistrationNotes(id: string, adminNotes: string) {
  const { supabase } = await requireEditor();

  const { error } = await supabase
    .from("registrations")
    .update({ admin_notes: adminNotes })
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  return { ok: true, message: "Notes saved." };
}

export async function deleteRegistration(id: string) {
  const { supabase } = await requireEditor();

  const { error } = await supabase
    .from("registrations")
    .delete()
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePublic();
  return { ok: true, message: "Registration deleted." };
}
