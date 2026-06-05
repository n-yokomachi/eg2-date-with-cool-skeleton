import { test, expect } from 'vitest'
import { nextIndex } from './dialogue'
test('直前と同じindexは返さない', () => { for (let prev = 0; prev < 5; prev++) { const i = nextIndex(5, prev, () => 0); expect(i).not.toBe(prev); expect(i).toBeGreaterThanOrEqual(0); expect(i).toBeLessThan(5) } })
test('len<=1 は 0', () => { expect(nextIndex(1, 0, () => 0.9)).toBe(0); expect(nextIndex(0, 0, () => 0.9)).toBe(0) })
test('rand 上端でも範囲内', () => { const i = nextIndex(5, 2, () => 0.999999); expect(i).toBeGreaterThanOrEqual(0); expect(i).toBeLessThan(5); expect(i).not.toBe(2) })
