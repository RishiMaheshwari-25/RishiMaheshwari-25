// Shared drawing kit: themes, the looping animation clock, fonts and the card wrapper.
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import subsetFont from 'subset-font';
import * as simpleIcons from 'simple-icons';

export const THEMES = {
  light: {
    mode: 'light', card: '#FBF3EC', border: '#EAD3CC', text: '#1E0B0C', muted: '#7A5E5A',
    levels: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'],
    accent: '#E1141A',
    // Photo shades, ordered from the darkest pixel to the brightest.
    face: ['#4A0508', '#73080C', '#9A0B10', '#E1141A', '#EC5049', '#F08A80', '#F7C6BF'],
    langs: ['#9A0B10', '#E1141A', '#F08A80', '#F7C6BF', '#7A5E5A', '#C9B2AC'],
  },
  dark: {
    mode: 'dark', card: '#140A0B', border: '#2E1A1C', text: '#FBF3EC', muted: '#A98F8B',
    levels: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'],
    accent: '#FF5A5E',
    face: ['#3D0C10', '#5A0D12', '#9A1218', '#C0131A', '#E1141A', '#FF5A5E', '#FFB0AE'],
    langs: ['#FF5A5E', '#E1141A', '#9A1218', '#5A0D12', '#A98F8B', '#57403D'],
  },
};

export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const n = (v) => Math.round(v * 100) / 100;

const require = createRequire(import.meta.url);
const fontFile = (weight) =>
  readFile(require.resolve(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${weight}-normal.woff2`));
const FONTS = { 400: await fontFile(400), 700: await fontFile(700) };

/** Seeded random numbers, so the same input always renders the same file. */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each animation: [state before it starts, in-between keyframes, finished state, duration in seconds]
const MOTIONS = {
  pop: ['opacity:0;transform:scale(0)', [[0.7, 'opacity:1;transform:scale(1.18)']], 'opacity:1;transform:scale(1)', 0.45],
  fade: ['opacity:0', [], 'opacity:1', 0.5],
  drop: ['opacity:0;transform:translateY(-70px)', [[0.75, 'opacity:1;transform:translateY(5px)']], 'opacity:1;transform:translateY(0)', 0.55],
  flip: ['opacity:0;transform:scaleX(0)', [[0.7, 'opacity:1;transform:scaleX(1.08)']], 'opacity:1;transform:scaleX(1)', 0.55],
  // Visible only while building; hidden once the card is finished.
  noise: ['opacity:1', [], 'opacity:0', 0.6],
  flash: ['opacity:0', [[0.4, 'opacity:.85']], 'opacity:0', 0.7],
};

/**
 * One SVG card. Every animated element shares the same cycle length, so the card
 * builds, holds and clears together. Base styles are always the finished card.
 */
export class Card {
  constructor(theme, width, height, { cycle = 12, label = '' } = {}) {
    Object.assign(this, { theme, width, height, cycle, label });
    this.body = [];
    this.frames = new Map();
    this.chars = { 400: new Set(), 700: new Set() };
  }

  add(...parts) {
    this.body.push(...parts);
    return this;
  }

  /** Class name for an element that starts `motion` at `start` seconds into each loop. */
  anim(motion, start) {
    const s = Math.round(start * 20) / 20;
    const name = `${motion}${Math.round(s * 100)}`;
    if (!this.frames.has(name)) {
      const [from, mid, to, duration] = MOTIONS[motion];
      const T = this.cycle;
      const pct = (sec) => `${n((sec / T) * 100)}%`;
      const clear = T * 0.9 + Math.min(s, 6) * 0.07; // clears in the same order it built
      let css = `0%,${pct(s)}{${from}}`;
      for (const [at, state] of mid) css += `${pct(s + duration * at)}{${state}}`;
      css += `${pct(s + duration)},${pct(clear)}{${to}}${pct(clear + 0.3)},100%{${from}}`;
      this.frames.set(name, `.${name}{animation:${name} ${T}s linear infinite}@keyframes ${name}{${css}}`);
    }
    return `a ${name}`;
  }

  text(x, y, value, { size = 22, fill = this.theme.text, weight = 400, anchor, spacing } = {}) {
    for (const ch of String(value)) this.chars[weight].add(ch);
    return (
      `<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}"` +
      (anchor ? ` text-anchor="${anchor}"` : '') +
      (spacing ? ` letter-spacing="${spacing}"` : '') +
      ` xml:space="preserve">${esc(value)}</text>`
    );
  }

  /** A rounded square. */
  square(x, y, size, fill, extra = '') {
    return `<rect x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" rx="${n(size * 0.22)}" fill="${fill}" ${extra}/>`;
  }

  group(motion, start, inner) {
    return `<g class="${this.anim(motion, start)}">${inner}</g>`;
  }

  sampleLabel(x = this.width - 24, y = 34) {
    return this.text(x, y, 'Sample data', { size: 18, fill: this.theme.muted, anchor: 'end' });
  }

  async toString() {
    let faces = '';
    for (const [weight, set] of Object.entries(this.chars)) {
      if (!set.size) continue;
      const font = await subsetFont(FONTS[weight], [...set].join(''), { targetFormat: 'woff2' });
      faces += `@font-face{font-family:'JBM';font-weight:${weight};src:url(data:font/woff2;base64,${font.toString('base64')}) format('woff2')}`;
    }
    const { width: w, height: h, theme } = this;
    const style =
      faces +
      `text{font-family:'JBM',ui-monospace,monospace}.a{transform-box:fill-box;transform-origin:center}` +
      [...this.frames.values()].join('') +
      `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(this.label)}">` +
      `<title>${esc(this.label)}</title><style>${style}</style>` +
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="${theme.card}" stroke="${theme.border}" stroke-width="2"/>` +
      this.body.join('') +
      `</svg>\n`
    );
  }
}

// Simple line icons (24x24) for logos that simple-icons does not ship.
const LINE_ICONS = {
  linkedin: '<rect x="2" y="2" width="20" height="20" rx="4"/><path d="M7 10v7M7 7v.01M11.5 17v-7M11.5 13c0-4 5.5-4 5.5 0v4"/>',
  email: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M3 7l9 7 9-7"/>',
  code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>',
};

export function icon(slug, x, y, size, fill) {
  const key = 'si' + slug.charAt(0).toUpperCase() + slug.slice(1);
  const place = `transform="translate(${n(x)} ${n(y)}) scale(${n(size / 24)})"`;
  if (simpleIcons[key]) return `<path ${place} fill="${fill}" d="${simpleIcons[key].path}"/>`;
  return `<g ${place} fill="none" stroke="${fill}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${LINE_ICONS[slug] ?? LINE_ICONS.code}</g>`;
}
