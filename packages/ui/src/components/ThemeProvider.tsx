import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react"
import { Theme, ThemeProviderContext } from "./theme-context"
import { applyTheme, isTheme, readStoredTheme, resolveTheme, THEME_CHANGE_EVENT, THEME_STORAGE_KEY } from "../lib/theme"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
}

/** Reads the saved theme before the first paint and keeps it in sync with the page, other tabs and `applyTheme`. */
export function ThemeProvider({ children, defaultTheme = "light" }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => readStoredTheme(defaultTheme))
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveTheme(theme))

  useLayoutEffect(() => {
    setResolvedTheme(applyTheme(theme, { persist: false }))
  }, [theme])

  useEffect(() => {
    const onChange = (e: Event) => {
      const next = (e as CustomEvent<Theme>).detail
      if (!isTheme(next)) return
      setThemeState(next)
      setResolvedTheme(resolveTheme(next))
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && isTheme(e.newValue)) setThemeState(e.newValue)
    }
    window.addEventListener(THEME_CHANGE_EVENT, onChange)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, onChange)
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  useEffect(() => {
    if (theme !== "system") return
    const query = window.matchMedia("(prefers-color-scheme: dark)")
    const onSystemChange = () => setResolvedTheme(applyTheme("system", { persist: false }))
    query.addEventListener("change", onSystemChange)
    return () => query.removeEventListener("change", onSystemChange)
  }, [theme])

  const setTheme = useCallback((next: Theme) => {
    setResolvedTheme(applyTheme(next))
    setThemeState(next)
  }, [])

  const value = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme])

  return <ThemeProviderContext.Provider value={value}>{children}</ThemeProviderContext.Provider>
}
