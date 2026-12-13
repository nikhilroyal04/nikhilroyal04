#!/usr/bin/env node
// Renders the hand-designed, content-driven SVGs for the profile README:
//   assets/hero.svg      terminal session + "career chart"
//   assets/ticker.svg    scrolling tape of real impact metrics
//   assets/timeline.svg  career as a `git log --graph`
//
// Content lives in PROFILE below; edit it and run `node scripts/render-static.mjs`.
// Animations are CSS with `backwards` fill, so the un-animated state IS the final
// frame: viewers with prefers-reduced-motion (or renderers without animation)
// still see the complete card.

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { T, esc, textWidth, windowFrame, svgOpen } from './lib/theme.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const PROFILE = {
  name: 'Nikhil Chaudhary',
  session: [
    { cmd: 'whoami', out: [['Nikhil Chaudhary', T.accent, true], [' — full-stack engineer', T.text]] },
    { cmd: 'cat ./focus', out: [['multi-tenant SaaS · licensing & payments · live trading', T.dim]] },
    { cmd: 'uptime', out: [['2.5+ yrs in prod · 1K+ users · 99.9% SLA · Noida, IN', T.dim]] },
    {
      cmd: './ship --env=prod',
      out: [
        ['✔ lint  ✔ test  ✔ build  ✔ deploy', T.up],
        ['   0 errors', T.muted],
      ],
    },
  ],
  tape: [
    ['LIGHTHOUSE', '64→92', '▲ +43.8%'],
    ['API LATENCY', 'REST', '▼ -40%'],
    ['BACKEND THROUGHPUT', 'cache+index', '▲ +30%'],
    ['DEPLOY TIME', 'CI/CD+Docker', '▼ -70%'],
    ['PROD BUGS', 'automated tests', '▼ -25%'],
    ['DB PERFORMANCE', 'Mongo/MySQL', '▲ +35%'],
    ['SPRINT SUCCESS', '75→95%', '▲ +20pt'],
    ['UPTIME', 'multi-tenant', '● 99.9%'],
    ['ENGAGEMENT', 'mobile UX', '▲ +15%'],
    ['UI BUILD TIME', 'component lib', '▼ -20%'],
    ['CRITICAL DEFECTS', 'code review', '▼ -30%'],
    ['MODULES SHIPPED', 'MERN + RBAC', '▲ 12+'],
  ],
  log: [
    {
      lane: 0,
      hash: 'a91f3e2',
      refs: ['HEAD -> main', 'tag: now'],
      msg: 'feat: Full Stack @ Tech Culture — live trading & algo',
      when: 'Feb 2026 – now',
      detail: 'order execution · backtesting · real-time market data · low-latency dashboards',
    },
    {
      lane: 0,
      merge: true,
      hash: 'e47c0d9',
      refs: [],
      msg: "Merge branch 'side/ships' — products I built end to end",
      when: '2024 – 2026',
      detail: 'locationtrack.in · shadivenue.com · startupzila.com · licensing platform',
    },
    {
      lane: 1,
      hash: '5d2b8aa',
      refs: ['side/ships'],
      msg: 'feat: GPS fleet tracking, white-label licensing, multi-tenant SaaS',
      when: '',
      detail: 'Kafka · WebSockets · Redis · custom domains · wallets · KYC · tenant isolation',
    },
    {
      lane: 0,
      hash: '7c2d9b0',
      refs: [],
      msg: 'feat: Full Stack @ CMTAI — multi-tenant SaaS',
      when: 'Nov 2024 – Jan 2026',
      detail: '1K+ users @ 99.9% · APIs -40% latency · Lighthouse 64→92 · deploys -70%',
    },
    {
      lane: 0,
      hash: '3e8a41f',
      refs: [],
      msg: 'feat: MERN Stack @ Tangential Ed. Power',
      when: 'Jan 2024 – Oct 2024',
      detail: '12+ modules with RBAC · DB performance +35% · critical defects -30%',
    },
    {
      lane: 0,
      hash: '0b5f7d1',
      refs: [],
      msg: 'chore(edu): B.Sc. Computer Science @ Meerut College',
      when: '2020 – 2023',
      detail: 'git init',
    },
  ],
};

const REDUCED = `@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }`;

/* ---------------------------------------------------------------- hero */

