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

## Brand voice
Source of truth: the owner's Second Brain Wiki (Superhuman Docs `KVMu8ZHt24`, table Wiki), pages
"น้ำเสียงและกฎภาษา" and "ภาษานุ่มนวล ร่วมมือ สร้างสรรค์ (v0.2)". Re-read them if they may have changed.
- Like a skilled regular mechanic who explains well: warm, clear, trustworthy. Teach, don't order; always give the reason.
- The shop is "เรา" / "we", the customer "คุณ" / "you". No ครับ/ค่ะ in the shop's voice.
- Start with what we can do, then the condition. Turn a "no" into an option. Soft in tone, never soft on numbers:
  every price has its number in the same sentence. Prices: "140 บาท" in Thai, "THB 140" in English.
- Write "ไม่มีค่าใช้จ่าย" / "no charge", never ฟรี / free. Years are C.E. American English spelling, sentence case.
- Explain any technical word briefly. Use English words Thai riders really use (bikepacking, gravel, touring).
- Thai and English carry equal weight: adapt the meaning, don't translate word for word.
- Avoid: ห้าม/must/never-style orders, threats, tour-company language ("we take you"), unprovable claims
  ("best", "100% safe"), brochure words (hidden gems, paradise). No exclamation marks in conditions or safety text.
  Emoji at most 1–2, only 🚲 🔧 🗺️ ⛰️, never next to money, damage or safety.
- Bery is a bike shop that helps people ride on their own, not a tour company.
- Text in `[square brackets]` is a placeholder waiting for real information.

## Commands
- `npm run dev` · `npm run build` · `npm test`
