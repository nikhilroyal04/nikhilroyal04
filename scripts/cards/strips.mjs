// Thin full-width strips: impact ticker, section headers, footer.
import { T, SANS, esc, textWidth, svgOpen, glowFilter, REDUCED, series } from '../lib/theme.mjs';
import { TAPE } from '../content.mjs';

const W = 1200;

export function renderTicker() {
  const H = 56;
  const FS = 15;
  const GAP = 56;
  const items = [];
  let x = 0;
  for (const [sym, note, val] of TAPE) {
    const color = val.startsWith('●') ? T.accent : T.up;
    items.push(
      `<text x="${x.toFixed(1)}" y="34" font-size="${FS}"><tspan fill="${T.text}" font-weight="800">${esc(sym)}</tspan><tspan fill="${T.muted}"> ${esc(note)} </tspan><tspan fill="${color}" font-weight="800">${esc(val)}</tspan></text>`,
    );
    x += textWidth(`${sym} ${note} ${val}`, FS) + GAP;
    items.push(`<path d="M${(x - GAP / 2).toFixed(1)} 23l4 5-4 5-4-5z" fill="${T.border}"/>`);
  }
  const loopW = x;
  const LW = 200;
  return `${svgOpen(W, H, 'Impact tape: Lighthouse 64 to 92, API latency down 40%, backend throughput up 30%, deploy time down 70%, production bugs down 25%, database performance up 35%, sprint success 75 to 95%, 99.9% uptime')}
<style>.tape{animation:scroll ${(loopW / 50).toFixed(1)}s linear infinite}@keyframes scroll{to{transform:translateX(-${loopW.toFixed(1)}px)}}${REDUCED}</style>
<defs>
  <linearGradient id="bg" x1="0" x2="1"><stop offset="0" stop-color="${T.bg1}"/><stop offset="1" stop-color="${T.bg0}"/></linearGradient>
  <linearGradient id="fadeL" x1="0" x2="1"><stop offset="0" stop-color="${T.bg1}"/><stop offset="1" stop-color="${T.bg1}" stop-opacity="0"/></linearGradient>
  <linearGradient id="fadeR" x1="0" x2="1"><stop offset="0" stop-color="${T.bg0}" stop-opacity="0"/><stop offset="1" stop-color="${T.bg0}"/></linearGradient>
  <linearGradient id="bd" x1="0" x2="1"><stop offset="0" stop-color="${T.up}" stop-opacity=".6"/><stop offset=".5" stop-color="${T.border}"/><stop offset="1" stop-color="${T.accent}" stop-opacity=".6"/></linearGradient>
  <clipPath id="box"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
</defs>
<g clip-path="url(#box)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <g transform="translate(${LW + 24} 0)"><g class="tape">${items.join('')}<g transform="translate(${loopW.toFixed(1)} 0)">${items.join('')}</g></g></g>
  <rect x="${LW}" width="60" height="${H}" fill="url(#fadeL)"/>
  <rect x="${W - 80}" width="80" height="${H}" fill="url(#fadeR)"/>
  <rect width="${LW}" height="${H}" fill="${T.bg1}"/>
  <rect width="${LW}" height="${H}" fill="${T.up}" fill-opacity=".08"/>
  <line x1="${LW}" y1="0" x2="${LW}" y2="${H}" stroke="${T.up}" stroke-opacity=".5"/>
  <circle cx="26" cy="28" r="5" fill="${T.up}"><animate attributeName="r" values="5;9;5" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></circle>
  <circle cx="26" cy="28" r="4" fill="${T.up}"/>
  <text x="42" y="33" font-size="14" font-weight="800" letter-spacing="1" fill="${T.text}">IMPACT<tspan fill="${T.up}"> TAPE</tspan></text>
</g>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="12" fill="none" stroke="url(#bd)" stroke-width="1.5"/>
</svg>
`;
}

export function renderSection([, num, title, sub]) {
  const H = 64;
  const titleW = title.length * 19;
  const subX = 92 + titleW + 22;
  const subW = textWidth(sub, 14);
  const lineX = subX + subW + 24;
  return `${svgOpen(W, H, `${num}. ${title}: ${sub}`)}
<style>.dot{animation:run 4s cubic-bezier(.6,0,.4,1) infinite}@keyframes run{0%{transform:translateX(0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateX(${(W - 8 - lineX).toFixed(0)}px);opacity:0}}${REDUCED}</style>
<defs>
  <linearGradient id="ln" x1="0" x2="1"><stop offset="0" stop-color="${T.accent}" stop-opacity=".8"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></linearGradient>
  <linearGradient id="tg" x1="0" x2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#BAE6FD"/></linearGradient>
  ${glowFilter('g', 4)}
</defs>
<rect x="2" y="14" width="68" height="36" rx="8" fill="${T.accent}" fill-opacity=".1" stroke="${T.accent}" stroke-opacity=".55"/>
<text x="36" y="38.5" font-size="17" font-weight="800" text-anchor="middle" fill="${T.accent}">${num}</text>
<text x="92" y="42" font-family="${SANS}" font-size="30" font-weight="900" letter-spacing="2" textLength="${titleW}" lengthAdjust="spacingAndGlyphs" fill="url(#tg)">${esc(title)}</text>
<text x="${subX}" y="41" font-size="14" fill="${T.muted}"><tspan fill="${T.amber}">$</tspan> ${esc(sub)}</text>
<line x1="${lineX}" y1="36" x2="${W - 2}" y2="36" stroke="url(#ln)" stroke-width="1.5"/>
<circle class="dot" cx="${lineX}" cy="36" r="3.5" fill="${T.accent}" filter="url(#g)"/>
</svg>
`;
}

export function renderFooter() {
  const H = 190;
  const vals = series(60, 30, 140, 99, 0.35);
  const pts = vals.map((v, i) => `${i ? 'L' : 'M'}${((W * i) / 59).toFixed(1)} ${(H - 28 - v * 0.35).toFixed(1)}`).join('');
  return `${svgOpen(W, H, 'Footer: $ exit. Connection to nikhil@prod closed. Thanks for scrolling.')}
<style>.ln{stroke-dasharray:1;animation:draw 3s ease-in-out .3s backwards}@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.cur{animation:blink 1.1s step-end infinite}@keyframes blink{50%{opacity:0}}${REDUCED}</style>
<defs>
  <linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.accent}" stop-opacity=".22"/><stop offset="1" stop-color="${T.accent}" stop-opacity="0"/></linearGradient>
  <linearGradient id="lg" x1="0" x2="1"><stop offset="0" stop-color="${T.accent}" stop-opacity="0"/><stop offset=".3" stop-color="${T.accent}"/><stop offset=".7" stop-color="${T.up}"/><stop offset="1" stop-color="${T.up}" stop-opacity="0"/></linearGradient>
  ${glowFilter('g', 4)}
</defs>
<path d="${pts}L${W} ${H}L0 ${H}Z" fill="url(#ar)"/>
<path class="ln" d="${pts}" pathLength="1" fill="none" stroke="url(#lg)" stroke-width="2.5" filter="url(#g)"/>
<text x="${W / 2}" y="48" text-anchor="middle" font-size="20" fill="${T.text}"><tspan fill="${T.amber}">$</tspan> exit<tspan class="cur" fill="${T.accent}"> █</tspan></text>
<text x="${W / 2}" y="74" text-anchor="middle" font-size="13" letter-spacing="1" fill="${T.muted}">connection to nikhil@prod closed · thanks for scrolling</text>
</svg>
`;
}