// Deterministic PRNG so the chart is stable between renders (no noisy diffs).
function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function candles(n, seed) {
  const rnd = mulberry32(seed);
  const out = [];
  let price = 64; // Lighthouse 64 → 92, the chart's quiet in-joke
  const drift = (92 - 64) / n;
  for (let i = 0; i < n; i++) {
    const open = price;
    const close = open + drift + (rnd() - 0.42) * 4.2;
    const high = Math.max(open, close) + rnd() * 1.8;
    const low = Math.min(open, close) - rnd() * 1.8;
    out.push({ open, close, high, low });
    price = close;
  }
  // Tilt the random walk so it ends exactly at 92, then rebuild consistent OHLC.
  const err = 92 - out[n - 1].close;
  let prev = 64;
  out.forEach((d, i) => {
    const shift = (err * (i + 1)) / n;
    const close = d.close + shift;
    const wickUp = d.high - Math.max(d.open, d.close);
    const wickDn = Math.min(d.open, d.close) - d.low;
    d.open = prev;
    d.close = close;
    d.high = Math.max(d.open, d.close) + wickUp;
    d.low = Math.min(d.open, d.close) - wickDn;
    prev = close;
  });
  // Close on a green candle.
  const last = out[n - 1];
  if (last.open >= last.close) {
    last.open = last.close - 2;
    last.low = Math.min(last.low, last.open - 0.6);
  }
  return out;
}

