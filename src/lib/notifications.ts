/**
 * Notification hook for future email delivery (e.g., Resend).
 * Keeps registration workflows decoupled from third-party email providers.
 */
export async function sendRegistrationNotification(_payload: {
  eventTitle: string;
  eventDate: string;
  attendeeName: string;
  attendeeEmail: string;
  referenceCode: string;
  status: string;
}): Promise<void> {
  // No-op in v1. Configure an email provider (such as Resend) here when ready.
  void _payload;
}
