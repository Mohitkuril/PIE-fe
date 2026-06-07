import * as React from "react";
import { cn } from "../../lib/cn";

type Variant = "default" | "outline" | "success" | "warning" | "info" | "muted";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
}

const variants: Record<Variant, string> = {
  default:
    "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]",
  outline:
    "border border-[hsl(var(--border))] bg-transparent text-[hsl(var(--foreground))]",
  success:
    "bg-[hsl(var(--success)/0.15)] text-[hsl(var(--success))] border border-[hsl(var(--success)/0.3)]",
  warning:
    "bg-[hsl(var(--warning)/0.15)] text-[hsl(var(--warning))] border border-[hsl(var(--warning)/0.3)]",
  info: "bg-[hsl(var(--info)/0.15)] text-[hsl(var(--info))] border border-[hsl(var(--info)/0.3)]",
  muted:
    "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]",
};

export const Badge: React.FC<BadgeProps> = ({ className, variant = "default", ...props }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
      variants[variant],
      className,
    )}
    {...props}
  />
);
