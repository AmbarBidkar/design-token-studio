import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { useId } from "react";
import type { CSSProperties } from "react";
import { COLOR_KEYS, radii, typeScale } from "@/lib/tokens";
import type { Mode, Theme } from "@/lib/tokens";

const STATUSES = [
  { key: "success", Icon: CircleCheck, text: "Payment received." },
  { key: "warning", Icon: TriangleAlert, text: "Your card expires this month." },
  { key: "danger", Icon: CircleAlert, text: "We couldn’t charge your card." },
  { key: "info", Icon: Info, text: "Invoices are sent on the 1st." },
] as const;

const v = (name: string) => `var(--t-${name})`;
const space = (n: number) => `calc(var(--t-space) * ${n})`;
const text = (size: string, color = "foreground"): CSSProperties => ({ fontSize: v(`text-${size}`), color: v(color) });

/** Sample components driven only by the theme's own variables. */
export function Preview({ theme, mode }: { theme: Theme; mode: Mode }) {
  const id = useId();
  const palette = theme[mode];
  const vars = Object.fromEntries([
    ...COLOR_KEYS.map((key) => [`--t-${key}`, palette[key]]),
    ...radii(theme.radius).map(([name, px]) => [`--t-radius-${name}`, `${px}px`]),
    ...typeScale(theme.fontScale).map(([name, rem]) => [`--t-text-${name}`, `${rem}rem`]),
    ["--t-space", `${theme.spacingBase}px`],
  ]) as CSSProperties;

  const border = `1px solid ${v("border")}`;
  const button: CSSProperties = { ...text("sm"), padding: `${space(2)} ${space(3)}`, borderRadius: v("radius-md"), border, fontWeight: 600, background: "transparent" };
  const row: CSSProperties = { display: "flex", flexWrap: "wrap", gap: space(2) };

  return (
    <section
      aria-label={`${mode === "light" ? "Light" : "Dark"} preview`}
      data-preview={mode}
      style={{ ...vars, colorScheme: mode, background: v("background"), color: v("foreground"), padding: space(5), display: "grid", gap: space(5), alignContent: "start", minWidth: 0, lineHeight: 1.45 }}
    >
      <div style={{ display: "grid", gap: space(1) }}>
        <h3 style={{ ...text("2xl"), fontWeight: 700, lineHeight: 1.15, overflowWrap: "anywhere" }}>Billing</h3>
        <p style={text("base", "muted")}>
          Manage your plan, or <span style={{ color: v("primary"), textDecoration: "underline", textUnderlineOffset: 3 }}>read the docs</span>.
        </p>
      </div>

      <div style={{ background: v("surface"), border, borderRadius: v("radius-lg"), padding: space(4), display: "grid", gap: space(4) }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: space(3) }}>
          <div>
            <h4 style={{ ...text("lg"), fontWeight: 650 }}>Team plan</h4>
            <p style={text("sm", "muted")}>8 of 10 seats used</p>
          </div>
          <span style={{ ...text("xs", "success"), border: "1px solid currentColor", borderRadius: v("radius-sm"), padding: `${space(0.5)} ${space(1.5)}`, fontWeight: 600 }}>Active</span>
        </div>
        <div style={{ display: "grid", gap: space(1.5) }}>
          <label htmlFor={id} style={{ ...text("sm"), fontWeight: 600 }}>Billing email</label>
          <input
            id={id}
            defaultValue="accounts@example.com"
            autoComplete="off"
            style={{ ...text("base"), width: "100%", padding: `${space(2)} ${space(3)}`, borderRadius: v("radius-md"), border, background: v("background") }}
          />
          <p style={text("xs", "muted")}>Receipts go to this address.</p>
        </div>
        <div style={row}>
          <button style={{ ...button, background: v("primary"), borderColor: "transparent", color: v("on-primary") }}>Save changes</button>
          <button style={button}>Cancel</button>
          <button style={{ ...button, color: v("danger"), borderColor: "currentColor" }}>Delete</button>
        </div>
      </div>

      <div style={{ display: "grid", gap: space(2) }}>
        {STATUSES.map(({ key, Icon, text: message }) => (
          <p key={key} style={{ ...text("sm", key), display: "flex", alignItems: "center", gap: space(2), background: v("surface"), border: "1px solid currentColor", borderRadius: v("radius-md"), padding: `${space(2)} ${space(3)}` }}>
            <Icon size={16} aria-hidden="true" style={{ flex: "none" }} />
            {message}
          </p>
        ))}
      </div>
    </section>
  );
}
