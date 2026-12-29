"use client";

import { Check, Link2, Moon, Sun } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { parseHex } from "@/lib/color";
import { COLOR_KEYS, COLOR_LABELS, DEFAULT_THEME, FONT_SCALES, MAX_RADIUS, PRESETS, SPACING_BASES, SPACING_STEPS, decodeTheme, encodeTheme, typeScale } from "@/lib/tokens";
import type { ColorKey, Mode, Theme } from "@/lib/tokens";
import { ContrastPanel } from "./ContrastPanel";
import { ExportPanel } from "./ExportPanel";
import { Preview } from "./Preview";
import { useCopy } from "./useCopy";

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (hex: string) => void }) {
  // What is being typed, while it is not yet (or no longer) the saved color.
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && parseHex(draft) === null;
  const id = useId();
  return (
    <div className="flex items-center gap-2.5">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={`${label} picker`} className="h-8 w-10 shrink-0 rounded-md" />
      <label htmlFor={id} className="flex-1 text-sm">{label}</label>
      <input
        id={id}
        value={draft ?? value}
        onChange={(e) => {
          setDraft(e.target.value);
          const hex = parseHex(e.target.value);
          if (hex) onChange(hex);
        }}
        onBlur={() => setDraft(null)}
        aria-invalid={invalid || undefined}
        spellCheck={false}
        autoComplete="off"
        className={`w-24 rounded-md border bg-desk px-2 py-1 font-mono text-sm ${invalid ? "border-fail" : "border-rule"}`}
      />
    </div>
  );
}

/** A row of mutually exclusive choices, as real radio inputs. */
function Choice<T extends string | number>({ legend, options, value, onChange, render }: {
  legend: string;
  options: readonly T[];
  value: T | undefined;
  onChange: (v: T) => void;
  render: (v: T) => ReactNode;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <label key={option} className="flex cursor-pointer items-center gap-1.5 rounded-md border border-rule px-2.5 py-1 text-sm hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-sheet has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            <input type="radio" name={name} className="sr-only" checked={value === option} onChange={() => onChange(option)} />
            {render(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Studio() {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const [mode, setMode] = useState<Mode>("dark");
  const [linkStatus, copyLink] = useCopy();
  const ready = useRef(false);

  // The URL hash is the only storage: opening a shared link restores its theme.
  useEffect(() => {
    const load = () => {
      const shared = decodeTheme(location.hash);
      if (shared) setTheme(shared);
    };
    load();
    addEventListener("hashchange", load);
    return () => removeEventListener("hashchange", load);
  }, []);
  useEffect(() => {
    if (!ready.current) {
      ready.current = true; // Leave the address bar alone until something changes.
      return;
    }
    // Dragging a color picker fires constantly, and browsers rate-limit replaceState.
    const timer = setTimeout(() => history.replaceState(null, "", `#${encodeTheme(theme)}`), 250);
    return () => clearTimeout(timer);
  }, [theme]);

  const update = (patch: Partial<Theme>) => setTheme((t) => ({ ...t, ...patch }));
  const setColor = (key: ColorKey, hex: string) => setTheme((t) => ({ ...t, [mode]: { ...t[mode], [key]: hex } }));
  const encoded = encodeTheme(theme);
  const preset = Object.keys(PRESETS).find((name) => encodeTheme(PRESETS[name]!) === encoded);

  return (
    <main className="mx-auto grid max-w-[1320px] gap-5 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Design Token Studio</h1>
          <p className="mt-1 text-dim">Shape a light and dark theme, keep it readable, and take it with you as code.</p>
        </div>
        <button onClick={() => copyLink(`${location.origin}${location.pathname}#${encoded}`)} aria-live="polite" className="flex items-center gap-2 rounded-md bg-ink px-3.5 py-2 text-sm font-semibold text-sheet">
          {linkStatus === "copied" ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
          {{ idle: "Copy share link", copied: "Link copied", failed: "Copy blocked" }[linkStatus]}
        </button>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
        <section aria-label="Editor" className="grid min-w-0 gap-5 rounded-xl border border-rule bg-sheet p-5">
          <Choice legend="Start from" options={Object.keys(PRESETS)} value={preset} onChange={(name) => setTheme(PRESETS[name]!)} render={(name) => name} />
          <Choice
            legend="Editing colors for"
            options={["light", "dark"] as const}
            value={mode}
            onChange={setMode}
            render={(m) => (m === "light" ? <><Sun size={14} aria-hidden="true" />Light</> : <><Moon size={14} aria-hidden="true" />Dark</>)}
          />
          <div className="grid gap-2">
            {COLOR_KEYS.map((key) => (
              <ColorField key={`${mode}-${key}`} label={COLOR_LABELS[key]} value={theme[mode][key]} onChange={(hex) => setColor(key, hex)} />
            ))}
          </div>
          <label className="grid gap-1.5 text-sm font-medium">
            <span className="flex justify-between">Corner radius <span className="font-mono font-normal">{theme.radius}px</span></span>
            <input type="range" min={0} max={MAX_RADIUS} value={theme.radius} onChange={(e) => update({ radius: Number(e.target.value) })} />
          </label>
          <Choice legend="Spacing base" options={SPACING_BASES} value={theme.spacingBase} onChange={(spacingBase) => update({ spacingBase })} render={(n) => `${n}px`} />
          <Choice legend="Type scale" options={FONT_SCALES} value={theme.fontScale} onChange={(fontScale) => update({ fontScale })} render={(n) => n} />
        </section>

        <div className="grid min-w-0 gap-5">
          <div className="grid overflow-hidden rounded-xl border border-rule md:grid-cols-2">
            <Preview theme={theme} mode="light" />
            <Preview theme={theme} mode="dark" />
          </div>

          <div className="grid items-start gap-5 xl:grid-cols-2">
            <ContrastPanel palette={theme[mode]} mode={mode} onChange={setColor} />
            <section aria-labelledby="scales-title" className="grid min-w-0 grid-cols-1 gap-4 rounded-xl border border-rule bg-sheet p-5">
              <h2 id="scales-title" className="text-lg font-semibold">Scales</h2>
              <ul className="grid gap-1.5" aria-label="Spacing">
                {SPACING_STEPS.map((n) => (
                  <li key={n} className="flex items-center gap-3 text-sm">
                    <span className="w-16 font-mono text-dim">space-{n}</span>
                    <span className="h-3 max-w-[55%] rounded-xs bg-ink" style={{ width: n * theme.spacingBase }} />
                    <span className="font-mono tabular-nums">{n * theme.spacingBase}px</span>
                  </li>
                ))}
              </ul>
              <ul className="grid grid-cols-1 gap-1 border-t border-rule pt-4" aria-label="Type">
                {typeScale(theme.fontScale).reverse().map(([name, rem]) => (
                  <li key={name} className="flex items-baseline gap-3">
                    <span className="w-16 shrink-0 font-mono text-sm text-dim">{name}</span>
                    <span className="min-w-0 flex-1 truncate leading-tight" style={{ fontSize: `${rem}rem` }}>Readable</span>
                    <span className="font-mono text-sm tabular-nums">{rem}rem</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <ExportPanel theme={theme} />
        </div>
      </div>
    </main>
  );
}
