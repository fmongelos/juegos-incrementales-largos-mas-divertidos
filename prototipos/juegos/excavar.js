// Tragatierra: arrastra el dedo y una glotona de luz muerde el planeta hasta su corazón.
const COLS = 15, RING = 192, GEN = 16, CH = 8, CORE = 600, TAU = Math.PI * 2, STEP = 1 / 60;
const VACIO = 0, TIERRA = 1, DURA = 2, ROCA = 3, GAS = 4, LAVA = 5, GEMA = 6, GORDA = 7, LUZ = 8, RARO = 9;
const HP = [0, 0.05, 0.3, 0.75, 0.01, 0.08, 0.05, 0.16, 0.01, 0.1];
const TIT = "'Dela Gothic One','Arial Black',system-ui,sans-serif", TXT = "Rubik,system-ui,sans-serif";
const FUENTES = 'https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Rubik:wght@700;900&display=swap';
const OSCURO = '#1d0926';

const CAPAS = [
  { d: 0, n: 'El Huerto', tierra: ['#c47a3e', '#b36b37', '#a86034'], dura: '#7c5a50', hondo: '#4a2720', gema: '#5dff8a', g2: '#ffe14d', val: 1, pasa: 'Tierra blanda y vetas verdes.' },
  { d: 55, n: 'Arcilla Ardiente', tierra: ['#e8693a', '#d8552f', '#c9472f'], dura: '#8d3440', hondo: '#521a20', gema: '#ffd23a', g2: '#fff1a8', val: 2, pasa: 'Más gas y más roca.' },
  { d: 140, n: 'Grutas de Cristal', tierra: ['#4f66dc', '#4654c4', '#5247b4'], dura: '#2a2c70', hondo: '#14163f', gema: '#59f3ff', g2: '#ff8df0', val: 3, pasa: 'Cristales y piedra dura.' },
  { d: 240, n: 'Bosque Sepultado', tierra: ['#17a98b', '#128f80', '#0f7c78'], dura: '#0c4c57', hondo: '#05292f', gema: '#ff5fc8', g2: '#d6ff4a', val: 4, pasa: 'Geodas y bolsas de gas.' },
  { d: 350, n: 'Mar de Magma', tierra: ['#a82c48', '#8f213f', '#7a1c40'], dura: '#3d0f2a', hondo: '#260514', gema: '#ff9d2e', g2: '#ffef5e', val: 6, pasa: 'La lava quema energía.' },
  { d: 470, n: 'Manto de Oro', tierra: ['#f0ad22', '#dd9019', '#c97a17'], dura: '#8a4a12', hondo: '#4d2604', gema: '#fffbe0', g2: '#7dfff0', val: 8, pasa: 'La antesala del corazón.' },
];
const RAROS = ['bota', 'taza', 'robot', 'cráneo', 'botella', 'corona', 'pato', 'reloj'];

