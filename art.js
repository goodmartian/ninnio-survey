// Pictures, drawn in code like the app: the bears from the icon and line drawings
// that draw themselves like a pen (still when the reader asks for reduced motion).
import { BEAR } from './bear-paths.js';

const NS = 'http://www.w3.org/2000/svg';

// A thin stroke of the same colour closes the hairline seams between the
// traced shapes and the card edge, which anti-aliasing leaves in terracotta.
const fill = (v) => `fill="var(${v})" stroke="var(${v})" stroke-width="4" stroke-linejoin="round"`;

export function bears({ sleeping = true } = {}) {
  const eye = sleeping
    ? '<path d="M676 670 Q694 690 716 668" fill="none" stroke="var(--brand)" stroke-width="11" stroke-linecap="round"/>'
    : '';
  return `<svg class="bears" viewBox="0 0 1024 1024" aria-hidden="true">
    <g class="mom"><path d="${BEAR.momCream}" ${fill('--fur')}/><path d="${BEAR.momPink}" ${fill('--fur-shade')}/></g>
    <g class="cub"><path d="${BEAR.cubCream}" ${fill('--fur')}/><path d="${BEAR.cubPink}" ${fill('--fur-shade')}/>${eye}</g>
  </svg>`;
}

// Line drawings, 240 x 160. "a" marks the accent strokes (terracotta).
const LINES = {
  family: [
    'M44 36 h48 a8 8 0 0 1 8 8 v80 a8 8 0 0 1 -8 8 h-48 a8 8 0 0 1 -8 -8 v-80 a8 8 0 0 1 8 -8 z',
    'M148 36 h48 a8 8 0 0 1 8 8 v80 a8 8 0 0 1 -8 8 h-48 a8 8 0 0 1 -8 -8 v-80 a8 8 0 0 1 8 -8 z',
    'M68 66 a18 18 0 1 0 0.1 0', 'M60 84 q4 4 8 0 M72 84 q4 4 8 0',
    'a:M110 76 q10 -8 20 0', 'a:M104 66 q16 -16 32 0',
    'a:M172 92 c-6 -10 -22 -6 -18 6 c2 6 18 16 18 16 c0 0 16 -10 18 -16 c4 -12 -12 -16 -18 -6 z',
    'M60 118 h16', 'M164 118 h16',
  ],
  monitor: [
    'M40 120 h108', 'M50 120 v-44 M138 120 v-44', 'M50 76 h88',
    'M62 76 v44 M74 76 v44 M86 76 v44 M98 76 v44 M110 76 v44 M122 76 v44',
    'M70 70 q24 -22 48 0',
    'M176 50 h28 a6 6 0 0 1 6 6 v56 a6 6 0 0 1 -6 6 h-28 a6 6 0 0 1 -6 -6 v-56 a6 6 0 0 1 6 -6 z',
    'a:M184 84 q6 -8 12 0', 'a:M180 76 q10 -14 20 0',
  ],
  moon: [
    'M120 34 a46 46 0 1 0 50 62 a38 38 0 1 1 -50 -62 z',
    'a:M60 44 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z',
    'M190 40 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z',
    'M176 120 h14 l-14 14 h14', 'M196 100 h10 l-10 10 h10',
  ],
  heart: [
    'M66 32 h108 a10 10 0 0 1 10 10 v82 a10 10 0 0 1 -10 10 h-108 a10 10 0 0 1 -10 -10 v-82 a10 10 0 0 1 10 -10 z',
    'a:M76 56 l6 6 l12 -12', 'M106 56 h54',
    'a:M76 84 l6 6 l12 -12', 'M106 84 h40',
    'M78 106 h14 v14 h-14 z', 'M106 112 h48',
  ],
  scales: [
    'M40 44 h84 a12 12 0 0 1 12 12 v28 a12 12 0 0 1 -12 12 h-56 l-16 14 v-14 h-12 a12 12 0 0 1 -12 -12 v-28 a12 12 0 0 1 12 -12 z',
    'M54 62 h56 M54 78 h36',
    'M126 70 h74 a12 12 0 0 1 12 12 v24 a12 12 0 0 1 -12 12 h-8 v14 l-16 -14 h-50 a12 12 0 0 1 -12 -12',
    'a:M160 94 l8 8 l16 -16',
  ],
  jar: [
    'M84 52 h72 M88 52 v-12 h64 v12',
    'M84 52 q-20 14 -20 40 v26 q0 14 14 14 h84 q14 0 14 -14 v-26 q0 -26 -20 -40',
    'a:M104 104 a12 12 0 1 0 0.1 0', 'a:M136 112 a10 10 0 1 0 0.1 0', 'M120 84 a10 10 0 1 0 0.1 0',
    'a:M176 34 a10 10 0 1 0 0.1 0 M182 52 v14',
  ],
  letter: [
    'M52 50 h136 a8 8 0 0 1 8 8 v68 a8 8 0 0 1 -8 8 h-136 a8 8 0 0 1 -8 -8 v-68 a8 8 0 0 1 8 -8 z',
    'M46 54 l74 50 l74 -50',
    'a:M120 74 c-6 -10 -22 -6 -18 6 c2 6 18 16 18 16 c0 0 16 -10 18 -16 c4 -12 -12 -16 -18 -6 z',
  ],
};

export function drawing(name) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 240 160');
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('drawing');
  (LINES[name] || []).forEach((d, i) => {
    const p = document.createElementNS(NS, 'path');
    const accent = d.startsWith('a:');
    p.setAttribute('d', accent ? d.slice(2) : d);
    p.setAttribute('pathLength', '1');
    p.style.setProperty('--i', i);
    if (accent) p.classList.add('accent');
    svg.append(p);
  });
  return svg;
}
