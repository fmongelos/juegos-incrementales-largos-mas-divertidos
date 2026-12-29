// Ilustraciones SVG propias de Sedimento. Cada dibujo ocupa un lienzo de 64x64 apoyado en y=62.

export const FAMILIES = {
  filtrador: { name: 'Filtradores', color: '#e5b454' },
  foto: { name: 'Fotosintéticos', color: '#8fbf5a' },
  constructor: { name: 'Constructores', color: '#ff7a5c' },
  simbionte: { name: 'Simbiontes', color: '#7fd0c4' }
};

export function familyKey(f) {
  const s = String(f || '').toLowerCase();
  if (s.startsWith('filtr')) return 'filtrador';
  if (s.startsWith('fot')) return 'foto';
  if (s.startsWith('constr')) return 'constructor';
  return 'simbionte';
}

export function stageFor(lv) { return lv >= 50 ? 4 : lv >= 25 ? 3 : lv >= 10 ? 2 : 1; }

const BASE = {
  esponja: ['#e5b454', '#a9741f', '#f6dc95'],
  alga: ['#5fa85a', '#2f6b3c', '#a5d37c'],
  coral: ['#ff7a5c', '#c2442f', '#ffc2ae'],
  anemona: ['#f29a8c', '#c25a52', '#ffd4c4'],
  mejillon: ['#3d6584', '#132a3e', '#a4cbdc'],
  posidonia: ['#b5c950', '#6c7f25', '#e3eea0'],
  abanico: ['#ee6a45', '#9c2f1c', '#ffb08a'],
  estrella: ['#f4a03a', '#b3611a', '#ffdc95'],
  erizo: ['#a34a42', '#4b1d1c', '#e08a70'],
  almeja: ['#d9cdb0', '#7e6f55', '#3fc0ae'],
  pulpo: ['#d8653f', '#8e3520', '#f7b08c'],
  ballena: ['#e8dcc0', '#8d7d5d', '#fff6e0']
};
const FOSSIL = ['#d8c9a6', '#6d5d42', '#efe3c6'];

