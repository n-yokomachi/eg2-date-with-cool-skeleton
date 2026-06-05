import { test, expect } from 'vitest'
import { defaultLanguageFromCountry, parseSettings, serializeSettings, DEFAULT_SETTINGS } from './settings'
test('JP系の country は ja', () => { expect(defaultLanguageFromCountry('JP')).toBe('ja'); expect(defaultLanguageFromCountry('Japan')).toBe('ja'); expect(defaultLanguageFromCountry('日本')).toBe('ja') })
test('それ以外は en', () => { expect(defaultLanguageFromCountry('US')).toBe('en'); expect(defaultLanguageFromCountry('')).toBe('en'); expect(defaultLanguageFromCountry(undefined)).toBe('en') })
test('parse/serialize の往復', () => { const s = { language: 'ja' as const, dialogue: false, weather: 'night' as const }; expect(parseSettings(serializeSettings(s), DEFAULT_SETTINGS)).toEqual(s) })
test('壊れた入力は fallback', () => { expect(parseSettings('not json', DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS); expect(parseSettings('', DEFAULT_SETTINGS)).toEqual(DEFAULT_SETTINGS); expect(parseSettings('{"language":"xx"}', DEFAULT_SETTINGS).language).toBe(DEFAULT_SETTINGS.language) })
