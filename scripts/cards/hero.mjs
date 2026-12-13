import { T, SANS, esc, textWidth, svgOpen, hud, glowFilter, mulberry32, sparkPaths, series, REDUCED } from '../lib/theme.mjs';
import { PROFILE as P } from '../content.mjs';

const W = 1200;
const H = 580;

/** OHLC walk from 64 to 92 (Lighthouse score), stable between renders. */
function candles(n, seed) {
  const rnd = mulberry32(seed);
  const raw = [];
  let price = 64;
  for (let i = 0; i < n; i++) {
    const open = price;
    const close = open + 28 / n + (rnd() - 0.45) * 4;
    raw.push({ open, close, wu: rnd() * 1.6, wd: rnd() * 1.6, vol: 0.3 + rnd() * 0.7 });
    price = close;
  }
  const err = 92 - raw.at(-1).close;
  let prev = 64;
  const out = raw.map((d, i) => {
    const close = d.close + (err * (i + 1)) / n;
    const c = { open: prev, close, vol: d.vol };
    c.high = Math.max(c.open, c.close) + d.wu;
    c.low = Math.min(c.open, c.close) - d.wd;
    prev = close;
    return c;
  });
  const last = out.at(-1);
  if (last.open >= last.close) last.open = last.close - 2.2;
  last.low = Math.min(last.low, last.open - 0.5);
  last.vol = 1;
  return out;
}

