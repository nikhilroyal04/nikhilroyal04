import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize, render } from '../scripts/render-market.mjs';

const day = (date, n) => ({ date, contributionCount: n });
const user = (days, langs = []) => ({
  followers: { totalCount: 3 },
  repositories: {
    totalCount: 2,
    nodes: [
      { stargazerCount: 4, languages: { edges: langs } },
      { stargazerCount: 1, languages: { edges: [] } },
    ],
  },
  contributionsCollection: {
    contributionCalendar: {
      totalContributions: days.reduce((s, d) => s + d.contributionCount, 0),
      weeks: [{ contributionDays: days }],
    },
  },
});
const NOW = new Date('2026-12-13T06:00:00Z');

test('streak ignores an empty "today" (job may run before any activity)', () => {
  const s = summarize(user([day('2026-12-10', 0), day('2026-12-11', 2), day('2026-12-12', 1), day('2026-12-13', 0)]), NOW);
  assert.equal(s.streak, 2);
});

test('streak breaks on an empty past day', () => {
  const s = summarize(user([day('2026-12-11', 0), day('2026-12-12', 0), day('2026-12-13', 5)]), NOW);
  assert.equal(s.streak, 1);
});

test('stars are summed and languages ranked by bytes with Other bucket', () => {
  const lang = (name, size) => ({ size, node: { name, color: null } });
  const edges = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((n, i) => lang(n, 700 - i * 100));
  const s = summarize(user([day('2026-12-13', 1)], edges), NOW);
  assert.equal(s.stars, 5);
  assert.deepEqual(s.langs.map((l) => l.name), ['A', 'B', 'C', 'D', 'E', 'Other']);
  assert.ok(Math.abs(s.langs.reduce((a, l) => a + l.pct, 0) - 100) < 1e-9);
});

test('momentum handles a zero baseline without dividing by zero', () => {
  const s = summarize(user([day('2026-12-13', 3)]), NOW);
  assert.equal(s.momentum, 100);
});

test('render escapes text and emits a valid-looking SVG', () => {
  const s = summarize(user([day('2026-12-13', 1)], [{ size: 10, node: { name: 'C<&>', color: null } }]), NOW);
  const svg = render(s, NOW);
  assert.match(svg, /^<svg[\s\S]*<\/svg>\n$/);
  assert.ok(svg.includes('C&lt;&amp;&gt;'));
  assert.ok(!svg.includes('C<&>'));
});
