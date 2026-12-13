// Shared design tokens + helpers for every profile SVG.
// One palette so the hero, ticker, timeline and live market card read as a single system.

export const T = {
  bg: '#0A0E14',
  panel: '#0F1520',
  border: '#1E293B',
  grid: '#131C2B',
  text: '#E2E8F0',
  dim: '#94A3B8',
  muted: '#5B6B82',
  accent: '#38BDF8', // cyan: identity / links
  up: '#22C55E', // green: improvements
  down: '#F43F5E', // red: things I pushed down (latency, bugs)
  amber: '#FBBF24', // terminal prompt / highlights
  violet: '#A78BFA',
};

// System monospace stack: GitHub serves SVGs as <img>, so web fonts cannot load.
export const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

// Approximate advance width of one monospace glyph, as a fraction of font-size.
export const CHAR_W = 0.6;

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const textWidth = (s, size) => [...String(s)].length * size * CHAR_W;

/** macOS-style window frame shared by the cards. */
export function windowFrame({ width, height, title }) {
  return `
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12" fill="${T.bg}" stroke="${T.border}"/>
  <path d="M0.5 12.5a12 12 0 0 1 12-12h${width - 25}a12 12 0 0 1 12 12V36.5H0.5Z" fill="${T.panel}"/>
  <line x1="0.5" y1="36.5" x2="${width - 0.5}" y2="36.5" stroke="${T.border}"/>
  <circle cx="22" cy="18.5" r="5.5" fill="#FF5F57"/><circle cx="40" cy="18.5" r="5.5" fill="#FEBC2E"/><circle cx="58" cy="18.5" r="5.5" fill="#28C840"/>
  <text x="${width / 2}" y="23" text-anchor="middle" font-size="12" fill="${T.muted}">${esc(title)}</text>`;
}

export const svgOpen = (w, h, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="${MONO}">
  <title>${esc(label)}</title>`;
