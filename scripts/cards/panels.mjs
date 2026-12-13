// Larger panels: project position cards, stack sector heatmap, career git graph.
import { T, SANS, esc, textWidth, wrap, svgOpen, hud, glowFilter, REDUCED, series, sparkPaths, mulberry32 } from '../lib/theme.mjs';
import { STACK, LOG } from '../content.mjs';

/* --------------------------------------------------------- project card */

export function renderProject(p) {
  const W = 600;
  const H = 392; // fixed so cards in a row line up
  const c = p.color;
  const live = p.status === 'LIVE';
  const pillC = live ? T.up : T.amber;
  const pillW = textWidth(`● ${p.status}`, 12) + 22;
  const lines = wrap(p.desc, 56).slice(0, 3);
  const sp = sparkPaths(series(24, 10, 40, p.seed, 0.35), { x: 30, y: 226, w: W - 60, h: 46 });

  // chips, wrapped to two rows max
  const chips = [];
  let cx = 30;
  let cy = 300;
  for (const s of p.stack) {
    const w = textWidth(s, 12) + 22;
    if (cx + w > W - 30) {
      cx = 30;
      cy += 34;
    }
    chips.push(`<rect x="${cx}" y="${cy}" width="${w}" height="26" rx="6" fill="${T.panel2}" stroke="${T.border}"/><text x="${cx + 11}" y="${cy + 17.5}" font-size="12" fill="${T.dim}">${esc(s)}</text>`);
    cx += w + 8;
  }
  const h = Math.max(H, cy + 50);

  return `${svgOpen(W, h, `${p.ticker} ${p.title}: ${p.subtitle}. ${p.desc} Built with ${p.stack.join(', ')}.`)}
<style>.ln{stroke-dasharray:1;animation:draw 2s ease-in-out .4s backwards}@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.ar{animation:fade 1s ease 1.6s backwards}@keyframes fade{from{opacity:0}}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-out infinite}@keyframes pulse{0%{transform:scale(1);opacity:.9}100%{transform:scale(3.4);opacity:0}}${REDUCED}</style>
${hud({ w: W, h, accent: c, glow2: c, id: 'p' })}
<defs>
  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>
  ${glowFilter('g', 3)}
</defs>
<text x="30" y="50" font-size="16" font-weight="800" letter-spacing="1" fill="${c}">${esc(p.ticker)}</text>
<text x="${30 + textWidth(p.ticker, 16) + 12}" y="50" font-size="12" fill="${T.muted}">· ${esc(p.subtitle.toUpperCase())}</text>
<rect x="${W - 30 - pillW}" y="32" width="${pillW}" height="26" rx="13" fill="${pillC}" fill-opacity=".12" stroke="${pillC}" stroke-opacity=".6"/>
<text x="${W - 30 - pillW / 2}" y="49.5" font-size="12" font-weight="800" text-anchor="middle" fill="${pillC}">● ${esc(p.status)}</text>
<text x="30" y="106" font-family="${SANS}" font-size="36" font-weight="900" fill="${T.text}">${esc(p.title)}</text>
${lines.map((l, i) => `<text x="30" y="${148 + i * 24}" font-size="15" fill="${T.dim}">${esc(l)}</text>`).join('\n')}
<path class="ar" d="${sp.area}" fill="url(#ag)"/>
<path class="ln" d="${sp.line}" pathLength="1" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" filter="url(#g)"/>
<circle class="pulse" cx="${sp.last[0].toFixed(1)}" cy="${sp.last[1].toFixed(1)}" r="4" fill="${c}"/>
<circle cx="${sp.last[0].toFixed(1)}" cy="${sp.last[1].toFixed(1)}" r="4" fill="${c}"/>
${chips.join('\n')}
</svg>
`;
}

/* ------------------------------------------------------ stack heatmap */