function chartPanel(css) {
  const Px = 700;
  const Py = 96;
  const Pw = 456;
  const Ph = 430;
  const C = { x: Px + 22, y: Py + 108, w: Pw - 86, h: 200 };
  const V = { y: C.y + C.h + 16, h: 46 };
  const data = candles(30, 4);
  const lo = Math.min(...data.map((d) => d.low)) - 1;
  const hi = Math.max(...data.map((d) => d.high)) + 1;
  const sy = (v) => C.y + C.h - ((v - lo) / (hi - lo)) * C.h;
  const step = C.w / data.length;
  const cx = (i) => C.x + step * i + step / 2;
  const out = [];

  out.push(`<rect x="${Px}" y="${Py}" width="${Pw}" height="${Ph}" rx="14" fill="${T.panel}" fill-opacity=".78" stroke="${T.border}"/>`);
  out.push(`<text x="${Px + 22}" y="${Py + 32}" font-size="14" font-weight="700" fill="${T.text}">NKHL<tspan fill="${T.muted}" font-weight="400"> / CAREER · 1D</tspan></text>`);
  out.push(`<text x="${Px + Pw - 22}" y="${Py + 32}" font-size="12" text-anchor="end" fill="${T.muted}"><tspan class="blink" fill="${T.up}">●</tspan> LIVE</text>`);
  out.push(`<text x="${Px + 22}" y="${Py + 74}" font-family="${SANS}" font-size="38" font-weight="800" fill="${T.text}">92.00</text>`);
  out.push(`<text x="${Px + 142}" y="${Py + 72}" font-size="16" font-weight="700" fill="${T.up}">▲ +28.00 (+43.75%)</text>`);
  out.push(`<text x="${Px + 22}" y="${Py + 94}" font-size="11" fill="${T.muted}">Lighthouse score · 64 → 92 · <tspan fill="${T.accent}">━ MA(5)</tspan></text>`);

  // grid + axis
  for (let g = 0; g <= 4; g++) {
    const gy = C.y + (C.h / 4) * g;
    const val = hi - ((hi - lo) / 4) * g;
    out.push(`<line x1="${C.x}" y1="${gy}" x2="${C.x + C.w}" y2="${gy}" stroke="${T.grid}" stroke-dasharray="2 4"/>`);
    if (Math.abs(gy - sy(92)) > 14) out.push(`<text x="${C.x + C.w + 10}" y="${gy + 4}" font-size="11" fill="${T.muted}">${val.toFixed(0)}</text>`);
  }

  // MA + area under it
  const ma = data.map((_, i) => {
    const win = data.slice(Math.max(0, i - 4), i + 1);
    return win.reduce((s, d) => s + d.close, 0) / win.length;
  });
  const maLine = ma.map((v, i) => `${i ? 'L' : 'M'}${cx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join('');
  out.push(`<path class="area" d="${maLine}L${cx(data.length - 1)} ${C.y + C.h}L${cx(0)} ${C.y + C.h}Z" fill="url(#maArea)"/>`);

  // candles
  data.forEach((d, i) => {
    const up = d.close >= d.open;
    const col = up ? T.up : T.down;
    const top = sy(Math.max(d.open, d.close));
    const bh = Math.max(1.5, Math.abs(sy(d.open) - sy(d.close)));
    out.push(
      `<g class="k" style="animation-delay:${(0.5 + i * 0.06).toFixed(2)}s"><line x1="${cx(i)}" y1="${sy(d.high).toFixed(1)}" x2="${cx(i)}" y2="${sy(d.low).toFixed(1)}" stroke="${col}"/><rect x="${(cx(i) - step * 0.33).toFixed(1)}" y="${top.toFixed(1)}" width="${(step * 0.66).toFixed(1)}" height="${bh.toFixed(1)}" rx="1.2" fill="${col}"/></g>`,
    );
    const vh = d.vol * V.h;
    out.push(`<rect class="k" style="animation-delay:${(0.5 + i * 0.06).toFixed(2)}s" x="${(cx(i) - step * 0.33).toFixed(1)}" y="${(V.y + V.h - vh).toFixed(1)}" width="${(step * 0.66).toFixed(1)}" height="${vh.toFixed(1)}" fill="${col}" opacity=".28"/>`);
  });
  out.push(`<path class="ma" d="${maLine}" pathLength="1" fill="none" stroke="${T.accent}" stroke-width="2" filter="url(#glowS)"/>`);

  // last price line + glowing badge
  const ly = sy(92);
  out.push(`<line x1="${C.x}" y1="${ly}" x2="${C.x + C.w}" y2="${ly}" stroke="${T.up}" stroke-dasharray="4 4" opacity=".7"/>`);
  out.push(`<circle class="pulse" cx="${cx(data.length - 1)}" cy="${ly}" r="4" fill="${T.up}"/>`);
  out.push(`<rect x="${C.x + C.w + 4}" y="${ly - 11}" width="50" height="22" rx="4" fill="${T.up}" filter="url(#glowS)"/>`);
  out.push(`<text x="${C.x + C.w + 29}" y="${ly + 4.5}" font-size="12" font-weight="800" text-anchor="middle" fill="${T.bg0}">92.00</text>`);

  // sweeping crosshair
  out.push(`<g class="scan"><line x1="${C.x}" y1="${C.y}" x2="${C.x}" y2="${V.y + V.h}" stroke="${T.accent}" stroke-opacity=".35"/><rect x="${C.x - 30}" y="${C.y}" width="30" height="${V.y + V.h - C.y}" fill="url(#scanG)"/></g>`);
  css.push(`.scan{animation:scan 6s linear 3s infinite;opacity:0}@keyframes scan{0%{opacity:0;transform:translateX(0)}8%{opacity:1}92%{opacity:1}100%{opacity:0;transform:translateX(${C.w}px)}}`);

  // order-book style footer
  const fy = Py + Ph - 52;
  out.push(`<line x1="${Px + 22}" y1="${fy}" x2="${Px + Pw - 22}" y2="${fy}" stroke="${T.border}"/>`);
  const cols = [
    ['API LATENCY', '▼ 40%', T.up],
    ['BACKEND', '▲ 30%', T.up],
    ['DB PERF', '▲ 35%', T.up],
    ['BUGS', '▼ 25%', T.up],
  ];
  cols.forEach(([k, v, c], i) => {
    const x = Px + 22 + i * ((Pw - 44) / 4);
    out.push(`<text x="${x}" y="${fy + 20}" font-size="10" letter-spacing=".5" fill="${T.muted}">${k}</text><text x="${x}" y="${fy + 40}" font-size="16" font-weight="800" fill="${c}">${esc(v)}</text>`);
  });
  return out.join('\n');
}

function leftColumn(css) {
  const X = 60;
  const out = [];
  out.push(`<text class="f1" x="${X}" y="140" font-size="14" fill="${T.accent}" letter-spacing="2">// ${esc(P.role.toUpperCase())} · ${esc(P.location)}</text>`);
  // Name: blurred neon copy behind a gradient copy. textLength pins the width on any font.
  const nameLen = 600;
  out.push(`<g class="f2"><text x="${X}" y="214" font-family="${SANS}" font-size="70" font-weight="900" textLength="${nameLen}" lengthAdjust="spacingAndGlyphs" fill="${T.accent}" opacity=".55" filter="url(#glowL)">${esc(P.name)}</text>
  <text x="${X}" y="214" font-family="${SANS}" font-size="70" font-weight="900" textLength="${nameLen}" lengthAdjust="spacingAndGlyphs" fill="url(#nameG)">${esc(P.name)}</text></g>`);
  out.push(`<text class="f3" x="${X}" y="258" font-family="${SANS}" font-size="21" fill="${T.dim}" textLength="560" lengthAdjust="spacing">${esc(P.tagline)}</text>`);

  // chips
  let cx = X;
  P.chips.forEach(([label, c], i) => {
    const w = textWidth(label, 12) + label.length * 0.5 + 34; // + letter-spacing
    out.push(`<g class="f4" style="animation-delay:${(0.9 + i * 0.12).toFixed(2)}s"><rect x="${cx}" y="284" width="${w}" height="30" rx="15" fill="${c}" fill-opacity=".09" stroke="${c}" stroke-opacity=".6"/><circle cx="${cx + 14}" cy="299" r="3.5" fill="${c}"/><text x="${cx + 23}" y="303.5" font-size="12" font-weight="700" letter-spacing=".5" fill="${c}">${esc(label)}</text></g>`);
    cx += w + 10;
  });

  // typed deploy line
  const ty = 358;
  const cmdX = X + textWidth('$ ', 15);
  const cmdW = textWidth(P.ship, 15);
  out.push(`<text x="${X}" y="${ty}" font-size="15"><tspan fill="${T.amber}">$</tspan> <tspan fill="${T.text}">${esc(P.ship)}</tspan></text>`);
  // Cover rect slides off the command; clipped to the command box so its resting place is invisible.
  out.push(`<clipPath id="cmdClip"><rect x="${cmdX - 2}" y="${ty - 16}" width="${cmdW + 6}" height="23"/></clipPath>`);
  out.push(`<g clip-path="url(#cmdClip)"><rect class="type" x="${cmdX + cmdW + 4}" y="${ty - 16}" width="${cmdW + 6}" height="23" fill="${T.bg1}"/></g>`);
  css.push(`.type{animation:type 1s steps(${P.ship.length}) 1.3s backwards}@keyframes type{from{transform:translateX(-${(cmdW + 6).toFixed(1)}px)}to{transform:none}}`);
  const checks = ['lint', 'test', 'build', 'deploy'];
  let kx = cmdX + cmdW + 18;
  checks.forEach((c, i) => {
    out.push(`<text class="ok" style="animation-delay:${(2.5 + i * 0.28).toFixed(2)}s" x="${kx}" y="${ty}" font-size="15" fill="${T.up}">✔ ${c}</text>`);
    kx += textWidth(`✔ ${c}`, 15) + 14;
  });
  out.push(`<text class="ok" style="animation-delay:3.7s" x="${kx}" y="${ty}" font-size="15" fill="${T.accent}">█</text>`);

  // KPI tiles
  const tw = 140;
  const th = 124;
  const ty0 = 392;
  P.kpis.forEach(([v, label, [a, b], c], i) => {
    const x = X + i * (tw + 12);
    const vals = series(14, a, b, 7 + i, 0.25);
    const sp = sparkPaths(vals, { x: x + 14, y: ty0 + 78, w: tw - 28, h: 30 });
    out.push(`<g class="tile" style="animation-delay:${(1.2 + i * 0.15).toFixed(2)}s">
    <rect x="${x}" y="${ty0}" width="${tw}" height="${th}" rx="12" fill="${T.panel}" fill-opacity=".8" stroke="${T.border}"/>
    <rect x="${x}" y="${ty0}" width="${tw}" height="3" rx="1.5" fill="${c}"/>
    <text x="${x + 14}" y="${ty0 + 30}" font-size="10" letter-spacing="1" fill="${T.muted}">${esc(label)}</text>
    <text x="${x + 14}" y="${ty0 + 64}" font-family="${SANS}" font-size="32" font-weight="800" fill="${T.text}">${esc(v)}</text>
    <path d="${sp.area}" fill="${c}" fill-opacity=".14"/>
    <path d="${sp.line}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="${sp.last[0].toFixed(1)}" cy="${sp.last[1].toFixed(1)}" r="3" fill="${c}"/>
  </g>`);
  });
  return out.join('\n');
}

export function renderHero() {
  const css = [];
  const left = leftColumn(css);
  const chart = chartPanel(css);
  css.push(
    `.f1,.f2,.f3,.f4,.tile{animation:rise .7s cubic-bezier(.2,.8,.2,1) backwards}.f1{animation-delay:.1s}.f2{animation-delay:.3s}.f3{animation-delay:.6s}`,
    `@keyframes rise{from{opacity:0;transform:translateY(14px)}}`,
    `.ok{animation:hide .01s backwards}@keyframes hide{from,to{opacity:0}}`,
    `.k{animation:rise .5s ease-out backwards}`,
    `.ma{stroke-dasharray:1;animation:draw 1.8s ease-in-out 2.4s backwards}@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`,
    `.area{animation:fade 1s ease 3.6s backwards}@keyframes fade{from{opacity:0}}`,
    `.blink{animation:blink 1.4s step-end infinite}@keyframes blink{50%{opacity:0}}`,
    `.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.6s ease-out infinite}@keyframes pulse{0%{transform:scale(1);opacity:1}100%{transform:scale(3.2);opacity:0}}`,
  );

  // status bar
  const bar = `<line x1="24" y1="64" x2="${W - 24}" y2="64" stroke="${T.border}"/>
  <text x="44" y="46" font-size="12" letter-spacing="1" fill="${T.muted}"><tspan class="blink" fill="${T.up}">●</tspan> MARKET OPEN<tspan fill="${T.border}">   │   </tspan>SESSION 2.5Y+<tspan fill="${T.border}">   │   </tspan>IST · ${esc(P.location)}</text>
  <text x="${W - 44}" y="46" font-size="12" letter-spacing="1" text-anchor="end" fill="${T.muted}">BUILD <tspan fill="${T.up}">PASSING ✔</tspan><tspan fill="${T.border}">   │   </tspan>OPEN TO HARD PROBLEMS</text>`;

  return `${svgOpen(W, H, `${P.name}: ${P.role}. ${P.tagline} Multi-tenant SaaS, licensing and payments, live trading. 2.5+ years in production, 1K+ users, 99.9% uptime, deploy time down 70%.`)}
<style>${css.join('\n')}${REDUCED}</style>
${hud({ w: W, h: H, id: 'hero' })}
<defs>
  <linearGradient id="nameG" x1="0" x2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#BAE6FD"/><stop offset="1" stop-color="${T.accent}"/></linearGradient>
  <linearGradient id="maArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.accent}" stop-opacity=".28"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></linearGradient>
  <linearGradient id="scanG" x1="0" x2="1"><stop offset="0" stop-color="${T.accent}" stop-opacity="0"/><stop offset="1" stop-color="${T.accent}" stop-opacity=".12"/></linearGradient>
  ${glowFilter('glowL', 14)}
  ${glowFilter('glowS', 3)}
</defs>
${bar}
${left}
${chart}
<text x="${W - 44}" y="${H - 22}" font-size="11" text-anchor="end" fill="${T.muted}">not financial advice · just shipped code</text>
<text x="44" y="${H - 22}" font-size="11" fill="${T.muted}">github.com/nikhilroyal04</text>
</svg>
`;
}
