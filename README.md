# X-T4 Companion

A phone-first, offline web app for using a Fujifilm X-T4 in the field: quick reference for every setting that
matters, metering and white-balance helpers, and a depth-of-field simulator with zone focusing for manual lenses.

Single-page app with hash routes, so every screen and card has a shareable link (`#/dof/zone`,
`#/reference/photometry`) and it runs on any static host. Installable as a PWA; works offline after one visit.

## Screens

| Tab | What's there |
| --- | --- |
| Reference | Settings cards grouped as on the camera, with menu paths, start values, favourites (★) and a quick-start checklist |
| Metering | "Which mode?" scene picker, the four PHOTOMETRY modes, interlock spot AE, compensation guide, histogram primer, equivalent exposures |
| WB | WB modes, Kelvin scale with light sources and a mismatch preview, live WB shift grid, custom WB steps |
| DoF | Lens presets (XF18-55, 7Artisans 35mm F1.2 II, XC50-230, Custom), near/far/total/hyperfocal, log-distance bar, FF equivalents, zone focus mode, background-blur preview |
| More | Composition (SVG overlays on sample frames), Lenses (my lenses, name decoder, focal lengths, barrel markings, f-numbers), Settings (theme, units, saved data) |

Search (top bar) covers every setting, menu path and topic, and jumps to the card.

## Develop

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # unit tests (Vitest): DoF maths, lens limits, search, decoder
npm run test:e2e     # Playwright at 375 × 812: one smoke test per tab, search, offline
npm run build        # static output in dist/
```

`node scripts/gen-icons.mjs` re-renders the PNG app icons from `public/favicon.svg`.

## Structure

```
src/
  app/          App shell, tab bar, top bar, hash router, theme, search overlay, storage
  sections/     reference/ metering/ wb/ dof/ composition/ lenses/ more/
  lib/          dof.ts (pure maths), apertures.ts, lens.ts, exposure.ts, kelvin.ts, search.ts
  content/      settings.ts, metering.ts, wb.ts, composition.ts, lenses.ts, lensNames.ts
  components/   Card, Collapsible, Slider, Stepper, Segmented, SampleScene (placeholder photos)
tests/
  unit/         dof, lens limits, content/search/decoder
  e2e/          smoke tests at iPhone size
```

Content lives in `src/content/` as typed data; components only render it and the search index is built from the
same files. Adding a setting, scene or lens never means touching UI code.

Sample photos are SVG placeholders drawn in `src/components/SampleScene.tsx`; swap that one component for real
images later.

## Deploy

`.github/workflows/deploy.yml` runs type-check, unit and e2e tests, builds, and deploys `dist/` to GitHub Pages on
every push to the repository's default branch. One-time setup: repository **Settings → Pages → Source: GitHub Actions**. Pages serves over
HTTPS, which PWA install needs.

## Sources

Menu names and paths were checked against Fujifilm's [online X-T4 owner's manual](https://fujifilm-dsc.com/en/manual/x-t4/)
(Dec 2026). Items that could not be confirmed there are marked ⚑ in the app. Lens specs come from the makers' pages,
linked on each lens card.
