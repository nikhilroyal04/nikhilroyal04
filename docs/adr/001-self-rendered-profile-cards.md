# ADR 001: Self-rendered SVG cards instead of third-party stat widgets

## Context
The previous README relied on github-readme-stats, streak-stats and activity-graph
hosted on shared Vercel instances. They are rate-limited, often show errors, and
appear on thousands of profiles, so they look like a template.

## Options
1. Keep the third-party widgets and retheme them.
2. Self-host a fork of github-readme-stats on Vercel.
3. Render our own SVGs from scripts in this repo, refreshed by GitHub Actions.

## Decision
Option 3. All copy lives in `scripts/content.mjs`; card renderers in `scripts/cards/`
(hero, ticker, section headers, project cards, stack heatmap, career graph, footer)
share one HUD design system in `scripts/lib/theme.mjs`. `scripts/render-static.mjs`
writes them to `assets/`. `scripts/render-market.mjs` pulls live data
from the GitHub GraphQL API on a schedule and commits `assets/generated/market.svg`.

## Trade-offs
- No external runtime dependency: images are served from the repo, so they never 503.
- Zero npm dependencies; Node 22 built-ins only.
- Content changes need a re-render (`npm run render`); CI does it on push to main.
- SVGs are shown as `<img>`, so no web fonts or JS: system monospace fonts and CSS
  animations only. Animations use `backwards` fill so the static frame is the final
  frame (works with `prefers-reduced-motion`).
- The workflow's `GITHUB_TOKEN` sees public activity only. Add a read-only
  `STATS_TOKEN` secret to include private contributions.
- Gotcha: never put an SVG filter on a zero-width/height shape (e.g. a straight
  `<line>`); its filter region is empty and the shape disappears. Use a thin `<rect>`.