const f = n => Math.round(n * 10) / 10;
const path = (d, fill, stroke, w = 1.2, extra = '') =>
  `<path d="${d}" fill="${fill || 'none'}"${stroke ? ` stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''}${extra}/>`;
const circ = (x, y, r, fill) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"/>`;
const ell = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${extra}/>`;

const DRAW = {
  esponja(s, [a, b, c]) {
    const tubes = [[32, 38, 14], [17, 27, 11], [47, 30, 11], [25, 47, 9], [53, 19, 8]];
    let o = '';
    const list = tubes.slice(0, [1, 3, 4, 5][s - 1]).sort((p, q) => q[1] - p[1]);
    for (const [x, h0, w] of list) {
      const h = h0 + s * 2, top = 62 - h;
      o += path(`M${f(x - w * .4)} 62C${f(x - w * .75)} ${f(62 - h * .5)} ${f(x - w * .5)} ${f(top + 4)} ${f(x - w * .55)} ${f(top)}L${f(x + w * .55)} ${f(top)}C${f(x + w * .5)} ${f(top + 4)} ${f(x + w * .75)} ${f(62 - h * .5)} ${f(x + w * .4)} 62Z`, a, b, 1.3);
      o += ell(x, top, w * .55, w * .22, b) + ell(x, top + .5, w * .34, w * .12, '#3b2508');
      for (let i = 0; i < 2 + s; i++) o += circ(x + Math.sin(i * 2.4 + x) * w * .3, top + 6 + i * (h - 10) / (2 + s), 1.2, i % 2 ? b : c);
    }
    return o;
  },
  alga(s, [a, b, c]) {
    const blades = [[30, 42, -1], [38, 36, 1], [22, 28, 1], [45, 24, -1], [33, 50, 1], [15, 18, -1], [51, 36, 1]];
    let o = '';
    blades.slice(0, [2, 3, 5, 7][s - 1]).forEach(([x, h0, d], i) => {
      const h = Math.min(58, h0 * (0.82 + s * .12)), top = 62 - h, mid = 62 - h * .5;
      o += path(`M${x - 3} 62C${x + 9 * d} ${f(62 - h * .25)} ${x - 11 * d} ${f(mid)} ${x + 2 * d} ${f(top)}C${x - d + 7} ${f(mid - 6)} ${x + 16 * d} ${f(62 - h * .22)} ${x + 4} 62Z`, i % 2 ? a : b, b, 1);
      o += path(`M${x} 60C${x + 10 * d} ${f(62 - h * .26)} ${x - 7 * d} ${f(mid)} ${x + 2 * d} ${f(top + 4)}`, null, c, 1);
      if (s >= 3 && i % 2 === 0) o += circ(x + 2 * d, top + 3, 2.4, c);
    });
    return o;
  },
  coral(s, [a, b, c]) {
    let o = '';
    const branch = (x, y, ang, len, w, depth) => {
      const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
      const d = `M${f(x)} ${f(y)}Q${f((x + x2) / 2 + ang * 3)} ${f((y + y2) / 2)} ${f(x2)} ${f(y2)}`;
      o += path(d, null, b, w) + path(d, null, a, w * .65);
      if (depth <= 0) { o += circ(x2, y2, w * .55, c); return; }
      branch(x2, y2, ang - .62, len * .76, w * .74, depth - 1);
      branch(x2, y2, ang + .55, len * .72, w * .74, depth - 1);
    };
    branch(32, 63, 0, [15, 16, 15, 16][s - 1], 7, s === 1 ? 1 : s >= 3 ? 3 : 2);
    if (s >= 2) branch(19, 63, -.3, 10, 4.5, 1);
    if (s >= 3) branch(46, 63, .32, 10, 4.5, s >= 4 ? 2 : 1);
    return o;
  },
  anemona(s, [a, b, c]) {
    const n = [6, 9, 13, 17][s - 1], w = 10 + s * 2.2, y = 46 - s * 1.5;
    let o = path(`M${f(32 - w)} 62C${f(32 - w * .7)} 56 ${f(32 - w * .7)} 50 ${f(32 - w * .8)} ${f(y)}L${f(32 + w * .8)} ${f(y)}C${f(32 + w * .7)} 50 ${f(32 + w * .7)} 56 ${f(32 + w)} 62Z`, b, '#7a2f2b', 1.2);
    for (let i = 0; i < 4; i++) o += path(`M${f(32 - w * .5 + i * w / 3)} ${f(y + 3)}l0 ${f(56 - y)}`, null, a, 1);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) * 2 - 1, x = 32 + t * w * .75;
      const len = 15 + s * 3 - Math.abs(t) * 4, tx = x + t * (10 + s), ty = y - len + (i % 2) * 4;
      o += path(`M${f(x)} ${f(y + 1)}C${f(x + t * 3)} ${f(y - len * .7)} ${f(tx - t * 8)} ${f(ty)} ${f(tx)} ${f(ty + Math.abs(t) * 5)}`, null, i % 2 ? a : c, 3.4);
      o += circ(tx, ty + Math.abs(t) * 5, 2.2, c);
    }
    return o + ell(32, y + 1, w * .8, 3.5, a);
  },
  mejillon(s, [a, b, c]) {
    const sh = [[23, 52, -28, 1.1], [41, 51, 24, 1.1], [32, 40, 4, 1.05], [12, 56, -55, .85], [53, 55, 50, .9], [20, 36, -20, .85], [44, 35, 22, .9], [32, 24, 0, .8], [11, 43, -30, .65], [53, 40, 34, .65]];
    let o = '';
    sh.slice(0, [2, 4, 7, 10][s - 1]).forEach(([x, y, r, k]) => {
      o += `<g transform="translate(${x} ${y}) rotate(${r}) scale(${f(k * (s === 1 ? 1.15 : 1))})">` +
        path('M0 -13C8 -10 10 0 7 7C5 11 -5 11 -7 7C-10 0 -8 -10 0 -13Z', a, b, 1.6) +
        path('M-1 -10C-6 -5 -6 2 -4 7', null, c, 1.6) +
        path('M1 -9C3 -3 4 2 3 8', null, b, 1) + '</g>';
    });
    return o;
  },
  posidonia(s, [a, b, c]) {
    const xs = [32, 26, 39, 21, 44, 29, 35, 16, 49, 24, 41, 12, 53];
    let o = '';
    for (let i = 0; i < [4, 7, 10, 13][s - 1]; i++) {
      const x = xs[i], h = Math.min(56, 28 + s * 6 + (i * 7) % 15), lean = (x - 32) * .55 + ((i % 3) - 1) * 3;
      o += path(`M${x} 61C${x} ${f(62 - h * .5)} ${f(x + lean * .4)} ${f(62 - h * .8)} ${f(x + lean)} ${f(62 - h)}`, null, i % 2 ? a : b, 3.6);
      o += path(`M${x} 59C${x} ${f(62 - h * .5)} ${f(x + lean * .4)} ${f(62 - h * .8)} ${f(x + lean * .9)} ${f(64 - h)}`, null, c, .9);
    }
    o += path('M14 62Q32 52 50 62Z', '#7a5a2c', '#4a3416', 1);
    if (s >= 4) o += circ(27, 52, 3.2, '#c98f3c') + circ(37, 53, 2.8, '#c98f3c');
    return o;
  },
  abanico(s, [a, b, c]) {
    const r = [28, 36, 44, 52][s - 1], cx = 32, cy = 57, spread = 1.05;
    const pt = (ang, rr) => [cx + Math.sin(ang) * rr * .88, cy - Math.cos(ang) * rr];
    const rim = [];
    for (let i = 0; i <= 9; i++) rim.push(pt(-spread + i * 2 * spread / 9, r - (i % 2 ? 0 : 3)));
    let o = path(`M${cx} ${cy}` + rim.map(p => `L${f(p[0])} ${f(p[1])}`).join('') + 'Z', a, b, 1.2, ' fill-opacity=".38"');
    const rays = 3 + s * 2;
    for (let i = 0; i < rays; i++) {
      const ang = -spread + .1 + i * (2 * spread - .2) / (rays - 1);
      const m = pt(ang * .55, r * .55), e = pt(ang, r - 4);
      o += path(`M${cx} ${cy}Q${f(m[0])} ${f(m[1])} ${f(e[0])} ${f(e[1])}`, null, a, 2.3);
      o += circ(e[0], e[1], 1.6, c);
    }
    for (let k = 1; k <= s; k++) {
      const rr = r * k / (s + 1.2) + 5, p = pt(-spread + .1, rr), q = pt(spread - .1, rr), m = pt(0, rr * 1.45);
      o += path(`M${f(p[0])} ${f(p[1])}Q${f(m[0])} ${f(m[1])} ${f(q[0])} ${f(q[1])}`, null, c, 1.1);
    }
    return o + path(`M${cx} 63L${cx} ${cy - 5}`, null, b, 5);
  },
  estrella(s, [a, b, c]) {
    const star = (cx, cy, R, rot) => {
      const P = [];
      for (let i = 0; i < 10; i++) {
        const ang = rot + i * Math.PI / 5, rr = i % 2 ? R * .5 : R * 1.08;
        P.push([cx + Math.sin(ang) * rr, cy - Math.cos(ang) * rr * .86]);
      }
      let d = `M${f(P[9][0])} ${f(P[9][1])}`;
      for (let i = 0; i < 10; i += 2) d += `Q${f(P[i][0])} ${f(P[i][1])} ${f(P[i + 1][0])} ${f(P[i + 1][1])}`;
      let o = path(d + 'Z', a, b, 2);
      for (let i = 0; i < 5; i++) {
        const ang = rot + i * Math.PI * 2 / 5;
        for (let j = 1; j <= Math.min(3, s + 1); j++) o += circ(cx + Math.sin(ang) * R * j * .2, cy - Math.cos(ang) * R * j * .172, 1.6, c);
      }
      return o + circ(cx, cy, 2.8, b);
    };
    const R = [19, 24, 26, 28][s - 1];
    let o = star(32, 62 - R * .75, R, .1);
    if (s >= 3) o += star(51, 51, 10, .7);
    if (s >= 4) o += star(12, 52, 10, -.5);
    return o;
  },
  erizo(s, [a, b, c]) {
    const r = [10, 12, 14, 15][s - 1], cx = 32, cy = 60 - r, n = [11, 15, 21, 27][s - 1];
    let o = '';
    for (let i = 0; i < n; i++) {
      const ang = -2.15 + i * 4.3 / (n - 1), len = r + 7 + s * 2 + (i % 2) * 4;
      o += path(`M${cx} ${cy}L${f(cx + Math.sin(ang) * len)} ${f(cy - Math.cos(ang) * len * .95)}`, null, i % 2 ? a : c, i % 2 ? 2.4 : 1.4);
    }
    o += ell(cx, cy, r * 1.1, r, b, ` stroke="${a}" stroke-width="1.6"`);
    for (let k = -1; k <= 1; k++) for (let j = 0; j < 3 + s; j++) {
      const t = j / (2 + s) * 2 - 1;
      o += circ(cx + k * r * .55 * Math.cos(t * 1.2), cy + t * r * .75, 1.1, c);
    }
    return o;
  },
  almeja(s, [a, b, c]) {
    const w = [20, 23, 26, 29][s - 1], y = 56 - w * .45;
    const scall = (yy, amp, dir) => {
      let d = '';
      for (let i = 0; i < 5; i++) {
        const x0 = dir > 0 ? 32 - w + i * 2 * w / 5 : 32 + w - i * 2 * w / 5;
        const x1 = x0 + dir * 2 * w / 5;
        d += `Q${f((x0 + x1) / 2)} ${f(yy + amp)} ${f(x1)} ${f(yy)}`;
      }
      return d;
    };
    let o = path(`M${32 - w} ${f(y - 4)}C${32 - w} ${f(y - w * 1.05)} ${32 + w} ${f(y - w * 1.05)} ${32 + w} ${f(y - 4)}${scall(y - 4, 8, -1)}Z`, a, b, 1.5);
    o += path(`M${32 - w} ${f(y - 4)}${scall(y - 4, 8, 1)}L${32 + w} ${f(y + 3)}${scall(y + 3, -7, -1)}Z`, c, '#146e66', 1);
    for (let i = 0; i < 3 + s * 2; i++) o += circ(32 - w * .8 + i * w * 1.6 / (2 + s * 2), y + (i % 2 ? 1 : -2), 1.4, '#eafff6');
    o += path(`M${32 - w} ${f(y + 3)}${scall(y + 3, -7, 1)}C${32 + w} 66 ${32 - w} 66 ${32 - w} ${f(y + 3)}Z`, a, b, 1.5);
    for (let i = 1; i < 3 + s; i++) {
      const x = 32 - w + i * 2 * w / (3 + s);
      o += path(`M${f(32 + (x - 32) * .5)} 61Q${f(x)} ${f(y + 10)} ${f(x)} ${f(y + 2)}`, null, b, 1.1);
      o += path(`M${f(32 + (x - 32) * .3)} ${f(y - w * .78)}Q${f(x)} ${f(y - w * .55)} ${f(x)} ${f(y - 4)}`, null, b, 1.1);
    }
    return o;
  },
  pulpo(s, [a, b, c]) {
    const arms = [
      'M24 40C14 46 20 56 9 58C4 59 3 52 8 52', 'M40 40C50 46 44 56 55 58C60 59 61 52 56 52',
      'M28 42C24 52 30 60 20 62', 'M36 42C40 52 34 60 44 62',
      'M22 34C10 36 14 46 5 44', 'M42 34C54 36 50 46 59 44',
      'M31 44C29 54 34 56 31 62', 'M20 30C10 30 9 22 5 26', 'M44 30C54 30 55 22 59 26'
    ];
    let o = '';
    for (let i = 0; i < [4, 6, 7, 9][s - 1]; i++) o += path(arms[i], null, b, 6.4) + path(arms[i], null, a, 4);
    o += path('M19 36C14 14 26 8 32 8C38 8 50 14 45 36C43 46 21 46 19 36Z', a, b, 1.6);
    o += circ(25.5, 33, 4.2, '#fff3da') + circ(38.5, 33, 4.2, '#fff3da') + ell(26, 33.4, 2.6, 1.3, b) + ell(38, 33.4, 2.6, 1.3, b);
    o += circ(27, 18, 2, c) + circ(34, 15, 1.5, c) + circ(37, 21, 1.8, c);
    return `<g transform="translate(32 62) scale(${[.8, .9, 1, 1.08][s - 1]}) translate(-32 -62)">${o}</g>`;
  },
  ballena(s, [a, b, c]) {
    let o = path('M4 60C18 56 42 54 61 60', null, b, 3.8) + path('M4 59C18 55 42 53 61 59', null, a, 2.4);
    for (let i = 0; i < [3, 4, 5, 6][s - 1]; i++) {
      const x = 27 + i * (s >= 4 ? 5.6 : 6.6), h = 34 - i * 3.4 + s * 2;
      const d = `M${f(x)} 57C${f(x - 8)} ${f(57 - h * .7)} ${f(x - 2)} ${f(57 - h)} ${f(x + 7)} ${f(57 - h + 3)}`;
      o += path(d, null, b, 4.8) + path(d, null, a, 3);
    }
    o += path('M2 58C2 44 10 36 20 38C28 40 31 50 26 56C20 62 8 62 2 58Z', a, b, 1.6);
    o += ell(19, 48, 3.8, 3.2, b) + path('M3 57C12 53 18 55 24 57', null, b, 1.3);
    if (s >= 3) o += circ(48, 60, 2.2, '#f29a8c') + circ(52, 58, 1.8, '#f29a8c') + circ(34, 60, 2, '#ff7a5c');
    if (s >= 4) o += path('M58 58C58 46 63 44 61 36', null, '#8fbf5a', 2.2);
    return o;
  }
};

const cache = new Map();
export function speciesArt(sp, stage = 1, { fossil = false } = {}) {
  const key = sp + stage + fossil;
  let out = cache.get(key);
  if (!out) {
    const draw = DRAW[sp] || DRAW.esponja;
    let body = draw(stage, fossil ? FOSSIL : (BASE[sp] || BASE.esponja));
    if (fossil) body = body.replace(/(fill|stroke)="(#[0-9a-f]{6})"/gi, (m, k, col) => FOSSIL.includes(col) ? m : `${k}="${k === 'fill' ? FOSSIL[0] : FOSSIL[1]}"`);
    out = `<svg class="art art-${DRAW[sp] ? sp : 'esponja'}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${body}</svg>`;
    cache.set(key, out);
  }
  return out;
}

