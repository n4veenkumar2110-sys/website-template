# ATELIER v5 — Northfield Studio

Editorial studio showcase and interactive **Studio Desk** CMS, visual block builder, and leads CRM built with React 19, TypeScript, Tailwind CSS v4, Motion, `@dnd-kit`, and self-hosted variable typography.

## Quick Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production Build & Type Check

```bash
npm run lint
npm run build
```

## Project Structure

- `src/styles/tokens.css` — Light & comfortable charcoal dark tokens plus 4 complete theme presets (`atelier-editorial`, `vermilion-press`, `botanical-index`, `monograph-noir`).
- `src/styles/base.css` — Self-hosted font rendering rules (`-webkit-font-smoothing: antialiased`, `text-rendering: optimizeLegibility`, `font-optical-sizing: auto`), fluid `clamp()` typography, and `prefers-reduced-motion` safeguards.
- `src/context/AtelierContext.tsx` — Centralized state, hash routing (`#/` and `#/desk/*`), undo/redo history, notifications, and keyboard shortcuts (`Ctrl/Cmd+K`, `?`, `Ctrl/Cmd+Z`).
- `src/data/storage.ts` — `AtelierDataAdapter` persistence interface (`LocalStorageAdapter` default, CSV export, JSON backup, JSZip workspace export).
- `src/components/site/` — Live site sections (`KineticHero`, `ServiceSpotlight`, `WorkShowcase`, `EditorialBands`, `ConversionBands`).
- `src/components/pages/` — Multi-page views (`About`, `Services`, `Portfolio`, `Case Study`, `Journal`, `Blog Post`, `Contact`, `FAQ`, `Privacy`, `Terms`, `Thank You`, `404`).
- `src/components/dashboard/` — Studio Desk (`Overview`, `Visual Builder`, `Content Manager`, `Media Library`, `Leads CRM`, `Analytics`, `Theme Studio`, `SEO & Sitemap`, `Team & Roles`, `Settings & Sync`).

## Pixel-Text Fix Summary

1. Replaced external CDN Google Fonts with self-hosted `@fontsource-variable/fraunces`, `@fontsource-variable/manrope`, and `@fontsource-variable/jetbrains-mono`.
2. Enabled `-webkit-font-smoothing: antialiased`, `-moz-osx-font-smoothing: grayscale`, `text-rendering: optimizeLegibility`, and `font-optical-sizing: auto` on `body`.
3. Raised minimum mono label size to `12px` (`--step--1` / `.font-mono-label`).
4. Scoped headline entrance animations to inner spans inside `overflow: hidden` masks so text settles cleanly at integer coordinates without lingering blur or `will-change`.

## Adding a New Visual Builder Block

1. Add the new block identifier to `BlockType` in `src/types/atelier.ts`.
2. Render the section component inside `src/components/site/BlockRenderer.tsx`.
3. Register the block label and default headline inside `BLOCK_CATALOG` in `src/components/dashboard/VisualBuilderView.tsx`.

## Adding a Theme Preset

1. Add a `[data-preset="your-preset"]` token block (plus `.dark` pair) in `src/styles/tokens.css`.
2. Add the preset ID to `ThemePresetId` in `src/types/atelier.ts` and `PRESETS` in `src/components/dashboard/ThemeCustomiserView.tsx`.

## Connecting Supabase (Free Tier)

All persistence flows through `AtelierDataAdapter` in `src/data/storage.ts` (currently `localStorage` only). To switch to Supabase:

1. Install `@supabase/supabase-js` and create an `atelier_workspaces` table with RLS (`auth.uid() = owner_id`).
2. Implement `SupabaseAdapter` matching `AtelierDataAdapter` (`load`, `save`, `reset`).
3. Swap `export const dataAdapter = new SupabaseAdapter(...)` in `src/data/storage.ts`.