export function renderStack() {
  const W = 1200;
  const top = 64;
  const gap = 10;
  const colW = (W - 48 - gap * (STACK.length - 1)) / STACK.length;
  const bigH = 108;
  const smH = 70;
  const rows = Math.ceil((STACK[0][2].length - 1) / 2);
  const H = top + 34 + bigH + gap + rows * (smH + gap) + 18;
  const rnd = mulberry32(5);
  const out = [];
  const css = [];
  let n = 0;

  STACK.forEach(([sector, c, items], si) => {
    const x0 = 24 + si * (colW + gap);
    out.push(`<text x="${x0}" y="${top + 16}" font-size="12" font-weight="800" letter-spacing="1.5" fill="${c}">${esc(sector)}</text>`);
    out.push(`<rect x="${x0}" y="${top + 24}" width="${colW}" height="2" fill="${c}" opacity=".5"/>`);
    items.forEach((name, i) => {
      let x;
      let y;
      let w;
      let h;
      if (i === 0) {
        [x, y, w, h] = [x0, top + 34, colW, bigH];
      } else {
        const r = Math.floor((i - 1) / 2);
        const col = (i - 1) % 2;
        w = (colW - gap) / 2;
        h = smH;
        x = x0 + col * (w + gap);
        y = top + 34 + bigH + gap + r * (smH + gap);
      }
      const op = i === 0 ? 0.42 : 0.12 + rnd() * 0.2;
      const fs = i === 0 ? 26 : 15;
      out.push(`<g class="t" style="animation-delay:${(0.15 + n * 0.035).toFixed(3)}s">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}" fill-opacity="${op.toFixed(2)}" stroke="${c}" stroke-opacity="${i === 0 ? 0.8 : 0.3}"/>
  <text x="${x + 14}" y="${y + (i === 0 ? 50 : 30)}" font-family="${SANS}" font-size="${fs}" font-weight="800" fill="${T.text}">${esc(name)}</text>
  ${i === 0 ? `<text x="${x + 14}" y="${y + 78}" font-size="11" letter-spacing="1" fill="${T.text}" opacity=".7">SECTOR LEADER</text>` : `<rect x="${x + 14}" y="${y + h - 20}" width="22" height="3" rx="1.5" fill="${c}" opacity=".8"/>`}
</g>`);
      n++;
    });
  });
  css.push(`.t{animation:pop .5s cubic-bezier(.2,.8,.2,1) backwards}@keyframes pop{from{opacity:0;transform:translateY(10px)}}`);
  css.push(`.sh{animation:shine 5s ease-in-out 2s infinite}@keyframes shine{0%{transform:translateX(-300px)}60%,100%{transform:translateX(${W + 300}px)}}`);

  return `${svgOpen(W, H, `Stack heatmap. ${STACK.map(([s, , i]) => `${s}: ${i.join(', ')}`).join('. ')}.`)}
<style>${css.join('')}${REDUCED}</style>
${hud({ w: W, h: H, label: 'SECTOR HEATMAP · PRODUCTION STACK', id: 's' })}
<defs>
  <linearGradient id="shG" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <clipPath id="shC"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
</defs>
<text x="${W - 30}" y="44" font-size="11" text-anchor="end" fill="${T.muted}">tiles = tools I run in production, grouped by sector</text>
${out.join('\n')}
<g clip-path="url(#shC)"><rect class="sh" x="-200" y="0" width="200" height="${H}" fill="url(#shG)" transform="skewX(-20)"/></g>
</svg>
`;
}

/* ------------------------------------------------------- career graph */

