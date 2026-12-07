import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold cursor-pointer ring-offset-background transition-[color,background-color,border-color,box-shadow] duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_10px_24px_-14px_hsl(var(--primary))] hover:bg-primary/90 hover:shadow-[0_14px_28px_-14px_hsl(var(--primary))]",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-card text-foreground hover:border-foreground/25 hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 px-3.5",
        lg: "h-11 px-7 text-[15px]",
        icon: "h-10 w-10",
      },
      // Hire's denser look: one size smaller (see the compoundVariants below).
      compact: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      { compact: true, size: "default", className: "h-9" },
      { compact: true, size: "sm", className: "h-8 text-xs" },
      { compact: true, size: "lg", className: "h-10" },
      { compact: true, size: "icon", className: "h-9 w-9" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      compact: false,
    },
  },
);
