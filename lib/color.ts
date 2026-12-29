export type Rgb = [number, number, number];

/** Accepts "#abc", "abc", "#aabbcc" and returns "#aabbcc", or null. */
export function parseHex(input: string): string | null {
  const hex = input.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(hex)) return "#" + [...hex].map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/.test(hex) ? `#${hex}` : null;
}

export const toRgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

const toHex = (rgb: Rgb) => "#" + rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");

/** WCAG 2.1 relative luminance. */
export function luminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

export type Grade = "AAA" | "AA" | "Large only" | "Fail";

export const grade = (ratio: number): Grade => (ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "Large only" : "Fail");

/** Truncated, never rounded up, so 4.499 does not read as a passing 4.5. */
export const formatRatio = (ratio: number) => (Math.floor(ratio * 100) / 100).toFixed(2);

const mix = (from: Rgb, to: number, amount: number) => toHex(from.map((c) => c + (to - c) * amount) as Rgb);

/** The smallest shift of `color` toward black or white that reaches `target` against `against`. */
export function nudgeToContrast(color: string, against: string, target = 4.5): string {
  if (contrast(color, against) >= target) return color;
  const rgb = toRgb(color);
  for (let step = 1; step <= 100; step++) {
    for (const end of [0, 255]) {
      const candidate = mix(rgb, end, step / 100);
      if (contrast(candidate, against) >= target) return candidate;
    }
  }
  return color; // Unreachable for 4.5: black or white always gets there.
}
