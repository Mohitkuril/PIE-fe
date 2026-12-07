import { Moon, Sun } from "lucide-react";
import { Button, useTheme } from "@pie/ui";

/** Light/dark switch for the public Hire pages. Uses the same saved theme as the rest of PIE. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";

  return (
    <Button compact variant="outline" size="icon"
      type="button"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="shrink-0"
    >
      {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
    </Button>
  );
}
