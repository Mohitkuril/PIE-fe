import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge 3 (Tailwind 4) no longer lets a text-* size class drop an earlier leading-* class.
// Keep the tailwind-merge 2 behaviour so merged class lists (and visuals) stay the same.
// It also learns the PIE HIRE design tokens (rounded-card, shadow-card / shadow-pop, font-display) so a
// className passed by a screen replaces the kit default instead of both landing on the element.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["card"],
      shadow: ["card", "pop"],
      font: ["display"],
    },
    conflictingClassGroups: {
      "font-size": ["leading"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Up to two initials for an avatar ("Priya Sharma" -> "PS"); "?" when there is no name. */
export function initials(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase() || "?";
}
