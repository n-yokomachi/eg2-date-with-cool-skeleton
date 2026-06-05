import type { Lang, WeatherMode } from './settings'

export interface Strings {
  reelItIn: string
  population: string
  egg: string
  crime: string
  dayNames: string[]  // index = Date.getDay() (0=Sun .. 6=Sat)
  intro: string[]     // 下部テキスト枠の導入文
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    reelItIn: 'REEL IT IN!',
    population: 'POPULATION',
    egg: 'EGG',
    crime: '\n    CRIME',
    dayNames: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
    intro: ['DATING START!'],
  },
  ja: {
    reelItIn: 'つりあげろ！',
    population: 'じんこう',
    egg: 'EGG',
    crime: 'はんざい\n　　りつ',
    dayNames: ['日', '月', '火', '水', '木', '金', '土'],
    intro: ['DATE START!'],
  },
}

// 曜日は原作に合わせ言語に関わらず常に英語表記。
const DAY_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
export function dayLabel(_lang: Lang, date: Date): string {
  return DAY_EN[date.getDay()]
}

export function isNight(date: Date): boolean {
  const h = date.getHours()
  return h < 6 || h >= 18
}

// 天気アイコンが夜(三日月)か判定。auto は現在時刻、day/night は固定（テスト用）。
export function weatherIsNight(mode: WeatherMode, date: Date): boolean {
  return mode === 'auto' ? isNight(date) : mode === 'night'
}

// スマホ側アプリ画面の文字列（選択言語に追従）。
export interface UiStrings {
  title: string; status: string; language: string
}
export const UI: Record<Lang, UiStrings> = {
  en: {
    title: 'Date with a Cool Skeleton 🦴',
    status: 'A joke app — an UNDERTALE-inspired parody. Put on your glasses and a parody date-screen HUD (population, crime rate, radar…) appears over whoever you\'re looking at.',
    language: 'Language',
  },
  ja: {
    title: 'クールなガイコツとデート',
    status: 'デートはグラスに表示中です。',
    language: '言語',
  },
}
