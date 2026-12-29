"use client";

import { Check, Copy, Download } from "lucide-react";
import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { EXPORTERS } from "@/lib/exporters";
import type { Theme } from "@/lib/tokens";
import { useCopy } from "./useCopy";

export function ExportPanel({ theme }: { theme: Theme }) {
  const [index, setIndex] = useState(0);
  const [status, copy] = useCopy();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = EXPORTERS[index]!;
  const code = active.build(theme);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = EXPORTERS.length - 1;
    const to = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setIndex(to);
    tabs.current[to]?.focus();
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([code], { type: "text/plain" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: active.filename });
    link.click();
    URL.revokeObjectURL(url);
  };

  const action = "flex items-center gap-1.5 rounded-md border border-rule px-3 py-1.5 text-sm font-medium hover:border-ink";
  return (
    <section aria-labelledby="export-title" className="min-w-0 rounded-xl border border-rule bg-sheet">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <h2 id="export-title" className="text-lg font-semibold">Export</h2>
        <div className="flex gap-2">
          <button onClick={() => copy(code)} aria-live="polite" className={action}>
            {status === "copied" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {{ idle: "Copy", copied: "Copied", failed: "Copy blocked" }[status]}
          </button>
          <button onClick={download} className={action}><Download size={15} aria-hidden="true" />{active.filename}</button>
        </div>
      </div>
      <div role="tablist" aria-label="Export format" className="mt-3 flex gap-5 overflow-x-auto border-b border-rule px-5" onKeyDown={onKeyDown}>
        {EXPORTERS.map((e, i) => (
          <button
            key={e.id}
            ref={(el) => { tabs.current[i] = el; }}
            role="tab"
            id={`export-${e.id}`}
            aria-selected={i === index}
            aria-controls="export-panel"
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
            className={`-mb-px border-b-2 pb-2 text-sm font-medium whitespace-nowrap -outline-offset-2 ${i === index ? "border-ink" : "border-transparent text-dim hover:text-ink"}`}
          >
            {e.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="export-panel" aria-labelledby={`export-${active.id}`} className="p-5">
        <p className="mb-3 text-sm text-dim">{active.note}</p>
        <pre tabIndex={0} className="max-h-96 overflow-auto rounded-lg border border-rule bg-desk p-4 font-mono text-[0.8rem] leading-relaxed">{code}</pre>
      </div>
    </section>
  );
}
