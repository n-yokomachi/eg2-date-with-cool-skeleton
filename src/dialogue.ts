export function nextIndex(len: number, prev: number, rand: () => number): number {
  if (len <= 1) return 0
  let i = Math.floor(rand() * (len - 1))
  if (i >= prev) i += 1
  return i
}
