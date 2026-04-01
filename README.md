# Invoice Builder

Local-first invoice builder with a styled editor, browser-stored presets, and exact-match PDF export.

## What it does

- Builds invoices in a single-page editor with live totals and formatting controls.
- Stores presets in `localStorage`, so nothing depends on accounts or a database.
- Exports the on-screen invoice to PDF through a server-side Chromium render for high visual fidelity.

## Why this repo is simple

This codebase is intentionally the web-only version of the product:

- No login flow
- No database
- No cloud-synced presets
- No background automation dashboard

The app is designed to feel fast, private, and easy to self-host.

## Stack

- Next.js App Router
- React 19
- Tailwind CSS 4
- `puppeteer-core` + `@sparticuz/chromium` for PDF export

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment

Copy `.env.example` to `.env.local` if you need custom local settings.

Available variables:

- `NEXT_PUBLIC_SITE_URL`
  Used by the PDF route when the request host cannot be inferred cleanly.
- `CHROME_EXECUTABLE_PATH`
  Optional local Chrome/Chromium path for environments where auto-detection is not enough.
- `VERCEL_AUTOMATION_BYPASS_SECRET`
  Optional preview bypass secret for protected Vercel environments.

## Main files

- `src/app/page.tsx`
  App entry point.
- `src/app/InvoiceApp.tsx`
  Main editor and invoice rendering logic.
- `src/components/PresetManager.tsx`
  Local preset save/load/export/import flow.
- `src/app/api/pdf/route.ts`
  PDF generation endpoint.
- `src/app/globals.css`
  Layout, print styling, and invoice theme.

## Privacy model

- Invoice data stays in the browser unless you explicitly export a PDF or preset file.
- Presets are stored locally on the current device.
- There is no account system in this version of the app.

## Commands

```bash
npm run dev
npm run build
npm run lint
```

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for the current direction of the web-only product.
