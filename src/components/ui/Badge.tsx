import { cn } from "@/lib/utils/cn";

export type BadgeTone =
  | "forest"
  | "sage"
  | "terracotta"
  | "honey"
  | "neutral"
  | "danger"
  | "outline";

const TONE_CLASSES: Record<BadgeTone, string> = {
  forest: "bg-forest text-ivory",
  sage: "bg-sage-soft text-forest-deep",
  terracotta: "bg-terracotta/20 text-terracotta-deep border border-terracotta/30",
  honey: "bg-honey/30 text-charcoal border border-honey/60",
  neutral: "bg-paper text-charcoal border border-sage/40",
  danger: "bg-red-100 text-red-800 border border-red-200",
  outline: "border border-forest/25 text-forest bg-transparent",
};

export function Badge({
  children,
  tone = "sage",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
