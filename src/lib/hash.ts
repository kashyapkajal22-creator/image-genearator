export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rgbFromSeed(seed: number): [number, number, number] {
  const r = ((seed >>> 16) & 255) / 255;
  const g = ((seed >>> 8) & 255) / 255;
  const b = (seed & 255) / 255;
  return [r, g, b];
}

export function secondaryRgb(seed: number): [number, number, number] {
  const r = ((seed * 13) >>> 16) & 255;
  const g = ((seed * 7) >>> 8) & 255;
  const b = (seed * 3) & 255;
  return [r / 255, g / 255, b / 255];
}
