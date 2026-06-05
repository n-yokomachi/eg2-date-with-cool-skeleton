import { test, expect } from 'vitest'
import { STRINGS, dayLabel, isNight } from './i18n'

test('ラベルが両言語にある', () => {
  expect(STRINGS.en.reelItIn).toBe('REEL IT IN!')
  expect(STRINGS.ja.reelItIn).toBe('つりあげろ！')
  expect(STRINGS.en.population).toBe('POPULATION')
  expect(STRINGS.ja.crime).toBe('はんざいりつ')
})
test('曜日ラベル(0=日)', () => {
  const sun = new Date(2026, 5, 7) // 2026-06-07 is Sunday
  expect(dayLabel('en', sun)).toBe('SUN')
  expect(dayLabel('ja', sun)).toBe('日')
})
test('コメントプールは10本以上', () => {
  expect(STRINGS.en.comments.length).toBeGreaterThanOrEqual(10)
  expect(STRINGS.ja.comments.length).toBeGreaterThanOrEqual(10)
})
test('isNight: 18時以降と6時前は夜', () => {
  expect(isNight(new Date(2026, 0, 1, 20))).toBe(true)
  expect(isNight(new Date(2026, 0, 1, 3))).toBe(true)
  expect(isNight(new Date(2026, 0, 1, 12))).toBe(false)
})
