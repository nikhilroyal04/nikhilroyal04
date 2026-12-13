#!/usr/bin/env node
// Renders assets/generated/market.svg: live GitHub data styled as a trading screen.
//   - 52-week "volume" bars of weekly contributions with a 4-week moving average
//   - "allocation" bar of languages by bytes across owned, non-fork repos
//   - quote board: repos, stars, followers, contributions this year, current streak
//
// Runs daily in .github/workflows/profile-assets.yml. Zero dependencies (Node 20+).
//   GITHUB_TOKEN  required. The workflow's token sees public data only.
//   STATS_TOKEN   optional PAT (read:user, repo) to include private contributions/languages.
//   GH_USER       defaults to nikhilroyal04
//   FIXTURE       path to a JSON fixture; skips the network (used for local design work).
//
// Every external call has a timeout and one retry. If GitHub is unreachable the
// script exits non-zero WITHOUT touching the existing SVG, so the profile never
// shows a broken card; the workflow simply tries again next day.

import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { T, esc, svgOpen, windowFrame, textWidth } from './lib/theme.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets/generated/market.svg');
const USER = process.env.GH_USER || 'nikhilroyal04';
const TOKEN = process.env.STATS_TOKEN || process.env.GITHUB_TOKEN;

const LANG_COLORS = {
  JavaScript: '#F7DF1E',
  TypeScript: '#3178C6',
  HTML: '#E34C26',
  CSS: '#8B5CF6',
  SCSS: '#C6538C',
  Python: '#3572A5',
  Shell: '#89E051',
  Dockerfile: '#38BDF8',
  EJS: '#A91E50',
  Java: '#B07219',
  Go: '#00ADD8',
  PHP: '#4F5D95',
};
const FALLBACK_COLORS = [T.violet, T.amber, T.accent, T.up, '#F472B6', '#2DD4BF'];

/* ----------------------------------------------------------- data access */

async function request(url, init = {}, attempt = 1) {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'User-Agent': 'profile-market-card',
      Accept: 'application/vnd.github+json',
      ...init.headers,
    },
    signal: AbortSignal.timeout(15_000),
  }).catch((err) => ({ ok: false, status: 0, statusText: err.message }));
  if (res.ok) return res.json();
  const retryable = res.status === 0 || res.status === 429 || res.status >= 500;
  if (retryable && attempt < 2) {
    await new Promise((r) => setTimeout(r, 3_000));
    return request(url, init, attempt + 1);
  }
  throw new Error(`GitHub ${res.status} ${res.statusText} for ${url}`);
}

const graphql = (query, variables) =>
  request('https://api.github.com/graphql', {
    method: 'POST',
    body: JSON.stringify({ query, variables }),
  }).then((r) => {
    if (r.errors?.length) throw new Error(`GraphQL: ${r.errors.map((e) => e.message).join('; ')}`);
    return r.data;
  });

