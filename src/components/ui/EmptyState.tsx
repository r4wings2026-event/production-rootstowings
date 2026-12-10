import { cn } from "@/lib/utils/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn("animate-pulse rounded-2xl bg-sage-soft/55", className)}
      aria-hidden="true"
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "empty-state rounded-3xl border border-sage/45 bg-paper/75 px-6 py-12 text-center max-w-2xl mx-auto",
        className
      )}
    >
      {icon ? (
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft/80 text-forest">
          {icon}
        </div>
      ) : null}
      <h3 className="font-display text-2xl font-semibold text-forest-deep">
        {title}
      </h3>
      <p className="mt-2 text-sm sm:text-base text-muted leading-relaxed max-w-md mx-auto">
        {description}
      </p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
