# What to bring · เตรียมของออกทริปจักรยาน

A bilingual (Thai/English) packing-list tool for Bery Bike & Co, Chiang Mai.
Practice project: it will later move into `BeryBikeCo/berybikeco-website` as the `/packing` page.

## The owner
- The shop owner does not write code. Explain changes in plain Thai, step by step.
- Never commit to `main` directly: work on a branch and open a pull request; the owner merges.

## Keep it easy to move into the website
- Mirror berybikeco-website conventions: Astro 5, TypeScript, Thai at `/`, English at `/en/`,
  thin page files that render `<PackingPage lang=…>`, text in `src/i18n/packing.ts`,
  client code in `src/scripts/packing.ts`, styles in `src/styles/packing.css` with a `.pk-` prefix.
- `src/styles/global.css` is a copy of the website's; change tokens there, not here.
- Never hard-code `/` in links: build them from `import.meta.env.BASE_URL` (GitHub Pages serves under `/what-to-bring/`).
- Pure logic (choosing items, packing bags) lives in `src/logic/` with no DOM code, and has tests in `tests/`.
- Start every file with a short plain-English comment saying what it is for.

## Data (Superhuman Docs / Coda doc `BuapSDL4K3`)
- `scripts/packing-content.mjs` reads tables by ID at build time when `CODA_API_TOKEN` is set,
  otherwise it uses the snapshot in `fixtures/packing/`.
- This repo is PUBLIC. Only ever read or commit public columns from rows ticked *Show on website*.
  Never read cost, revenue, notes, booking or customer data. Never put a token in a file or in chat.

## Brand voice (from the website)
- The shop speaks as "เรา" / "we". No ครับ/ค่ะ. Friendly and positive: say what we offer.
- Prices: "140 บาท" in Thai, "THB 140" in English.
- Write "ไม่มีค่าใช้จ่าย" / "no charge", never ฟรี / free. Years are C.E.
- Text in `[square brackets]` is a placeholder waiting for real information.

## Commands
- `npm run dev` · `npm run build` · `npm test`
