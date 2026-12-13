import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Field({
  label,
  htmlFor,
  error,
  help,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  help?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const helpId = htmlFor ? `${htmlFor}-help` : undefined;
  const errorId = htmlFor ? `${htmlFor}-error` : undefined;
  const input = htmlFor && React.isValidElement<{
    id?: string; "aria-describedby"?: string; "aria-invalid"?: boolean; "aria-required"?: boolean;
  }>(children) && children.props.id === htmlFor
    ? React.cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], error ? errorId : help ? helpId : undefined].filter(Boolean).join(" ") || undefined,
        "aria-invalid": Boolean(error) || children.props["aria-invalid"],
        "aria-required": required || children.props["aria-required"],
      })
    : children;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-charcoal"
      >
        {label}
        {required ? (
          <span className="ml-1 text-terracotta-deep" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {input}
      {help && !error ? (
        <p id={helpId} className="text-xs text-muted">{help}</p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Switch({
  checked,
  onCheckedChange,
  label,
  disabled,
  id,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "inline-flex items-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      )}
    >
      <span
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200",
          checked ? "bg-forest" : "bg-sage/60"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
            checked ? "translate-x-5" : "translate-x-0"
          )}
        />
      </span>
      {label ? <span className="text-sm text-charcoal">{label}</span> : null}
    </button>
  );
}
