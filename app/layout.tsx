import type { Metadata } from "next";
import "@fontsource-variable/figtree/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./globals.css";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = "Design Token Studio";
const description = "Build a light and dark color, spacing and type system, check its WCAG contrast as you go, and export CSS, Tailwind or DTCG tokens.";

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, type: "website", url: "/" },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
