import { cn } from "@/lib/utils/cn";

export interface LogoIconProps {
  className?: string;
  tone?: "color" | "dark" | "light";
  size?: number;
}

export function LogoIcon({
  className,
  tone = "color",
  size = 40,
}: LogoIconProps) {
  const strokeColor = tone === "light" ? "var(--color-ivory)" : "var(--color-forest)";
  const accentColor =
    tone === "light" ? "var(--color-ivory)" : tone === "dark" ? "var(--color-forest)" : "var(--color-terracotta)";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      {/* Roots & Trunk */}
      <g className="emblem-roots">
      <path
        d="M17 56.5C24.5 55.5 29.5 52 32 46"
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M47 56.5C39.5 55.5 34.5 52 32 46"
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 34V57"
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left Wing: 3 distinct rising leaf-feathers */}
      </g><g className="emblem-wing-left">
      <path
        d="M29.5 33C22 27.5 14 21 8.5 13C16.5 16.5 24 23 30.5 30.5Z"
        fill={strokeColor}
      />
      <path
        d="M28 37.5C20.5 34.5 13.5 29.5 9.5 23C16.5 24.5 23 29 28.5 35Z"
        fill={strokeColor}
        fillOpacity="0.86"
      />
      <path
        d="M28 42.5C22 40.5 16.5 37 13.5 32C19 32.8 24 36 28 40Z"
        fill={strokeColor}
        fillOpacity="0.7"
      />

      {/* Right Wing: 3 distinct rising leaf-feathers */}
      </g><g className="emblem-wing-right">
      <path
        d="M34.5 33C42 27.5 50 21 55.5 13C47.5 16.5 40 23 33.5 30.5Z"
        fill={strokeColor}
      />
      <path
        d="M36 37.5C43.5 34.5 50.5 29.5 54.5 23C47.5 24.5 41 29 35.5 35Z"
        fill={strokeColor}
        fillOpacity="0.86"
      />
      <path
        d="M36 42.5C42 40.5 47.5 37 50.5 32C45 32.8 40 36 36 40Z"
        fill={strokeColor}
        fillOpacity="0.7"
      />

      {/* Generational Connection */}
      </g><g className="emblem-generations">
      <circle cx="27.5" cy="14" r="4.6" fill={accentColor} />
      <circle cx="37.8" cy="18" r="3.3" fill={accentColor} />
      </g>
    </svg>
  );
}

export interface LogoProps {
  variant?: "horizontal" | "icon" | "mono";
  tone?: "dark" | "light";
  className?: string;
  iconSize?: number;
}

export function Logo({
  variant = "horizontal",
  tone = "dark",
  className,
  iconSize = 40,
}: LogoProps) {
  const iconTone =
    variant === "mono" ? tone : tone === "light" ? "light" : "color";

  if (variant === "icon") {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <LogoIcon tone={iconTone} size={iconSize} />
        <span className="sr-only">Roots to Wings Club</span>
      </span>
    );
  }

  const titleColor = tone === "light" ? "text-ivory" : "text-forest";
  const subtitleColor =
    tone === "light" ? "text-sage-soft" : "text-terracotta-deep";

  return (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <LogoIcon tone={iconTone} size={iconSize} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-lg sm:text-xl font-semibold tracking-tight",
            titleColor
          )}
        >
          Roots to Wings
        </span>
        <span
          className={cn(
            "mt-1 text-xs font-semibold ",
            subtitleColor
          )}
        >
          Club
        </span>
      </span>
    </span>
  );
}