function renderHero() {
  const W = 900;
  const H = 380;
  const FS = 14;
  const LH = 25;
  const X = 30;
  let y = 76;
  let t = 0.4; // seconds
  const CPS = 0.055; // seconds per typed character
  const css = [];
  const body = [];

  PROFILE.session.forEach((step, i) => {
    const cmdW = textWidth(step.cmd, FS);
    const cmdX = X + textWidth('$ ', FS);
    const dur = Math.max(0.25, step.cmd.length * CPS);
    body.push(`<text class="l${i}" x="${X}" y="${y}" font-size="${FS}"><tspan fill="${T.amber}">$</tspan> <tspan fill="${T.text}">${esc(step.cmd)}</tspan></text>`);
    // Cover rect sits just past the command; it animates from covering the command to here.
    body.push(`<rect class="c${i}" x="${cmdX + cmdW + 2}" y="${y - FS}" width="${cmdW + 4}" height="${FS + 6}" fill="${T.bg}"/>`);
    css.push(`.l${i}{animation:hide .01s ${t.toFixed(2)}s backwards}`);
    css.push(`.c${i}{animation:type${i} ${dur.toFixed(2)}s steps(${step.cmd.length}) ${t.toFixed(2)}s backwards}`);
    css.push(`@keyframes type${i}{from{transform:translateX(-${(cmdW + 4).toFixed(1)}px)}to{transform:translateX(0)}}`);
    t += dur + 0.25;
    y += LH;
    const spans = step.out
      .map(([s, c, bold]) => `<tspan fill="${c}"${bold ? ' font-weight="700"' : ''}>${esc(s)}</tspan>`)
      .join('');
    body.push(`<text class="o${i}" x="${X}" y="${y}" font-size="${FS}" xml:space="preserve">${spans}</text>`);
    css.push(`.o${i}{animation:hide .01s ${t.toFixed(2)}s backwards}`);
    t += 0.45;
    y += LH + 8;
  });
  // Blinking prompt at the end.
  body.push(`<text class="p" x="${X}" y="${y}" font-size="${FS}" fill="${T.amber}">$ <tspan class="cur" fill="${T.accent}">█</tspan></text>`);
  css.push(`.p{animation:hide .01s ${t.toFixed(2)}s backwards}`);
  css.push(`.cur{animation:blink 1.1s step-end ${t.toFixed(2)}s infinite}`);
  const typingDone = t;

  // ---- chart panel
  const P = { x: 548, y: 56, w: 324, h: 296 };
  const C = { x: P.x + 16, y: P.y + 62, w: P.w - 64, h: 170 };
  const data = candles(26, 4);
  const lo = Math.min(...data.map((d) => d.low)) - 1;
  const hi = Math.max(...data.map((d) => d.high)) + 1;
  const sy = (v) => C.y + C.h - ((v - lo) / (hi - lo)) * C.h;
  const step = C.w / data.length;
  const chart = [];
  for (let g = 0; g <= 4; g++) {
    const gy = C.y + (C.h / 4) * g;
    const val = hi - ((hi - lo) / 4) * g;
    chart.push(`<line x1="${C.x}" y1="${gy}" x2="${C.x + C.w}" y2="${gy}" stroke="${T.grid}"/>`);
    // Skip axis labels the "last price" badge would sit on.
    if (Math.abs(gy - sy(92)) > 14) chart.push(`<text x="${C.x + C.w + 8}" y="${gy + 4}" font-size="10" fill="${T.muted}">${val.toFixed(0)}</text>`);
  }
  data.forEach((d, i) => {
    const cx = C.x + step * i + step / 2;
    const up = d.close >= d.open;
    const col = up ? T.up : T.down;
    const top = sy(Math.max(d.open, d.close));
    const bh = Math.max(1.5, Math.abs(sy(d.open) - sy(d.close)));
    const delay = (0.3 + i * 0.07).toFixed(2);
    chart.push(
      `<g class="k" style="animation-delay:${delay}s"><line x1="${cx}" y1="${sy(d.high)}" x2="${cx}" y2="${sy(d.low)}" stroke="${col}" stroke-width="1"/><rect x="${(cx - step * 0.32).toFixed(1)}" y="${top.toFixed(1)}" width="${(step * 0.64).toFixed(1)}" height="${bh.toFixed(1)}" rx="1" fill="${col}"/></g>`,
    );
  });
  // 5-period moving average, drawn as a line after the candles land.
  const ma = data.map((_, i) => {
    const win = data.slice(Math.max(0, i - 4), i + 1);
    return win.reduce((s, d) => s + d.close, 0) / win.length;
  });
  const maPts = ma.map((v, i) => `${(C.x + step * i + step / 2).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  chart.push(`<polyline class="ma" points="${maPts}" pathLength="1" fill="none" stroke="${T.accent}" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/>`);
  const lastY = sy(92);
  chart.push(`<line x1="${C.x}" y1="${lastY}" x2="${C.x + C.w}" y2="${lastY}" stroke="${T.up}" stroke-dasharray="3 3" opacity=".6"/>`);
  chart.push(`<rect x="${C.x + C.w + 2}" y="${lastY - 9}" width="40" height="18" rx="3" fill="${T.up}"/>`);
  chart.push(`<text x="${C.x + C.w + 22}" y="${lastY + 4}" font-size="11" font-weight="700" text-anchor="middle" fill="${T.bg}">92.0</text>`);

  const stats = [
    ['API', '▼40%'],
    ['DEPLOY', '▼70%'],
    ['UPTIME', '99.9%'],
  ];
  const statsSvg = stats
    .map(([k, v], i) => {
      const sx = P.x + 16 + i * 100;
      return `<text x="${sx}" y="${P.y + P.h - 34}" font-size="10" fill="${T.muted}">${k}</text><text x="${sx}" y="${P.y + P.h - 16}" font-size="15" font-weight="700" fill="${T.up}">${esc(v)}</text>`;
    })
    .join('');

  css.push(`.k{animation:rise .45s ease-out backwards}`);
  css.push(`.ma{stroke-dasharray:1;animation:draw 1.6s ease-in-out 2.3s backwards}`);
  css.push(`@keyframes rise{from{opacity:0;transform:translateY(10px)}}`);
  css.push(`@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`);
  css.push(`@keyframes hide{from,to{opacity:0}}`);
  css.push(`@keyframes blink{50%{opacity:0}}`);
  css.push(`.live{animation:blink 1.4s step-end infinite}`);

  return `${svgOpen(W, H, `${PROFILE.name} — full-stack engineer: multi-tenant SaaS, licensing and payments, live trading systems`)}
  <style>${css.join('')}${REDUCED}</style>
  ${windowFrame({ width: W, height: H, title: 'nikhil@prod: ~/profile — zsh' })}
  <defs><clipPath id="left"><rect x="16" y="40" width="${P.x - 30}" height="${H - 50}"/></clipPath></defs>
  <g clip-path="url(#left)">${body.join('\n  ')}</g>
  <rect x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" rx="10" fill="${T.panel}" stroke="${T.border}"/>
  <text x="${P.x + 16}" y="${P.y + 26}" font-size="13" font-weight="700" fill="${T.text}">NKHL <tspan fill="${T.muted}" font-weight="400">· career · 1D</tspan></text>
  <text x="${P.x + P.w - 16}" y="${P.y + 26}" font-size="13" font-weight="700" text-anchor="end" fill="${T.up}">▲ +43.8%</text>
  <text x="${P.x + 16}" y="${P.y + 44}" font-size="10" fill="${T.muted}"><tspan class="live" fill="${T.up}">●</tspan> LIVE · Lighthouse 64 → 92 · MA(5)</text>
  ${chart.join('\n  ')}
  <line x1="${P.x + 16}" y1="${P.y + P.h - 56}" x2="${P.x + P.w - 16}" y2="${P.y + P.h - 56}" stroke="${T.border}"/>
  ${statsSvg}
  <text x="${W - 30}" y="${H - 12}" font-size="10" text-anchor="end" fill="${T.muted}">not financial advice · just shipped code</text>
  <!-- typing completes at ${typingDone.toFixed(2)}s -->
</svg>
`;
}

/* -------------------------------------------------------------- ticker */

function renderTicker() {
  const W = 900;
  const H = 42;
  const FS = 13;
  const GAP = 44;
  const items = [];
  let x = 0;
  for (const [sym, note, val] of PROFILE.tape) {
    const color = val.startsWith('●') ? T.accent : T.up;
    items.push(
      `<text x="${x.toFixed(1)}" y="26" font-size="${FS}"><tspan fill="${T.text}" font-weight="700">${esc(sym)}</tspan><tspan fill="${T.muted}"> ${esc(note)} </tspan><tspan fill="${color}" font-weight="700">${esc(val)}</tspan></text>`,
    );
    x += textWidth(`${sym} ${note} ${val}`, FS) + GAP;
    items.push(`<text x="${(x - GAP / 2 - 3).toFixed(1)}" y="26" font-size="${FS}" fill="${T.border}">│</text>`);
  }
  const loopW = x;
  const speed = 45; // px per second
  const LABEL_W = 168;
  return `${svgOpen(W, H, 'Impact tape: Lighthouse 64 to 92, API latency down 40%, deploy time down 70%, production bugs down 25%, 99.9% uptime')}
  <style>.tape{animation:scroll ${(loopW / speed).toFixed(1)}s linear infinite}@keyframes scroll{to{transform:translateX(-${loopW.toFixed(1)}px)}}${REDUCED}</style>
  <defs>
    <linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="${T.bg}"/><stop offset="1" stop-color="${T.bg}" stop-opacity="0"/></linearGradient>
    <clipPath id="box"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="8"/></clipPath>
  </defs>
  <g clip-path="url(#box)">
    <rect width="${W}" height="${H}" fill="${T.bg}"/>
    <g transform="translate(${LABEL_W + 16} 0)"><g class="tape">${items.join('')}<g transform="translate(${loopW.toFixed(1)} 0)">${items.join('')}</g></g></g>
    <rect x="${LABEL_W}" width="40" height="${H}" fill="url(#fade)"/>
    <rect width="${LABEL_W}" height="${H}" fill="${T.panel}"/>
    <line x1="${LABEL_W}" y1="0" x2="${LABEL_W}" y2="${H}" stroke="${T.border}"/>
    <circle cx="20" cy="21" r="4" fill="${T.up}"><animate attributeName="opacity" values="1;.25;1" dur="1.6s" repeatCount="indefinite"/></circle>
    <text x="32" y="25.5" font-size="12" font-weight="700" fill="${T.text}">IMPACT TAPE<tspan fill="${T.muted}" font-weight="400"> · prod</tspan></text>
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="8" fill="none" stroke="${T.border}"/>
</svg>
`;
}

/* ------------------------------------------------------------ timeline */

function renderTimeline() {
  const W = 900;
  const ROW = 56;
  const TOP = 62;
  const H = TOP + PROFILE.log.length * ROW + 6;
  const laneX = [36, 58];
  const laneColor = [T.accent, T.violet];
  const css = [];
  const rows = [];
  const lines = [];

  const rowY = (i) => TOP + i * ROW;
  // main lane: through every main commit
  const mainRows = PROFILE.log.map((c, i) => (c.lane === 0 ? i : -1)).filter((i) => i >= 0);
  lines.push(`<line x1="${laneX[0]}" y1="${rowY(mainRows[0])}" x2="${laneX[0]}" y2="${rowY(mainRows.at(-1))}" stroke="${laneColor[0]}" stroke-width="2"/>`);
  // side lane: forks off the commit below it, merges into the merge commit above it
  const sideIdx = PROFILE.log.findIndex((c) => c.lane === 1);
  const mergeIdx = PROFILE.log.findIndex((c) => c.merge);
  const forkIdx = sideIdx + 2; // forks from Tangential era
  const r = 14;
  lines.push(
    `<path d="M${laneX[0]} ${rowY(forkIdx)} C${laneX[0]} ${rowY(forkIdx) - r * 2} ${laneX[1]} ${rowY(forkIdx) - r * 2} ${laneX[1]} ${rowY(forkIdx) - r * 3} V${rowY(mergeIdx) + r * 3} C${laneX[1]} ${rowY(mergeIdx) + r * 2} ${laneX[0]} ${rowY(mergeIdx) + r * 2} ${laneX[0]} ${rowY(mergeIdx)}" fill="none" stroke="${laneColor[1]}" stroke-width="2"/>`,
  );

  PROFILE.log.forEach((c, i) => {
    const y = rowY(i);
    const cx = laneX[c.lane];
    const col = laneColor[c.lane];
    const dot = c.merge
      ? `<circle cx="${cx}" cy="${y}" r="6" fill="${T.bg}" stroke="${col}" stroke-width="2"/><circle cx="${cx}" cy="${y}" r="2" fill="${col}"/>`
      : `<circle cx="${cx}" cy="${y}" r="6" fill="${col}" stroke="${T.bg}" stroke-width="2"/>`;
    let x = 88;
    const parts = [`<text x="${x}" y="${y + 4.5}" font-size="13" fill="${T.amber}">${c.hash}</text>`];
    x += textWidth(c.hash, 13) + 10;
    for (const ref of c.refs) {
      const isHead = ref.startsWith('HEAD');
      const bw = textWidth(ref, 11) + 14;
      const fg = isHead ? T.accent : ref.startsWith('tag') ? T.amber : T.violet;
      parts.push(`<rect x="${x}" y="${y - 10}" width="${bw}" height="19" rx="9.5" fill="none" stroke="${fg}" opacity=".85"/><text x="${x + 7}" y="${y + 3.8}" font-size="11" fill="${fg}">${esc(ref)}</text>`);
      x += bw + 6;
    }
    parts.push(`<text x="${x + 4}" y="${y + 4.5}" font-size="13.5" fill="${T.text}" font-weight="${c.lane === 0 && !c.merge ? 700 : 400}">${esc(c.msg)}</text>`);
    if (c.when) parts.push(`<text x="${W - 24}" y="${y + 24}" font-size="12" text-anchor="end" fill="${T.muted}">${esc(c.when)}</text>`);
    parts.push(`<text x="88" y="${y + 24}" font-size="12" fill="${T.dim}">${esc(c.detail)}</text>`);
    rows.push(`<g class="r${i}">${dot}${parts.join('')}</g>`);
    css.push(`.r${i}{animation:in .5s ease-out ${(0.25 + i * 0.22).toFixed(2)}s backwards}`);
  });

  return `${svgOpen(W, H, 'Career as git log: Tech Culture (2026–now), CMTAI (2024–2026), Tangential Ed. Power (2024), B.Sc. Computer Science, Meerut College (2020–2023), plus side projects')}
  <style>${css.join('')}@keyframes in{from{opacity:0;transform:translateX(-8px)}}${REDUCED}</style>
  ${windowFrame({ width: W, height: H, title: '$ git log --graph --oneline career' })}
  ${lines.join('\n  ')}
  ${rows.join('\n  ')}
</svg>
`;
}

/* ---------------------------------------------------------------- main */

const outputs = {
  'assets/hero.svg': renderHero(),
  'assets/ticker.svg': renderTicker(),
  'assets/timeline.svg': renderTimeline(),
};
for (const [rel, svg] of Object.entries(outputs)) {
  const file = join(ROOT, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, svg);
  console.log(`wrote ${rel} (${(svg.length / 1024).toFixed(1)} KiB)`);
}
