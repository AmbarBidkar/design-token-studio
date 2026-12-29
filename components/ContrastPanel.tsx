import { contrast, formatRatio, grade, nudgeToContrast } from "@/lib/color";
import type { Grade } from "@/lib/color";
import { CONTRAST_PAIRS } from "@/lib/tokens";
import type { ColorKey, Mode, Palette } from "@/lib/tokens";

const TONES: Record<Grade, string> = {
  AAA: "text-pass border-pass",
  AA: "text-pass border-pass",
  "Large only": "text-warn border-warn",
  Fail: "text-fail border-fail",
};

export function ContrastPanel({ palette, mode, onChange }: { palette: Palette; mode: Mode; onChange: (key: ColorKey, hex: string) => void }) {
  const rows = CONTRAST_PAIRS.map((pair) => {
    const ratio = contrast(palette[pair.text], palette[pair.on]);
    return { ...pair, ratio, grade: grade(ratio) };
  });
  const failing = rows.filter((r) => r.ratio < 4.5).length;

  return (
    <section aria-labelledby="contrast-title" className="min-w-0 rounded-xl border border-rule bg-sheet p-5">
      <h2 id="contrast-title" className="text-lg font-semibold">Contrast, {mode} mode</h2>
      <p role="status" className="mt-1 text-sm text-dim">
        {failing ? `${failing} of ${rows.length} pairs fall short of WCAG AA (4.5:1).` : `All ${rows.length} pairs meet WCAG AA.`}
      </p>
      <ul className="mt-3 divide-y divide-rule">
        {rows.map((r) => (
          <li key={r.label} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
            <span aria-hidden="true" className="flex h-7 w-9 shrink-0 items-center justify-center rounded border border-rule text-sm font-semibold" style={{ background: palette[r.on], color: palette[r.text] }}>Aa</span>
            <span className="min-w-36 flex-1 text-sm">{r.label}</span>
            {r.ratio < 4.5 && (
              <button
                onClick={() => onChange(r.text, nudgeToContrast(palette[r.text], palette[r.on]))}
                aria-label={`Fix ${r.label.toLowerCase()}`}
                className="rounded border border-rule px-2 py-0.5 text-sm font-medium hover:border-ink"
              >
                Fix
              </button>
            )}
            <span className="w-12 text-right font-mono text-sm tabular-nums">{formatRatio(r.ratio)}</span>
            <span className={`w-20 rounded border px-1.5 text-center text-xs leading-5 font-semibold ${TONES[r.grade]}`}>{r.grade}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
