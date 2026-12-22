import * as React from "react";

import { cn } from "../lib/utils";

type InputProps = React.ComponentProps<"input"> & {
  /** Hire's denser look: a shorter, transparent field with a soft shadow. */
  compact?: boolean;
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, compact = false, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-lg border border-input bg-card px-3.5 py-2 text-base transition-[border-color,box-shadow] duration-150 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive-text aria-invalid:focus-visible:ring-destructive-text md:text-sm",
          "min-w-0 hover:border-foreground/35 focus-visible:hover:border-ring",
          compact && "h-9 bg-transparent py-1 shadow-sm",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
