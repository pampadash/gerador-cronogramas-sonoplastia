import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { ThemeContext } from './themeContext.ts'
import {
  readThemePreference,
  resolveTheme,
  writeThemePreference,
  type ThemeMode,
} from './themeCore.ts'

const systemThemeQuery = '(prefers-color-scheme: dark)'

function safeStorage(): Storage | null {
  try { return typeof window === 'undefined' ? null : window.localStorage } catch { return null }
}

function systemIsDark(): boolean {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(systemThemeQuery).matches
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() =>
    readThemePreference(safeStorage()),
  )
  const [prefersDark, setPrefersDark] = useState(systemIsDark)
  const resolvedTheme = resolveTheme(mode, prefersDark)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia(systemThemeQuery)
    const update = () => setPrefersDark(media.matches)
    update()
    media.addEventListener?.('change', update)
    return () => media.removeEventListener?.('change', update)
  }, [])

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== 'cronossom:theme' && event.key !== null) return
      setModeState(readThemePreference(safeStorage()))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  // Executa antes do paint do React; sem overlay de carregamento ou flash intencional.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
    document.documentElement.dataset.themePreference = mode
  }, [resolvedTheme, mode])

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next)
    writeThemePreference(next, safeStorage())
  }, [])

  const context = useMemo(
    () => ({ mode, resolvedTheme, setMode }),
    [mode, resolvedTheme, setMode],
  )
  return <ThemeContext.Provider value={context}>{children}</ThemeContext.Provider>
}
