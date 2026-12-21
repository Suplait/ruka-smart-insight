import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** The native select of the tools: a v3-input whose arrow keeps the same inset as the text. */
export function ToolSelect({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={cn("relative block min-w-0", className)}>
      <select
        {...props}
        className="v3-input appearance-none [color-scheme:dark] !pr-10 font-normal"
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-v3-muted"
      />
    </span>
  );
}