const QUERY = `
query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100, orderBy: {field: PUSHED_AT, direction: DESC}) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 10, orderBy: {field: SIZE, direction: DESC}) { edges { size node { name color } } }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

async function load() {
  if (process.env.FIXTURE) return JSON.parse(readFileSync(process.env.FIXTURE, 'utf8'));
  if (!TOKEN) throw new Error('Set GITHUB_TOKEN (or STATS_TOKEN) to query the GitHub API.');
  const { user } = await graphql(QUERY, { login: USER });
  if (!user) throw new Error(`User ${USER} not found`);
  return user;
}

/* ------------------------------------------------------------- shaping */

export function summarize(user, now = new Date()) {
  const repos = user.repositories.nodes;
  const stars = repos.reduce((s, r) => s + r.stargazerCount, 0);

  const bytes = new Map();
  const colors = new Map();
  for (const r of repos) {
    for (const { size, node } of r.languages.edges) {
      bytes.set(node.name, (bytes.get(node.name) || 0) + size);
      if (node.color) colors.set(node.name, node.color);
    }
  }
  const total = [...bytes.values()].reduce((a, b) => a + b, 0) || 1;
  const sorted = [...bytes.entries()].sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 5).map(([name, b], i) => ({
    name,
    pct: (b / total) * 100,
    color: LANG_COLORS[name] || colors.get(name) || FALLBACK_COLORS[i % FALLBACK_COLORS.length],
  }));
  const rest = sorted.slice(5).reduce((s, [, b]) => s + b, 0);
  if (rest > 0) top.push({ name: 'Other', pct: (rest / total) * 100, color: T.muted });

  const cal = user.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) => w.contributionDays);
  const weeks = cal.weeks.map((w) => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0));

  // Current streak: consecutive days with contributions, ending today or yesterday
  // (today may simply not have activity yet when the job runs).
  const today = now.toISOString().slice(0, 10);
  let i = days.length - 1;
  if (days[i]?.date === today && days[i].contributionCount === 0) i--;
  let streak = 0;
  for (; i >= 0 && days[i].contributionCount > 0; i--) streak++;

  const best = Math.max(0, ...weeks);
  const last4 = weeks.slice(-4).reduce((a, b) => a + b, 0);
  const prev4 = weeks.slice(-8, -4).reduce((a, b) => a + b, 0);
  const momentum = prev4 === 0 ? (last4 > 0 ? 100 : 0) : ((last4 - prev4) / prev4) * 100;

  return {
    repos: user.repositories.totalCount,
    stars,
    followers: user.followers.totalCount,
    yearTotal: cal.totalContributions,
    streak,
    best,
    momentum,
    weeks,
    langs: top,
  };
}

/* ------------------------------------------------------------ rendering */

const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

export function render(s, now = new Date(), { sample = false } = {}) {
  const W = 900;
  const H = 330;
  const up = s.momentum >= 0;
  const dirColor = up ? T.up : T.down;
  const momentum = `${up ? '▲ +' : '▼ '}${Math.round(s.momentum)}%`;

  // --- quote board
  const quotes = [
    ['CONTRIB · 1Y', fmt(s.yearTotal), T.text],
    ['4W MOMENTUM', momentum, dirColor],
    ['STREAK', `${s.streak}d`, T.amber],
    ['BEST WEEK', fmt(s.best), T.text],
    ['REPOS', fmt(s.repos), T.text],
    ['STARS', fmt(s.stars), T.text],
    ['FOLLOWERS', fmt(s.followers), T.text],
  ];
  const qx = 24;
  const qw = (W - 48) / quotes.length;
  const board = quotes
    .map(
      ([k, v, c], i) => `
    <g class="q" style="animation-delay:${(0.1 + i * 0.06).toFixed(2)}s">
      <text x="${qx + i * qw}" y="66" font-size="10" fill="${T.muted}">${k}</text>
      <text x="${qx + i * qw}" y="88" font-size="19" font-weight="700" fill="${c}">${esc(v)}</text>
    </g>`,
    )
    .join('');

  // --- 52W volume chart
  const C = { x: 24, y: 136, w: W - 48 - 40, h: 100 };
  const weeks = s.weeks.slice(-52);
  const max = Math.max(1, ...weeks);
  const bw = C.w / weeks.length;
  const bars = weeks
    .map((v, i) => {
      const h = v === 0 ? 1.5 : Math.max(3, (v / max) * C.h);
      const prev = i === 0 ? v : weeks[i - 1];
      const col = v === 0 ? T.border : v >= prev ? T.up : T.down;
      return `<rect class="b" style="animation-delay:${(0.4 + i * 0.018).toFixed(3)}s" x="${(C.x + i * bw + 1).toFixed(1)}" y="${(C.y + C.h - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${col}" opacity="${v === 0 ? 1 : 0.85}"/>`;
    })
    .join('');
  const ma = weeks.map((_, i) => {
    const win = weeks.slice(Math.max(0, i - 3), i + 1);
    return win.reduce((a, b) => a + b, 0) / win.length;
  });
  const maPts = ma.map((v, i) => `${(C.x + i * bw + bw / 2).toFixed(1)},${(C.y + C.h - (v / max) * C.h).toFixed(1)}`).join(' ');
  const grid = [0, 0.5, 1]
    .map((f) => {
      const gy = C.y + C.h - f * C.h;
      return `<line x1="${C.x}" y1="${gy}" x2="${C.x + C.w}" y2="${gy}" stroke="${T.grid}"/><text x="${C.x + C.w + 8}" y="${gy + 4}" font-size="10" fill="${T.muted}">${Math.round(max * f)}</text>`;
    })
    .join('');

  // --- language allocation
  const A = { x: 24, y: 272, w: W - 48, h: 10 };
  let ax = A.x;
  const seg = s.langs
    .map((l) => {
      const w = (l.pct / 100) * A.w;
      const r = `<rect x="${ax.toFixed(1)}" y="${A.y}" width="${Math.max(0, w - 2).toFixed(1)}" height="${A.h}" fill="${l.color}"/>`;
      ax += w;
      return r;
    })
    .join('');
  let lx = A.x;
  const legend = s.langs
    .map((l) => {
      const label = `${l.name} ${l.pct.toFixed(1)}%`;
      const g = `<circle cx="${lx + 4}" cy="${A.y + 30}" r="4" fill="${l.color}"/><text x="${lx + 13}" y="${A.y + 34}" font-size="11" fill="${T.dim}">${esc(label)}</text>`;
      lx += textWidth(label, 11) + 34;
      return g;
    })
    .join('');

  const stamp = now.toISOString().slice(0, 16).replace('T', ' ');
  return `${svgOpen(W, H, `GitHub activity for ${USER}: ${s.yearTotal} contributions in the last year, ${s.streak}-day streak, ${s.repos} repositories`)}
  <style>.q{animation:in .5s ease-out backwards}.b{transform-box:fill-box;transform-origin:bottom;animation:grow .5s ease-out backwards}.ma{stroke-dasharray:1;animation:draw 1.8s ease-in-out 1.2s backwards}
  @keyframes in{from{opacity:0;transform:translateY(6px)}}@keyframes grow{from{transform:scaleY(0)}}@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
  .live{animation:blink 1.4s step-end infinite}@keyframes blink{50%{opacity:0}}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
  ${windowFrame({ width: W, height: H, title: `market data · github.com/${USER}` })}
  ${board}
  <line x1="24" y1="104" x2="${W - 24}" y2="104" stroke="${T.border}"/>
  <text x="24" y="122" font-size="11" fill="${T.dim}"><tspan font-weight="700" fill="${T.text}">52W VOLUME</tspan> · contributions / week · <tspan fill="${T.accent}">━ MA(4)</tspan></text>
  <text x="${W - 24}" y="122" font-size="10" text-anchor="end" fill="${T.muted}">${sample ? `<tspan fill="${T.amber}">● sample data · first sync pending</tspan>` : `<tspan class="live" fill="${T.up}">●</tspan> auto-updated ${stamp} UTC`}</text>
  ${grid}
  ${bars}
  <polyline class="ma" points="${maPts}" pathLength="1" fill="none" stroke="${T.accent}" stroke-width="1.8" stroke-linejoin="round"/>
  <text x="24" y="262" font-size="11" fill="${T.dim}"><tspan font-weight="700" fill="${T.text}">ALLOCATION</tspan> · languages by bytes across my repositories</text>
  <clipPath id="alloc"><rect x="${A.x}" y="${A.y}" width="${A.w}" height="${A.h}" rx="5"/></clipPath>
  <g clip-path="url(#alloc)">${seg}</g>
  ${legend}
</svg>
`;
}

/* ----------------------------------------------------------------- main */

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const user = await load();
    const svg = render(summarize(user), new Date(), { sample: Boolean(process.env.FIXTURE) });
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, svg);
    console.log(`wrote ${OUT}`);
  } catch (err) {
    console.error(`market card not updated: ${err.message}`);
    process.exit(1);
  }
}
