# Invoice Builder — Product Documentation

## Overview
This app is a single‑page invoice editor that lets users fill in invoice details, line items, and payment instructions in a structured, styled layout. It is designed to mimic a high‑fidelity invoice template while remaining fully editable in the browser. Users can download a PDF that matches the on‑screen layout.

This repo is the web-only version of the product. Presets are local to the browser and there is no login or database layer.

## Presets
Presets are stored locally in the browser (localStorage). They are optional, device‑specific, and do not sync across devices.

- Save and load presets from the Presets panel.
- Export presets to a JSON file and import them later on the same or another device.
- Clearing browser storage removes presets.

## Core Features
- Editable invoice template with inline inputs and textareas.
- Line‑item table with live totals, tax, and discount support.
- Optional Purchase Order field and row shading controls.
- Currency selection and configurable date formats.
- Server‑rendered PDF export for exact visual fidelity.

## Key Screens
- **Editor** (`src/app/InvoiceApp.tsx`): The main editor and preview sheet.
- **Invoice Sheet** (the `.invoice-sheet` element): The printable template area.

## PDF Export (Exact Match)
PDFs are generated server‑side using headless Chromium for 1:1 rendering across browsers.

### Flow
1. Client gathers invoice state and specific field values (`data-field` inputs) and POSTs to `/api/pdf`.
2. Server launches headless Chromium, opens the app, injects invoice data, and waits for render.
3. The server isolates `.invoice-sheet` and exports the PDF at exact pixel dimensions.

### API
- `POST /api/pdf`
  - Body: `{ data: { state, fields }, filename? }`
  - Returns: `application/pdf` binary

### Environment
- **Vercel**: Uses `@sparticuz/chromium` automatically.
- **Local/VPS**: Set `CHROME_EXECUTABLE_PATH` if Chromium isn’t auto‑located.
- Optional: `NEXT_PUBLIC_SITE_URL` if headers don’t provide host information.

## Data Model
The invoice state lives in React state in `src/app/InvoiceApp.tsx` and includes:
- Line items (`rows`)
- Currency and formatting (`currency`, `dateFormat`)
- Toggles and labels (`taxEnabled`, `taxLabel`, `discountEnabled`, `discountLabel`, `poEnabled`, `shadingEnabled`, `shadingColor`)
- Header fields (`invoiceDate`, `billedTo`, `from`)

Fields not stored in state are tagged with `data-field` so they are captured for PDF export.

## File Map
- `src/app/page.tsx`: App entry point.
- `src/app/InvoiceApp.tsx`: UI, state, and export client.
- `src/app/api/pdf/route.ts`: Server‑side PDF renderer.
- `src/app/globals.css`: Invoice template styles.
- `DOCUMENTATION.md`: Product overview (this file).

## Development Commands
- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — lint

## Notes & Constraints
- The editor is the source of truth for layout; changes here affect PDF output.
- Keep `data-field` attributes in sync when adding new editable fields.
- PDF rendering relies on a live app render; ensure public URLs are reachable in production.
