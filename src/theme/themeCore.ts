/** Preferências de tema do CRONOSSOM. Nenhuma leitura/escrita toca os cronogramas. */
export type ThemeMode = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'
export const THEME_STORAGE_KEY = 'cronossom:theme'

export function normalizeTheme(value: unknown): ThemeMode {
  return value === 'light' || value === 'dark' ? value : 'system'
}

export function resolveTheme(mode: ThemeMode, systemPrefersDark: boolean): ResolvedTheme {
  return mode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : mode
}

export function readThemePreference(storage?: Pick<Storage, 'getItem'> | null): ThemeMode {
  try {
    return normalizeTheme(storage?.getItem(THEME_STORAGE_KEY))
  } catch {
    return 'system'
  }
}

export function writeThemePreference(mode: ThemeMode, storage?: Pick<Storage, 'setItem'> | null): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, mode)
  } catch {
    // A interface continua funcionando sem armazenamento disponível.
  }
}
