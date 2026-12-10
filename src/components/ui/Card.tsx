import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "studio-panel rounded-xl bg-ivory border border-sage/45",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
