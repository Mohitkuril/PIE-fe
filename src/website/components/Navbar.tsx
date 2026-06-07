import { Moon, Sun, Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/Button";
import { useTheme } from "../hooks/useTheme";
import pielogo from "../assets/pielogo.svg";

const links = [
  { label: "Dimensions", href: "#dimensions" },
  { label: "Compare", href: "#compare" },
  { label: "Team", href: "#team" },
  { label: "Solutions", href: "#solutions" },
];

export default function Navbar() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[hsl(var(--border))] bg-[hsl(var(--background)/0.7)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="#" className="flex items-center gap-2.5">
          <img src={pielogo} alt="PIE Hire" className="h-9 w-9 rounded-md" />
          <div className="flex flex-col leading-none">
            <span className="text-base font-semibold tracking-tight">PIE Hire</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--muted-foreground))]">
              hiring intelligence
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-[hsl(var(--muted-foreground))] transition-colors hover:text-[hsl(var(--foreground))]"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggle}
            aria-label="Toggle theme"
            className="rounded-full"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="outline" size="sm" className="hidden md:inline-flex">
            Sign in
          </Button>
          <Button size="sm" className="hidden md:inline-flex">
            Start free
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-[hsl(var(--border))] bg-[hsl(var(--background))] md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))]"
              >
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2">
              <Button variant="outline" size="sm" className="flex-1">Sign in</Button>
              <Button size="sm" className="flex-1">Start free</Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
