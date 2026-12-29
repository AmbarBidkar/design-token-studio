# Design Token Studio

Edit a light and dark theme side by side, check WCAG 2.1 contrast live, and export it. No backend: the whole theme lives in the URL hash, so a link is enough to share it.

- Eleven colors per mode, corner radius, spacing base and type scale
- Contrast grades for every text pair, with a one-click fix that makes the smallest change needed
- Live preview of buttons, inputs, badges, alerts and a card in both modes
- Export to CSS variables, Tailwind v4, Tailwind v3 and DTCG JSON
- Three presets, all passing AA in both modes

```sh
npm install
npm run dev        # http://localhost:3000
npm test
npm run build
npx vercel --prod  # deploy this folder
```
