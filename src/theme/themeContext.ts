import { createContext } from 'react'
import type { ResolvedTheme, ThemeMode } from './themeCore.ts'

export interface ThemeContextValue {
  mode: ThemeMode
  resolvedTheme: ResolvedTheme
  setMode: (mode: ThemeMode) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
