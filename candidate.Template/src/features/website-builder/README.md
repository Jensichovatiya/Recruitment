# Website Builder Feature

A Wix-style drag-and-drop website builder with multi-site support, multi-page routing, responsive editing, inline text editing, image library, AI-assisted copy, and 30+ pre-built templates.

## Public API

External code (route components, other features) should import from the package barrel:

```ts
import {
  // Types
  WebElement, SiteSettings, SiteTheme, WebsiteProject, ElementTypeDef, Device,
  // Services
  saveDraft, loadDraft, listSites, createSite, uploadAsset,
  // Data
  WEBSITE_TEMPLATES, ECOMMERCE_TEMPLATES, SECTION_BLOCKS, GOOGLE_FONTS,
  // Renderers
  renderExtra, ADVANCED_ELEMENTS, ECOMMERCE_ELEMENTS,
} from '@/features/website-builder'
```

Internal code (siblings within the feature) imports relatively (`../types`, `../data/templates`) to avoid circular barrel resolution.

## Directory layout

```
features/website-builder/
├── types.ts                 ← Single source of truth for WebElement / SiteSettings / SiteTheme
├── index.ts                 ← Public barrel (re-exports types + data + services + renderers)
│
├── data/                    ← Pure data — no I/O, no React
│   ├── index.ts             ← barrel
│   ├── theme-presets.ts     ← DEFAULT_SETTINGS, DEFAULT_THEME, THEME_PRESETS
│   ├── templates.ts         ← 6 generic starter templates + per-template draft helpers
│   ├── ecommerce-templates.ts ← 12 e-commerce starter templates
│   ├── section-blocks.ts    ← 9 reusable design blocks (hero, features, CTA, etc.)
│   ├── stock-images.ts      ← 48 curated Unsplash photos by category
│   └── google-fonts.ts      ← 25 Google Fonts + dynamic <link> loader
│
├── services/                ← Side-effecting modules (persistence, upload, AI)
│   ├── index.ts             ← barrel
│   ├── drafts.ts            ← legacy single-site draft + custom-component bank
│   ├── sites.ts             ← multi-site CRUD (preferred for new code)
│   ├── assets.ts            ← uploaded image library (data URLs in localStorage)
│   ├── clipboard.ts         ← cross-component element clipboard
│   ├── ai.ts                ← AI text suggestion gateway (swap-in via window.__websiteAi)
│   └── code-export.ts       ← project → React + TypeScript source generator
│
├── renderers/               ← Pure rendering primitives — turn WebElement → JSX
│   ├── index.ts             ← barrel
│   └── extras.tsx           ← Modern + e-commerce element renderer (used by both
│                              the in-builder preview and the public site)
│
├── components/              ← (reserved) Standalone editor UI components
├── hooks/                   ← (reserved) Custom hooks
└── utils/                   ← (reserved) Pure utilities
```

## Architectural rules

1. **`types.ts` is the only place** types are declared. Adding a field to `WebElement` here automatically flows to every consumer.

2. **Data files are pure** — no `localStorage`, no network, no React state. They export constants and pure functions.

3. **Services own all persistence**. The current implementation uses `localStorage`; the API surface is intentionally narrow so the storage backend can swap to a server-side store without touching callers. Every key is namespaced with `tracket-website-*`:
   - `tracket-website-builder-draft` — legacy single-site draft
   - `tracket-website-builder-published` — legacy published snapshot
   - `tracket-website-sites-index` — index of all sites for the user
   - `tracket-website-site-<id>` — full site project
   - `tracket-website-site-pub-<id>` — published snapshot of that site
   - `tracket-website-template-<id>` — user edits to a built-in template
   - `tracket-website-asset-<id>` — uploaded image (data URL)
   - `tracket-website-assets-index[-<siteId>]` — asset bucket
   - `tracket-website-custom-components` — user's saved component subtrees
   - `tracket-color-history` — last-used color swatches

4. **Renderers are decoupled from editor chrome**. They take `(element, theme, device)` and emit visual JSX identical between the in-builder preview and the deployed site. Selection rings, drag handles, etc. are added by the page-level builder UI as absolute overlays.

5. **The 12-column grid is universal**. Every container — top-level page, `section`, `container`, `row`, `grid`, `product-grid`, etc. — uses `display: grid; grid-template-columns: repeat(12, 1fr)`. Children control their width via `el.columns` (1-12) and the grid system handles the rest. Responsive collapse: mobile = 12, tablet ≥ 6, desktop = as-set.

## Storage swap-in for production

Each service file exposes its `localStorage` calls behind named functions. To swap in a real backend:

1. Replace the body of `services/sites.ts` with HTTP calls to your API.
2. Replace the body of `services/assets.ts` to upload to S3 / Azure Blob and return a CDN URL.
3. Replace `services/drafts.ts` similarly — or just deprecate it once all users are on multi-site.

The page components and renderers don't need to change.

## Adding a new component type

1. Decide if it's a built-in (paint-bucket of common shapes) or an extra (advanced/e-commerce).
2. **Built-in:** add a `ElementTypeDef` to one of the arrays in `pages/recruitment/website-builder.tsx` (CONTENT_ELEMENTS / LAYOUT_ELEMENTS / COMPOSITE_ELEMENTS). Add a case in `createElement` and renderers as needed.
3. **Extra:** add to `ADVANCED_ELEMENTS` or `ECOMMERCE_ELEMENTS` in `renderers/extras.tsx`, plus the `defaultChildren` and `createExtraElement` cases. The renderer's `renderExtra` switch handles its visual.
4. Components that need their own children become "composite extras" — add the type to `EXTRA_HAS_CHILDREN` so the editor knows to provide drop targets, drag-reorder, and per-child resize.

## Roadmap (not yet built — separate workstreams)

- **Backend persistence**: `localStorage` → real DB (recommended: extend `Recruitment.API` with a `Sites` / `Pages` / `Assets` table set; replace service file bodies).
- **Real publishing pipeline**: a public renderer at `*.tracket.app/<slug>` that hits the DB and SSRs / serves static HTML.
- **Custom domains** + SSL + CDN.
- **E-commerce engine**: products / inventory / Stripe checkout / orders / customer accounts. Recommend integrating a headless commerce service (Shopify Storefront API or Medusa) rather than building the engine in-house.