const I = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICONS = {
  reef: I('<path d="M12 21v-8m0 0L7 8V4m5 9 5-4V5M7 8 4 7m13 2 3-2M5 21h14"/>'),
  strata: I('<path d="M3 7c3-2 6 2 9 0s6-2 9 0M3 12c3-2 6 2 9 0s6-2 9 0M3 17c3-2 6 2 9 0s6-2 9 0"/>'),
  tree: I('<path d="M12 12c0-4-3-5-5-3s0 6 5 6 7-3 7-7-4-6-8-5-8 4-8 9 4 9 9 9"/>'),
  milestones: I('<path d="M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.4l-5.3 2.9 1.1-5.9L3.4 9.3l6-.8z"/>'),
  seas: I('<path d="M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M7 13c1-3 3-4 5-4s4 1 5 4M12 9V4l4 2-4 1.5"/>'),
  settings: I('<path d="M4 7h10m4 0h2M4 17h2m4 0h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
  close: I('<path d="M6 6l12 12M18 6 6 18"/>'),
  undo: I('<path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 6 6"/>'),
  plankton: I('<circle cx="12" cy="12" r="4"/><path d="M12 8V3m0 13v5M8 12H3m13 0h5M9 9 6 6m9 9 3 3m-9-3-3 3m9-9 3-3"/>'),
  calcium: I('<path d="M4 20c0-9 3.5-15 8-15s8 6 8 15zM12 5v15M9 7 8 20m7-13 1 13"/>'),
  fossils: I('<path d="M13 13a2 2 0 1 0-3-2c0 3 2 4 4 4 3 0 5-2 5-5 0-4-3-6-7-6s-8 3-8 8 4 9 9 9 8-3 8-3"/>'),
  sap: I('<path d="M12 21V11m0 3c-4 0-7-2-7-7 5 0 7 2 7 6m0 0c0-4 2-9 7-9 0 6-3 8-7 9"/>')
};

export function islandArt() {
  return '<svg class="island" viewBox="0 0 60 32" aria-hidden="true"><path d="M2 31C12 14 22 12 30 16s18 2 28 15Z" fill="#b8a888"/><path d="M22 17c0-6 2-9 1-13m0 0c-4-2-7 0-8 3m8-3c4-2 7 0 8 3m-8-3c0 0-1 4-4 6" stroke="#8fbf5a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
}
