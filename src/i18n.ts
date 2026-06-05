import type { Lang, WeatherMode } from './settings'

export interface Strings {
  reelItIn: string
  population: string
  egg: string
  crime: string
  dayNames: string[]  // index = Date.getDay() (0=Sun .. 6=Sat)
  intro: string[]     // 下部テキスト枠の導入文
  comments: string[]  // 吹き出しのコメントプール（パピルス風オリジナル）
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    reelItIn: 'REEL IT IN!',
    population: 'POPULATION',
    egg: 'EGG',
    crime: 'CRIME',
    dayNames: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
    intro: ['* DATING START!', '* HERE WE ARE!! ON OUR DATE!!'],
    comments: [
      'HERE WE ARE!! ON OUR DATE!!',
      'NYEH HEH HEH!! WHAT A FINE DATE!',
      'YOUR TENSION IS RISING!!',
      'IS THIS WHAT HANGING OUT FEELS LIKE?!',
      'THE GREAT PAPYRUS APPROVES OF THIS DATE!',
      'WOWIE!! YOU LOOK AT ME SO MUCH!',
      'DO NOT WORRY, I AM A GREAT DATE.',
      'THE CRIME RATE IS RISING. HOW ROMANTIC!',
      'THE POPULATION GRAPH IS... GOING WELL!',
      'A DATE REQUIRES MAXIMUM COOLNESS. I HAVE IT.',
      'NYEH HEH HEH HEH HEH!',
      'THIS IS GOING BETTER THAN EXPECTED!!',
    ],
  },
  ja: {
    reelItIn: 'つりあげろ！',
    population: 'じんこう',
    egg: 'EGG',
    crime: 'はんざいりつ',
    dayNames: ['日', '月', '火', '水', '木', '金', '土'],
    intro: ['＊ DATING START!', '＊ きさまとデートするぞッ！'],
    comments: [
      'きさまとデートするぞッ！',
      'フハハ！ なんといいデートだ！',
      'テンションが あがってきたな！',
      'これが「デート」というやつか！',
      'この グレートなパピルスが みとめるデートだ！',
      'ワーオ！ よく わたしを見ているな！',
      'あんしんしろ、わたしは デートが うまい。',
      'はんざいりつが あがってきた。ロマンチックだ！',
      'じんこうグラフも… いいかんじだ！',
      'デートには さいこうのクールさが ひつようだ。わたしにはある。',
      'フハハハハハ！',
      'よそうより うまく いっているぞッ！',
    ],
  },
}

export function dayLabel(lang: Lang, date: Date): string {
  return STRINGS[lang].dayNames[date.getDay()]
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
  title: string; status: string; language: string; dialogue: string
  weather: string; weatherAuto: string; weatherDay: string; weatherNight: string
}
export const UI: Record<Lang, UiStrings> = {
  en: {
    title: 'Date with a Cool Skeleton',
    status: 'The date is showing on your glasses.',
    language: 'Language',
    dialogue: 'Dialogue',
    weather: 'Weather (test)',
    weatherAuto: 'Auto', weatherDay: 'Day', weatherNight: 'Night',
  },
  ja: {
    title: 'クールなガイコツとデート',
    status: 'デートはグラスに表示中です。',
    language: '言語',
    dialogue: 'セリフ',
    weather: '天気（テスト）',
    weatherAuto: '自動', weatherDay: '昼', weatherNight: '夜',
  },
}
