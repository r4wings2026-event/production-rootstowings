import Link from "next/link";
import { LogoIcon } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center px-6 py-20 text-center bg-ivory">
      <LogoIcon size={56} />
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-deep">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-forest-deep">
        This Path Leads Elsewhere
      </h1>
      <p className="mt-4 text-base text-muted max-w-md leading-relaxed">
        The gathering or page you are looking for may have moved or has not
        been published yet.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <ButtonLink href="/" variant="primary" size="md">
          Return Home
        </ButtonLink>
        <Link
          href="/events"
          className="text-sm font-semibold text-forest hover:text-terracotta-deep underline underline-offset-4"
        >
          Browse Events
        </Link>
      </div>
    </div>
  );
}
