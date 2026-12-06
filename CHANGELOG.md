# Changelog

## [5.0.0] — 2026-12-05

### Added
- Complete ATELIER v5 visual identity: Warm Archival Paper (`#f4f2ee`) and Deep Graphite (`#15171b`) with Cobalt (`#1f3fd6`) accent, plus 3 additional presets (`Vermilion Press`, `Botanical Index`, `Monograph Noir`) and comfortable Charcoal Dark mode (`#121317`).
- Self-hosted variable fonts via `@fontsource-variable/fraunces` (`full` optical sizing), `@fontsource-variable/manrope`, and `@fontsource-variable/jetbrains-mono`.
- Full multi-page Live Studio Site: Home, About, Services, Portfolio (discipline filter), Case Study detail, Journal, Blog Post reader, Contact (with validated Domain Name field), FAQ, Privacy, Terms, Thank You, and 404.
- Full Studio Desk application: Overview KPIs & interactive SVG chart, Visual Page Builder (`@dnd-kit` drag + keyboard reorder, live properties, responsive Desktop/Tablet/Mobile preview, undo/redo, version snapshots, section templates), Content Manager, Media Library with WCAG alt-text check, Leads CRM with CSV export, Analytics, Theme Studio, SEO & Sitemap preview, Team & Roles, and Settings (feature flags, JSON backup import/export, ZIP export).
- Command Palette (`Ctrl/Cmd+K`), Keyboard Shortcuts Modal (`?`), Onboarding Tour, Notifications Centre, and honest keyword-demo FAQ widget.
- 6 bespoke local studio/portfolio assets in `src/assets/images/` replacing all external Unsplash links.

### Fixed
- Eliminated pixelated/blurry text caused by missing font smoothing, sub-12px micro labels, CDN font latency, and residual transforms on text elements.
- Corrected duplicate `.price` CSS class conflict from the HTML reference by modularizing into typed React/Tailwind components.
