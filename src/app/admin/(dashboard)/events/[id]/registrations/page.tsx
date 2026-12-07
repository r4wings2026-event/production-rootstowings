import { redirect } from "next/navigation";

export default async function EventRegistrationsRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/admin/registrations?event=${encodeURIComponent(id)}`);
}
