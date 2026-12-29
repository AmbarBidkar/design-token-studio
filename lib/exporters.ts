import { toRgb } from "./color";
import { COLOR_KEYS, SPACING_STEPS, radii, typeScale } from "./tokens";
import type { Palette, Theme } from "./tokens";

export interface Exporter {
  id: string;
  label: string;
  filename: string;
  note: string;
  build: (theme: Theme) => string;
}

const indent = (lines: string[], depth = 1) => lines.map((l) => "  ".repeat(depth) + l).join("\n");
const colorVars = (p: Palette) => COLOR_KEYS.map((key) => `--color-${key}: ${p[key]};`);

const darkRules = (theme: Theme) => `@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${indent(["color-scheme: dark;", ...colorVars(theme.dark)], 2)}
  }
}

:root[data-theme="dark"] {
${indent(["color-scheme: dark;", ...colorVars(theme.dark)])}
}
`;

function css(theme: Theme): string {
  return `:root {
${indent([
  "color-scheme: light;",
  ...colorVars(theme.light),
  ...radii(theme.radius).map(([name, px]) => `--radius-${name}: ${px}px;`),
  ...SPACING_STEPS.map((n) => `--space-${n}: ${n * theme.spacingBase}px;`),
  ...typeScale(theme.fontScale).map(([name, rem]) => `--text-${name}: ${rem}rem;`),
])}
}

${darkRules(theme)}`;
}

function tailwind4(theme: Theme): string {
  return `@import "tailwindcss";

@theme {
${indent([
  ...colorVars(theme.light),
  ...radii(theme.radius).map(([name, px]) => `--radius-${name}: ${px}px;`),
  `--spacing: ${theme.spacingBase}px;`,
  ...typeScale(theme.fontScale).map(([name, rem]) => `--text-${name}: ${rem}rem;`),
])}
}

${darkRules(theme)}`;
}

function tailwind3(theme: Theme): string {
  const entries = (pairs: [string | number, string][]) => indent(pairs.map(([k, v]) => `${JSON.stringify(String(k))}: ${JSON.stringify(v)},`), 4);
  return `/** @type {import("tailwindcss").Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
${entries(COLOR_KEYS.map((key) => [key, `var(--color-${key})`]))}
      },
      borderRadius: {
${entries(radii(theme.radius).map(([name, px]) => [name, `${px}px`]))}
      },
      spacing: {
${entries(SPACING_STEPS.map((n) => [n, `${n * theme.spacingBase}px`]))}
      },
      fontSize: {
${entries(typeScale(theme.fontScale).map(([name, rem]) => [name, `${rem}rem`]))}
      },
    },
  },
};
`;
}

function dtcg(theme: Theme): string {
  const colors = (p: Palette) =>
    Object.fromEntries(
      COLOR_KEYS.map((key) => [
        key,
        { $value: { colorSpace: "srgb", components: toRgb(p[key]).map((c) => Math.round((c / 255) * 10000) / 10000), hex: p[key] } },
      ]),
    );
  const dimensions = (pairs: [string | number, number][], unit: "px" | "rem") => ({
    $type: "dimension",
    ...Object.fromEntries(pairs.map(([name, value]) => [name, { $value: { value, unit } }])),
  });
  const tokens = {
    color: { $type: "color", light: colors(theme.light), dark: colors(theme.dark) },
    radius: dimensions(radii(theme.radius), "px"),
    space: dimensions(SPACING_STEPS.map((n) => [n, n * theme.spacingBase]), "px"),
    text: dimensions(typeScale(theme.fontScale), "rem"),
  };
  return JSON.stringify(tokens, null, 2) + "\n";
}

export const EXPORTERS: Exporter[] = [
  { id: "css", label: "CSS variables", filename: "tokens.css", note: "Dark values follow the system setting, or data-theme on the html element.", build: css },
  { id: "tw4", label: "Tailwind v4", filename: "theme.css", note: "Replaces your main CSS entry. Gives you classes such as bg-surface and text-muted.", build: tailwind4 },
  { id: "tw3", label: "Tailwind v3", filename: "tailwind.config.js", note: "Colors point at the CSS variables, so load tokens.css as well.", build: tailwind3 },
  { id: "dtcg", label: "DTCG JSON", filename: "tokens.json", note: "Design Tokens Community Group format, for Style Dictionary, Figma plugins and similar tools.", build: dtcg },
];