const MEJORAS = {
  boca: { n: 'Bocaza', t: 'Abre un túnel más ancho.', base: 100, g: 2.6, max: 4, desde: 1, v: (l) => 'x' + (1 + 0.3 * l).toFixed(1).replace('.', ',') },
  iman: { n: 'Imán', t: 'Atrae las gemas cercanas.', base: 60, g: 2.5, max: 4, desde: 1, v: (l) => [0, 2, 3, 4, 5][l] + ' m' },
  motor: { n: 'Rapidez', t: 'Excavas más rápido.', base: 70, g: 1.95, max: 6, desde: 1, v: (l) => 100 + 13 * l + '%' },
  panza: { n: 'Energía', t: 'Cada viaje dura más.', base: 150, g: 2, max: 5, desde: 2, v: (l) => 25 + 4 * l + ' s' },
  brillo: { n: 'Valor', t: 'Cada gema paga más.', base: 200, g: 2, max: 6, desde: 2, v: (l) => 'x' + (1 + 0.3 * l).toFixed(1).replace('.', ',') },
  bomba: { n: 'Bombas', t: 'Lanzas bombas sin tocar nada.', base: 450, g: 2.5, max: 3, desde: 3, v: (l) => (l ? (3.4 - 0.6 * l).toFixed(1).replace('.', ',') + ' s' : 'no') },
  cuerno: { n: 'Taladro', t: 'Rompe piedra y roca enseguida.', base: 650, g: 2.8, max: 3, desde: 4, v: (l) => 'x' + (1 + 2 * l) },
  canon: { n: 'Cañón', t: 'Sales disparada hacia abajo (hasta cerca de tu récord).', base: 800, g: 2.5, max: 4, desde: 5, v: (l) => CANON[l] + ' m' },
  crias: { n: 'Crías', t: 'Hijas que excavan a tu lado.', base: 1500, g: 2.8, max: 3, desde: 6, v: (l) => '' + l },
};
const CLAVES = Object.keys(MEJORAS);
const CANON = [0, 70, 180, 320, 470];

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mezcla = (c, d, t) => { const a = hex(c), b = hex(d); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`; };
const capaDe = (r) => { let i = CAPAS.length - 1; while (i && r < CAPAS[i].d) i--; return i; };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const azar = (a, b) => a + Math.random() * (b - a);
const limite = (v, a, b) => (v < a ? a : v > b ? b : v);

function circulo(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function poli(g, pts, fill, stroke, lw) {
  g.beginPath(); for (let i = 0; i < pts.length; i += 2) g[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}

function gema(g, x, y, r, color, gorda) {
  const n = gorda ? 6 : 4;
  g.save(); g.translate(x, y);
  g.globalAlpha = 0.28; circulo(g, 0, 0, r * 1.45, color); g.globalAlpha = 1;
  g.beginPath();
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i * TAU) / n, rr = gorda || i % 2 === 0 ? r : r * 0.78; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath();
  g.fillStyle = color; g.fill();
  g.lineWidth = Math.max(1, r * 0.2); g.strokeStyle = '#1a0b2a'; g.stroke();
  g.fillStyle = '#fff'; g.globalAlpha = 0.75;
  g.beginPath(); g.moveTo(0, -r * 0.75); g.lineTo(-r * 0.55, -r * 0.05); g.lineTo(0, r * 0.05); g.closePath(); g.fill();
  g.fillStyle = '#000'; g.globalAlpha = 0.18;
  g.beginPath(); g.moveTo(0, r * 0.8); g.lineTo(r * 0.6, 0); g.lineTo(0, r * 0.05); g.closePath(); g.fill();
  g.restore();
}

// La glotona: cabeza redonda, boca enorme, dos antenas con farolillo y cola de bolitas.
// o: mordiendo, furia, cuerno, cola, mira (ángulo de la mirada), cara: 'feliz' | 'dolor'
function criatura(g, x, y, r, ang, t, o = {}) {
  const cola = o.cola;
  if (cola) for (let i = cola.length - 1; i >= 0; i--) {
    const k = r * (0.72 - i * 0.14);
    circulo(g, cola[i].x, cola[i].y, k + 2, '#2a0a35');
    circulo(g, cola[i].x, cola[i].y, k, i % 2 ? '#ff7ac0' : '#ff4fa8');
    circulo(g, cola[i].x - k * 0.25, cola[i].y - k * 0.3, k * 0.28, '#ffd0ea');
  }
  g.save(); g.translate(x, y);
  g.lineCap = 'round';
  for (let s = -1; s <= 1; s += 2) {
    const a = ang + Math.PI + s * 0.62 + Math.sin(t * 9 + s) * 0.14;
    const ex = Math.cos(a) * r * 1.75, ey = Math.sin(a) * r * 1.75;
    g.strokeStyle = '#2a0a35'; g.lineWidth = r * 0.2;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + s * 0.5) * r * 1.3, Math.sin(a + s * 0.5) * r * 1.3, ex, ey); g.stroke();
    g.globalAlpha = 0.3; circulo(g, ex, ey, r * 0.48, '#fff27a'); g.globalAlpha = 1;
    circulo(g, ex, ey, r * 0.24, '#fff27a');
  }
  g.rotate(ang);
  if (o.cuerno) {
    const L = r * (1.55 + 0.25 * o.cuerno);
    poli(g, [r * 0.55, -r * 0.55, L, 0, r * 0.55, r * 0.55], '#dfe9ff', '#2a0a35', 2);
    g.strokeStyle = '#6f7fb8';
    for (let i = 0; i < 3; i++) { const u = (i + ((t * 5) % 1)) / 3, xx = r * 0.8 + u * (L - r * 0.8), h = r * 0.45 * (1 - u); g.beginPath(); g.moveTo(xx - h * 0.4, -h); g.lineTo(xx + h * 0.4, h); g.stroke(); }
  }
  circulo(g, 0, 0, r + 2.5, '#2a0a35');
  circulo(g, 0, 0, r, o.furia ? (((t * 12) | 0) % 2 ? '#fff27a' : '#ffa13d') : '#ff4fa8');
  circulo(g, -r * 0.05, -r * 0.18, r * 0.7, o.furia ? '#ffd84a' : '#ff6fba');
  const m = 0.28 + Math.abs(Math.sin(t * 13)) * (o.mordiendo ? 0.5 : 0.18);
  g.fillStyle = '#3a0730';
  g.beginPath(); g.moveTo(r * 0.05, 0); g.arc(0, 0, r * 0.98, -m, m); g.closePath(); g.fill();
  for (let s = -1; s <= 1; s += 2) {
    g.save(); g.rotate(s * m);
    g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(r * 0.96, 0); g.lineTo(r * 0.72, -s * r * 0.27); g.lineTo(r * 0.52, 0); g.closePath(); g.fill();
    g.restore();
  }
  g.restore();
  // ojos siempre derechos; la pupila sigue a la mirada
  const cx = Math.cos(ang), cy = Math.sin(ang), px = -cy, py = cx, parp = (t % 3.1) < 0.12;
  const mx = o.mira === undefined ? cx : Math.cos(o.mira), my = o.mira === undefined ? cy : Math.sin(o.mira);
  for (let s = -1; s <= 1; s += 2) {
    const ex = x + px * s * r * 0.43 - cx * r * 0.05, ey = y + py * s * r * 0.43 - cy * r * 0.05;
    circulo(g, ex, ey, r * 0.36, '#2a0a35');
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.5, r * 0.12); g.lineCap = 'round'; g.lineJoin = 'round';
    if (o.cara === 'dolor') { g.beginPath(); g.moveTo(ex - s * r * 0.2, ey - r * 0.17); g.lineTo(ex + s * r * 0.14, ey); g.lineTo(ex - s * r * 0.2, ey + r * 0.17); g.stroke(); continue; }
    if (o.cara === 'feliz') { g.beginPath(); g.arc(ex, ey + r * 0.08, r * 0.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    if (parp) continue;
    circulo(g, ex, ey, r * 0.3, '#fff');
    circulo(g, ex + mx * r * 0.11, ey + my * r * 0.11, r * 0.17, '#22062e');
    circulo(g, ex + mx * r * 0.11 - r * 0.06, ey + my * r * 0.11 - r * 0.07, r * 0.065, '#fff');
  }
}

function corazon(g, x, y, s) {
  g.beginPath(); g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.75, y - s * 1.25, x, y - s * 0.4);
  g.bezierCurveTo(x + s * 0.75, y - s * 1.25, x + s * 1.6, y - s * 0.1, x, y + s * 0.9);
  g.fill();
}

// Ilustración de cada mejora, en una caja de 100x64 centrada en (0,0). a: 0..1 reproduce la muestra del efecto.
function ilustra(g, k, a, t) {
  const tierra = (x, y, w, h) => { g.fillStyle = '#b36b37'; g.beginPath(); g.roundRect(x, y, w, h, 8); g.fill(); };
  const pulso = a ? Math.sin(a * Math.PI) : 0;
  if (k === 'boca') {
    tierra(-50, -30, 100, 60);
    const h = 30 + pulso * 26; g.fillStyle = '#3d1c18'; g.beginPath(); g.roundRect(-52, -h / 2, 56 + a * 46, h, h / 2); g.fill();
    criatura(g, -4 + a * 40, 0, 16 + pulso * 9, 0, t, { mordiendo: true, cara: a ? 'feliz' : '' });
  } else if (k === 'iman') {
    g.strokeStyle = '#8df2ff'; g.lineWidth = 3; for (let i = 1; i < 4; i++) { g.globalAlpha = 0.9 - i * 0.22; g.beginPath(); g.arc(-18, 0, 13 + i * 9 + pulso * 4, -0.9, 0.9); g.stroke(); } g.globalAlpha = 1;
    criatura(g, -22, 0, 15, 0, t, { cara: a ? 'feliz' : '' });
    for (let i = 0; i < 3; i++) gema(g, 38 - a * 46, (i - 1) * 21 * (1 - a * 0.7), 8, ['#5dff8a', '#ffe14d', '#59f3ff'][i], i === 1);
  } else if (k === 'motor') {
    g.strokeStyle = '#fff6c0'; g.lineWidth = 4; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const u = ((t * (1 + a * 3) + i * 0.27) % 1); g.globalAlpha = 1 - u; g.beginPath(); g.moveTo(-4 - u * 36, -21 + i * 14); g.lineTo(-20 - u * 36, -21 + i * 14); g.stroke(); }
    g.globalAlpha = 1; criatura(g, 16 + pulso * 16, 0, 19, 0, t * 2, { mordiendo: true });
  } else if (k === 'panza') {
    g.globalAlpha = 0.45; circulo(g, -14, 2, 28 + pulso * 8, '#fff27a'); g.globalAlpha = 1;
    criatura(g, -14, 2, 20 + pulso * 4, 0, t, { cara: 'feliz' });
    poli(g, [30, -28, 14, 4, 26, 4, 20, 28, 44, -6, 31, -6, 40, -28], '#8dffb0', OSCURO, 3);
  } else if (k === 'brillo') {
    gema(g, -26, 8, 13, '#59f3ff', false); gema(g, 4, -2, 22 + pulso * 7, '#ffe14d', true); gema(g, 32, 12, 11, '#ff8df0', true);
    g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const s = 4 + 4 * Math.abs(Math.sin(t * 3 + i * 2)) + pulso * 6, x = [-34, 22, 40][i], y = [-18, -24, -8][i]; g.fillRect(x - s, y - 1.5, s * 2, 3); g.fillRect(x - 1.5, y - s, 3, s * 2); }
  } else if (k === 'bomba') {
    if (a > 0.45) { const u = (a - 0.45) / 0.55; g.globalAlpha = 1 - u; circulo(g, 20, 4, 14 + u * 36, '#ffef5e'); g.globalAlpha = 1; }
    circulo(g, 12, 8, 20, OSCURO); circulo(g, 12, 8, 16, '#4b3470'); circulo(g, 6, 2, 5, '#b9a0e8');
    g.strokeStyle = '#f0c080'; g.lineWidth = 4; g.beginPath(); g.moveTo(22, -8); g.quadraticCurveTo(28, -22, 40, -18); g.stroke();
    gema(g, 40, -19, 7 + 2 * Math.sin(t * 20), '#ff6a2e', true);
    criatura(g, -30, -6, 13, 0.3, t, {});
  } else if (k === 'cuerno') {
    for (let i = 0; i < 4; i++) { const x = 26 + [0, 14, 2, 16][i] + pulso * [6, 16, 4, 14][i], y = [-18, -6, 12, 18][i] * (1 + pulso * 0.6); poli(g, [x - 9, y, x - 2, y - 9, x + 8, y - 4, x + 6, y + 7, x - 4, y + 8], '#aaa3bc', OSCURO, 2.5); }
    criatura(g, -22 + pulso * 8, 0, 17, 0, t * (1 + a * 3), { cuerno: 2, mordiendo: true });
  } else if (k === 'canon') {
    g.save(); g.translate(-22, 8); g.rotate(0.42);
    poli(g, [-24, -16, 20, -13, 20, 13, -24, 16], '#5b4a86', OSCURO, 3); poli(g, [16, -18, 28, -18, 28, 18, 16, 18], '#8d79c0', OSCURO, 3); g.restore();
    circulo(g, -32, 22, 10, OSCURO); circulo(g, -32, 22, 5, '#ffd23a');
    criatura(g, 18 + a * 30, 18 + a * 14, 13, 0.42, t, { cara: 'feliz', mordiendo: true });
    g.strokeStyle = '#ffef5e'; g.lineWidth = 3; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(0 + a * 20, 6 + i * 9 + a * 8); g.lineTo(9 + a * 24, 10 + i * 13 + a * 10); g.stroke(); }
  } else if (k === 'crias') {
    criatura(g, -8, 0, 19, 1.1, t, { cara: a ? 'feliz' : '' });
    for (let i = 0; i < 3; i++) { const an = t * 1.5 + i * TAU / 3; criatura(g, -8 + Math.cos(an) * (36 + pulso * 8), Math.sin(an) * (22 + pulso * 6), 8, an + 1.6, t + i, {}); }
  }
}

// Losa tallada en piedra o cristal, como imagen de fondo.
function losa(w, h, base, o = {}) {
  const c = lienzo(w * 2, h * 2), g = c.getContext('2d'); g.scale(2, 2);
  let s = o.semilla || 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const k = Math.min(12, h * 0.28), j = () => rnd() * 3, prof = o.prof ?? 6;
  const borde = [k + j(), 1.5, w * 0.5, 1.5 + j(), w - k - j(), 1.5, w - 1.5, k + j(), w - 1.5 - j(), h * 0.55, w - 1.5, h - k - j(), w - k, h - 1.5, w * 0.45, h - 1.5 - j(), k + j(), h - 1.5, 1.5, h - k, 1.5 + j(), h * 0.45, 1.5, k + j()];
  poli(g, borde, OSCURO, OSCURO, 3);
  g.save(); poli(g, borde); g.clip();
  g.fillStyle = mezcla(base, '#000000', 0.4); g.fillRect(0, 0, w, h);
  const cara = [k, 4, w - k, 4, w - 4, k, w - 4, h - prof - k, w - k, h - prof - 2, k, h - prof - 2, 4, h - prof - k, 4, k];
  // biseles: la luz viene de arriba a la izquierda
  poli(g, [0, 0, w, 0, w - 4, k, w - k, 4, k, 4, 4, k], mezcla(base, '#ffffff', 0.5));
  poli(g, [0, 0, 4, k, 4, h - prof - k, 0, h], mezcla(base, '#ffffff', 0.25));
  const gr = g.createLinearGradient(0, 0, w * 0.4, h); gr.addColorStop(0, mezcla(base, '#ffffff', 0.14)); gr.addColorStop(1, mezcla(base, '#000000', 0.14));
  poli(g, cara, gr);
  g.save(); poli(g, cara); g.clip();
  if (o.cristal) {
    g.globalAlpha = 0.16; poli(g, [w * 0.05, 0, w * 0.32, 0, w * 0.1, h, -w * 0.2, h], '#fff'); poli(g, [w * 0.62, 0, w * 0.72, 0, w * 0.5, h, w * 0.42, h], '#fff'); g.globalAlpha = 1;
  } else {
    for (let i = 0; i < (w * h) / 260; i++) { g.globalAlpha = 0.14; circulo(g, rnd() * w, rnd() * h, 0.8 + rnd() * 2.2, rnd() < 0.5 ? '#fff' : '#000'); }
    g.globalAlpha = 0.35; g.strokeStyle = '#000'; g.lineWidth = 1.2; let x = w * (0.65 + rnd() * 0.3), y = 0; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 4; i++) g.lineTo((x += azarS(rnd) * 10), (y += 5 + rnd() * 6)); g.stroke();
    g.globalAlpha = 1;
  }
  g.restore(); g.restore();
  return c.toDataURL();
}
const azarS = (rnd) => rnd() * 2 - 1;

function portada(canvas) {
  const w = canvas.clientWidth || 360, h = canvas.clientHeight || 180, d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = w * d; canvas.height = h * d;
  const g = canvas.getContext('2d'); g.scale(d, d);
  CAPAS.slice(0, 5).forEach((c, i) => {
    g.fillStyle = c.tierra[1]; g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w + 20; x += 20) g.lineTo(x, (i * h) / 5 + Math.sin(x / 45 + i * 2) * 7 - 4);
    g.lineTo(w, h); g.fill();
  });
  const bx = w * 0.76, by = h * 0.56;
  g.strokeStyle = '#3a1420'; g.lineWidth = 46; g.lineCap = 'round';
  g.beginPath(); g.moveTo(w * 0.55, -20); g.bezierCurveTo(w * 0.95, h * 0.1, w * 0.55, h * 0.45, bx, by); g.stroke();
  for (let i = 0; i < 16; i++) gema(g, (i * 97) % w, 14 + ((i * 53) % (h - 24)), 5 + (i % 3) * 2, i % 2 ? '#ffe14d' : '#59f3ff', i % 3 === 0);
  criatura(g, bx, by, 24, 1.9, 0.6, { mordiendo: true, cola: [{ x: bx + 10, y: by - 24 }, { x: bx + 12, y: by - 41 }, { x: bx + 7, y: by - 55 }] });
  const s = g.createLinearGradient(0, h * 0.35, 0, h); s.addColorStop(0, '#0000'); s.addColorStop(1, '#000a'); g.fillStyle = s; g.fillRect(0, 0, w, h);
}

const CSS = `
.excavar{position:absolute;inset:0;overflow:hidden;font-family:${TXT};font-weight:700;color:#fff;touch-action:none;-webkit-user-select:none;user-select:none;line-height:1.15}
.excavar canvas{display:block;touch-action:none}
.excavar>canvas{width:100%;height:100%}
.excavar button{font:inherit;color:inherit;border:0;padding:0;margin:0;cursor:pointer;touch-action:manipulation;background:transparent 0 0/100% 100% no-repeat;transition:transform .09s cubic-bezier(.3,1.8,.6,1)}
.excavar button:active{transform:translateY(3px) scale(.96)}
.excavar button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.excavar .excavar-son{position:absolute;right:8px;top:calc(8px + env(safe-area-inset-top));width:48px;height:48px;z-index:6}
.excavar .excavar-taller{position:absolute;left:50%;margin-left:-104px;bottom:calc(12px + env(safe-area-inset-bottom));width:208px;height:56px;font-family:${TIT};font-size:19px;text-shadow:0 2px 0 ${OSCURO}}
.excavar-fin{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 8px calc(8px + env(safe-area-inset-bottom));background-size:96px 96px;animation:excavar-tel .28s ease-out both}
.excavar-fin>*{animation:excavar-entra .3s cubic-bezier(.2,1.4,.5,1) both}
@keyframes excavar-tel{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0)}}
@keyframes excavar-entra{from{opacity:0;transform:translateY(24px) scale(.94)}}
.excavar-cab{flex:1;min-height:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0 52px;position:relative;text-align:center}
.excavar-cab h2{margin:0;font:400 19px/1.1 ${TIT};color:#ffe14d;text-shadow:0 3px 0 ${OSCURO}}
.excavar-cab b{display:block;font:400 64px/1 ${TIT};letter-spacing:-1px;text-shadow:0 5px 0 ${OSCURO};white-space:nowrap}
.excavar-cab b small{font-size:26px;margin-left:4px}
.excavar-mas{font-size:19px;color:#8dffb0;text-shadow:0 2px 0 ${OSCURO};display:flex;align-items:center;gap:4px;white-space:nowrap}
.excavar-mas img{width:20px;height:20px}
.excavar-cab>*{transition:opacity .15s}
.excavar-explicando .excavar-cab>:not(.excavar-mon){opacity:0}
.excavar-nena{position:absolute;left:-2px;bottom:0;width:80px;height:90px;pointer-events:none}
.excavar .excavar-mapa{display:block;width:100%;height:72px;flex:none;animation-delay:.06s}
.excavar-bolsa{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:none;animation-delay:.1s}
.excavar-bolsa h3{margin:0;font:400 19px ${TIT};text-shadow:0 3px 0 ${OSCURO}}
.excavar-mon{display:flex;align-items:center;gap:8px;min-width:112px;height:40px;justify-content:center;padding:0 16px 4px;font:400 19px ${TIT};color:#ffe14d;background-size:100% 100%}
.excavar-mon img{width:24px;height:24px}
.excavar-cartas{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:var(--alto);gap:8px;flex:none}
.excavar .excavar-carta{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6px 3px 10px;min-width:0;text-align:center;text-shadow:0 2px 0 ${OSCURO};animation:excavar-entra .3s cubic-bezier(.2,1.4,.5,1) backwards}
.excavar-carta canvas{width:100%;flex:1 1 0;height:0;min-height:0;object-fit:contain;margin-top:8px}
.excavar-carta strong{font:400 15px/1.1 ${TIT};white-space:nowrap}
.excavar-carta span{font-size:15px;white-space:nowrap;line-height:1.2}
.excavar-carta span i{font-style:normal;color:#fff6a8;font-weight:900}
.excavar-marcas{position:absolute;top:6px;left:8px;right:8px;display:flex;justify-content:center;gap:3px}
.excavar-marcas u{flex:1;max-width:10px;height:5px;background:#0009;border:1px solid #fff9;border-radius:1px}
.excavar-marcas u.excavar-on{background:#ffe14d;border-color:${OSCURO}}
.excavar-precio{display:flex;align-items:center;justify-content:center;gap:4px;width:calc(100% - 8px);height:26px;border-radius:8px;font:400 15px ${TIT};margin-top:2px;flex:none;position:relative;overflow:hidden;white-space:nowrap}
.excavar-precio img{width:16px;height:16px;position:relative;background:#3a1500;border-radius:50%;padding:1px;box-sizing:content-box}
.excavar-precio em{font-style:normal;position:relative}
.excavar-compra .excavar-precio{background:linear-gradient(#fff27a,#ffb312);color:#3a1500;text-shadow:none;box-shadow:0 3px 0 #7a3d00,inset 0 2px 0 #fff}
.excavar-falta .excavar-precio{font:900 15px ${TXT};background:#240d14;box-shadow:inset 0 2px 4px #000a;text-shadow:0 1px 2px #000}
.excavar-precio s{position:absolute;left:0;top:0;bottom:0;background:#a8430f;text-decoration:none}
.excavar-cerrada .excavar-precio{background:#0007;font:700 15px ${TXT};color:#e8defc}
.excavar-cerrada canvas{filter:grayscale(1) brightness(.8);opacity:.5}
.excavar-candado{position:absolute;left:50%;top:34%;width:30px;height:34px;margin:-17px 0 0 -15px}
.excavar-compra canvas{filter:drop-shadow(0 3px 0 #0006)}
.excavar .excavar-compra{animation:excavar-entra .3s cubic-bezier(.2,1.4,.5,1) backwards,excavar-late 1.3s ease-in-out .5s infinite}
@keyframes excavar-late{50%{filter:brightness(1.22);transform:translateY(-3px)}}
.excavar .excavar-ya{animation:excavar-pum .45s ease-out}
@keyframes excavar-pum{30%{transform:scale(1.14) rotate(-2deg);filter:brightness(2)}60%{transform:scale(.96) rotate(1deg)}}
.excavar .excavar-no{animation:excavar-nope .3s}
@keyframes excavar-nope{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.excavar .excavar-otra{flex:none;height:72px;display:flex;align-items:center;justify-content:center;gap:16px;font:400 26px ${TIT};text-shadow:0 3px 0 #6c0d45;animation-delay:.2s}
.excavar-otra canvas{width:40px;height:44px}
.excavar-nota{position:absolute;left:16px;right:16px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:8;padding:12px 16px 16px;font-size:15px;line-height:1.3;text-align:center;background-size:100% 100%;pointer-events:none;animation:excavar-entra .2s both;text-shadow:0 2px 0 ${OSCURO}}
.excavar-nota strong{display:block;font:400 19px ${TIT};color:#ffe14d;margin-bottom:4px}
.excavar-mas i{font-style:normal}
@media (max-width:350px) and (max-height:700px){.excavar-mas i{display:none}}
.excavar-vuela{position:absolute;width:24px;height:24px;z-index:9;pointer-events:none}
@media (max-height:700px){.excavar-cab{min-height:72px;gap:0}.excavar-cab b{font-size:34px}.excavar-cab b small{font-size:19px}.excavar-cab h2{font-size:15px}.excavar-mas{font-size:15px}.excavar .excavar-mapa{height:56px}.excavar .excavar-otra{height:52px;font-size:19px}.excavar-fin{gap:6px}.excavar-cartas{gap:6px}.excavar-mas{transform:translateX(-24px)}.excavar-mon{position:absolute;right:0;bottom:-2px;min-width:80px;padding:0 8px 3px;gap:4px}.excavar-mon img{width:20px;height:20px}.excavar-carta canvas{margin:6px 0 -2px}.excavar-marcas{top:5px}.excavar-candado{top:8px;margin-top:0;width:24px;height:27px;margin-left:-12px}.excavar-mon{height:30px}.excavar .excavar-carta{padding:4px 2px 8px}.excavar-precio{height:22px}}
`;

function mount(cont, { load, save }) {
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const previo = load() || {};
  const S = { monedas: 0, ronda: 0, record: 0, niv: {}, mudo: false, coleccion: [], ganado: 0, ...previo };
  for (const k in MEJORAS) S.niv[k] = S.niv[k] || 0;

  const raiz = document.createElement('div'); raiz.className = 'excavar';
  const estilo = document.createElement('style'); estilo.textContent = CSS;
  const enlace = document.createElement('link'); enlace.rel = 'stylesheet'; enlace.href = FUENTES;
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { alpha: false });
  const bSon = document.createElement('button'); bSon.className = 'excavar-son';
  const bTaller = document.createElement('button'); bTaller.className = 'excavar-taller'; bTaller.textContent = 'MEJORAS';
  raiz.append(estilo, enlace, cv, bTaller, bSon); cont.append(raiz);
  let fuentesOk = 0;
  const cargaFuentes = () => document.fonts?.load(`30px 'Dela Gothic One'`).then(() => { fuentesOk++; fuentes.length = 0; }, () => {});
  enlace.onload = cargaFuentes;

  // ---------- sonido y vibración ----------
  let ac = null, salida = null, ruido = null, tCrunch = 0;
  function audio() {
    if (ac || S.mudo) { if (ac?.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); salida = ac.createGain(); salida.gain.value = 0.5; salida.connect(ac.destination);
    ruido = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
    const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tono(f, dur, tipo = 'sine', vol = 0.18, f2 = 0, en = 0) {
    if (!ac || S.mudo) return;
    const t = ac.currentTime + en, o = ac.createOscillator(), v = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(v).connect(salida); o.start(t); o.stop(t + dur);
  }
  function soplo(dur, freq, vol, tipo = 'bandpass') {
    if (!ac || S.mudo) return;
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = ruido; f.type = tipo; f.frequency.value = freq;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(v).connect(salida); s.start(t, Math.random() * 0.2, dur);
  }
  const vibra = (p) => { try { if (!S.mudo && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); } catch { /* sin vibración */ } };

  // ---------- piezas talladas ----------
  const texturas = new Map();
  const piedra = (w, h, base, o) => { const k = [w, h, base, o?.cristal ? 1 : 0, o?.semilla || 7].join(); let u = texturas.get(k); if (!u) texturas.set(k, (u = `url(${losa(w, h, base, o)})`)); return u; };
  function iconoGema() { const c = lienzo(48, 48), q = c.getContext('2d'); gema(q, 24, 24, 19, '#ffe14d', true); return c; }
  const gemaC = iconoGema(), GEMA_URL = gemaC.toDataURL();
  const IMG = `<img alt="" src="${GEMA_URL}">`;
  function pintaSon() {
    const c = lienzo(96, 96), q = c.getContext('2d'); q.scale(2, 2);
    circulo(q, 24, 24, 23, OSCURO); circulo(q, 24, 23, 20, '#8b73b8'); circulo(q, 24, 26, 18, '#59448a');
    poli(q, [13, 20, 19, 20, 26, 13, 26, 37, 19, 30, 13, 30], '#fff', OSCURO, 2);
    q.strokeStyle = '#fff'; q.lineWidth = 3; q.lineCap = 'round'; q.beginPath();
    if (S.mudo) { q.moveTo(30, 20); q.lineTo(38, 30); q.moveTo(38, 20); q.lineTo(30, 30); } else { q.arc(27, 25, 6, -0.9, 0.9); q.moveTo(33, 16); q.arc(27, 25, 11, -0.95, 0.95); }
    q.stroke(); bSon.style.backgroundImage = `url(${c.toDataURL()})`; bSon.setAttribute('aria-label', S.mudo ? 'Activar sonido' : 'Silenciar');
  }
  pintaSon();
  bTaller.style.backgroundImage = piedra(208, 56, '#7a55b0');
  bSon.onclick = () => { S.mudo = !S.mudo; pintaSon(); audio(); save(S); };

  // ---------- medidas y lienzos ----------
  let W = 0, H = 0, dpr = 1, C = 24, CP = 48; // celda en px css y en px de dispositivo
  const tipo = new Uint8Array(RING * COLS), hp = new Float32Array(RING * COLS), mecha = new Float32Array(RING * COLS), tembl = new Float32Array(RING * COLS);
  const filaDe = new Int32Array(RING).fill(-1);
  let genHasta = 0;
  const trozos = Array.from({ length: 9 }, () => ({ n: -1, c: null, g: null }));
  let spr = [];

  const idx = (c, r) => (r % RING) * COLS + c;
  const hay = (c, r) => c >= 0 && c < COLS && r >= 0 && r < genHasta && filaDe[r % RING] === r;
  const ver = (c, r) => (hay(c, r) ? tipo[idx(c, r)] : r < 0 ? VACIO : c < 0 || c >= COLS ? TIERRA : VACIO);

  let tope = 2, sumaDt = 0, marcos = 0;
  function medir() {
    const b = raiz.getBoundingClientRect();
    W = Math.max(280, b.width); H = Math.max(400, b.height); dpr = Math.min(devicePixelRatio || 1, tope);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    C = Math.min(W, 480, H * 0.62) / COLS; CP = Math.ceil(C * dpr); C = CP / dpr;
    for (const t of trozos) { t.n = -1; t.c = lienzo(CP * COLS, CP * CH); t.g = t.c.getContext('2d'); }
    crearSprites();
  }

  function crearSprites() {
    const s = CP;
    spr = CAPAS.map((cp) => {
      const hazte = (fn) => { const c = lienzo(s, s); fn(c.getContext('2d')); return c; };
      const motas = (q, color, a, n, rr) => { q.fillStyle = color; q.globalAlpha = a; for (let i = 0; i < n; i++) { q.beginPath(); q.ellipse(azar(rr, s - rr), azar(rr, s - rr), azar(rr * 0.4, rr), azar(rr * 0.3, rr * 0.7), azar(0, 3), 0, TAU); q.fill(); } q.globalAlpha = 1; };
      // motas transparentes: el color de la veta se pinta aparte, en ondas continuas
      const tierra = [0, 1, 2, 3, 4].map((v) => hazte((q) => {
        motas(q, '#fff', 0.13, 3, s * 0.11); motas(q, '#000', 0.14, 4, s * 0.13);
        if (v === 4) motas(q, '#fff', 0.45, 1, s * 0.17);
      }));
      const dura = [0, 1, 2].map((v) => hazte((q) => {
        const j = () => azar(0, s * 0.12);
        const pts = [s * 0.2 + j(), j() * 0.5, s * 0.75 + j(), j() * 0.5, s - j() * 0.4, s * 0.25 + j(), s - j() * 0.4, s * 0.75 + j(), s * 0.7 + j(), s - j() * 0.4, s * 0.18 + j(), s - j() * 0.4, j() * 0.4, s * 0.7 + j(), j() * 0.4, s * 0.2 + j()];
        poli(q, pts, cp.dura, '#160a20', s * 0.07);
        poli(q, [pts[14], pts[15], pts[0], pts[1], pts[2], pts[3], s * 0.62, s * (0.35 + v * 0.07), s * 0.3, s * 0.45], mezcla(cp.dura, '#ffffff', 0.28));
        poli(q, [pts[6], pts[7], pts[8], pts[9], pts[10], pts[11], s * 0.55, s * (0.62 + v * 0.06)], '#0004');
      }));
      const gm = (r, color, gorda) => hazte((q) => gema(q, s / 2, s / 2, r * s, color, gorda));
      return { tierra, dura, gema: gm(0.33, cp.gema, false), gorda: gm(0.43, cp.g2, true) };
    });
    const hazte = (fn) => { const c = lienzo(s, s); fn(c.getContext('2d')); return c; };
    spr.roca = hazte((q) => {
      circulo(q, s / 2, s / 2, s * 0.49, '#2b2233'); circulo(q, s / 2, s / 2, s * 0.43, '#9a93a8'); circulo(q, s * 0.4, s * 0.38, s * 0.24, '#bdb8c9');
      circulo(q, s * 0.66, s * 0.64, s * 0.1, '#6e677d'); circulo(q, s * 0.34, s * 0.7, s * 0.06, '#6e677d');
    });
    spr.gas = hazte((q) => {
      q.globalAlpha = 0.45; circulo(q, s / 2, s / 2, s * 0.5, '#c8ff2e'); q.globalAlpha = 1;
      circulo(q, s / 2, s / 2, s * 0.37, '#234a00'); circulo(q, s / 2, s / 2, s * 0.29, '#a8f000');
      circulo(q, s * 0.4, s * 0.4, s * 0.09, '#f4ffc0'); circulo(q, s * 0.6, s * 0.6, s * 0.06, '#e4ff80');
    });
    spr.lava = hazte((q) => {
      q.fillStyle = '#ff4a12'; q.fillRect(0, 0, s, s);
      circulo(q, s * 0.3, s * 0.35, s * 0.22, '#ffb21e'); circulo(q, s * 0.7, s * 0.7, s * 0.26, '#ffb21e'); circulo(q, s * 0.68, s * 0.68, s * 0.1, '#fff27a'); circulo(q, s * 0.75, s * 0.2, s * 0.1, '#c61b10');
    });
    spr.luz = hazte((q) => {
      q.globalAlpha = 0.35; circulo(q, s / 2, s / 2, s * 0.5, '#fff6a0'); q.globalAlpha = 1;
      circulo(q, s / 2, s / 2, s * 0.36, '#123a2a'); circulo(q, s / 2, s / 2, s * 0.3, '#fff27a');
      poli(q, [s * 0.56, s * 0.22, s * 0.33, s * 0.55, s * 0.49, s * 0.55, s * 0.43, s * 0.8, s * 0.68, s * 0.43, s * 0.52, s * 0.43], '#12806a');
    });
    spr.raro = hazte((q) => { // cofre enterrado
      circulo(q, s / 2, s / 2, s * 0.49, '#fff6');
      q.fillStyle = OSCURO; q.beginPath(); q.roundRect(s * 0.1, s * 0.18, s * 0.8, s * 0.66, s * 0.16); q.fill();
      q.fillStyle = '#c8662a'; q.fillRect(s * 0.16, s * 0.44, s * 0.68, s * 0.33);
      q.fillStyle = '#e88a3a'; q.beginPath(); q.roundRect(s * 0.16, s * 0.24, s * 0.68, s * 0.22, [s * 0.14, s * 0.14, 0, 0]); q.fill();
      q.fillStyle = '#ffe14d'; q.fillRect(s * 0.16, s * 0.43, s * 0.68, s * 0.08); q.fillRect(s * 0.42, s * 0.4, s * 0.16, s * 0.2);
    });
  }

  // ---------- generación ----------
  const pon = (c, r, t) => { if (c < 0 || c >= COLS || !hay(c, r) || r < 2) return; const i = idx(c, r); tipo[i] = t; hp[i] = HP[t]; };
  function disco(c, r, rad, t, r0, r1) { for (let y = Math.floor(r - rad); y <= r + rad; y++) for (let x = Math.floor(c - rad); x <= c + rad; x++) if (y >= r0 && y < r1 && (x - c) ** 2 + (y - r) ** 2 <= rad * rad) pon(x, y, t); }
  function veta(c, r, n, r0, r1) {
    let dx = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < n; i++) {
      pon(c, r, i === n - 1 ? GORDA : GEMA);
      if (Math.random() < 0.5) r++; else c += dx;
      if (c < 1 || c > COLS - 2) { dx = -dx; c += 2 * dx; r++; }
      if (r >= r1) r = r0;
    }
  }
  function generarBanda() {
    const r0 = genHasta, r1 = r0 + GEN, capa = capaDe(r0 + 8), ri = () => r0 + (Math.random() * GEN) | 0, ci = () => 1 + (Math.random() * (COLS - 2)) | 0;
    for (let r = r0; r < r1; r++) {
      filaDe[r % RING] = r;
      for (let c = 0; c < COLS; c++) { const i = idx(c, r), t = r < 2 || r >= CORE - 4 ? VACIO : TIERRA; tipo[i] = t; hp[i] = HP[t]; mecha[i] = 0; tembl[i] = 0; }
    }
    genHasta = r1;
    if (r0 === 0) { // primera pantalla: veta guiada, un gas y una piedra para aprender sin leer
      [[7, 4], [7, 5], [7, 6], [8, 7], [8, 8], [9, 9], [8, 10], [7, 11], [6, 11], [5, 12], [5, 13]].forEach(([c, r]) => pon(c, r, GEMA)); pon(5, 14, GORDA);
      veta(2, 7, 5, 6, 12); veta(12, 6, 5, 5, 11);
      disco(10.5, 14, 2.2, GEMA, 12, 16); pon(8, 15, GAS); pon(9, 15, GAS); pon(9, 14, GAS); pon(10, 15, GAS);
      pon(2, 13, LUZ); pon(12, 11, ROCA); pon(13, 11, ROCA);
      return;
    }
    if (r0 >= CORE - GEN) return;
    for (let i = 0; i < 2 + (capa >> 1); i++) disco(ci(), ri(), azar(1, 2.1), DURA, r0, r1);
    for (let i = 0; i < 3; i++) veta(ci(), ri(), 5 + ((Math.random() * 4) | 0), r0, r1);
    // ruta rica y peligrosa: geoda con coraza y premio dentro
    if (Math.random() < 0.85) {
      const c = Math.random() < 0.5 ? 3 : COLS - 4, r = r0 + 5 + ((Math.random() * 6) | 0);
      disco(c, r, 3.3, DURA, r0, r1); disco(c, r, 2.2, GEMA, r0, r1); disco(c, r, 1, GORDA, r0, r1);
      pon(c + (c < 7 ? 3 : -3), r, TIERRA);
      if (Math.random() < 0.3 + capa * 0.1) { pon(c, r - 1, GAS); pon(c + 1, r + 1, GAS); }
      if (Math.random() < 0.45) pon(c, r, LUZ);
    }
    const gases = capa === 0 ? 1 : 2 + (capa >> 1);
    for (let i = 0; i < gases; i++) { const c = ci(), r = ri(); pon(c, r, GAS); pon(c + 1, r, GAS); if (Math.random() < 0.6) pon(c, r + 1, GAS); pon(c - 1, r, GEMA); pon(c + 2, r, GEMA); }
    for (let i = 0; i < 4 + capa; i++) { const c = ci(), r = ri(); pon(c, r, ROCA); if (Math.random() < 0.5) pon(c + 1, r, ROCA); }
    if (capa >= 4) for (let i = 0; i < 2 + (capa - 4); i++) disco(ci(), ri(), azar(1, 1.9), LAVA, r0, r1);
    pon(ci(), ri(), LUZ);
    if (Math.random() < 0.35) pon(ci(), ri(), LUZ);
    if (Math.random() < 0.4) pon(ci(), ri(), RARO);
  }
  const asegurar = (r) => { while (genHasta <= r && genHasta < CORE + 32) generarBanda(); };

  // ---------- pintar terreno en trozos cacheados ----------
  const hueco = (c, r) => ver(c, r) === VACIO;
  const onda = (x) => Math.sin(x * 0.45) * 1.3 + Math.sin(x * 1.25) * 0.35, GRUESO = 4.5;
  function estrato(q, cp, c, r, x, y) {
    const a = onda(c), b = onda(c + 0.5), d = onda(c + 1), k = Math.ceil((r + Math.min(a, b, d)) / GRUESO);
    q.fillStyle = cp.tierra[(k + 2) % 3]; q.fillRect(x, y, CP, CP);
    const corte = k * GRUESO - r; // altura de la frontera dentro de la celda
    if (corte - Math.max(a, b, d) >= 1) return;
    q.fillStyle = cp.tierra[k % 3]; q.beginPath(); q.moveTo(x, y + CP);
    for (let i = 0; i <= 4; i++) q.lineTo(x + (CP * i) / 4, y + CP * limite(corte - onda(c + i / 4), 0, 1));
    q.lineTo(x + CP, y + CP); q.fill();
  }
  function pintaCelda(t, c, r) {
    const q = t.g, x = c * CP, y = (r - t.n * CH) * CP;
    if (y < 0 || y >= CH * CP) return;
    const capa = capaDe(r + Math.round(Math.sin(c * 0.55 + r * 0.04) * 2)), cp = CAPAS[capa], tp = ver(c, r);
    if (r < 2) { q.clearRect(x, y, CP, CP); return; }
    q.fillStyle = cp.hondo; q.fillRect(x, y, CP, CP);
    if (tp === VACIO) {
      if ((c * 7 + r * 13) % 11 === 0) { q.fillStyle = '#ffffff12'; q.beginPath(); q.arc(x + CP * 0.5, y + CP * 0.55, CP * 0.14, 0, TAU); q.fill(); }
      if (!hueco(c, r - 1)) { q.fillStyle = '#0006'; q.fillRect(x, y, CP, CP * 0.3); }
      return;
    }
    const a = hueco(c, r - 1), b = hueco(c, r + 1), i = hueco(c - 1, r), d = hueco(c + 1, r), R = CP * 0.46;
    const s = spr[capa];
    if (tp === LAVA) q.drawImage(spr.lava, x, y);
    else {
      estrato(q, cp, c, r, x, y);
      q.drawImage(s.tierra[(c * 31 + r * 17 + (c * r) % 7) % 5], x, y);
      if (tp === DURA) q.drawImage(s.dura[(c * 5 + r * 3) % 3], x, y);
    }
    if (tp === ROCA) q.drawImage(spr.roca, x, y);
    else if (tp === GAS) q.drawImage(spr.gas, x, y);
    else if (tp === GEMA) q.drawImage(s.gema, x, y);
    else if (tp === GORDA) q.drawImage(s.gorda, x, y);
    else if (tp === LUZ) q.drawImage(spr.luz, x, y);
    else if (tp === RARO) q.drawImage(spr.raro, x, y);
    const e = Math.max(2, CP * 0.13);
    if (a) { q.fillStyle = '#ffffff55'; q.fillRect(x, y, CP, e); }
    if (b) { q.fillStyle = '#00000066'; q.fillRect(x, y + CP - e * 1.4, CP, e * 1.4); }
    if (i) { q.fillStyle = '#0000003a'; q.fillRect(x, y, e, CP); }
    if (d) { q.fillStyle = '#0000003a'; q.fillRect(x + CP - e, y, e, CP); }
    // esquinas redondeadas pintando el hueco encima: mucho más barato que recortar
    if ((a || b) && (i || d)) {
      q.fillStyle = cp.hondo; q.beginPath();
      if (a && i) { q.moveTo(x, y); q.lineTo(x + R, y); q.arcTo(x, y, x, y + R, R); }
      if (a && d) { q.moveTo(x + CP, y); q.lineTo(x + CP, y + R); q.arcTo(x + CP, y, x + CP - R, y, R); }
      if (b && d) { q.moveTo(x + CP, y + CP); q.lineTo(x + CP - R, y + CP); q.arcTo(x + CP, y + CP, x + CP, y + CP - R, R); }
      if (b && i) { q.moveTo(x, y + CP); q.lineTo(x, y + CP - R); q.arcTo(x, y + CP, x + R, y + CP, R); }
      q.fill();
    }
    if (r === 2) { q.fillStyle = '#6fdc3c'; q.fillRect(x, y, CP, CP * 0.3); q.fillStyle = '#4bb52a'; for (let k = 0; k < 3; k++) q.fillRect(x + (k + 0.2) * CP / 3, y + CP * 0.25, CP / 6, CP * 0.16); }
  }
  function trozo(n) {
    const t = trozos[n % trozos.length];
    if (t.n !== n) { t.n = n; t.g.clearRect(0, 0, t.c.width, t.c.height); for (let r = n * CH; r < (n + 1) * CH; r++) for (let c = 0; c < COLS; c++) pintaCelda(t, c, r); }
    return t;
  }
  const sucias = new Int32Array(900), marca = new Uint8Array(RING * COLS); let nSucias = 0;
  function ensucia(c, r) { if (c < 0 || c >= COLS || r < 0) return; const i = idx(c, r); if (marca[i] || nSucias >= sucias.length) return; marca[i] = 1; sucias[nSucias++] = r * COLS + c; }
  function repinta(c, r) { ensucia(c, r); ensucia(c - 1, r); ensucia(c + 1, r); ensucia(c, r - 1); ensucia(c, r + 1); }
  function vuelcaSucias() { // cada celda tocada se repinta una sola vez por fotograma
    for (let k = 0; k < nSucias; k++) {
      const r = (sucias[k] / COLS) | 0, c = sucias[k] % COLS, n = (r / CH) | 0, t = trozos[n % trozos.length];
      marca[idx(c, r)] = 0;
      if (t.n === n) pintaCelda(t, c, r);
    }
    nSucias = 0;
  }

  // ---------- partículas, textos, caídas ----------
  const P = Array.from({ length: 260 }, () => ({ v: 0, x: 0, y: 0, vx: 0, vy: 0, s: 0, c: '' })); let pi = 0;
  const T = Array.from({ length: 16 }, () => ({ v: 0, x: 0, y: 0, s: '', c: '', t: 20 })); let ti = 0;
  const F = Array.from({ length: 60 }, () => ({ v: 0, x: 0, y: 0, k: 0, spr: null })); let fi = 0;
  const rocas = Array.from({ length: 40 }, () => ({ v: false, c: 0, y: 0, vy: 0 }));
  const bombas = Array.from({ length: 8 }, () => ({ t: 0, x: 0, y: 0, vx: 0 }));
  const temblando = new Int32Array(64).fill(-1), mechas = new Int32Array(96).fill(-1);
  function chispas(x, y, color, n, fuerza = 6) { for (let i = 0; i < n; i++) { const p = P[pi = (pi + 1) % P.length], a = azar(0, TAU), v = azar(1, fuerza); p.v = azar(0.25, 0.6); p.x = x; p.y = y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v - 2; p.s = azar(0.1, 0.27); p.c = color; } }
  function texto(x, y, s, color = '#fff', tam = 19) {
    const t = (s[0] === '+' && T.find((o) => o.v > 0.45 && o.s[0] === '+' && Math.abs(o.x - x) < 3.5 && Math.abs(o.y - y) < 2)) || T[ti = (ti + 1) % T.length]; t.v = 0.9; t.x = x; t.y = y; t.s = s; t.c = color; t.t = tam; }
  function vuela(x, y, s) { const f = F[fi = (fi + 1) % F.length]; f.v = 1; f.x = x; f.y = y; f.k = 0; f.spr = s; }

  // ---------- estado de la ronda ----------
  let fase = 'listo', t = 0, J = null, camY = 0, sacude = 0, destello = 0, lento = 0;
  const dedo = { activo: false, x: 0, y: 0, id: -1 };
  let ox = 0;
  const cola = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
  const crias = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
  let panel = null, fin = null, nota = null, tNota = 0;

  function quitaPanel() { panel?.remove(); panel = null; fin = null; nota?.remove(); nota = null; }
  function nuevaRonda() {
    quitaPanel();
    genHasta = 0; filaDe.fill(-1); for (const tz of trozos) tz.n = -1; nSucias = 0; marca.fill(0);
    for (const a of [P, T, F]) for (const e of a) e.v = 0;
    for (const e of rocas) e.v = false; for (const b of bombas) b.t = 0;
    temblando.fill(-1); mechas.fill(-1);
    const n = S.niv;
    const emax = 25 + 4 * n.panza;
    J = {
      x: COLS / 2, y: 1.4, ang: Math.PI / 2, vel: 3.1 * (1 + 0.13 * n.motor), rad: 0.8 + 0.27 * n.boca, iman: [0, 2.2, 3.2, 4.2, 5.4][n.iman],
      e: emax, emax, gan: 0, max: 1, combo: 0, tc: 0, furia: 0, carga: 0, meta: 28, aturd: 0, inv: 0, tb: 1.5, muerde: false, capa: 0, luces: 0, gemas: 0,
      canon: n.canon ? Math.min(CANON[n.canon], Math.max(0, S.record - 25)) : 0, dur: 0, gano: false, feliz: 0,
    };
    asegurar(48);
    camY = J.y - (H * 0.34) / C;
    for (const c of cola) { c.x = J.x; c.y = J.y - 0.5; }
    for (const c of crias) { c.x = J.x; c.y = J.y; }
    fase = 'listo'; bTaller.hidden = false;
  }

  // ---------- economía ----------
  function gana(base, c, r, color) {
    const cp = CAPAS[capaDe(r)];
    const mult = 1 + Math.min(2, J.combo / 20) * 0.5;
    const v = Math.max(1, Math.round(base * cp.val * (1 + 0.3 * S.niv.brillo) * mult * (J.furia > 0 ? 1.5 : 1)));
    J.gan += v;
    if (base >= 4) { texto(c + 0.5, r, '+' + v, color, 19); J.feliz = 0.5; }
  }
  function sumaCombo() {
    J.combo++; J.tc = 1.3; J.gemas++;
    if (J.furia <= 0) { J.carga += 1; if (J.carga >= J.meta) frenesi(); }
    const nota_ = 440 * 2 ** ((Math.min(J.combo, 24) % 25) / 12);
    if (t - tCrunch > 0.045) { tono(nota_, 0.14, 'triangle', 0.13); tono(nota_ * 2, 0.09, 'sine', 0.06, 0, 0.03); tCrunch = t; }
    if (J.combo % 10 === 0) { texto(J.x, J.y - 1.6, 'x' + J.combo, '#fff27a', 26); vibra(15); }
  }
  function frenesi() {
    J.carga = 0; J.meta = Math.round(J.meta * 1.8); J.furia = 3.6; J.aturd = 0;
    texto(COLS / 2, J.y - 3, '¡FRENESÍ!', '#fff27a', 34); if (!reducido) destello = 0.45;
    [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.22, 'square', 0.1, 0, i * 0.07)); vibra([30, 40, 60]);
  }

  // Romper una celda: todo lo que se cobra pasa por aquí.
  function rompe(c, r, lejos) {
    if (!hay(c, r)) return;
    const i = idx(c, r), tp = tipo[i];
    if (tp === VACIO) return;
    if (tp === GAS) { prende(i, mecha[i] || 0.45); return; }
    tipo[i] = VACIO; hp[i] = 0;
    const capa = capaDe(r), cp = CAPAS[capa], x = c + 0.5, y = r + 0.5;
    if (tp === GEMA || tp === GORDA) {
      sumaCombo(); gana(tp === GORDA ? 5 : 1, c, r, tp === GORDA ? cp.g2 : cp.gema);
      vuela(x, y, tp === GORDA ? spr[capa].gorda : spr[capa].gema);
      chispas(x, y, tp === GORDA ? cp.g2 : cp.gema, tp === GORDA ? 9 : 3);
      if (tp === GORDA) sacude = Math.max(sacude, 3);
    } else if (tp === LUZ) {
      const extra = 3.4 * Math.max(0, 1 - J.luces * 0.14); J.luces++; J.feliz = 0.7;
      J.e = Math.min(J.emax + 6, J.e + extra); if (extra >= 0.5) texto(x, y - 0.5, '+' + Math.round(extra) + ' s', '#8dffb0', 26); else gana(4, c, r, '#fff27a');
      chispas(x, y, '#fff27a', 18, 10); tono(330, 0.3, 'sine', 0.22, 990); vibra(25);
    } else if (tp === RARO) {
      const nombre = RAROS[(Math.random() * RAROS.length) | 0], nuevo = !S.coleccion.includes(nombre);
      if (nuevo) S.coleccion.push(nombre);
      gana(nuevo ? 30 : 18, c, r, '#ff9ad2'); texto(limite(x, 3, COLS - 3), y - 2.8, '¡' + nombre + '!', '#fff', 26); J.feliz = 1;
      chispas(x, y, '#ff9ad2', 20, 10); [700, 900, 1400].forEach((f, k) => tono(f, 0.2, 'triangle', 0.14, 0, k * 0.08)); sacude = 6;
    } else {
      chispas(x, y, tp === ROCA ? '#bdb8c9' : tp === DURA ? cp.dura : tp === LAVA ? '#ffb21e' : cp.tierra[(r >> 2) % 3], tp === TIERRA ? 2 : 7, tp === TIERRA ? 5 : 8);
      if (t - tCrunch > 0.07 && !lejos) { soplo(0.09, tp === TIERRA ? azar(500, 900) : azar(1500, 2600), tp === TIERRA ? 0.16 : 0.3); tCrunch = t; }
      if (tp === ROCA) { gana(2, c, r, '#fff'); sacude = Math.max(sacude, 4); }
      if (tp === LAVA && J.furia <= 0 && !lejos && J.inv <= 0) { J.e -= 0.9; J.inv = 0.35; texto(J.x, J.y - 1, '¡quema!', '#ffb26a', 19); sacude = 5; }
    }
    repinta(c, r);
    if (ver(c, r - 1) === ROCA) afloja(idx(c, r - 1));
    if (tp === ROCA) tembl[i] = 0;
  }
  function afloja(i) { if (tembl[i] > 0) return; const k = temblando.indexOf(-1); if (k < 0) return; temblando[k] = i; tembl[i] = 0.55; }
  function prende(i, s) { if (mecha[i] > 0 && mecha[i] <= s) return; if (mechas.indexOf(i) < 0) { const k = mechas.indexOf(-1); if (k < 0) return; mechas[k] = i; } mecha[i] = s; }

  function explota(x, y, rad, propia) {
    for (let r = Math.floor(y - rad); r <= y + rad; r++) for (let c = Math.floor(x - rad); c <= x + rad; c++) {
      if ((c + 0.5 - x) ** 2 + (r + 0.5 - y) ** 2 > rad * rad || !hay(c, r)) continue;
      const i = idx(c, r);
      if (tipo[i] === GAS) prende(i, 0.09); else if (tipo[i] !== VACIO) rompe(c, r, true);
    }
    chispas(x, y, '#fff27a', 14, 14); chispas(x, y, propia ? '#ff8a3a' : '#a8f000', 12, 11);
    const f = F[fi = (fi + 1) % F.length]; f.v = 1; f.x = x; f.y = y; f.k = -rad; f.spr = null; // onda
    soplo(0.45, 320, 0.6, 'lowpass'); tono(120, 0.35, 'sine', 0.35, 40);
    sacude = Math.max(sacude, 9); vibra(40);
    if (!propia && J.furia <= 0 && J.inv <= 0 && Math.hypot(J.x - x, J.y - y) < rad * 0.7) { J.e -= 1.2; J.inv = 0.6; texto(J.x, J.y - 1.2, '¡ay! −1 s', '#ffb26a', 19); }
  }

  // Muerde alrededor de un punto. Devuelve la dureza que aún frena.
  function muerde(x, y, rad, fuerza) {
    let freno = 0;
    for (let r = Math.floor(y - rad); r <= y + rad; r++) for (let c = Math.floor(x - rad); c <= x + rad; c++) {
      if (c < 0 || c >= COLS || !hay(c, r)) continue;
      const i = idx(c, r), tp = tipo[i];
      if (tp === VACIO || (c + 0.5 - x) ** 2 + (r + 0.5 - y) ** 2 > (rad + 0.15) ** 2) continue;
      let f = fuerza;
      if (tp === DURA) f *= 1 + S.niv.cuerno * 1.6; else if (tp === ROCA) f *= 1 + S.niv.cuerno * 4;
      if (J.furia > 0) f *= 20;
      hp[i] -= f;
      if (hp[i] <= 0 || tp === GAS) rompe(c, r); else { freno = Math.max(freno, hp[i]); J.muerde = true; if (Math.random() < 0.12) chispas(x, y, '#ddd', 1, 5); }
    }
    return freno;
  }

  function actualiza(dt) {
    t += dt;
    if (tNota > 0 && (tNota -= dt) <= 0) { nota?.remove(); nota = null; panel?.classList.remove('excavar-explicando'); }
    for (const p of P) if (p.v > 0) { p.v -= dt; p.vy += 22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    for (const p of T) if (p.v > 0) { p.v -= dt; p.y -= 1.4 * dt; }
    for (const f of F) if (f.v > 0) {
      if (!f.spr) { f.v -= dt * 3.5; continue; }
      f.k += dt * 3.2; const q = Math.min(1, f.k * f.k * 0.35 + dt * 6);
      f.x += (J.x - f.x) * q; f.y += (J.y - f.y) * q; if (f.k > 1 || Math.hypot(J.x - f.x, J.y - f.y) < 0.4) f.v = 0;
    }
    sacude = Math.max(0, sacude - dt * 30); destello = Math.max(0, destello - dt * 2); J.feliz -= dt;
    if (fase === 'fin') return;
    if (fase === 'gloria') { lento -= dt; if (Math.random() < 0.3) chispas(azar(1, COLS - 1), CORE - azar(1, 8), ['#ff5f8f', '#fff27a', '#59f3ff'][(t * 9 | 0) % 3], 12, 12); if (lento <= 0) termina(); return; }
    if (fase === 'listo') return;
    if (fase === 'canon') {
      const antes_ = J.y; J.y = Math.min(J.canon, J.y + dt * Math.max(70, J.canon / 1.4)); J.ang = Math.PI / 2;
      asegurar(Math.ceil(J.y) + 48);
      for (let y = antes_; y <= J.y; y += 0.8) muerde(J.x + Math.sin(y * 0.12) * 2.5, y, 2.1, 99);
      J.x = COLS / 2 + Math.sin(J.y * 0.12) * 2.5; J.combo = 0; J.e = J.emax; sacude = 5; J.max = J.y;
      camY = J.y - (H * 0.34) / C; sigueCola();
      if (J.y >= J.canon) { fase = 'juego'; J.carga = 0; explota(J.x, J.y, 3.5, true); J.capa = capaDe(J.y); }
      actualizaGas(dt);
      return;
    }
    // ----- juego -----
    J.dur += dt;
    const n = S.niv;
    J.inv -= dt; J.tc -= dt; if (J.tc <= 0) J.combo = 0;
    if (J.furia > 0) J.furia -= dt; else J.e -= dt;
    J.muerde = false;
    let quiere = Math.PI / 2, marcha = 0.45;
    if (dedo.activo) {
      const tx = (dedo.x - ox) / C, ty = dedo.y / C + camY, dx = tx - J.x, dy = ty - J.y, d = Math.hypot(dx, dy);
      if (d > 0.25) { quiere = Math.atan2(dy, dx); marcha = Math.min(1, 0.35 + d / 3); } else marcha = 0.15;
    }
    let da = quiere - J.ang; da = Math.atan2(Math.sin(da), Math.cos(da)); J.ang += da * Math.min(1, dt * 13);
    let v = J.vel * marcha * (J.furia > 0 ? 1.55 : 1);
    const rad = J.rad + (J.furia > 0 ? 0.8 : 0), cx = Math.cos(J.ang), cy = Math.sin(J.ang);
    if (J.aturd > 0) { J.aturd -= dt; v *= 0.25; }
    const freno = muerde(J.x + cx * 0.45, J.y + cy * 0.45, rad, dt);
    if (freno > 0) v *= 0.16; else if (J.muerde) v *= 0.6;
    J.x = limite(J.x + cx * v * dt, 0.6, COLS - 0.6);
    J.y = limite(J.y + cy * v * dt, Math.max(1.2, J.max - 40), CORE);
    J.max = Math.max(J.max, J.y);
    asegurar(Math.ceil(J.y) + 48);
    sigueCola();
    if (J.iman) {
      const R = J.iman;
      for (let r = Math.floor(J.y - R); r <= J.y + R; r++) for (let c = Math.floor(J.x - R); c <= J.x + R; c++) {
        const tp = ver(c, r);
        if ((tp === GEMA || tp === GORDA || tp === LUZ) && (c + 0.5 - J.x) ** 2 + (r + 0.5 - J.y) ** 2 < R * R && Math.random() < dt * 9) rompe(c, r, true);
      }
    }
    for (let k = 0; k < n.crias; k++) {
      const a = t * 2.4 + (k * TAU) / 3, b = crias[k];
      b.x += (limite(J.x + Math.cos(a) * 3.2, 0.5, COLS - 0.5) - b.x) * dt * 5; b.y += (J.y + 0.6 + Math.sin(a) * 2.2 - b.y) * dt * 5;
      muerde(b.x, b.y, 0.7, dt * 1.5);
    }
    if (n.bomba && (J.tb -= dt) <= 0) {
      J.tb = 3.4 - n.bomba * 0.6;
      for (const b of bombas) if (b.t <= 0) { b.t = 0.7; b.x = J.x; b.y = J.y; b.vx = (b.x < COLS / 2 ? 1 : -1) * azar(4, 7); break; }
    }
    for (const b of bombas) if (b.t > 0) { b.t -= dt; b.x = limite(b.x + b.vx * dt, 0.5, COLS - 0.5); b.vx *= 1 - dt * 2; b.y += dt * J.vel * 0.8; if (b.t <= 0) explota(b.x, b.y, 2 + n.bomba * 0.35, true); }
    actualizaGas(dt);
    actualizaRocas(dt);
    const capa = capaDe(J.y);
    if (capa > J.capa) {
      J.capa = capa; texto(COLS / 2, J.y + 3, CAPAS[capa].n, '#fff', 26); chispas(J.x, J.y, CAPAS[capa].gema, 30, 14);
      [392, 523, 784].forEach((f, i) => tono(f, 0.35, 'triangle', 0.14, 0, i * 0.1)); J.e = Math.min(J.emax + 6, J.e + 1); texto(J.x, J.y - 1.5, '+1 s', '#8dffb0', 26);
    }
    const meta = J.y - (H * (cy < -0.2 ? 0.55 : 0.34)) / C;
    camY += (Math.min(meta, CORE + 3 - H / C) - camY) * Math.min(1, dt * 6);
    if (J.y >= CORE - 3.5) {
      J.gano = true; fase = 'gloria'; lento = 3.2; J.gan += 5000; J.y = CORE - 3.5; if (!reducido) destello = 1; sacude = 14;
      texto(COLS / 2, CORE - 10, '¡EL CORAZÓN!', '#fff', 34); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tono(f, 0.6, 'triangle', 0.15, 0, i * 0.12)); vibra([80, 60, 80, 60, 200]);
    } else if (J.e <= 0) { J.e = 0; termina(); }
  }
  function sigueCola() {
    let px = J.x, py = J.y;
    for (const c of cola) { const dx = c.x - px, dy = c.y - py, d = Math.hypot(dx, dy) || 1, L = 0.48; if (d > L) { c.x = px + (dx / d) * L; c.y = py + (dy / d) * L; } px = c.x; py = c.y; }
  }
  function actualizaGas(dt) {
    for (let k = 0; k < mechas.length; k++) {
      const i = mechas[k]; if (i < 0) continue;
      if (tipo[i] !== GAS) { mechas[k] = -1; mecha[i] = 0; continue; }
      if ((mecha[i] -= dt) <= 0) {
        mechas[k] = -1; mecha[i] = 0; const r = filaDe[i / COLS | 0], c = i % COLS;
        tipo[i] = VACIO; repinta(c, r); J.combo += 1; J.tc = 1.3;
        explota(c + 0.5, r + 0.5, 2.3);
        if (ver(c, r - 1) === ROCA) afloja(idx(c, r - 1));
      }
    }
  }
  function actualizaRocas(dt) {
    for (let k = 0; k < temblando.length; k++) {
      const i = temblando[k]; if (i < 0) continue;
      if (tipo[i] !== ROCA) { temblando[k] = -1; tembl[i] = 0; continue; }
      if ((tembl[i] -= dt) <= 0) {
        temblando[k] = -1; tembl[i] = 0;
        const r = filaDe[i / COLS | 0], c = i % COLS;
        if (ver(c, r + 1) !== VACIO) continue;
        for (const q of rocas) if (!q.v) { q.v = true; q.c = c; q.y = r; q.vy = 1; tipo[i] = VACIO; repinta(c, r); if (ver(c, r - 1) === ROCA) afloja(idx(c, r - 1)); break; }
      }
    }
    for (const q of rocas) {
      if (!q.v) continue;
      q.vy = Math.min(14, q.vy + 20 * dt); q.y += q.vy * dt;
      if (J.inv <= 0 && Math.abs(J.x - q.c - 0.5) < 0.9 && Math.abs(J.y - q.y - 0.5) < 0.9) {
        q.v = false; chispas(q.c + 0.5, q.y + 0.5, '#bdb8c9', 14, 10); soplo(0.2, 900, 0.5);
        if (J.furia > 0 || S.niv.cuerno) gana(2, q.c, q.y | 0, '#fff');
        else { J.e -= 1.5; J.inv = 0.8; J.aturd = 0.45; sacude = 10; texto(J.x, J.y - 1.2, '¡pum! −1 s', '#ffb26a', 19); vibra(90); }
        continue;
      }
      const r = Math.floor(q.y) + 1;
      if (ver(q.c, r) !== VACIO || r >= genHasta) {
        q.v = false; const rr = r - 1;
        if (ver(q.c, r) === GAS) prende(idx(q.c, r), 0.05);
        if (hay(q.c, rr)) { const i = idx(q.c, rr); tipo[i] = ROCA; hp[i] = HP[ROCA]; repinta(q.c, rr); chispas(q.c + 0.5, rr + 1, '#ddd', 6, 5); soplo(0.12, 250, 0.3, 'lowpass'); sacude = Math.max(sacude, 3); }
      }
    }
  }

  // ---------- fin y tienda ----------
  const prof = () => Math.min(CORE, Math.round(J.max));
  const precio = (k) => Math.round(MEJORAS[k].base * MEJORAS[k].g ** S.niv[k] / 5) * 5;
  const abierta = (k) => S.ronda >= MEJORAS[k].desde;
  let ultima = null;
  function termina() {
    fase = 'fin'; dedo.activo = false;
    const d = J.gano ? CORE : prof(), bono = Math.round(d * 0.5) + 15, total = J.gan + bono, record = d > S.record, antesRec = S.record;
    ultima = { prof: d, gan: total, dur: +J.dur.toFixed(1), gemas: J.gemas, record, gano: J.gano, antesRec };
    S.monedas += total; S.ganado += total; S.ronda++; S.record = Math.max(S.record, d); save(S);
    tono(523, 0.2, 'triangle', 0.15); tono(record ? 880 : 392, 0.4, 'triangle', 0.15, 0, 0.14);
    abreTienda(ultima);
  }

  function explica(titulo, cuerpo) {
    nota?.remove();
    nota = document.createElement('div'); nota.className = 'excavar-nota'; nota.setAttribute('role', 'status');
    nota.innerHTML = `<strong>${titulo}</strong>${cuerpo}`;
    nota.style.backgroundImage = piedra(Math.round(W - 32), 104, '#3d2a66');
    if (panel) { nota.style.top = 'calc(60px + env(safe-area-inset-top))'; nota.style.bottom = 'auto'; }
    panel?.classList.add('excavar-explicando');
    raiz.append(nota); tNota = 2.6;
  }
  const candadoURL = (() => {
    const c = lienzo(60, 68), q = c.getContext('2d'); q.scale(2, 2);
    q.lineWidth = 8; q.strokeStyle = OSCURO; q.beginPath(); q.arc(15, 14, 7, Math.PI, TAU); q.lineTo(22, 18); q.moveTo(8, 14); q.lineTo(8, 18); q.stroke();
    q.lineWidth = 4; q.strokeStyle = '#d9cdf5'; q.stroke();
    q.fillStyle = OSCURO; q.beginPath(); q.roundRect(1, 15, 28, 19, 6); q.fill();
    q.fillStyle = '#ffd23a'; q.beginPath(); q.roundRect(3, 17, 24, 14, 4); q.fill();
    circulo(q, 15, 23, 3, OSCURO); q.fillRect(13.5, 23, 3, 6);
    return c.toDataURL();
  })();

  function abreTienda(u) {
    quitaPanel(); bTaller.hidden = true;
    panel = document.createElement('div'); panel.className = 'excavar-fin';
    panel.style.backgroundImage = fondoPared();
    const bajo = H < 700;
    const cab = document.createElement('div'); cab.className = 'excavar-cab';
    if (u) cab.innerHTML = `<h2>${u.gano ? '¡Llegaste al corazón!' : u.record ? '¡Nuevo récord!' : 'Has bajado'}</h2><b><span>0</span><small>m</small></b><div class="excavar-mas">+<span>0</span>${IMG}<i> ganadas</i></div>`;
    else cab.innerHTML = `<h2>Mejoras</h2><div class="excavar-mas" style="white-space:normal;justify-content:center;transform:none">Junta gemas excavando y cómpralas aquí</div>`;
    const nena = lienzo(128, 144); nena.className = 'excavar-nena'; if (!bajo) cab.append(nena);
    const mapa = lienzo(1, 1); mapa.className = 'excavar-mapa'; mapa.setAttribute('role', 'button'); mapa.setAttribute('aria-label', 'Camino al corazón del planeta');
    const bolsa = document.createElement('div'); bolsa.className = 'excavar-bolsa';
    bolsa.innerHTML = `<h3>Mejoras</h3><div class="excavar-mon">${IMG}<span></span></div>`;
    if (!u) bolsa.firstChild.textContent = 'Tu bolsa';
    const mon = bolsa.lastChild; if (bajo) { bolsa.remove(); cab.append(mon); } mon.style.backgroundImage = piedra(128, 40, '#59326e', { cristal: 1 });
    const cartas = document.createElement('div'); cartas.className = 'excavar-cartas';
    const ancho = Math.floor((Math.min(W, 560) - 16 - (bajo ? 12 : 16)) / 3);
    const alto = Math.round(limite((H - (bajo ? 232 : 370)) / 3, 96, 148));
    cartas.style.setProperty('--alto', alto + 'px');
    const otra = document.createElement('button'); otra.className = 'excavar-otra';
    otra.style.backgroundImage = piedra(Math.round(Math.min(W, 560) - 16), bajo ? 56 : 72, '#e6368c', { cristal: 1 });
    const flecha = lienzo(80, 88), fq = flecha.getContext('2d'); fq.scale(2, 2); fq.translate(20, 22); criatura(fq, 0, 0, 13, Math.PI / 2, 1, { mordiendo: true, cara: 'feliz' });
    otra.append(flecha, document.createTextNode(u ? 'OTRA VEZ' : 'EXCAVAR'));
    otra.onclick = () => { audio(); nuevaRonda(); };
    const ui = [];
    const pintaCartas = () => {
      for (const c of ui) {
        const k = c.k, m = MEJORAS[k], lv = S.niv[k], top = lv >= m.max, open = abierta(k), p = precio(k), puede = open && !top && S.monedas >= p;
        const est = !open ? 'cerrada' : puede || top ? 'compra' : 'falta';
        c.b.className = `excavar-carta excavar-${est}`;
        c.b.style.backgroundImage = piedra(ancho, alto, !open ? '#4a4261' : top ? '#b07a18' : puede ? '#0fae96' : '#a2502f', { cristal: puede || top, semilla: 11 + c.i * 13 });
        c.n.textContent = m.n;
        c.ef.innerHTML = top ? m.v(lv) : `${m.v(lv)} ▸ <i>${m.v(lv + 1)}</i>`;
        if (c.marcas.childElementCount !== m.max) c.marcas.innerHTML = '<u></u>'.repeat(m.max);
        [...c.marcas.children].forEach((e, j) => e.classList.toggle('excavar-on', j < lv));
        c.pr.innerHTML = !open ? `en ronda ${m.desde + 1}` : top ? '<em>MÁXIMO</em>' : puede ? `${IMG}<em>${p}</em>` : `<s style="width:${Math.round(100 * S.monedas / p)}%"></s><em>faltan ${p - S.monedas}</em>`;
        c.candado.hidden = open;
        c.b.setAttribute('aria-label', `${m.n}. ${!open ? 'Bloqueada: se abre en la ronda ' + (m.desde + 1) : top ? 'Al máximo' : (puede ? 'Comprar por ' : 'Faltan ') + (puede ? p : p - S.monedas) + ' gemas'}`);
      }
      if (!fin || fin.listo) mon.lastChild.textContent = S.monedas;
    };
    CLAVES.forEach((k, i) => {
      const m = MEJORAS[k], b = document.createElement('button'); b.style.animationDelay = `${0.08 + i * 0.03}s`; b.dataset.k = k;
      const arte = lienzo(200, 128);
      const n = document.createElement('strong'), ef = document.createElement('span'), pr = document.createElement('div'), marcas = document.createElement('div'), candado = document.createElement('img');
      pr.className = 'excavar-precio'; marcas.className = 'excavar-marcas'; candado.className = 'excavar-candado'; candado.src = candadoURL; candado.alt = 'Bloqueada';
      b.append(arte, n, ef, pr, marcas, candado);
      const c = { i, k, b, arte, g: arte.getContext('2d'), n, ef, pr, marcas, candado, anim: 0 };
      ui.push(c);
      b.onclick = () => {
        audio(); fin.salta();
        const p = precio(k), lv = S.niv[k];
        const no = (tit, txt) => { explica(tit, txt); tono(170, 0.14, 'square', 0.08); b.classList.add('excavar-no'); b.addEventListener('animationend', () => b.classList.remove('excavar-no'), { once: true }); };
        if (!abierta(k)) return no(m.n + ': bloqueada', `${m.t}<br>Se abre en la ronda ${m.desde + 1}: ${m.desde - S.ronda === 1 ? 'falta 1 viaje' : `faltan ${m.desde - S.ronda} viajes`}.`);
        if (lv >= m.max) return no(m.n + ': al máximo', m.t);
        if (S.monedas < p) return no(`Faltan ${p - S.monedas} gemas`, `${m.n}: ${m.t}<br>Excava otra vez para juntarlas.`);
        S.monedas -= p; S.niv[k]++; save(S); c.anim = 0.001; pintaCartas(); explica(`¡Comprado: ${m.n}!`, `${m.t}<br>${m.v(lv)} ▸ ${m.v(lv + 1)}`);
        b.classList.add('excavar-ya'); setTimeout(() => b.classList.remove('excavar-ya'), 460);
        tono(600, 0.12, 'square', 0.1, 1200); tono(900, 0.2, 'triangle', 0.14, 1800, 0.08); vibra(30);
      };
      cartas.append(b);
    });
    panel.append(cab, mapa, ...(bajo ? [] : [bolsa]), cartas, otra);
    raiz.append(panel);
    const mw = Math.round(Math.min(W, 560) - 16), mh = bajo ? 56 : 72; mapa.width = mw * 2; mapa.height = mh * 2;
    mapa.onclick = (e) => {
      const b = mapa.getBoundingClientRect(), x = (e.clientX - b.left - 8) / (b.width - 56), d = x * CORE;
      if (x >= 0.99) return explica('El corazón del planeta', `Está a ${CORE} m. Es la meta final.${S.record < CORE ? ` Te faltan ${CORE - S.record} m.` : ' ¡Ya llegaste!'}`);
      const z = CAPAS[capaDe(limite(d, 0, CORE - 1))];
      explica(z.n, `${S.record >= z.d ? 'Descubierta.' : `Llega a ${z.d} m para descubrirla.`} ${z.pasa}<br>Sus gemas valen x${z.val}.`);
    };
    const nq = nena.getContext('2d'), mq = mapa.getContext('2d'), spanD = cab.querySelector('b span'), spanG = cab.querySelector('.excavar-mas span');
    fin = {
      t: 0, listo: !u, monedas: mon.lastChild,
      salta() { if (this.t < 1.5) this.t = 1.5; this.cuadro(0); },
      cuadro(dt) {
        this.t += dt;
        for (const c of ui) if (c.anim || !c.pintada) {
          if (c.anim) c.anim += dt * 1.3;
          if (c.anim >= 1) c.anim = 0;
          const q = c.g; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 200, 128); q.setTransform(2, 0, 0, 2, 100, 64); ilustra(q, c.k, c.anim, c.anim ? this.t : 0.6); c.pintada = true;
        }
        if (u) {
          const a = limite((this.t - 0.2) / 1.1, 0, 1), s = 1 - (1 - a) ** 3;
          spanD.textContent = Math.round(u.prof * s); spanG.textContent = Math.round(u.gan * s);
          if (!this.listo) {
            mon.lastChild.textContent = S.monedas - Math.round(u.gan * (1 - limite((this.t - 0.8) / 0.7, 0, 1)));
            if (a >= 1 && !this.volaron) { this.volaron = true; volar(spanG, mon); }
            if (this.t >= 1.5) { this.listo = true; mon.lastChild.textContent = S.monedas; spanD.textContent = u.prof; spanG.textContent = u.gan; }
          }
          dibujaMapa(mq, mw, mh, u.antesRec + (S.record - u.antesRec) * s, u.prof * s);
        } else dibujaMapa(mq, mw, mh, S.record, 0);
        // la glotona celebra junto a la cifra
        nq.setTransform(2, 0, 0, 2, 0, 0); nq.clearRect(0, 0, 64, 72);
        const salto = reducido ? 0 : Math.abs(Math.sin(t * (u?.record ? 7 : 4))) * (u?.record ? 16 : 7);
        criatura(nq, 38, 48 - salto, 14, -0.15 + Math.sin(t * 3) * 0.2, t, { cara: (t % 2.4) < 1.5 ? 'feliz' : '', mira: -0.4, mordiendo: true });
        if (u?.record) for (let i = 0; i < 4; i++) gema(nq, 36 + Math.cos(t * 3 + i * 1.57) * 25, 40 + Math.sin(t * 3 + i * 1.57) * 25, 4, ['#ffe14d', '#59f3ff', '#5dff8a', '#ff8df0'][i], true);
      },
    };
    pintaCartas(); fin.cuadro(0);
    if (u) panel.addEventListener('pointerdown', () => fin?.salta(), { once: true });
  }
  function volar(de, a) {
    if (reducido || !panel) return;
    const r = raiz.getBoundingClientRect(), o = de.getBoundingClientRect(), d = a.getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
      const im = document.createElement('img'); im.src = GEMA_URL; im.alt = ''; im.className = 'excavar-vuela';
      im.style.left = o.left - r.left + 'px'; im.style.top = o.top - r.top + 'px'; panel.append(im);
      const dx = d.left - o.left + 16, dy = d.top - o.top + 8;
      im.animate([{ transform: 'translate(0,0) scale(.4)' }, { transform: `translate(${azar(-60, 60)}px,${azar(-40, 40)}px) scale(1.2)`, offset: 0.35 }, { transform: `translate(${dx}px,${dy}px) scale(.8)` }],
        { duration: 420 + i * 30, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { im.remove(); tono(800 + i * 90, 0.08, 'triangle', 0.08); };
    }
  }
  let pared = '';
  function fondoPared() {
    if (pared) return pared;
    const c = lienzo(192, 192), q = c.getContext('2d'); q.fillStyle = '#2a1242'; q.fillRect(0, 0, 192, 192);
    let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 4; y++) for (let x = -1; x < 4; x++) {
      const px = x * 48 + (y % 2) * 24, py = y * 48, j = () => rnd() * 7;
      poli(q, [px + 6 + j(), py + 3, px + 42 - j(), py + 4 + j(), px + 46, py + 24, px + 40 - j(), py + 45, px + 8 + j(), py + 44 - j(), px + 2, py + 22], rnd() < 0.5 ? '#341850' : '#3a1a52', '#1f0b33', 2);
    }
    return (pared = `url(${c.toDataURL()})`);
  }
  // Recorrido hasta el corazón: un corte del planeta tumbado.
  function dibujaMapa(q, w, h, record, llego) {
    q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, w, h);
    const x0 = 8, L = w - 56, y = h - 40, X = (d) => x0 + (L * d) / CORE;
    q.fillStyle = OSCURO; q.beginPath(); q.roundRect(x0 - 4, y - 4, L + 8, 28, 10); q.fill();
    for (let i = 0; i < CAPAS.length; i++) {
      const a = X(CAPAS[i].d), b = X(CAPAS[i + 1]?.d ?? CORE), vista = S.record >= CAPAS[i].d;
      q.fillStyle = vista ? CAPAS[i].tierra[0] : mezcla(CAPAS[i].tierra[0], '#2a1242', 0.6); q.fillRect(a, y, b - a - 2, 20);
      q.fillStyle = '#ffffff40'; q.fillRect(a, y, b - a - 2, 4);
      if (vista) gema(q, (a + b) / 2, y + 11, 6, CAPAS[i].gema, i % 2);
      else { q.fillStyle = '#fff'; q.font = `700 15px ${TXT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; if (b - a > 26) q.fillText('?', (a + b) / 2, y + 11); }
    }
    const hx = X(CORE) + 26, lat = 1 + Math.max(0, Math.sin(t * 5)) ** 4 * 0.14;
    q.fillStyle = OSCURO; corazon(q, hx, y + 8, 21 * lat); q.fillStyle = '#ff3b78'; corazon(q, hx, y + 8, 17 * lat); q.fillStyle = '#ffd0e0'; corazon(q, hx - 4, y + 3, 5);
    // récord y la glotona
    if (record > 0) { const rx = X(record); q.fillStyle = OSCURO; q.fillRect(rx - 3, y - 10, 6, 34); q.fillStyle = '#fff'; q.fillRect(rx - 1, y - 9, 2, 32); poli(q, [rx, y - 10, rx + 13, y - 6, rx, y - 1], '#ffe14d', OSCURO, 2); }
    criatura(q, X(Math.max(6, llego || record)), y - 6, 8, 0, t, { cara: 'feliz' });
    q.font = `700 15px ${TXT}`; q.textBaseline = 'bottom'; q.lineWidth = 4; q.strokeStyle = OSCURO; q.lineJoin = 'round';
    const sig = CAPAS.find((c) => c.d > S.record);
    const rot = (s, x, al, col) => { q.textAlign = al; q.strokeText(s, x, h - 1); q.fillStyle = col; q.fillText(s, x, h - 1); };
    rot(S.record >= CORE ? '¡Conquistado!' : sig ? `Zona nueva: ${sig.d} m` : `Te faltan ${CORE - S.record} m`, x0, 'left', '#fff');
    rot(`Corazón ${CORE} m`, w - 2, 'right', '#ff9ab8');
  }

  // ---------- dibujo ----------
  let hudProf = -1, hudGan = -1, hudSeg = -1, sProf = '', sGan = '', sSeg = '';
  const cielo = { g: null, h: 0 };
  let hudImg = null;
  function preparaHud() {
    const img = (w, h, base, o) => { const i = new Image(); i.src = losa(w, h, base, o); return i; };
    hudImg = { barra: img(Math.round(W - 128), 36, '#6a4a92'), bolsa: img(136, 36, '#59326e'), cinta: img(64, 34, '#b98a2e'), w: W };
  }
  function dibuja() {
    vuelcaSucias();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const capa = CAPAS[capaDe(J.y)];
    ox = Math.round(((W - C * COLS) / 2) * dpr) / dpr;
    g.fillStyle = capa.hondo; g.fillRect(0, 0, W, H);
    const sx = !reducido && sacude ? azar(-sacude, sacude) * 0.5 : 0, sy = !reducido && sacude ? azar(-sacude, sacude) * 0.5 : 0;
    g.save();
    g.translate(ox + sx, sy);
    const yc = Math.round(camY * CP) / dpr;
    if (camY < 2.2) {
      const suelo = 2 * C - yc;
      if (cielo.h !== H) { cielo.g = g.createLinearGradient(0, 0, 0, H * 0.45); cielo.g.addColorStop(0, '#2b1d6e'); cielo.g.addColorStop(0.6, '#e8679b'); cielo.g.addColorStop(1, '#ffc56b'); cielo.h = H; }
      g.fillStyle = cielo.g; g.fillRect(-ox - 9, -20, W + 18, suelo + 20);
      circulo(g, W * 0.82, suelo - C * 3, C * 1.4, '#ffe9a0');
      g.fillStyle = '#6b3b8f'; g.beginPath(); g.moveTo(-ox, suelo); for (let x = 0; x <= COLS; x++) g.lineTo(x * C, suelo - C * (1.6 + Math.sin(x * 0.9) * 0.9)); g.lineTo(W, suelo); g.fill();
      g.fillStyle = '#3f8f52'; g.beginPath(); g.moveTo(-ox, suelo); for (let x = 0; x <= COLS; x++) g.lineTo(x * C, suelo - C * (0.55 + Math.sin(x * 1.7 + 2) * 0.35)); g.lineTo(W, suelo); g.fill();
    }
    const r0 = Math.max(0, Math.floor(camY) - 1), r1 = Math.ceil(camY + H / C) + 1;
    asegurar(r1);
    for (let n = r0 / CH | 0; n <= (r1 / CH | 0); n++) g.drawImage(trozo(n).c, 0, n * CH * C - yc, COLS * C, CH * C);
    if (ox > 1) { g.fillStyle = '#0009'; g.fillRect(-ox - 9, 2 * C - yc, ox + 9, H - 2 * C + yc + 20); g.fillRect(COLS * C, 2 * C - yc, ox + 9, H - 2 * C + yc + 20); }
    const X = (x) => x * C, Y = (y) => y * C - yc;
    for (const i of mechas) if (i >= 0) { const r = filaDe[i / COLS | 0], c = i % COLS; g.globalAlpha = 0.45 + 0.4 * Math.sin(t * 40); circulo(g, X(c + 0.5), Y(r + 0.5), C * (0.9 - mecha[i] * 0.5), '#fff27a'); g.globalAlpha = 1; }
    for (const i of temblando) if (i >= 0 && tipo[i] === ROCA) { const r = filaDe[i / COLS | 0], c = i % COLS; g.drawImage(spr.roca, X(c) + Math.sin(t * 60) * 2.5, Y(r), C, C); }
    for (const q of rocas) if (q.v) g.drawImage(spr.roca, X(q.c), Y(q.y), C, C);
    g.fillStyle = '#fff';
    for (let k = 0; k < 14; k++) {
      const u = t * 1.4 + k * 0.37, paso = u | 0, f01 = u - paso;
      const c = (paso * 7 + k * 5) % COLS, r = r0 + ((paso * 13 + k * 11) % Math.max(1, r1 - r0)), tp = ver(c, r);
      if (tp !== GEMA && tp !== GORDA && tp !== LUZ) continue;
      const s = Math.sin(f01 * Math.PI) * C * 0.45, px = X(c + 0.65), py = Y(r + 0.3);
      g.fillRect(px - s, py - 1, s * 2, 2); g.fillRect(px - 1, py - s, 2, s * 2);
    }
    if (J.y > CORE - 45) dibujaCorazon(X, Y);
    let mira;
    if (dedo.activo) mira = Math.atan2(dedo.y - Y(J.y), dedo.x - ox - X(J.x));
    if (dedo.activo && fase === 'juego') {
      const fx = dedo.x - ox, fy = dedo.y, ax = X(J.x), ay = Y(J.y);
      g.strokeStyle = '#ffffff88'; g.lineWidth = 3; g.setLineDash(PUNTOS); g.lineDashOffset = -t * 40; g.beginPath(); g.moveTo(ax, ay); g.lineTo(fx, fy); g.stroke(); g.setLineDash(SIN);
      g.lineWidth = 2.5; g.beginPath(); g.arc(fx, fy, 30, 0, TAU); g.stroke();
    }
    if (J.iman && fase !== 'fin') { g.strokeStyle = '#8df2ff30'; g.lineWidth = 2; g.beginPath(); g.arc(X(J.x), Y(J.y), J.iman * C * (0.93 + 0.07 * Math.sin(t * 7)), 0, TAU); g.stroke(); }
    const RC = C * (0.66 + 0.09 * S.niv.boca) * (J.furia > 0 ? 1.25 : 1);
    for (let k = 0; k < S.niv.crias; k++) criatura(g, X(crias[k].x), Y(crias[k].y), C * 0.45, J.ang, t + k, OPC_CRIA);
    for (let k = 0; k < 3; k++) { colaPx[k].x = X(cola[k].x); colaPx[k].y = Y(cola[k].y); }
    if (S.niv.panza) { g.globalAlpha = 0.18; circulo(g, X(J.x), Y(J.y), RC * (1.5 + 0.08 * S.niv.panza), '#fff27a'); g.globalAlpha = 1; }
    opc.cola = colaPx; opc.mordiendo = J.muerde || J.feliz > 0; opc.furia = J.furia > 0; opc.cuerno = S.niv.cuerno; opc.mira = mira;
    opc.cara = J.inv > 0 || J.aturd > 0 ? 'dolor' : J.feliz > 0 || fase === 'gloria' || fase === 'canon' ? 'feliz' : '';
    if (J.inv <= 0 || (t * 20 | 0) % 2) criatura(g, X(J.x), Y(J.y), RC, fase === 'listo' ? Math.PI / 2 : J.ang, t, opc);
    // medidor de frenesí como anillo alrededor de la glotona
    if (fase === 'juego' && J.carga > 5 && J.furia <= 0) { g.lineCap = 'round'; g.lineWidth = 6; g.strokeStyle = '#1d092699'; g.beginPath(); g.arc(X(J.x), Y(J.y), RC * 2.1, 0, TAU); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#fff27a'; g.beginPath(); g.arc(X(J.x), Y(J.y), RC * 2.1, -Math.PI / 2, -Math.PI / 2 + TAU * J.carga / J.meta); g.stroke(); }
    for (const b of bombas) if (b.t > 0) { circulo(g, X(b.x), Y(b.y), C * 0.38, '#2a0a35'); circulo(g, X(b.x), Y(b.y), C * 0.22, (t * 16 | 0) % 2 ? '#fff' : '#ff4a12'); }
    for (const p of P) if (p.v > 0) { g.fillStyle = p.c; const s = p.s * C * Math.min(1, p.v * 4); g.fillRect(X(p.x) - s / 2, Y(p.y) - s / 2, s, s); }
    for (const f of F) if (f.v > 0) {
      if (f.spr) g.drawImage(f.spr, X(f.x) - C / 2, Y(f.y) - C / 2, C, C);
      else { g.strokeStyle = '#fff'; g.globalAlpha = Math.max(0, f.v); g.lineWidth = 6 * f.v; g.beginPath(); g.arc(X(f.x), Y(f.y), -f.k * C * (1.2 - f.v * 0.8), 0, TAU); g.stroke(); g.globalAlpha = 1; }
    }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const p of T) if (p.v > 0) {
      const esc = 1 + Math.max(0, p.v - 0.75) * 3;
      rotulo(p.s, limite(X(p.x), 56, COLS * C - 72), Math.max(112, Y(p.y)), Math.round(p.t * esc), p.c, Math.min(1, p.v * 3));
    }
    g.restore();
    if (J.furia > 0) { g.strokeStyle = (t * 10 | 0) % 2 ? '#fff27a' : '#ff4fa8'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); }
    if (destello > 0) { g.globalAlpha = destello * 0.6; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    hud();
  }
  const PUNTOS = [3, 9], SIN = [], OPC_CRIA = { mordiendo: true };
  const colaPx = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }], opc = {};
  const fuentes = [];
  function rotulo(s, x, y, tam, color, alfa = 1) {
    g.globalAlpha = alfa; g.font = fuentes[tam] || (fuentes[tam] = `400 ${tam}px ${TIT}`);
    g.lineWidth = Math.max(4, tam * 0.24); g.strokeStyle = OSCURO; g.strokeText(s, x, y + 2); g.fillStyle = color; g.fillText(s, x, y); g.globalAlpha = 1;
  }
  function dibujaCorazon(X, Y) {
    const x = X(COLS / 2), y = Y(CORE + 1), lat = 1 + Math.pow(Math.max(0, Math.sin(t * 4)), 6) * 0.14;
    for (let k = 5; k > 0; k--) { g.globalAlpha = 0.13; circulo(g, x, y - C, C * k * 2 * lat, '#ffd36a'); }
    g.globalAlpha = 1;
    g.fillStyle = '#ff2f6d'; corazon(g, x, y - C, C * 4.2 * lat);
    g.fillStyle = '#ff7aa0'; corazon(g, x, y - C * 1.2, C * 2.8 * lat);
    g.fillStyle = '#fff3c4'; corazon(g, x, y - C * 1.4, C * 1.2 * lat);
  }
  function hud() {
    if (!hudImg || hudImg.w !== W) preparaHud();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    // 1) energía: tubo de cristal tallado, en segundos
    const bx = 64, bw = W - 128, by = 14, p = J.e / J.emax, poco = J.e < 6 && fase === 'juego';
    g.drawImage(hudImg.barra, bx, by, bw, 36);
    g.fillStyle = OSCURO; g.beginPath(); g.roundRect(bx + 36, by + 8, bw - 46, 18, 6); g.fill();
    if (p > 0) {
      const lw = Math.max(8, (bw - 50) * Math.min(1, p));
      g.fillStyle = J.furia > 0 ? '#fff27a' : poco ? ((t * 6 | 0) % 2 ? '#ff3b4f' : '#ff9d2e') : '#3fe0a0'; g.beginPath(); g.roundRect(bx + 38, by + 10, lw, 14, 4); g.fill();
      g.fillStyle = '#ffffff66'; g.fillRect(bx + 41, by + 12, lw - 6, 3);
    }
    poli(g, RAYO, null); g.save(); g.translate(bx + 20, by + 17); poli(g, RAYO, '#fff27a', OSCURO, 2.5); g.restore();
    const seg = Math.max(0, Math.ceil(J.e)); if (seg !== hudSeg) { hudSeg = seg; sSeg = seg + ' s'; }
    rotulo(sSeg, bx + 36 + (bw - 46) / 2, by + 18, 15, '#fff');
    // 2) gemas
    if (J.gan !== hudGan) { hudGan = J.gan; sGan = '' + J.gan; }
    g.drawImage(hudImg.bolsa, W / 2 - 68, 58, 136, 36);
    g.drawImage(gemaC, W / 2 - 58, 63, 24, 24);
    rotulo(sGan, W / 2 + 14, 75, sGan.length > 5 ? 15 : 19, '#ffe14d');
    // 3) cinta métrica hasta el corazón
    const gx = W - 18, gy = 112, gh = Math.min(H * 0.56, H - 270);
    g.fillStyle = OSCURO; g.beginPath(); g.roundRect(gx - 10, gy - 6, 20, gh + 12, 8); g.fill();
    for (let i = 0; i < CAPAS.length; i++) { const a = CAPAS[i].d / CORE, b = (CAPAS[i + 1]?.d ?? CORE) / CORE; g.fillStyle = CAPAS[i].tierra[0]; g.fillRect(gx - 7, gy + a * gh, 14, (b - a) * gh - 2); }
    g.fillStyle = '#fff'; for (let i = 1; i < 30; i++) g.fillRect(gx - 7, gy + (i * gh) / 30, i % 5 ? 4 : 8, 1);
    g.fillStyle = OSCURO; corazon(g, gx - 1, gy + gh + 22, 17); g.fillStyle = '#ff3b78'; corazon(g, gx - 1, gy + gh + 22, 14);
    rotulo('600', gx - 6, gy + gh + 48, 15, '#ff9ab8');
    if (S.record && S.record < CORE) { const ry = gy + (S.record / CORE) * gh; g.fillStyle = OSCURO; g.fillRect(gx - 14, ry - 3, 28, 6); g.fillStyle = '#fff'; g.fillRect(gx - 12, ry - 1, 24, 2); }
    const py = limite(gy + (limite(J.y, 0, CORE) / CORE) * gh, gy + 8, gy + gh);
    const d = J.max > 2 ? prof() : 0; if (d !== hudProf) { hudProf = d; sProf = d + ' m'; }
    g.drawImage(hudImg.cinta, gx - 78, py - 17, 64, 34);
    poli(g, [gx - 16, py - 8, gx - 4, py, gx - 16, py + 8], '#ffd86a', OSCURO, 2);
    rotulo(sProf, gx - 46, py - 2, 15, '#fff');
    if (fase === 'listo') {
      const u = (t * 0.7) % 1, hx = W / 2 + Math.sin(u * TAU) * W * 0.18, hy = H * 0.52 + u * H * 0.14;
      g.strokeStyle = '#ffffffcc'; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, 18 + Math.sin(t * 6) * 3, 0, TAU); g.stroke();
      g.fillStyle = '#ffe2c4'; g.strokeStyle = OSCURO;
      g.beginPath(); g.roundRect(hx - 9, hy - 4, 18, 44, 9); g.fill(); g.stroke();
      g.beginPath(); g.roundRect(hx - 17, hy + 26, 44, 36, 15); g.fill(); g.stroke();
      rotulo('ARRASTRA', W / 2, H - 128, 26, '#fff');
      rotulo('y llega al corazón', W / 2, H - 98, 19, '#ffe14d');
    } else if (poco) rotulo('¡Poca energía!', W / 2, 114, 19, '#ffb26a');
  }
  const RAYO = [4, -13, -8, 3, -1, 3, -4, 13, 8, -3, 1, -3];

  // ---------- entrada ----------
  function punto(e) { const b = cv.getBoundingClientRect(); dedo.x = e.clientX - b.left; dedo.y = e.clientY - b.top; }
  const abajo = (e) => {
    e.preventDefault(); audio(); punto(e); dedo.activo = true; dedo.id = e.pointerId;
    try { cv.setPointerCapture(e.pointerId); } catch { /* evento sintético */ }
    if (fase === 'listo') {
      bTaller.hidden = true; fase = J.canon > 20 ? 'canon' : 'juego';
      if (fase === 'canon') { soplo(0.9, 200, 0.7, 'lowpass'); tono(90, 0.9, 'sawtooth', 0.2, 500); texto(COLS / 2, 8, '¡CAÑONAZO!', '#fff', 34); }
    }
  };
  const mueve = (e) => { if (dedo.activo && e.pointerId === dedo.id) punto(e); };
  const arriba = (e) => { if (e.pointerId === dedo.id) dedo.activo = false; };
  cv.addEventListener('pointerdown', abajo); cv.addEventListener('pointermove', mueve);
  cv.addEventListener('pointerup', arriba); cv.addEventListener('pointercancel', arriba);
  const menuCtx = (e) => e.preventDefault(); cv.addEventListener('contextmenu', menuCtx);
  bTaller.onclick = () => { audio(); fase = 'fin'; dedo.activo = false; abreTienda(null); };

  // ---------- bucle ----------
  let raf = 0, antes = 0, resto = 0, vivo = true;
  function cuadro(ms) {
    if (!vivo) return;
    raf = requestAnimationFrame(cuadro);
    const dt = antes ? Math.min(0.05, (ms - antes) / 1000) : STEP; antes = ms; resto += dt;
    let pasos = 0; while (resto >= STEP * 0.75 && pasos++ < 3) { actualiza(STEP); resto -= STEP; }
    if (fase === 'fin') fin?.cuadro(dt); else dibuja();
    if (fase !== 'juego') { sumaDt = marcos = 0; return; }
    sumaDt += dt;
    if (++marcos >= 90) { if (sumaDt / marcos > 0.024 && dpr > 1.25) { tope = Math.max(1.25, dpr - 0.375); medir(); } sumaDt = marcos = 0; }
  }
  const visible = () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; dedo.activo = false; ac?.suspend(); }
    else if (!raf) { antes = 0; ac?.resume(); raf = requestAnimationFrame(cuadro); }
  };
  document.addEventListener('visibilitychange', visible);
  const obs = new ResizeObserver(() => {
    const b = raiz.getBoundingClientRect(); if (Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1) return;
    medir(); if (fase === 'fin') abreTienda(null); dibuja();
  });
  medir(); nuevaRonda(); dibuja(); obs.observe(raiz); cargaFuentes();
  raf = requestAnimationFrame(cuadro);

  window.__proto = {
    estado: () => ({ fase, ronda: S.ronda, monedas: S.monedas, record: S.record, niveles: { ...S.niv }, x: J.x, y: J.y, energia: J.e, ganancia: J.gan, prof: prof(), combo: J.combo, furia: J.furia, cam: camY, celda: C, ox, ultima, fuentes: fuentesOk, oferta: CLAVES.filter((k) => abierta(k) && S.niv[k] < MEJORAS[k].max).map((k) => [k, precio(k)]) }),
    saltarRonda: () => { if (fase !== 'fin') termina(); },
    darMonedas: (n) => { S.monedas += n; save(S); if (fase === 'fin') abreTienda(null); },
    // solo para pruebas
    mirar: (c, r) => ver(c, r),
    avanzar: (n) => { for (let i = 0; i < n; i++) actualiza(STEP); },
  };

  return function cerrar() {
    vivo = false; cancelAnimationFrame(raf); obs.disconnect();
    document.removeEventListener('visibilitychange', visible);
    cv.removeEventListener('pointerdown', abajo); cv.removeEventListener('pointermove', mueve);
    cv.removeEventListener('pointerup', arriba); cv.removeEventListener('pointercancel', arriba);
    cv.removeEventListener('contextmenu', menuCtx);
    quitaPanel(); enlace.onload = null; texturas.clear();
    ac?.close(); ac = null;
    for (const tz of trozos) { if (tz.c) tz.c.width = tz.c.height = 0; tz.c = tz.g = null; }
    raiz.remove(); delete window.__proto;
  };
}

export default { nombre: 'Tragatierra', frase: 'Muerde el planeta hasta su corazón', fondo: '#c0522f', portada, mount };
