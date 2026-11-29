import { useContext } from 'react'
import { ThemeContext, type ThemeContextValue } from './themeContext.ts'

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme deve ser utilizado dentro de ThemeProvider.')
  return value
}
