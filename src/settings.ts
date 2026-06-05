export type Lang = 'ja' | 'en'
export interface Settings { language: Lang; dialogue: boolean }
export const DEFAULT_SETTINGS: Settings = { language: 'en', dialogue: true }
export function defaultLanguageFromCountry(country: string | null | undefined): Lang {
  const c = (country ?? '').trim().toUpperCase()
  return (c === 'JP' || c === 'JAPAN' || c === '日本'.toUpperCase()) ? 'ja' : 'en'
}
export function parseSettings(raw: string | null | undefined, fallback: Settings): Settings {
  if (!raw) return fallback
  try {
    const o = JSON.parse(raw) as Partial<Settings>
    const language: Lang = o.language === 'ja' ? 'ja' : o.language === 'en' ? 'en' : fallback.language
    const dialogue = typeof o.dialogue === 'boolean' ? o.dialogue : fallback.dialogue
    return { language, dialogue }
  } catch { return fallback }
}
export function serializeSettings(s: Settings): string { return JSON.stringify(s) }
