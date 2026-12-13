// Shared design tokens + primitives for every profile SVG.
// One palette, one frame, one type scale, so every card reads as part of one terminal.

export const T = {
  bg0: '#05080F',
  bg1: '#0B1324',
  panel: '#0C1424',
  panel2: '#101A2E',
  border: '#1C2840',
  grid: '#15203A',
  text: '#F1F5F9',
  dim: '#A5B4CC',
  muted: '#62728C',
  accent: '#38BDF8', // cyan: identity
  up: '#22C55E', // green: improvement
  down: '#F43F5E', // red
  amber: '#FBBF24',
  violet: '#A78BFA',
  pink: '#F472B6',
};

// GitHub serves SVGs through <img>: no web fonts, no JS. System stacks only.
export const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
export const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Inter, Roboto, Arial, sans-serif";

export const CHAR_W = 0.6; // monospace advance as a fraction of font-size
export const textWidth = (s, size) => [...String(s)].length * size * CHAR_W;

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Greedy word-wrap for monospace text. */
export function wrap(str, maxChars) {
  const lines = [];
  let line = '';
  for (const word of str.split(' ')) {
    if ((line + ' ' + word).trim().length > maxChars) {
      lines.push(line.trim());
      line = word;
    } else line += ' ' + word;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

// Animations use `backwards` fill: the un-animated state is the final frame, so
// reduced-motion users and static renderers still see the finished card.
export const REDUCED = '@media (prefers-reduced-motion: reduce){*{animation:none!important}}';

export const svgOpen = (w, h, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="${MONO}">
<title>${esc(label)}</title>`;

/**
 * HUD panel: gradient body, faint grid, two soft glows, gradient hairline border,
 * glowing corner brackets and an optional label tab.
 */
export function hud({ w, h, label, accent = T.accent, glow2 = T.up, x = 0, y = 0, id = 'h' }) {
  const b = 18; // bracket length
  const i = 6; // bracket inset
  const corners = [
    `M${x + i} ${y + i + b}V${y + i}H${x + i + b}`,
    `M${x + w - i - b} ${y + i}H${x + w - i}V${y + i + b}`,
    `M${x + i} ${y + h - i - b}V${y + h - i}H${x + i + b}`,
    `M${x + w - i - b} ${y + h - i}H${x + w - i}V${y + h - i - b}`,
  ].join('');
  const tab = label
    ? `<rect x="${x + 28}" y="${y - 0.5}" width="${textWidth(label, 11) + 24}" height="22" rx="0" fill="${accent}" fill-opacity=".1"/>
  <rect x="${x + 28}" y="${y - 0.5}" width="${textWidth(label, 11) + 24}" height="2" fill="${accent}"/>
  <text x="${x + 40}" y="${y + 15}" font-size="11" font-weight="700" letter-spacing="1" fill="${accent}">${esc(label)}</text>`
    : '';
  return `<defs>
  <linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${T.bg1}"/><stop offset="1" stop-color="${T.bg0}"/></linearGradient>
  <linearGradient id="${id}bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}" stop-opacity=".55"/><stop offset=".45" stop-color="${T.border}"/><stop offset="1" stop-color="${glow2}" stop-opacity=".45"/></linearGradient>
  <radialGradient id="${id}g1"><stop offset="0" stop-color="${accent}" stop-opacity=".16"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}g2"><stop offset="0" stop-color="${glow2}" stop-opacity=".11"/><stop offset="1" stop-color="${glow2}" stop-opacity="0"/></radialGradient>
  <pattern id="${id}grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#fff" stroke-opacity=".028"/></pattern>
  <clipPath id="${id}clip"><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="16"/></clipPath>
  <filter id="${id}blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>
<g clip-path="url(#${id}clip)">
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}bg)"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}grid)"/>
  <ellipse cx="${x + w * 0.12}" cy="${y}" rx="${w * 0.45}" ry="${h * 0.9}" fill="url(#${id}g1)"/>
  <ellipse cx="${x + w * 0.92}" cy="${y + h}" rx="${w * 0.4}" ry="${h * 0.8}" fill="url(#${id}g2)"/>
</g>
<rect x="${x + 0.75}" y="${y + 0.75}" width="${w - 1.5}" height="${h - 1.5}" rx="16" fill="none" stroke="url(#${id}bd)" stroke-width="1.5"/>
<path d="${corners}" fill="none" stroke="${accent}" stroke-width="5" opacity=".35" filter="url(#${id}blur)"/>
<path d="${corners}" fill="none" stroke="${accent}" stroke-width="2"/>
${tab}`;
}

/** Glow filter for neon text / lines. */
export const glowFilter = (id = 'glow', std = 5) =>
  `<filter id="${id}" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="${std}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

/** Deterministic PRNG so charts are stable between renders (no noisy diffs). */
export function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth upward-ish series from `from` to `to`, n points. */
export function series(n, from, to, seed, noise = 0.18) {
  const rnd = mulberry32(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const base = from + (to - from) * (t * t * 0.4 + t * 0.6);
    pts.push(base + (rnd() - 0.5) * (to - from) * noise * (i === 0 || i === n - 1 ? 0 : 1));
  }
  return pts;
}

/** Sparkline path + area path for values inside a box. */
export function sparkPaths(vals, { x, y, w, h }) {
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pts = vals.map((v, i) => [x + (w * i) / (vals.length - 1), y + h - ((v - lo) / (hi - lo || 1)) * h]);
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join('');
  const area = `${line}L${x + w} ${y + h}L${x} ${y + h}Z`;
  return { line, area, last: pts.at(-1) };
}
