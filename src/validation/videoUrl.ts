export type VideoUrlIssue = 'empty' | 'invalid'

/**
 * Valida localmente links HTTP(S) absolutos, sem fazer requisições externas.
 */
export function validateVideoUrl(value: string): VideoUrlIssue | null {
  const candidate = value.trim()

  if (!candidate) return 'empty'

  try {
    const url = new URL(candidate)

    if (
      (url.protocol !== 'https:' && url.protocol !== 'http:') ||
      !url.hostname
    ) {
      return 'invalid'
    }

    return null
  } catch {
    return 'invalid'
  }
}