export function renderTimeline() {
  const W = 1200;
  const ROW = 76;
  const TOP = 84;
  const H = TOP + LOG.length * ROW - 6;
  const laneX = [52, 82];
  const laneColor = [T.accent, T.violet];
  const css = [];
  const rows = [];
  const rowY = (i) => TOP + i * ROW;

  const mainRows = LOG.map((c, i) => (c.lane === 0 ? i : -1)).filter((i) => i >= 0);
  const sideIdx = LOG.findIndex((c) => c.lane === 1);
  const mergeIdx = LOG.findIndex((c) => c.merge);
  const forkIdx = sideIdx + 2;
  const r = 18;
  // A rect, not a <line>: a filter on a zero-width bbox gets an empty filter region and vanishes.
  const lanes = `<rect x="${laneX[0] - 1.5}" y="${rowY(mainRows[0])}" width="3" height="${rowY(mainRows.at(-1)) - rowY(mainRows[0])}" fill="${laneColor[0]}" filter="url(#g)"/>
<path d="M${laneX[0]} ${rowY(forkIdx)} C${laneX[0]} ${rowY(forkIdx) - r * 1.6} ${laneX[1]} ${rowY(forkIdx) - r * 1.4} ${laneX[1]} ${rowY(forkIdx) - r * 2.6} V${rowY(mergeIdx) + r * 2.6} C${laneX[1]} ${rowY(mergeIdx) + r * 1.4} ${laneX[0]} ${rowY(mergeIdx) + r * 1.6} ${laneX[0]} ${rowY(mergeIdx)}" fill="none" stroke="${laneColor[1]}" stroke-width="3" filter="url(#g)"/>`;

  LOG.forEach((c, i) => {
    const y = rowY(i);
    const cx = laneX[c.lane];
    const col = laneColor[c.lane];
    const head = i === 0;
    const dot = c.merge
      ? `<circle cx="${cx}" cy="${y}" r="8" fill="${T.bg1}" stroke="${col}" stroke-width="3"/>`
      : `${head ? `<circle class="pulse" cx="${cx}" cy="${y}" r="8" fill="${col}"/>` : ''}<circle cx="${cx}" cy="${y}" r="8" fill="${col}" stroke="${T.bg1}" stroke-width="3"/>`;
    let x = 124;
    const parts = [`<text x="${x}" y="${y + 6}" font-size="16" fill="${T.amber}">${c.hash}</text>`];
    x += textWidth(c.hash, 16) + 14;
    for (const ref of c.refs) {
      const fg = ref.startsWith('HEAD') ? T.accent : ref.startsWith('tag') ? T.amber : T.violet;
      const bw = textWidth(ref, 13) + 18;
      parts.push(`<rect x="${x}" y="${y - 12}" width="${bw}" height="24" rx="12" fill="${fg}" fill-opacity=".1" stroke="${fg}" stroke-opacity=".7"/><text x="${x + 9}" y="${y + 4.5}" font-size="13" font-weight="700" fill="${fg}">${esc(ref)}</text>`);
      x += bw + 8;
    }
    const strong = c.lane === 0 && !c.merge;
    parts.push(`<text x="${x + 6}" y="${y + 6}" font-size="17" font-weight="${strong ? 800 : 400}" fill="${strong ? T.text : T.dim}">${esc(c.msg)}</text>`);
    parts.push(`<text x="124" y="${y + 32}" font-size="14" fill="${T.muted}">${esc(c.detail)}</text>`);
    if (c.when) {
      const ww = textWidth(c.when, 13) + 20;
      parts.push(`<rect x="${W - 30 - ww}" y="${y - 12}" width="${ww}" height="24" rx="6" fill="${T.panel2}" stroke="${T.border}"/><text x="${W - 30 - ww / 2}" y="${y + 4.5}" font-size="13" text-anchor="middle" fill="${head ? T.up : T.dim}">${esc(c.when)}</text>`);
    }
    rows.push(`<g class="r" style="animation-delay:${(0.3 + i * 0.25).toFixed(2)}s">${dot}${parts.join('')}</g>`);
  });
  css.push(`.r{animation:in .6s cubic-bezier(.2,.8,.2,1) backwards}@keyframes in{from{opacity:0;transform:translateX(-12px)}}`);
  css.push(`.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 1.8s ease-out infinite}@keyframes pulse{0%{transform:scale(1);opacity:.8}100%{transform:scale(2.6);opacity:0}}`);

  return `${svgOpen(W, H, `Career as git log. ${LOG.map((c) => `${c.msg} (${c.when || 'side projects'}): ${c.detail}`).join('. ')}`)}
<style>${css.join('')}${REDUCED}</style>
${hud({ w: W, h: H, label: '$ GIT LOG --GRAPH CAREER', accent: T.violet, glow2: T.accent, id: 't' })}
<defs>${glowFilter('g', 3)}</defs>
${lanes}
${rows.join('\n')}
</svg>
`;
}
