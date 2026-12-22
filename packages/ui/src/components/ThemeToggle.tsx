import { Moon, Sun } from "lucide-react"
import { useTheme } from "./theme-context"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const next = resolvedTheme === "light" ? "dark" : "light"

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className="flex items-center justify-center shrink-0 size-10 rounded-full transition-colors hover:bg-secondary text-muted-foreground hover:text-foreground"
      title={`Switch to ${next} theme`}
      aria-label={`Switch to ${next} theme`}
    >
      {resolvedTheme === "light" ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  )
}
