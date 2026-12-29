import { ImageResponse } from "next/og";
import { PRESETS } from "@/lib/tokens";

export const alt = "Design Token Studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#1a1a19", color: "#efefec" }}>
        <div style={{ display: "flex", gap: 14, marginBottom: 48 }}>
          {Object.values(PRESETS).flatMap((t) => [t.dark.primary, t.dark.success, t.dark.warning, t.dark.danger]).map((c, i) => (
            <div key={i} style={{ width: 70, height: 70, borderRadius: 14, background: c }} />
          ))}
        </div>
        <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>Design Token Studio</div>
        <div style={{ fontSize: 34, marginTop: 22, color: "#aeaea7" }}>Colors, spacing and type, with live WCAG checks and export.</div>
      </div>
    ),
    size,
  );
}
