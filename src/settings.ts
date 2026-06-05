export type Lang = 'ja' | 'en'
// 天気アイコン(太陽/三日月)の表示モード。auto=現在時刻で判定 / day=太陽固定 / night=三日月固定（テスト用に固定可能）
export type WeatherMode = 'auto' | 'day' | 'night'
export interface Settings { language: Lang; dialogue: boolean; weather: WeatherMode }
export const DEFAULT_SETTINGS: Settings = { language: 'en', dialogue: true, weather: 'auto' }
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
    const weather: WeatherMode =
      o.weather === 'day' || o.weather === 'night' || o.weather === 'auto' ? o.weather : fallback.weather
    return { language, dialogue, weather }
  } catch { return fallback }
}
export function serializeSettings(s: Settings): string { return JSON.stringify(s) }
