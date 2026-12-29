import { parseHex } from "./color";

export const COLOR_KEYS = ["primary", "on-primary", "background", "surface", "foreground", "muted", "border", "success", "warning", "danger", "info"] as const;
export type ColorKey = (typeof COLOR_KEYS)[number];
export type Palette = Record<ColorKey, string>;
export type Mode = "light" | "dark";

export interface Theme {
  light: Palette;
  dark: Palette;
  /** Pixels. */
  radius: number;
  /** Pixels: the unit every spacing step multiplies. */
  spacingBase: number;
  /** Ratio between neighboring type sizes. */
  fontScale: number;
}

export const COLOR_LABELS: Record<ColorKey, string> = {
  primary: "Primary",
  "on-primary": "Text on primary",
  background: "Background",
  surface: "Surface",
  foreground: "Text",
  muted: "Secondary text",
  border: "Border",
  success: "Success",
  warning: "Warning",
  danger: "Danger",
  info: "Info",
};

export const SPACING_BASES = [4, 6, 8];
export const FONT_SCALES = [1.125, 1.2, 1.25, 1.333];
export const MAX_RADIUS = 24;

/** Every pair the preview puts text on. */
export const CONTRAST_PAIRS: { text: ColorKey; on: ColorKey; label: string }[] = [
  { text: "foreground", on: "background", label: "Text on background" },
  { text: "foreground", on: "surface", label: "Text on surface" },
  { text: "muted", on: "background", label: "Secondary text on background" },
  { text: "muted", on: "surface", label: "Secondary text on surface" },
  { text: "on-primary", on: "primary", label: "Button text on primary" },
  { text: "primary", on: "background", label: "Primary link on background" },
  { text: "success", on: "surface", label: "Success on surface" },
  { text: "warning", on: "surface", label: "Warning on surface" },
  { text: "danger", on: "surface", label: "Danger on surface" },
  { text: "info", on: "surface", label: "Info on surface" },
];

const palette = (...colors: string[]) => Object.fromEntries(COLOR_KEYS.map((key, i) => [key, colors[i]!])) as Palette;

export const PRESETS: Record<string, Theme> = {
  "Obsidian Dark": {
    light: palette("#3d4fc4", "#ffffff", "#f5f6f9", "#ffffff", "#15171e", "#565d6e", "#d6d9e2", "#17704a", "#855200", "#b3261e", "#1f62a8"),
    dark: palette("#94a5ff", "#0b0c10", "#0b0c10", "#15171e", "#eceef4", "#9aa1b2", "#2a2e3a", "#5fd09a", "#efb456", "#ff8f85", "#79b8f5"),
    radius: 10,
    spacingBase: 4,
    fontScale: 1.2,
  },
  "Acid Retro": {
    light: palette("#4a6300", "#ffffff", "#f3f5e4", "#fbfcf3", "#1b1f0c", "#575e3e", "#c3caa2", "#1c6e2d", "#8a4b00", "#b0222f", "#5b3fae"),
    dark: palette("#c8f031", "#151a05", "#12140b", "#1c2011", "#f1f6d8", "#a9b286", "#3b4224", "#7ddc6a", "#ffb23e", "#ff8a78", "#c3a6ff"),
    radius: 0,
    spacingBase: 6,
    fontScale: 1.333,
  },
  "Electric Story": {
    light: palette("#0b45e0", "#ffffff", "#f1f5ff", "#ffffff", "#0a1233", "#4c587d", "#c9d4f2", "#0a6f55", "#8f4a00", "#c01648", "#006a99"),
    dark: palette("#6f9bff", "#050a1f", "#070c22", "#101735", "#e9eeff", "#97a5d1", "#27325e", "#48d6ae", "#ffb861", "#ff86a5", "#5cc8f5"),
    radius: 18,
    spacingBase: 8,
    fontScale: 1.25,
  },
};
export const DEFAULT_THEME = PRESETS["Obsidian Dark"]!;

export const SPACING_STEPS = [1, 2, 3, 4, 6, 8, 12, 16];

const TYPE_STEPS = { xs: -2, sm: -1, base: 0, lg: 1, xl: 2, "2xl": 3, "3xl": 4 };

/** Type sizes in rem. */
export const typeScale = (ratio: number): [name: string, rem: number][] =>
  Object.entries(TYPE_STEPS).map(([name, step]) => [name, Math.round(ratio ** step * 1000) / 1000]);

/** Small, medium and large radii in pixels. */
export const radii = (radius: number): [name: string, px: number][] => [
  ["sm", Math.round(radius / 2)],
  ["md", radius],
  ["lg", Math.round(radius * 1.5)],
];

const packPalette = (p: Palette) => COLOR_KEYS.map((key) => p[key].slice(1)).join("");

function unpackPalette(packed: string): Palette | null {
  if (packed.length !== COLOR_KEYS.length * 6) return null;
  const colors = COLOR_KEYS.map((_, i) => parseHex(packed.slice(i * 6, i * 6 + 6)));
  return colors.every((c) => c !== null) ? palette(...(colors as string[])) : null;
}

/** The whole theme as a URL hash, without the "#". */
export const encodeTheme = (t: Theme) => ["v1", t.radius, t.spacingBase, t.fontScale, packPalette(t.light), packPalette(t.dark)].join("_");

/** Reads a hash made by `encodeTheme`. Anyone can edit a URL, so every field is checked. */
export function decodeTheme(hash: string): Theme | null {
  const [version, radius, spacingBase, fontScale, light, dark, extra] = hash.replace(/^#/, "").split("_");
  if (version !== "v1" || extra !== undefined) return null;
  const theme = {
    radius: Number(radius || NaN),
    spacingBase: Number(spacingBase),
    fontScale: Number(fontScale),
    light: unpackPalette(light ?? ""),
    dark: unpackPalette(dark ?? ""),
  };
  const valid =
    Number.isInteger(theme.radius) && theme.radius >= 0 && theme.radius <= MAX_RADIUS &&
    SPACING_BASES.includes(theme.spacingBase) && FONT_SCALES.includes(theme.fontScale) && theme.light && theme.dark;
  return valid ? (theme as Theme) : null;
}
