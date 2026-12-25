/**
 * Deterministic string-hashed PRNG & Fisher-Yates shuffle
 * so answer positions (A, B, C, D) are balanced and never dominated by A,
 * while remaining stable across React re-renders.
 */
function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function deterministicShuffle<T>(items: readonly T[], seedKey: string): T[] {
  const arr = items.slice();
  let s = hashString(seedKey) || 1;
  const nextRand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
