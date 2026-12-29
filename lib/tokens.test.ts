import { describe, expect, it } from "vitest";
import { contrast, formatRatio, grade, nudgeToContrast, parseHex } from "./color";
import { EXPORTERS } from "./exporters";
import { CONTRAST_PAIRS, DEFAULT_THEME, PRESETS, decodeTheme, encodeTheme, typeScale } from "./tokens";

const build = (id: string) => EXPORTERS.find((e) => e.id === id)!.build(DEFAULT_THEME);

describe("color", () => {
  it("parses hex", () => {
    expect([" #ABC ", "aabbcc", "#12", "#gggggg", ""].map(parseHex)).toEqual(["#aabbcc", "#aabbcc", null, null, null]);
  });

  it("matches published WCAG ratios", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    expect(contrast("#ffffff", "#767676")).toBeCloseTo(4.54, 2);
    expect(contrast("#ff0000", "#ff0000")).toBe(1);
  });

  it("never rounds a failing ratio up to a pass", () => {
    expect(formatRatio(4.4999)).toBe("4.49");
    expect([7, 6.99, 4.5, 4.49, 3, 2.99].map(grade)).toEqual(["AAA", "AA", "AA", "Large only", "Large only", "Fail"]);
  });

  it("nudges to a pass with the smallest change, and leaves passing colors alone", () => {
    for (const [c, bg] of [["#777777", "#ffffff"], ["#94a5ff", "#ffffff"], ["#333333", "#000000"], ["#808080", "#808080"]] as const) {
      const fixed = nudgeToContrast(c, bg);
      expect(contrast(fixed, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(fixed, bg)).toBeLessThan(5);
    }
    expect(nudgeToContrast("#000000", "#ffffff")).toBe("#000000");
  });
});

describe("presets", () => {
  const cases = Object.entries(PRESETS).flatMap(([name, t]) => (["light", "dark"] as const).map((mode) => [name, mode, t[mode]] as const));
  it.each(cases)("%s %s passes AA on every pair", (_name, _mode, p) => {
    const failing = CONTRAST_PAIRS.filter(({ text, on }) => contrast(p[text], p[on]) < 4.5).map((x) => `${x.label} ${formatRatio(contrast(p[x.text], p[x.on]))}`);
    expect(failing).toEqual([]);
  });
});

describe("share links", () => {
  it("round-trips every preset", () => {
    for (const t of Object.values(PRESETS)) expect(decodeTheme("#" + encodeTheme(t))).toEqual(t);
  });

  it("rejects tampered links", () => {
    const good = encodeTheme(DEFAULT_THEME);
    const bad = ["", "v1", "v2" + good.slice(2), good.slice(0, -1), good + "_x", good.replace("_10_", "_999_"), good.replace("_10_", "__"), good.replace("_4_", "_5_"), good.replace("3d4fc4", "zzzzzz"), good.replace("3d4fc4", "red;}<")];
    for (const hash of bad) expect(decodeTheme(hash), hash).toBeNull();
  });
});

describe("exports", () => {
  it("builds a type scale around 1rem", () => {
    expect(Object.fromEntries(typeScale(1.25))).toMatchObject({ sm: 0.8, base: 1, lg: 1.25, xl: 1.563 });
  });

  it("writes CSS with both modes", () => {
    const css = build("css");
    expect(css).toContain("--color-primary: #3d4fc4;");
    expect(css.match(/--color-primary: #94a5ff;/g)).toHaveLength(2);
    expect(css).toContain("--space-16: 64px;");
    expect(css.split("{").length).toBe(css.split("}").length);
  });

  it("writes a Tailwind v3 config that evaluates", () => {
    const module = { exports: {} as { theme: { extend: Record<string, Record<string, string>> } } };
    new Function("module", build("tw3"))(module);
    expect(module.exports.theme.extend).toMatchObject({ colors: { "on-primary": "var(--color-on-primary)" }, spacing: { 4: "16px" }, borderRadius: { md: "10px" } });
  });

  it("writes DTCG JSON with typed groups and object values", () => {
    const json = JSON.parse(build("dtcg"));
    expect(json.color.$type).toBe("color");
    expect(json.color.light["on-primary"].$value).toEqual({ colorSpace: "srgb", components: [1, 1, 1], hex: "#ffffff" });
    expect(json.space["2"].$value).toEqual({ value: 8, unit: "px" });
  });
});
