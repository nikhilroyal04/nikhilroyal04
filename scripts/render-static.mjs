#!/usr/bin/env node
// Renders every content-driven SVG for the profile README from scripts/content.mjs.
// Run: npm run render
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHero } from './cards/hero.mjs';
import { renderTicker, renderSection, renderFooter } from './cards/strips.mjs';
import { renderProject, renderStack, renderTimeline } from './cards/panels.mjs';
import { SECTIONS, PROJECTS } from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const outputs = {
  'assets/hero.svg': renderHero(),
  'assets/ticker.svg': renderTicker(),
  'assets/timeline.svg': renderTimeline(),
  'assets/stack.svg': renderStack(),
  'assets/footer.svg': renderFooter(),
};
for (const s of SECTIONS) outputs[`assets/sections/${s[0]}.svg`] = renderSection(s);
for (const p of PROJECTS) outputs[`assets/projects/${p.slug}.svg`] = renderProject(p);

// Rebuild generated folders from scratch so renamed sections/projects leave no orphans.
for (const dir of ['assets/sections', 'assets/projects']) rmSync(join(ROOT, dir), { recursive: true, force: true });

for (const [rel, svg] of Object.entries(outputs)) {
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, svg);
  console.log(`wrote ${rel} (${(svg.length / 1024).toFixed(1)} KiB)`);
}
