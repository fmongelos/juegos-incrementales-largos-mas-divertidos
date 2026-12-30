// Los 8 mundos: paletas, terreno de bordes blandos, fondos con paralaje, celdas propias y ambiente.
import { imagen } from './imagenes.js';
import { TAU, mezcla, alfa, sombra, hash, semilla, pieza, destello, disco, linea, halo, motas, sprite, estampa, lienzo, escala, pCirculo, pElipse, pPoli, pBlando, estrella } from './materiales.js';
import { marcaPeligro } from './criaturas-mundo.js';
export { enemigo, guardian, corazon, ENEMIGOS, GUARDIANES, marcaPeligro } from './criaturas-mundo.js';

// estratos: [base, sombra, luz, borde, labio]. gema: [común, variante]
export const MUNDOS = {
  huerto: { n: 1, nombre: 'El Huerto', hondo: ['#4a2430', '#241021'], lejos: '#5e2f36', cerca: '#38182a', gema: ['#4dff8c', '#ffe14d'], mineral: '#ffa41f', acento: '#a9e34b', luz: '#ffd9a0',
    estratos: [['#bd7440', '#92502f', '#dd9a5a', '#43170f', '#7ed43f'], ['#c95d38', '#9c3f30', '#e8844e', '#46100f', '#ffb14a'], ['#97603f', '#6f3f33', '#b98457', '#321313', '#d9c06a'], ['#7a5570', '#573750', '#9c7590', '#240c24', '#c9a0c0']] },
  cristal: { n: 2, nombre: 'Grutas de Cristal', hondo: ['#171a52', '#080a26'], lejos: '#242a72', cerca: '#11143c', gema: ['#59f3ff', '#ff8df0'], mineral: '#c9a2ff', acento: '#8ffaff', luz: '#b8e8ff',
    estratos: [['#4656a8', '#2f3a80', '#6b80d0', '#0e0f3a', '#8ff0ff'], ['#4a429c', '#322a76', '#6e66c4', '#120b36', '#c5a6ff'], ['#57388a', '#3c2368', '#7d56b4', '#1a0830', '#ff9ee8'], ['#2f3470', '#1f2150', '#484e96', '#080920', '#59f3ff']] },
  panal: { n: 3, nombre: 'El Panal', hondo: ['#4a1d0c', '#220c08'], lejos: '#7a3a0e', cerca: '#3a1608', gema: ['#fff06a', '#ff6fae'], mineral: '#ff7ad0', acento: '#ffd23a', luz: '#ffe28a',
    estratos: [['#b06c1c', '#824710', '#d2942f', '#3f1a04', '#ffe27a'], ['#9a501a', '#6e3112', '#bd722c', '#361003', '#ffc04a'], ['#7e3b1e', '#592215', '#a0552f', '#290a05', '#ff9d4a'], ['#5c2c36', '#3f1826', '#7e4248', '#1d0610', '#ff7a6a']] },
  mar: { n: 4, nombre: 'Mar Hundido', hondo: ['#0b4a66', '#05213a'], lejos: '#0f6a80', cerca: '#073350', gema: ['#7dffd8', '#ff9ad2'], mineral: '#ff8fa0', acento: '#7ff0e0', luz: '#c8fff6',
    estratos: [['#b98e52', '#8f6638', '#d8b272', '#4a2a14', '#fff0b8'], ['#327f74', '#205a58', '#4ea08c', '#062c34', '#a8ffcf'], ['#2a6286', '#1b4266', '#4282a2', '#051d38', '#8fe8ff'], ['#3a4a80', '#26305c', '#56699e', '#0a0e28', '#b0a0ff']] },
  fragua: { n: 5, nombre: 'La Fragua', hondo: ['#5a1408', '#24070a'], lejos: '#8a2a0c', cerca: '#3a0b0c', gema: ['#ffd23a', '#7df0ff'], mineral: '#ff4a1c', acento: '#ff9d2e', luz: '#ffb060',
    estratos: [['#7a3a3a', '#521f28', '#9c5548', '#21060a', '#ffb040'], ['#66283a', '#441528', '#88404a', '#1a040c', '#ff7a2a'], ['#4b2038', '#301026', '#6c3650', '#120309', '#ff5a3a'], ['#32182e', '#1e0b1e', '#4c2a44', '#0a0208', '#ffd040']] },
  reloj: { n: 6, nombre: 'Reloj Enterrado', hondo: ['#14403f', '#081e24'], lejos: '#1e5a54', cerca: '#0b2a2e', gema: ['#fff2a0', '#6fffd0'], mineral: '#e8a84a', acento: '#ffcf5a', luz: '#ffe9b0',
    estratos: [['#8a663e', '#634626', '#ad8756', '#2a1606', '#ffd878'], ['#6e5c52', '#4e3f39', '#8e7a6a', '#1f130c', '#e8c890'], ['#525864', '#383c48', '#727a88', '#10121a', '#8fe0d0'], ['#394854', '#26303c', '#52646e', '#080e14', '#ffb060']] },
  luna: { n: 7, nombre: 'Luna Hueca', hondo: ['#141238', '#050414'], lejos: '#24205a', cerca: '#0e0c2a', gema: ['#e8ffff', '#b0ff6a'], mineral: '#a0e8ff', acento: '#d8d0ff', luz: '#e0e8ff',
    estratos: [['#827ea4', '#5c587e', '#a8a4c8', '#24203e', '#f4f2ff'], ['#6c6494', '#4a446e', '#8e86b6', '#1a1636', '#d8d0ff'], ['#564a80', '#3a305c', '#74649e', '#130c2c', '#c8a8ff'], ['#3e3866', '#2a2448', '#585084', '#0c0820', '#90b0ff']] },
  bostezo: { n: 8, nombre: 'El Bostezo', hondo: ['#120a24', '#04020c'], lejos: '#23123c', cerca: '#0a0518', gema: ['#c8ff5a', '#ff6ad0'], mineral: '#e070ff', acento: '#c8ff5a', luz: '#e8d8ff', oscuro: true,
    estratos: [['#5a3a6e', '#3c244e', '#7a5490', '#10051c', '#c890e0'], ['#4a2c62', '#301a44', '#664080', '#0c0316', '#a070d0'], ['#382050', '#231236', '#503068', '#08020f', '#ff6ad0'], ['#28163c', '#170b28', '#3a2254', '#040108', '#c8ff5a']] },
};
export const IDS_MUNDOS = Object.keys(MUNDOS);

// ---------- planetas sin fin ----------
function gira(hex, grados, sat = 1) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, L = (M + m) / 2;
  const S = d ? Math.min(1, (d / (1 - Math.abs(2 * L - 1))) * sat) : 0;
  let H = !d ? 0 : M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  H = (H * 60 + grados + 720) % 360;
  const C = (1 - Math.abs(2 * L - 1)) * S, X = C * (1 - Math.abs(((H / 60) % 2) - 1)), o = L - C / 2;
  const v = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][(H / 60) | 0];
  return '#' + v.map((k) => Math.round(Math.max(0, Math.min(1, k + o)) * 255).toString(16).padStart(2, '0')).join('');
}
/**
 * Planeta generado y determinista a partir de un número: estilo de un mundo base con la paleta girada.
 * Devuelve su id ('inf12'), válido en todas las funciones de este módulo.
 */
export function generaMundo(num) {
  const id = 'inf' + num;
  if (MUNDOS[id]) return id;
  const base = IDS_MUNDOS[num % 8], B = MUNDOS[base], giro = 40 + ((num * 77) % 280), c = (h) => gira(h, giro);
  const A = ['Ámbar', 'Coral', 'Jade', 'Añil', 'Malva', 'Cobre', 'Lima', 'Grana'], Z = ['Profundo', 'Errante', 'Dormido', 'Antiguo', 'Hueco', 'Lejano', 'Callado'];
  MUNDOS[id] = { ...B, base, nombre: `${B.nombre.replace(/^(El|La) /, '')} ${A[(num * 5) % A.length]} ${Z[(num * 3) % Z.length]}`,
    hondo: B.hondo.map(c), lejos: c(B.lejos), cerca: c(B.cerca), gema: B.gema.map(c), mineral: c(B.mineral), acento: c(B.acento), luz: c(B.luz), estratos: B.estratos.map((e) => e.map(c)) };
  return id;
}
const estiloDe = (id) => MUNDOS[id].base || id;
const idDe = (m) => (MUNDOS[m] ? m : IDS_MUNDOS[(m | 0) - 1] || 'huerto');
export const mundoDe = (m) => MUNDOS[idDe(m)];

// ---------- texturas sin costuras ----------
const texturas = new Map();
/** Llama a fn en (x,y) y en sus copias para que el azulejo case por los cuatro lados. */
function envuelve(P, x, y, r, fn) {
  for (let dx = -P; dx <= P; dx += P) for (let dy = -P; dy <= P; dy += P) {
    const X = x + dx, Y = y + dy; if (X + r > 0 && X - r < P && Y + r > 0 && Y - r < P) fn(X, Y);
  }
}
// Las texturas son de bajo contraste a propósito: lo que brilla, amenaza o se recoge va encima.
const DIBUJA_TEX = {
  huerto(q, P, c, lin, C, rnd, e) {
    for (let i = 0; i < 24; i++) { // terrones: sombra, cuerpo, cara con luz arriba a la izquierda y filo ciruela abajo
      const x = rnd() * P, y = rnd() * P, r = C * (0.28 + rnd() * 0.46), s0 = (rnd() * 1e4) | 0, claro = rnd() < 0.5;
      envuelve(P, x, y, r * 1.5, (X, Y) => {
        const forma = (k, dx, dy) => { const h = semilla(s0), p = []; for (let a = 0; a < 7; a++) { const t = (a / 7) * TAU, v = r * k * (0.82 + h() * 0.36); p.push(X + dx + Math.cos(t) * v, Y + dy + Math.sin(t) * v * 0.82); } return pBlando(p); };
        q.fillStyle = alfa(mezcla(c[1], '#3a0c2c', 0.45), 0.42); q.fill(forma(1.04, r * 0.12, r * 0.18));
        q.fillStyle = mezcla(c[0], claro ? c[2] : c[1], 0.28); q.fill(forma(0.96, 0, 0));
        q.fillStyle = alfa(c[2], claro ? 0.55 : 0.3); q.fill(forma(0.52, -r * 0.2, -r * 0.24));
      });
    }
    if (e === 1) for (let i = 0; i < 6; i++) { const x = rnd() * P, y = rnd() * P; envuelve(P, x, y, C, (X, Y) => linea(q, [X - C * 0.6, Y, X, Y + C * 0.12, X + C * 0.7, Y - C * 0.05], alfa(c[1], 0.8), C * 0.14)); }
    for (let i = 0; i < 3; i++) { const x = rnd() * P, y = rnd() * P, d = rnd() < 0.5 ? -1 : 1; envuelve(P, x, y, C * 2, (X, Y) => { // raíces con volumen
      const raiz = () => { q.beginPath(); q.moveTo(X - C, Y - C * 0.6 * d); q.bezierCurveTo(X - C * 0.2, Y + C * 0.5, X + C * 0.2, Y - C * 0.5, X + C * 1.1, Y + C * 0.3 * d); q.moveTo(X, Y); q.quadraticCurveTo(X + C * 0.3, Y + C * 0.6 * d, X + C * 0.6, Y + C * 0.7 * d); };
      q.strokeStyle = alfa('#3a0c2c', 0.35); q.lineWidth = C * 0.16; raiz(); q.stroke(); q.strokeStyle = alfa('#e8b47c', e === 2 ? 0.6 : 0.42); q.lineWidth = C * 0.08; raiz(); q.stroke(); }); }
    for (let i = 0; i < 9; i++) { const x = rnd() * P, y = rnd() * P, r = C * (0.07 + rnd() * 0.08); envuelve(P, x, y, r * 2, (X, Y) => { disco(q, X + 1, Y + 1.5, r * 1.15, alfa('#3a0c2c', 0.45)); disco(q, X, Y, r, mezcla(c[2], '#cbb0a0', 0.35)); disco(q, X - r * 0.3, Y - r * 0.35, r * 0.45, alfa('#ffe8cc', 0.55)); }); }
    motas(q, 0, 0, P, P, 90, alfa(c[1], 0.7), 0.6, 1.6, rnd); motas(q, 0, 0, P, P, 50, alfa(c[2], 0.8), 0.5, 1.3, rnd);
  },
  cristal(q, P, c, lin, C, rnd, e) {
    const N = 4, L = P / N, m = (v) => ((v % N) + N) % N, pt = (i, j) => [i * L + (hash(m(i), m(j), e + 3) - 0.5) * L * 0.8, j * L + (hash(m(j), m(i), e + 9) - 0.5) * L * 0.8];
    const cara = (a, b, d, k) => { const t = pPoli([...a, ...b, ...d]), gr = q.createLinearGradient(Math.min(a[0], d[0]), Math.min(a[1], b[1]), Math.max(b[0], d[0]), Math.max(b[1], d[1]));
      gr.addColorStop(0, alfa(c[2], 0.14 + k * 0.28)); gr.addColorStop(0.55, alfa(c[2], k * 0.1)); gr.addColorStop(1, alfa(mezcla(c[1], '#2a0840', 0.4), 0.2 + (1 - k) * 0.3)); q.fillStyle = gr; q.fill(t); q.strokeStyle = alfa('#1a0830', 0.2); q.lineWidth = 1.3; q.stroke(t); };
    for (let i = -1; i <= N; i++) for (let j = -1; j <= N; j++) {
      const a = pt(i, j), b = pt(i + 1, j), d = pt(i, j + 1), f = pt(i + 1, j + 1), h = hash(m(i), m(j), 5);
      cara(a, b, d, h); cara(b, f, d, 1 - h);
      if (h > 0.55) linea(q, [a[0] + 2, a[1] + 2, b[0] - 2, b[1] + 2], alfa(mezcla(c[2], '#ffffff', 0.5), 0.38), 1);
    }
    for (let i = 0; i < 5; i++) { const x = rnd() * P, y = rnd() * P, r = C * (0.18 + rnd() * 0.16), a = rnd() - 0.5; envuelve(P, x, y, r * 2, (X, Y) => { q.save(); q.translate(X, Y); q.rotate(a); const t = pPoli([0, -r * 1.5, r * 0.6, -r * 0.4, r * 0.4, r, -r * 0.4, r, -r * 0.6, -r * 0.4]); q.fillStyle = alfa(c[4], 0.3); q.fill(t); q.fillStyle = alfa('#ffffff', 0.18); q.fill(pPoli([0, -r * 1.5, 0, r, -r * 0.4, r, -r * 0.6, -r * 0.4])); q.strokeStyle = alfa('#1a0830', 0.45); q.lineWidth = 1.4; q.stroke(t); q.restore(); }); }
    motas(q, 0, 0, P, P, 50, alfa(c[2], 0.6), 0.5, 1.2, rnd);
  },
  panal(q, P, c, lin, C, rnd, e) {
    const nx = 5, ny = 6, w = P / nx, h = P / ny, R = w / Math.sqrt(3);
    for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) {
      const x = i * w + (j & 1 ? w / 2 : 0), y = j * h, k = hash(((i % nx) + nx) % nx, ((j % ny) + ny) % ny, e + 1), llena = k < 0.18;
      const p = []; for (let a = 0; a < 6; a++) { const t = (a / 6) * TAU + Math.PI / 6; p.push(x + Math.cos(t) * R * 0.84, y + Math.sin(t) * R * 0.84); }
      const hex = pPoli(p), gr = q.createRadialGradient(x + R * (llena ? -0.25 : 0.22), y + R * (llena ? -0.3 : 0.26), R * 0.1, x, y, R * 0.95);
      gr.addColorStop(0, llena ? alfa(mezcla(c[2], '#ffe070', 0.5), 0.75) : alfa(mezcla(c[1], '#3a0c10', 0.4), 0.55)); gr.addColorStop(1, llena ? alfa(c[2], 0.25) : alfa(c[1], 0.16));
      q.fillStyle = gr; q.fill(hex);
      q.strokeStyle = alfa('#3a0c1c', 0.35); q.lineWidth = C * 0.15; q.stroke(hex); // pared de cera: línea ciruela y canto con luz
      q.strokeStyle = alfa(c[2], 0.75); q.lineWidth = C * 0.07; q.stroke(hex);
      linea(q, [p[4], p[5], p[6], p[7], p[8], p[9]], alfa('#fff0b0', 0.32), C * 0.045);
      if (llena) disco(q, x - R * 0.28, y - R * 0.3, R * 0.11, alfa('#fff6d0', 0.6));
    }
    motas(q, 0, 0, P, P, 40, alfa(c[2], 0.6), 0.6, 1.4, rnd);
  },
  mar(q, P, c, lin, C, rnd, e) {
    for (let i = 0; i < 9; i++) { const y = (i + 0.5) * (P / 9); q.strokeStyle = alfa(i % 2 ? c[1] : c[2], 0.5); q.lineWidth = C * 0.16; q.beginPath(); for (let k = 0; k <= 16; k++) { const x = (k * P) / 16; q[k ? 'lineTo' : 'moveTo'](x, y + Math.sin((x / P) * TAU * 2 + i) * C * 0.18); } q.stroke(); }
    for (let i = 0; i < 5; i++) { const x = rnd() * P, y = rnd() * P, r = C * (0.2 + rnd() * 0.15), a = rnd() * TAU;
      envuelve(P, x, y, r, (X, Y) => { if (e % 2 === 0) { q.fillStyle = alfa('#ffd9c0', 0.4); q.beginPath(); q.moveTo(X, Y + r * 0.5); q.arc(X, Y, r, Math.PI * 1.08, Math.PI * 1.92); q.closePath(); q.fill(); for (let k = -2; k <= 2; k++) linea(q, [X, Y + r * 0.45, X + k * r * 0.38, Y - r * (0.8 - Math.abs(k) * 0.14)], alfa(lin, 0.3), 1); } else { q.fillStyle = alfa('#ff9f94', 0.35); q.fill(estrella(X, Y, r, 5, 0.45, a)); } }); }
    motas(q, 0, 0, P, P, 80, alfa(c[1], 0.6), 0.6, 1.4, rnd);
  },
  fragua(q, P, c, lin, C, rnd) {
    for (let i = 0; i < 24; i++) { const x = rnd() * P, y = rnd() * P, r = C * (0.35 + rnd() * 0.45), k = rnd() < 0.5; envuelve(P, x, y, r * 1.3, (X, Y) => { disco(q, X + 2, Y + 2, r, alfa(lin, 0.3)); disco(q, X, Y, r * 0.88, mezcla(c[0], k ? c[1] : c[2], 0.3)); }); }
    for (let i = 0; i < 4; i++) { const x = rnd() * P, y = rnd() * P, s = (rnd() * 1e4) | 0; envuelve(P, x, y, C * 2, (X, Y) => { const r2 = semilla(s); let px = X, py = Y; const pts = [px, py]; for (let k = 0; k < 4; k++) { px += (r2() - 0.4) * C * 0.8; py += (r2() - 0.5) * C * 0.7; pts.push(px, py); } linea(q, pts, alfa(c[4], 0.18), C * 0.24); linea(q, pts, alfa(c[4], 0.6), C * 0.06); }); }
    motas(q, 0, 0, P, P, 30, alfa(c[4], 0.6), 0.5, 1.2, rnd);
  },
  reloj(q, P, c, lin, C, rnd, e) {
    const nx = 4, ny = 6, w = P / nx, h = P / ny;
    for (let j = 0; j < ny; j++) for (let i = -1; i <= nx; i++) { const x = i * w + (j & 1 ? w / 2 : 0), y = j * h, k = hash(((i % nx) + nx) % nx, j, e); const p = new Path2D(); p.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, C * 0.16);
      pieza(q, p, { color: mezcla(c[0], k < 0.5 ? c[1] : c[2], 0.3), contorno: alfa(lin, 0.7), grosor: 1, d: C * 0.1, rim: 0, brillo: 0.25 }); }
    for (let i = 0; i < 3; i++) { const x = rnd() * P, y = rnd() * P, r = C * (0.35 + rnd() * 0.25); envuelve(P, x, y, r * 1.3, (X, Y) => { q.fillStyle = alfa(c[4], 0.22); q.fill(engrane(X, Y, r, 8)); disco(q, X, Y, r * 0.35, alfa(lin, 0.4)); }); }
    motas(q, 0, 0, P, P, 60, alfa(c[1], 0.5), 0.6, 1.4, rnd);
  },
  luna(q, P, c, lin, C, rnd) {
    for (let i = 0; i < 11; i++) { const x = rnd() * P, y = rnd() * P, r = C * (0.2 + rnd() * rnd() * 0.75); envuelve(P, x, y, r * 1.2, (X, Y) => { disco(q, X + r * 0.1, Y + r * 0.12, r * 1.08, alfa(c[2], 0.6)); disco(q, X, Y, r, c[1]); disco(q, X + r * 0.16, Y + r * 0.2, r * 0.76, mezcla(c[0], c[1], 0.45)); }); }
    motas(q, 0, 0, P, P, 90, alfa(c[1], 0.7), 0.6, 1.5, rnd);
  },
  bostezo(q, P, c, lin, C, rnd) {
    for (let i = 0; i < 12; i++) { const x = rnd() * P, y = rnd() * P, r = C * (0.35 + rnd() * 0.55), a = rnd() * TAU; envuelve(P, x, y, r * 1.3, (X, Y) => { q.strokeStyle = alfa(c[2], 0.45); q.lineWidth = C * 0.12; q.beginPath(); for (let k = 0; k < 22; k++) { const t = a + k * 0.42, rr = r * (1 - k / 26); q[k ? 'lineTo' : 'moveTo'](X + Math.cos(t) * rr, Y + Math.sin(t) * rr); } q.stroke(); }); }
    motas(q, 0, 0, P, P, 80, alfa(c[1], 0.8), 0.6, 1.6, rnd);
  },
};
export function engrane(x, y, r, n, a = 0, p = new Path2D()) {
  for (let i = 0; i < n; i++) { const t = a + (i / n) * TAU, d = TAU / n; for (const [u, k] of [[0, 0.76], [0.14, 1], [0.42, 1], [0.56, 0.76]]) p[!i && !u ? 'moveTo' : 'lineTo'](x + Math.cos(t + u * d) * r * k, y + Math.sin(t + u * d) * r * k); }
  p.closePath(); return p;
}
let grano = null;
function granoPintura() {
  if (grano) return grano;
  grano = lienzo(128, 128); const u = grano.getContext('2d'), d = u.createImageData(128, 128), r = semilla(5);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() - 0.5; d.data[i] = v > 0 ? 255 : 46; d.data[i + 1] = v > 0 ? 236 : 8; d.data[i + 2] = v > 0 ? 210 : 56; d.data[i + 3] = Math.abs(v) * 36; }
  u.putImageData(d, 0, 0); return grano;
}
function textura(id, e, C, dura) {
  const k = `${id}|${e}|${C}|${dura}|${escala()}`;
  let t = texturas.get(k); if (t) return t;
  // 8 casillas justas y un número entero de píxeles: redondear P dejaba una fila a medio pintar, una raya en cada repetición
  const M = MUNDOS[id], P = C * 8, es = escala(), c = lienzo(Math.round(P * es), Math.round(P * es)), q = c.getContext('2d');
  q.scale(es, es); q.lineJoin = q.lineCap = 'round';
  const col = M.estratos[e];
  const rnd = semilla(M.n * 100 + e * 7 + (dura ? 3 : 0));
  if (dura) { // piedra: sillares angulosos y mates, grises, sin brillo en ningún mundo
    q.fillStyle = '#3a2c48'; q.fillRect(0, 0, P, P);
    const n = 6, L = P / n;
    for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { // peñascos con facetas: cada cara según le da la luz
      const m = ((i % n) + n) % n, k = ((j % n) + n) % n, h = hash(m, k, M.n), x = i * L + (j & 1 ? L / 2 : 0) + L / 2, y = j * L + L / 2, p = [];
      for (let a = 0; a < 7; a++) { const t = (a / 7) * TAU + h * 3, r = L * (0.5 + hash(m * 9 + a, k, 3) * 0.16); p.push(x + Math.cos(t) * r, y + Math.sin(t) * r); }
      const base = mezcla(h < 0.5 ? '#766a86' : '#85788f', col[0], 0.16), cx = x - L * 0.08, cy = y - L * 0.1;
      for (let a = 0; a < 7; a++) {
        const b = (a + 1) % 7, mx = (p[a * 2] + p[b * 2]) / 2 - x, my = (p[a * 2 + 1] + p[b * 2 + 1]) / 2 - y, luz_ = -(mx + my) / (Math.hypot(mx, my) * 1.41 || 1);
        q.fillStyle = luz_ > 0 ? mezcla(base, '#f2e2ee', luz_ * 0.34) : mezcla(base, '#2a0e38', -luz_ * 0.42);
        q.fill(pPoli([p[a * 2], p[a * 2 + 1], p[b * 2], p[b * 2 + 1], cx, cy]));
      }
      const cima = []; for (let a = 0; a < 7; a++) cima.push(cx + (p[a * 2] - cx) * 0.5, cy + (p[a * 2 + 1] - cy) * 0.5);
      q.fillStyle = mezcla(base, '#f2e2ee', 0.08); q.fill(pPoli(cima));
      q.strokeStyle = '#2b1236'; q.lineWidth = 2.2; q.stroke(pPoli(p));
    }
  } else { q.fillStyle = col[0]; q.fillRect(0, 0, P, P); DIBUJA_TEX[estiloDe(id)](q, P, col, col[3], C, rnd, e); }
  for (let i = 0; i < 14; i++) { // manchas de pincel: luz y sombra amplias y suaves
    const x = rnd() * P, y = rnd() * P, r = C * (1 + rnd() * 1.4), clara = i % 2 === 0;
    envuelve(P, x, y, r, (X, Y) => { const gr = q.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, clara ? 'rgba(255,226,190,.11)' : 'rgba(50,8,60,.13)'); gr.addColorStop(1, clara ? 'rgba(255,226,190,0)' : 'rgba(50,8,60,0)'); q.fillStyle = gr; q.fillRect(X - r, Y - r, r * 2, r * 2); });
  }
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = q.createPattern(granoPintura(), 'repeat'); q.fillRect(0, 0, c.width, c.height); q.restore();
  t = { c, P };
  texturas.set(k, t);
  if (texturas.size > 14) texturas.delete(texturas.keys().next().value);
  return t;
}
/** Rellena un rectángulo (en px de mundo) con la textura repetida: un solo relleno, sin juntas entre azulejos. */
function embaldosa(g, t, x, y, w, h) {
  const p = g.createPattern(t.c, 'repeat'), k = t.P / t.c.width;
  p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0]));
  g.fillStyle = p; g.fillRect(x, y, w, h);
}

// ---------- terreno de bordes blandos (marching squares sobre la rejilla dual) ----------
const jit = (a, b, s) => hash(a, b, s) - 0.5;
/** Construye el contorno de las celdas para las que lleno(c,r) es cierto. */
function contorno(lleno, c0, c1, r0, r1, C, recto = false) {
  const area = new Path2D(), borde = new Path2D(), labio = new Path2D(), techo = new Path2D();
  for (let j = r0; j < r1; j++) for (let i = c0; i < c1; i++) {
    const a = !!lleno(i, j), b = !!lleno(i + 1, j), c = !!lleno(i, j + 1), d = !!lleno(i + 1, j + 1); // TL TR BL BR
    const m = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0);
    if (!m) continue;
    const x0 = (i + 0.5) * C, y0 = (j + 0.5) * C, x1 = (i + 1.5) * C, y1 = (j + 1.5) * C;   // misma cuenta que la celda vecina: x0 + C dejaba rendijas de redondeo (líneas negras en iPhone)
    if (m === 15) { area.rect(x0 - 0.5, y0 - 0.5, x1 - x0 + 1, y1 - y0 + 1); continue; }
    const T = [x0 + C / 2 + jit(i, j, 1) * C * 0.3, y0], L = [x0, y0 + C / 2 + jit(i, j, 2) * C * 0.3];
    const B = [x0 + C / 2 + jit(i, j + 1, 1) * C * 0.3, y1], R = [x1, y0 + C / 2 + jit(i + 1, j, 2) * C * 0.3];
    const mx = x0 + C / 2 + jit(i, j, 4) * C * 0.22, my = y0 + C / 2 + jit(i, j, 5) * C * 0.22;
    // cada curva va con el relleno a la derecha del sentido de avance (giro horario en pantalla)
    const trazo = (path, q) => { if (recto) { path.lineTo(mx, my); path.lineTo(q[0], q[1]); } else path.quadraticCurveTo(mx, my, q[0], q[1]); };
    const curva = (p, q) => {
      trazo(area, q);
      borde.moveTo(p[0], p[1]); trazo(borde, q);
      const v = -(q[0] - p[0]) / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1); // normal hacia fuera, eje y
      const donde = v < -0.35 ? labio : v > 0.35 ? techo : null;
      if (donde) { donde.moveTo(p[0], p[1]); trazo(donde, q); }
    };
    const P = (p) => area.lineTo(p[0], p[1]);
    const ini = (p) => area.moveTo(p[0], p[1]);
    const TL = [x0, y0], TR = [x1, y0], BR = [x1, y1], BL = [x0, y1];
    switch (m) {
      case 1: ini(TL); P(T); curva(T, L); break;
      case 2: ini(TR); P(R); curva(R, T); break;
      case 4: ini(BL); P(L); curva(L, B); break;
      case 8: ini(BR); P(B); curva(B, R); break;
      case 3: ini(TL); P(TR); P(R); curva(R, L); break;
      case 12: ini(BR); P(BL); P(L); curva(L, R); break;
      case 5: ini(BL); P(TL); P(T); curva(T, B); break;
      case 10: ini(TR); P(BR); P(B); curva(B, T); break;
      case 7: ini(BL); P(TL); P(TR); P(R); curva(R, B); break;
      case 11: ini(TL); P(TR); P(BR); P(B); curva(B, L); break;
      case 13: ini(BR); P(BL); P(TL); P(T); curva(T, R); break;
      case 14: ini(TR); P(BR); P(BL); P(L); curva(L, T); break;
      case 9: ini(TL); P(T); curva(T, L); area.closePath(); ini(BR); P(B); curva(B, R); break;
      case 6: ini(TR); P(R); curva(R, T); area.closePath(); ini(BL); P(L); curva(L, B); break;
    }
    area.closePath();
  }
  return { area, borde, labio, techo };
}
/**
 * Pinta un trozo de terreno (las celdas vacías quedan transparentes para que se vea el fondo).
 * El lienzo mide cols*C x filas*C y su esquina es la celda (x0,y0).
 * o: {x0:0, y0, cols:15, filas, C, solido(c,r), dura?(c,r), estrato?(r)->0..3}
 * `solido` debe responder también fuera del trozo (incluidas columnas -1 y cols).
 */
export function pintaTerreno(g, mundo, o) {
  const id = idDe(mundo), M = MUNDOS[id], { C, filas, cols = 15, x0 = 0, y0 = 0, solido, dura } = o;
  const estr = o.estrato || (() => 0);
  const W = cols * C, H = filas * C, X = x0 * C, Y = y0 * C;
  g.save(); g.translate(-X, -Y); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.lineJoin = g.lineCap = 'round';
  const k = contorno(solido, x0 - 1, x0 + cols + 1, y0 - 2, y0 + filas + 1, C);
  const e0 = estr(o.fila ?? y0 + (filas >> 1)), col = M.estratos[e0];
  // sombra que la tierra proyecta dentro del túnel
  g.fillStyle = 'rgba(8,0,18,.42)'; g.save(); g.translate(C * 0.14, C * 0.24); g.fill(k.area); g.restore();
  g.strokeStyle = col[3]; g.lineWidth = Math.max(3, C * 0.22); g.stroke(k.borde);
  // base lisa bajo la textura: si el recorte deja pasar un hilo entre celdas, se ve tierra y no el fondo oscuro
  g.fillStyle = g.strokeStyle = col[0]; g.lineWidth = 1.5; g.fill(k.area); g.stroke(k.area);
  g.save(); g.clip(k.area);
  // estratos con frontera ondulada
  let a = y0 - 1;
  const fin = y0 + filas + 1;
  for (let r = y0 - 1; r <= fin; r++) {
    if (r < fin && estr(r) === estr(a)) continue;
    const e = estr(a), yA = a * C, yB = r * C;
    g.save(); g.beginPath();
    const onda = (yy, fila, inv) => { for (let n = 0; n <= cols * 2; n++) { const x = X + ((inv ? cols * 2 - n : n) * C) / 2; g.lineTo(x, yy + (hash(Math.round(x / (C / 2)), fila, 9) - 0.5) * C * 0.8); } };
    onda(yA, a, false); onda(yB + 1, r, true); g.closePath(); g.clip();
    embaldosa(g, textura(id, e, C, false), X, yA - C, W, yB - yA + C * 2);
    g.restore();
    if (a > y0 - 1) { g.strokeStyle = alfa(M.estratos[e][4], 0.6); g.lineWidth = C * 0.14; g.beginPath(); onda(yA, a, false); g.stroke(); }
    a = r;
  }
  if (dura) {
    const d = contorno(dura, x0 - 1, x0 + cols + 1, y0 - 2, y0 + filas + 1, C, true);
    g.strokeStyle = '#1c1624'; g.lineWidth = C * 0.24; g.stroke(d.borde);
    g.fillStyle = g.strokeStyle = '#6a5f79'; g.lineWidth = 1.5; g.fill(d.area); g.stroke(d.area); g.save(); g.clip(d.area); embaldosa(g, textura(id, e0, C, true), X, Y - C, W, H + C * 2); g.strokeStyle = 'rgba(240,225,245,.16)'; g.lineWidth = C * 0.3; g.stroke(d.labio); g.restore();
  }
  // relieve de los bordes: penumbra suave, canto claro con filo de luz y techo oscuro
  g.strokeStyle = 'rgba(52,8,52,.2)'; g.lineWidth = C * 0.82; g.stroke(k.borde);
  g.strokeStyle = col[2]; g.lineWidth = C * 0.3; g.stroke(k.borde);
  g.strokeStyle = 'rgba(255,238,205,.4)'; g.lineWidth = C * 0.09; g.stroke(k.borde);
  g.strokeStyle = alfa(col[3], 0.4); g.lineWidth = C * 0.56; g.stroke(k.techo);
  g.restore();
  const hondo = M.n === 1 && (o.fila ?? y0) >= 4;
  // labio superior
  if (!hondo) { g.save(); g.translate(0, C * 0.07);
  g.strokeStyle = col[3]; g.lineWidth = C * 0.36; g.stroke(k.labio);
  g.strokeStyle = col[4]; g.lineWidth = C * 0.2; g.stroke(k.labio);
  g.restore(); }
  adornos(g, M, solido, estr, x0, y0, cols, filas, C, hondo);
  g.restore();
}
/** Briznas, piedrecillas, gotas... que asoman en suelos y techos. Sin picos: los picos son peligro. */
function adornos(g, M, solido, estr, x0, y0, cols, filas, C, hondo) {
  for (let r = Math.max(0, y0 - 1); r <= y0 + filas; r++) for (let c = x0 - 1; c <= x0 + cols; c++) {
    if (!solido(c, r)) continue;
    const h = hash(c, r, 31), col = M.estratos[estr(r)];
    const x = (c + 0.25 + hash(c, r, 32) * 0.5) * C;
    if (h < 0.5 && !solido(c, r - 1) && !hondo) { // sobre el suelo
      const y = r * C + C * 0.1;
      if (M.n === 1) { for (let i = -1; i <= 1; i++) { g.strokeStyle = col[3]; g.lineWidth = C * 0.17; g.beginPath(); g.moveTo(x + i * C * 0.14, y); g.quadraticCurveTo(x + i * C * 0.16, y - C * 0.2, x + i * C * 0.3, y - C * (0.3 - Math.abs(i) * 0.08)); g.stroke(); g.strokeStyle = col[4]; g.lineWidth = C * 0.09; g.stroke(); }
        if (h < 0.1) { disco(g, x, y - C * 0.34, C * 0.14, col[3]); disco(g, x, y - C * 0.34, C * 0.1, '#fff0f8'); disco(g, x, y - C * 0.34, C * 0.04, '#ffc22e'); } }
      else if (M.n === 4) { g.strokeStyle = col[4]; g.lineWidth = C * 0.1; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - C * 0.3, y - C * 0.2, x + C * 0.3, y - C * 0.4, x, y - C * 0.6); g.stroke(); }
      else { for (const [dx, k] of [[-0.18, 0.13], [0.16, 0.1]]) pieza(g, pElipse(x + dx * C, y - C * k * 0.4, C * k * 1.3, C * k), { color: col[2], contorno: col[3], grosor: 1, d: C * 0.07 }); }
    } else if (h > 0.72 && !solido(c, r + 1) && (M.n === 1 || M.n === 3 || M.n === 8)) { // colgando del techo
      const y = (r + 1) * C - C * 0.12, L = C * (0.2 + hash(c, r, 33) * 0.4);
      if (M.n === 3) { const p = new Path2D(); p.moveTo(x - C * 0.16, y); p.quadraticCurveTo(x - C * 0.03, y + L * 0.4, x - C * 0.1, y + L * 0.75); p.arc(x, y + L * 0.75, C * 0.1, Math.PI, 0, true); p.quadraticCurveTo(x + C * 0.03, y + L * 0.4, x + C * 0.16, y); p.closePath(); pieza(g, p, { color: '#e89c1c', contorno: col[3], grosor: 1, d: C * 0.07 }); }
      else { g.strokeStyle = col[3]; g.lineWidth = C * 0.14; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + C * 0.2, y + L * 0.6, x - C * 0.05, y + L); g.stroke(); g.strokeStyle = col[2]; g.lineWidth = C * 0.07; g.stroke(); }
    }
  }
}

// ---------- fondo con paralaje (se ve dentro de los túneles) ----------
const FW = 260, FH = 390;
function capaFondo(q, id, cerca) { // pinta un azulejo FWxFH sin costuras
  const M = MUNDOS[id], estilo = estiloDe(id), col = cerca ? M.cerca : M.lejos, rnd = semilla(M.n * 31 + cerca);
  const rep = (x, y, r, fn) => { for (let dx = -FW; dx <= FW; dx += FW) for (let dy = -FH; dy <= FH; dy += FH) if (x + dx + r > 0 && x + dx - r < FW && y + dy + r > 0 && y + dy - r < FH) fn(x + dx, y + dy); };
  q.lineCap = q.lineJoin = 'round';
  const n = cerca ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const x = rnd() * FW, y = (i + rnd() * 0.8) * (FH / n), s = (cerca ? 1 : 0.7) * (0.7 + rnd() * 0.7), d = rnd() < 0.5 ? -1 : 1, v = rnd();
    rep(x, y, 160, (X, Y) => {
      q.fillStyle = col; q.strokeStyle = col;
      if (estilo === 'huerto') {
        if (v < 0.55) { q.lineWidth = 15 * s; q.beginPath(); q.moveTo(X - 90 * s, Y - 50 * d); q.bezierCurveTo(X - 20, Y - 40 * d, X + 10, Y + 40 * d, X + 80 * s, Y + 20 * d); q.stroke(); q.lineWidth = 6 * s; q.beginPath(); q.moveTo(X, Y); q.quadraticCurveTo(X + 10 * d, Y + 40 * s, X + 40 * d, Y + 60 * s); q.stroke(); }
        else if (v < 0.8) { q.fill(pElipse(X, Y, 42 * s, 30 * s)); q.fill(pElipse(X + 34 * s * d, Y + 14 * s, 24 * s, 18 * s)); }
        else { for (const [a, b, k] of [[0, 0, 1], [28, 14, 0.65]]) { const xx = X + a * s, yy = Y + b * s; q.fillRect(xx - 4 * s * k, yy, 8 * s * k, 26 * s * k); q.beginPath(); q.ellipse(xx, yy, 22 * s * k, 16 * s * k, 0, Math.PI, 0); q.fill(); } disco(q, X - 7 * s, Y - 7 * s, 3 * s, alfa(M.luz, 0.22)); }
      } else if (estilo === 'cristal') {
        for (const [a, L, w] of [[0, 70, 15], [-0.55, 46, 11], [0.6, 38, 10]]) { q.save(); q.translate(X, Y); q.rotate(a + (d < 0 ? Math.PI : 0)); q.fillStyle = col; q.fill(pPoli([-w * s, 10, -w * s * 0.8, -L * s * 0.7, 0, -L * s, w * s * 0.8, -L * s * 0.7, w * s, 10])); q.fillStyle = alfa(M.acento, cerca ? 0.05 : 0.09); q.fill(pPoli([-w * s, 10, -w * s * 0.8, -L * s * 0.7, 0, -L * s, 0, 10])); q.restore(); }
      } else if (estilo === 'panal') {
        const R = 19 * s; for (const [a, b] of [[0, 0], [1.75, 0], [0.87, 1.5], [-0.87, 1.5], [0, 3], [2.62, 1.5]]) { if (hash(a * 7, b * 7, i) < 0.2) continue; const p = []; for (let k = 0; k < 6; k++) { const t = (k / 6) * TAU + Math.PI / 6; p.push(X + a * R + Math.cos(t) * R, Y + b * R + Math.sin(t) * R); } const hex = pPoli(p); q.strokeStyle = col; q.lineWidth = 7 * s; q.stroke(hex); if (hash(a * 3, b * 5, i + 4) < 0.3) { q.fillStyle = alfa(M.acento, cerca ? 0.08 : 0.13); q.fill(hex); } }
      } else if (estilo === 'mar') {
        if (v < 0.65) for (let k = 0; k < 3; k++) { q.lineWidth = (10 - k * 2) * s; q.beginPath(); q.moveTo(X + k * 16, Y + 70 * s); q.bezierCurveTo(X - 26 * d + k * 16, Y + 30, X + 30 * d + k * 16, Y - 14, X + k * 20 - 8, Y - (60 - k * 14) * s); q.stroke(); }
        else { q.fill(pElipse(X, Y, 34 * s, 13 * s)); q.fill(pPoli([X - 30 * s * d, Y, X - 52 * s * d, Y - 14 * s, X - 52 * s * d, Y + 14 * s])); }
      } else if (estilo === 'fragua') {
        if (v < 0.5) q.fill(pPoli([X - 30 * s, Y + 90, X - 16 * s, Y - 70 * s, X + 2, Y - 46 * s, X + 20 * s, Y - 82 * s, X + 32 * s, Y + 90]));
        else { const w = 10 * s; q.fillStyle = alfa(M.mineral, cerca ? 0.12 : 0.24); q.fillRect(X - w / 2, Y - 80, w, 160); q.fillStyle = alfa(M.acento, cerca ? 0.14 : 0.3); q.fillRect(X - w / 5, Y - 80, w / 2.5, 160); q.fillStyle = col; q.fill(pElipse(X, Y - 82, 34 * s, 14 * s)); q.fill(pElipse(X, Y + 82, 40 * s, 18 * s)); }
      } else if (estilo === 'reloj') {
        const R = 44 * s; q.fill(engrane(X, Y, R, 12, v)); q.globalCompositeOperation = 'destination-out'; disco(q, X, Y, R * 0.5, '#000'); q.globalCompositeOperation = 'source-over'; for (let k = 0; k < 3; k++) { const t = v + k * 2.09; linea(q, [X - Math.cos(t) * R * 0.55, Y - Math.sin(t) * R * 0.55, X + Math.cos(t) * R * 0.55, Y + Math.sin(t) * R * 0.55], col, 6 * s); } disco(q, X, Y, R * 0.14, col);
        if (v < 0.4) { q.fillStyle = col; q.fillRect(X - 3, Y + R, 6, 70); disco(q, X, Y + R + 70, 13 * s, col); }
      } else if (estilo === 'luna') {
        for (let k = 0; k < 7; k++) disco(q, X + hash(i, k, 1) * 130 - 65, Y + hash(i, k, 2) * 90 - 45, 0.5 + hash(i, k, 3), alfa('#ffffff', cerca ? 0.2 : 0.45));
        if (v < 0.6) { const R = 30 * s; q.fillStyle = col; q.fill(pBlando([X - R, Y, X - R * 0.4, Y - R * 0.4, X + R * 0.5, Y - R * 0.5, X + R, Y, X + R * 0.3, Y + R * 0.8, X - R * 0.5, Y + R * 0.6])); disco(q, X - R * 0.2, Y, R * 0.18, 'rgba(0,0,0,.25)'); }
        else if (!cerca && v > 0.85) { disco(q, X, Y, 15, '#35468c'); disco(q, X - 3, Y - 3, 12, '#4a64ac'); }
      } else {
        if (v < 0.6) { q.lineWidth = 16 * s; q.beginPath(); q.moveTo(X - 20 * d, Y + 80); q.bezierCurveTo(X + 40 * d, Y + 20, X - 40 * d, Y - 30, X + 16 * d, Y - 66); q.stroke(); q.beginPath(); q.arc(X + 4 * d, Y - 66, 12, 0, Math.PI * 1.4); q.stroke(); }
        else { q.fill(pElipse(X, Y, 40 * s, 26 * s)); for (let k = -1; k <= 1; k += 2) disco(q, X + k * 13 * s, Y - 3, 2.4 * s, alfa(M.gema[0], 0.45)); }
      }
    });
  }
}
const azulejoFondo = (id, cerca) => sprite(`fondo|${id}|${cerca}`, FW, FH, (q) => { q.translate(-FW / 2, -FH / 2); capaFondo(q, id, cerca); });
/** Azulejo opaco (color + dos capas) de FW x FH; con pintura registrada, tira vertical sin costura. */
function azulejoCompleto(id, w) {
  const M = MUNDOS[id], foto = imagen(`fondo_${id}`);
  if (!foto) return sprite(`fondoT|${id}`, FW, FH, (q) => {
    q.translate(-FW / 2, -FH / 2); q.fillStyle = mezcla(M.hondo[0], M.hondo[1], 0.55); q.fillRect(0, 0, FW, FH);
    for (let i = 0; i < 4; i++) { // bocas de cueva en hondura, como en las pinturas: borde iluminado arriba y centro negro
      const x = 40 + hash(i, M.n) * (FW - 80), y = 55 + i * 92, rx = 40 + hash(i, 61) * 34, ry = rx * 1.05;
      for (const [k, c, al] of [[1.3, mezcla(M.hondo[0], '#ffd9b0', 0.14), 0.5], [1.12, M.hondo[0], 0.9], [0.86, mezcla(M.hondo[1], '#000000', 0.25), 1], [0.55, mezcla(M.hondo[1], '#000000', 0.55), 1]]) {
        const p = []; for (let j = 0; j < 12; j++) { const u = (j / 12) * TAU, v = k * (0.88 + hash(j, i + 9) * 0.24); p.push(x + Math.cos(u) * rx * v, y + (1.3 - k) * 9 + Math.sin(u) * ry * v); }
        q.globalAlpha = al; q.fillStyle = c; q.fill(pBlando(p));
      }
      q.globalAlpha = 1;
    }
    for (let cerca = 0; cerca < 2; cerca++) { const a = azulejoFondo(id, cerca); q.globalAlpha = cerca ? 0.95 : 0.8; for (let x = cerca ? -90 : 0; x < FW; x += FW) q.drawImage(a.c, x, 0, FW, FH); }
  });
  return sprite(`fondoF|${id}|${Math.round(w)}`, w, FH, (q) => {
    const an = foto.naturalWidth || foto.width, al = foto.naturalHeight || foto.height, k = Math.max(w / an, (FH + 90) / al);
    const x = -(an * k) / 2, y = -(al * k) / 2;
    q.translate(0, 45); q.drawImage(foto, x, y, an * k, al * k); q.translate(0, -45);
    // el comienzo se funde con lo que sigue al final: el azulejo repite sin salto
    const d = q.getTransform().a || 1, c = lienzo(w * d, 90 * d), u = c.getContext('2d'); u.scale(d, d); u.translate(w / 2, FH / 2);
    u.drawImage(foto, x, y + 45 - FH, an * k, al * k);
    const gr = u.createLinearGradient(0, -FH / 2, 0, -FH / 2 + 90); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    u.globalCompositeOperation = 'destination-in'; u.fillStyle = gr; u.fillRect(-w / 2, -FH / 2, w, 90);
    q.drawImage(c, -w / 2, -FH / 2, w, 90);
    q.fillStyle = alfa(M.hondo[1], 0.36); q.fillRect(-w / 2, -FH / 2, w, FH);
  });
}
/** Fondo completo de la pantalla (antes del terreno). o: {w, h, camX:0, camY (px), t} */
export function pintaFondo(g, mundo, o) {
  const id = idDe(mundo), M = MUNDOS[id], { w, h, camY = 0, t = 0 } = o;
  const s = azulejoCompleto(id, w);
  const oy = -((((camY * 0.4) % FH) + FH) % FH);
  g.drawImage(s.c, 0, 0, 1, 1, 0, 0, 1, 1); // primer blit inocuo: el motor descarta el primero al hornear (dibujo/render.js)
  for (let y = Math.round(oy); y < h; y += FH) for (let x = 0; x < w; x += s.w) g.drawImage(s.c, x, y, s.w, s.h);
  const v0 = g.globalAlpha;
  // motas en suspensión propias del mundo
  const sube = M.n === 4 || M.n === 5 ? -1 : M.n === 2 || M.n === 7 ? 0.1 : 0.35;
  for (let i = 0; i < 14; i++) {
    const x = (hash(i, 1) * w + Math.sin(t * 0.6 + i) * 14) % w, y = (((hash(i, 2) * h + t * sube * (14 + hash(i, 3) * 22) - camY * 0.7) % h) + h) % h, r = 0.8 + hash(i, 4) * 1.4;
    g.globalAlpha = v0 * (0.15 + 0.25 * Math.abs(Math.sin(t + i))); disco(g, x, y, r, M.acento);
  }
  g.globalAlpha = v0;
}
/** Luz de ambiente (después del mundo, antes del HUD). o: {w,h,jx,jy,t,radio (px, solo mundo oscuro), celdas:[{tipo,x,y,C,n}] que brillan en lo oscuro} */
export function ambiente(g, mundo, o) {
  const id = idDe(mundo), M = MUNDOS[id], { w, h, jx = w / 2, jy = h / 2, t = 0 } = o;
  if (M.oscuro) {
    const R = o.radio || 110;
    const s = sprite('linterna', 256, 256, (q) => { const d = q.createRadialGradient(0, 0, 30, 0, 0, 128); d.addColorStop(0, 'rgba(3,0,10,0)'); d.addColorStop(0.6, 'rgba(3,0,10,.18)'); d.addColorStop(1, 'rgba(3,0,10,.74)'); q.fillStyle = d; q.fillRect(-128, -128, 256, 256); });
    const L = Math.round(R * 2.4 * (1 + Math.sin(t * 3) * 0.02)), x = Math.round(jx - L / 2), y = Math.round(jy - L / 2);
    g.drawImage(s.c, x, y, L, L);
    g.fillStyle = 'rgba(3,0,10,.74)';
    if (y > 0) g.fillRect(0, 0, w, y); if (y + L < h) g.fillRect(0, y + L, w, h - y - L);
    if (x > 0) g.fillRect(0, Math.max(0, y), x, Math.min(h, L)); if (x + L < w) g.fillRect(x + L, Math.max(0, y), w - x - L, Math.min(h, L));
    if (o.celdas) for (const k of o.celdas) emisivo(g, id, k.tipo, k.x, k.y, k.C, t, k.n);
    return;
  }
  const e = escala(), bx = Math.round(w * 0.2), by = Math.round(h * 0.17);
  const v = sprite(`vin|${id}|${w}|${h}`, w, h, (q) => {
    q.translate(-w / 2, -h / 2);
    for (const [x0, y0, x1, y1, x, y, a, b, k] of [[0, 0, 0, by, 0, 0, w, by, 0.45], [0, h, 0, h - by, 0, h - by, w, by, 0.45], [0, 0, bx, 0, 0, 0, bx, h, 0.3], [w, 0, w - bx, 0, w - bx, 0, bx, h, 0.3]]) {
      const d = q.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, alfa(M.hondo[1], k)); d.addColorStop(0.5, alfa(M.hondo[1], k * 0.3)); d.addColorStop(1, alfa(M.hondo[1], 0)); q.fillStyle = d; q.fillRect(x, y, a, b);
    }
  });
  // solo se componen las cuatro franjas que tienen color; el centro queda intacto
  const franja = (x, y, a, b) => g.drawImage(v.c, x * e, y * e, a * e, b * e, x, y, a, b);
  franja(0, 0, w, by); franja(0, h - by, w, by); franja(0, by, bx, h - by * 2); franja(w - bx, by, bx, h - by * 2);
}

/**
 * Lo que se ve en la oscuridad (dibujar DESPUÉS de la capa de sombra): premios como brasas de color y
 * peligros con su corona de picos entera. Misma señal que a plena luz.
 */
export function emisivo(g, mundo, tipo, x, y, C, t = 0, n = 0) {
  const id = idDe(mundo), M = MUNDOS[id];
  if (PELIGROSAS.has(tipo)) pintaCelda(g, id, tipo, x, y, C, t, n);
  else if (tipo === 'gema' || tipo === 'gorda') pintaCelda(g, id, tipo, x, y, C, t, n);
  else if (tipo === 'mineral' || tipo === 'luz' || tipo === 'huevo' || tipo === 'raro' || tipo === 'lucerna') pintaCelda(g, id, tipo, x, y, C, t, n);
  else if (tipo === 'roca') { g.strokeStyle = 'rgba(190,170,220,.55)'; g.lineWidth = Math.max(1.2, C * 0.07); g.strokeRect(x - C * 0.36, y - C * 0.36, C * 0.72, C * 0.72); }
}

// ---------- celdas: un lenguaje común a los 8 mundos ----------
//  premio  = brilla (halo, faceta blanca, destello)   piedra = mate, angulosa, gris, sin brillo
//  gas     = burbuja que late                          peligro = corona de picos (marcaPeligro)
const caja = (clave, C, k, pintar) => sprite(clave + '|' + C, C * k, C * k, pintar);
export function dibujaGema(g, x, y, r, color, gorda) {
  const s = sprite(`gema|${color}|${Math.round(r)}|${gorda ? 1 : 0}`, r * 3.4, r * 3.4, (q) => {
    halo(q, 0, 0, r * 1.7, color, 1);
    const p = gorda ? pPoli([0, -r * 1.1, r * 0.95, -r * 0.45, r * 0.75, r * 0.6, 0, r * 1.1, -r * 0.75, r * 0.6, -r * 0.95, -r * 0.45]) : pPoli([0, -r * 1.08, r * 0.8, -r * 0.18, 0, r * 1.08, -r * 0.8, -r * 0.18]);
    q.strokeStyle = 'rgba(255,255,255,.95)'; q.lineWidth = Math.max(3.4, r * 0.55); q.stroke(p); // filo claro: la separa de cualquier suelo
    pieza(q, p, { color, contorno: '#14052a', grosor: Math.max(1, r * 0.13), d: r * 0.45, sombra: mezcla(color, '#2a0b72', 0.3) });
    // talla como en las pinturas: tabla central clara y facetas que miran a la luz
    const V = gorda ? [0, -r * 1.1, r * 0.95, -r * 0.45, r * 0.75, r * 0.6, 0, r * 1.1, -r * 0.75, r * 0.6, -r * 0.95, -r * 0.45] : [0, -r * 1.08, r * 0.8, -r * 0.18, 0, r * 1.08, -r * 0.8, -r * 0.18];
    const nv = V.length / 2, T = V.map((v, i) => v * 0.5 + (i % 2 ? -r * 0.06 : 0));
    for (let i = 0; i < nv; i++) {
      const j = (i + 1) % nv, l = -Math.cos(Math.atan2(V[2 * i + 1] + V[2 * j + 1], V[2 * i] + V[2 * j]) - Math.PI * 1.25);
      q.fillStyle = l < 0 ? `rgba(255,255,255,${-l * 0.6})` : `rgba(42,11,114,${l * 0.3})`;
      q.fill(pPoli([V[2 * i], V[2 * i + 1], V[2 * j], V[2 * j + 1], T[2 * j], T[2 * j + 1], T[2 * i], T[2 * i + 1]]));
    }
    q.fillStyle = 'rgba(255,255,255,.34)'; q.fill(pPoli(T));
    q.strokeStyle = 'rgba(255,255,255,.7)'; q.lineWidth = Math.max(0.5, r * 0.07); q.beginPath(); q.stroke(pPoli(T)); for (let i = 0; i < nv; i++) { q.moveTo(V[2 * i] * 0.92, V[2 * i + 1] * 0.92); q.lineTo(T[2 * i], T[2 * i + 1]); } q.stroke();
    q.fillStyle = '#fff'; q.fill(estrella(-r * 0.3, -r * 0.34, r * 0.34, 4, 0.2));
  });
  estampa(g, s, x, y);
}
/** Piedra: polígono anguloso de caras planas, gris mate. Nada de brillos. */
function bloquePiedra(q, r, base, n, rnd) {
  const p = [];
  for (let i = 0; i < n; i++) { const t = (i / n) * TAU - 2.5, k = 0.9 + rnd() * 0.22; p.push(Math.cos(t) * r * k, Math.sin(t) * r * k); }
  const f = pPoli(p);
  q.lineJoin = 'round'; q.strokeStyle = '#2b1236'; q.lineWidth = Math.max(2.5, r * 0.3); q.stroke(f);
  q.fillStyle = base; q.fill(f);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = Math.atan2(p[2 * i + 1] + p[2 * j + 1], p[2 * i] + p[2 * j]), l = -Math.cos(a - Math.PI * 1.25); // cara según la luz
    q.fillStyle = l < 0 ? `rgba(255,255,255,${-l * 0.2})` : `rgba(20,8,34,${l * 0.42})`; q.fill(pPoli([0, 0, p[2 * i], p[2 * i + 1], p[2 * j], p[2 * j + 1]])); }
  q.lineJoin = 'round';
}
const MINERALES = {
  huerto(q, C, c) { // ámbar
    for (const [x, y, k] of [[0.2, 0.14, 0.22], [-0.1, -0.02, 0.36]]) pieza(q, pBlando([x * C, (y - k * 1.15) * C, (x + k) * C, (y - k * 0.3) * C, (x + k * 0.8) * C, (y + k) * C, (x - k * 0.7) * C, (y + k * 0.9) * C, (x - k) * C, (y - k * 0.2) * C]), { color: c, contorno: '#5a1c00', grosor: 1.5, d: C * 0.14, claro: '#ffe07a' });
    disco(q, -C * 0.08, C * 0.04, C * 0.07, '#8a3a00'); destello(q, -C * 0.22, -C * 0.18, C * 0.11, 1); },
  cristal(q, C, c) { for (const [x, a, h, w] of [[-0.2, -0.45, 0.55, 0.13], [0.22, 0.5, 0.5, 0.12], [0, 0, 0.78, 0.17]]) { q.save(); q.translate(x * C, C * 0.3); q.rotate(a); pieza(q, pPoli([-w * C, 0, -w * C, -h * C * 0.7, 0, -h * C, w * C, -h * C * 0.7, w * C, 0]), { color: c, contorno: '#20064a', grosor: 1.4, d: C * 0.14 }); linea(q, [-w * C * 0.35, -C * 0.06, -w * C * 0.35, -h * C * 0.65], '#fff', C * 0.06); q.restore(); } },
  panal(q, C, c) { const p = []; for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU; p.push(Math.cos(t) * C * 0.42, Math.sin(t) * C * 0.42); } pieza(q, pPoli(p), { color: '#ffe06a', contorno: '#5a2604', grosor: 1.6, d: C * 0.1 }); pieza(q, pCirculo(0, 0, C * 0.24), { color: c, contorno: '#5a2604', grosor: 1, d: C * 0.12 }); destello(q, -C * 0.09, -C * 0.1, C * 0.09, 1); },
  mar(q, C, c) { const p = new Path2D(); p.moveTo(0, C * 0.34); p.bezierCurveTo(-C * 0.55, C * 0.2, -C * 0.5, -C * 0.42, 0, -C * 0.4); p.bezierCurveTo(C * 0.5, -C * 0.42, C * 0.55, C * 0.2, 0, C * 0.34); pieza(q, p, { color: c, contorno: '#4a1030', grosor: 1.4, d: C * 0.14 }); for (const k of [-0.28, 0, 0.28]) linea(q, [0, C * 0.26, k * C, -C * 0.28], 'rgba(90,10,40,.5)', 1); pieza(q, pCirculo(0, C * 0.08, C * 0.15), { color: '#fff4f8', contorno: '#6a2a50', grosor: 1, d: C * 0.07 }); destello(q, -C * 0.04, C * 0.03, C * 0.06, 1); },
  fragua(q, C, c) { for (const [a, b, r] of [[-0.14, -0.08, 0.24], [0.2, 0.06, 0.18], [-0.04, 0.22, 0.14]]) { pieza(q, pCirculo(a * C, b * C, r * C), { color: c, contorno: '#3a0600', grosor: 1.4, d: C * 0.12 }); disco(q, a * C - C * 0.05, b * C - C * 0.05, r * C * 0.4, '#fff0b0'); } },
  reloj(q, C, c) { pieza(q, engrane(0, 0, C * 0.44, 8, 0.2), { color: c, contorno: '#3a1e04', grosor: 1.4, d: C * 0.12 }); pieza(q, pCirculo(0, 0, C * 0.16), { color: '#4fe0c8', contorno: '#3a1e04', grosor: 1.2, d: C * 0.06 }); destello(q, -C * 0.14, -C * 0.18, C * 0.08, 1); },
  luna(q, C, c) { pieza(q, estrella(0, 0, C * 0.48, 5, 0.55), { color: c, contorno: '#10305a', grosor: 1.4, d: C * 0.13 }); destello(q, -C * 0.1, -C * 0.1, C * 0.09, 1); },
  bostezo(q, C, c) { pieza(q, pBlando([0, -C * 0.48, C * 0.36, -C * 0.05, C * 0.24, C * 0.34, -C * 0.24, C * 0.34, -C * 0.36, -C * 0.05]), { color: c, contorno: '#2a0444', grosor: 1.4, d: C * 0.14 }); disco(q, 0, C * 0.06, C * 0.15, '#2a0444'); disco(q, 0, C * 0.06, C * 0.08, '#eaffb0'); destello(q, -C * 0.12, -C * 0.18, C * 0.08, 1); },
};
/** Mineral del mundo suelto (también para la interfaz). C = lado de celda. */
export function mineral(g, mundo, x, y, C) {
  const id = idDe(mundo);
  estampa(g, caja('min|' + id, C, 1.9, (q) => { halo(q, 0, 0, C * 0.9, MUNDOS[id].mineral, 0.9); MINERALES[estiloDe(id)](q, C, MUNDOS[id].mineral); }), x, y);
}
const COL_CRISTAL = { r: '#ff5f9e', v: '#4dffb0', a: '#59c8ff' };
function cristalCol(q, C, col, forma) {
  for (const [x, a, h, w] of [[-0.24, -0.4, 0.6, 0.17], [0.26, 0.42, 0.55, 0.16], [0, 0.03, 0.92, 0.24]]) { q.save(); q.translate(x * C, C * 0.46); q.rotate(a); pieza(q, pPoli([-w * C, 0, -w * C, -h * C * 0.7, 0, -h * C, w * C, -h * C * 0.7, w * C, 0]), { color: col, contorno: '#14052a', grosor: 1.5, d: C * 0.14 }); linea(q, [-w * C * 0.4, -C * 0.08, -w * C * 0.4, -h * C * 0.66], 'rgba(255,255,255,.6)', C * 0.05); q.restore(); }
  // marca de forma, para distinguir el color sin verlo
  if (forma !== null) { q.fillStyle = '#fff'; q.strokeStyle = '#14052a'; q.lineWidth = 2; const p = forma === 0 ? pCirculo(0, C * 0.12, C * 0.13) : forma === 1 ? pPoli([0, -C * 0.04, C * 0.15, C * 0.22, -C * 0.15, C * 0.22]) : pPoli([-C * 0.11, 0, C * 0.11, 0, C * 0.11, C * 0.23, -C * 0.11, C * 0.23]); q.stroke(p); q.fill(p); }
}
// Celdas fijas, pintadas una vez: (q, C, M)
const FIJAS = {
  roca(q, C, M) { bloquePiedra(q, C * 0.52, mezcla('#85788f', M.estratos[0][0], 0.14), 7, semilla(M.n)); q.fillStyle = 'rgba(242,226,238,.16)'; q.fill(pElipse(-C * 0.1, -C * 0.13, C * 0.23, C * 0.17)); linea(q, [-C * 0.08, -C * 0.34, C * 0.08, -C * 0.08, -C * 0.04, C * 0.1, C * 0.06, C * 0.3], 'rgba(20,8,34,.6)', 1.4); },
  dura(q, C, M) { bloquePiedra(q, C * 0.53, mezcla('#6d6978', M.estratos[0][0], 0.16), 5, semilla(M.n + 9)); },
  muro(q, C) { bloquePiedra(q, C * 0.66, '#45414f', 4, semilla(2)); for (const a of [-1, 1]) for (const b of [-1, 1]) disco(q, a * C * 0.22, b * C * 0.22, C * 0.06, '#17121e'); },
  huevo(q, C, M) { const p = new Path2D(); p.moveTo(0, -C * 0.58); p.bezierCurveTo(C * 0.55, -C * 0.55, C * 0.55, C * 0.5, 0, C * 0.5); p.bezierCurveTo(-C * 0.55, C * 0.5, -C * 0.55, -C * 0.55, 0, -C * 0.58); halo(q, 0, 0, C, '#fff6c0', 0.9); pieza(q, p, { color: '#fff1d0', contorno: '#5a2a30', grosor: 1.8, d: C * 0.18, textura: (u) => { for (const [x, y, r] of [[-0.14, -0.18, 0.13], [0.18, 0.08, 0.15], [-0.1, 0.3, 0.09]]) disco(u, x * C, y * C, r * C, M.acento); } }); destello(q, -C * 0.17, -C * 0.26, C * 0.09); },
  raro(q, C) { halo(q, 0, 0, C, '#ff9ad2', 0.9); const p = new Path2D(); p.roundRect(-C * 0.36, -C * 0.26, C * 0.72, C * 0.58, C * 0.1); pieza(q, p, { color: '#c4763a', contorno: '#3a1208', grosor: 1.6, d: C * 0.12 }); q.fillStyle = '#ffd35a'; q.fillRect(-C * 0.36, -C * 0.08, C * 0.72, C * 0.09); pieza(q, pElipse(0, -C * 0.02, C * 0.1, C * 0.12), { color: '#ffe27a', contorno: '#3a1208', grosor: 1, d: 2 }); q.fillStyle = '#fff'; q.fill(estrella(C * 0.3, -C * 0.36, C * 0.18, 4, 0.25)); },
  gas(q, C) { // burbuja
    disco(q, 0, 0, C * 0.46, 'rgba(190,255,60,.5)'); q.strokeStyle = '#17240a'; q.lineWidth = C * 0.14; q.beginPath(); q.arc(0, 0, C * 0.47, 0, TAU); q.stroke(); q.strokeStyle = '#d8ff6a'; q.lineWidth = C * 0.07; q.stroke();
    for (const [x, y, r] of [[-0.1, 0.12, 0.1], [0.15, -0.04, 0.07], [0.04, 0.22, 0.05]]) { q.strokeStyle = 'rgba(30,60,0,.8)'; q.lineWidth = 1.2; q.beginPath(); q.arc(x * C, y * C, r * C, 0, TAU); q.stroke(); }
    destello(q, -C * 0.17, -C * 0.2, C * 0.11, 0.9); },
  raiz(q, C) { for (let paso = 0; paso < 2; paso++) { q.strokeStyle = paso ? '#d8a060' : '#3a1808'; q.lineWidth = C * (paso ? 0.24 : 0.42); q.beginPath(); q.moveTo(-C * 0.55, 0); q.bezierCurveTo(-C * 0.2, -C * 0.34, C * 0.2, C * 0.34, C * 0.55, 0); q.stroke(); } linea(q, [-C * 0.4, -C * 0.12, -C * 0.14, -C * 0.14], '#f0c080', C * 0.07); pieza(q, pElipse(C * 0.08, -C * 0.18, C * 0.17, C * 0.09, -0.8), { color: '#7ed43f', contorno: '#1f4a10', grosor: 1, d: 2 }); },
  cristal_r: (q, C) => cristalCol(q, C, COL_CRISTAL.r, 0), cristal_v: (q, C) => cristalCol(q, C, COL_CRISTAL.v, 1), cristal_a: (q, C) => cristalCol(q, C, COL_CRISTAL.a, 2),
  cristal_negro(q, C) { cristalCol(q, C, '#2a1a4a', null); linea(q, [-C * 0.22, -C * 0.2, -C * 0.06, -C * 0.42], '#d0a0ff', C * 0.07); disco(q, 0, C * 0.1, C * 0.09, '#ff5fc8'); },
  estalactita(q, C) { pieza(q, pPoli([-C * 0.38, -C * 0.5, C * 0.38, -C * 0.5, C * 0.16, -C * 0.06, C * 0.02, C * 0.62, -C * 0.16, 0]), { color: '#b8d0ff', contorno: '#10164a', grosor: 1.8, d: C * 0.16 }); linea(q, [-C * 0.16, -C * 0.4, -C * 0.06, C * 0.2], '#fff', C * 0.07); },
  miel(q, C) { const p = pBlando([-C * 0.6, -C * 0.4, 0, -C * 0.58, C * 0.6, -C * 0.4, C * 0.56, C * 0.4, C * 0.1, C * 0.6, -C * 0.56, C * 0.44]); pieza(q, p, { color: '#ffa81a', contorno: '#8a3a00', grosor: 1.4, d: C * 0.2, claro: '#ffdf70' }); destello(q, -C * 0.2, -C * 0.22, C * 0.13, 0.85); },
  cera(q, C) { const p = []; for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU + Math.PI / 6; p.push(Math.cos(t) * C * 0.56, Math.sin(t) * C * 0.56); } pieza(q, pPoli(p), { color: '#e8c87a', contorno: '#4a2404', grosor: 1.6, d: C * 0.14, brillo: 0.2, rim: 0 }); q.strokeStyle = '#a8761a'; q.lineWidth = C * 0.09; q.stroke(pPoli(p.map((v) => v * 0.55))); },
  burbuja(q, C) { disco(q, 0, 0, C * 0.42, 'rgba(180,250,255,.3)'); q.strokeStyle = '#d8fffa'; q.lineWidth = C * 0.08; q.beginPath(); q.arc(0, 0, C * 0.42, 0, TAU); q.stroke(); destello(q, -C * 0.16, -C * 0.18, C * 0.11, 1); },
  agua(q, C) { q.fillStyle = 'rgba(60,190,230,.55)'; q.beginPath(); q.roundRect(-C * 0.52, -C * 0.4, C * 1.04, C * 0.92, C * 0.3); q.fill(); q.strokeStyle = 'rgba(210,255,255,.7)'; q.lineWidth = C * 0.07; q.beginPath(); q.moveTo(-C * 0.4, -C * 0.12); q.quadraticCurveTo(-C * 0.15, -C * 0.28, C * 0.05, -C * 0.12); q.quadraticCurveTo(C * 0.25, C * 0.02, C * 0.4, -C * 0.12); q.stroke(); },
  corriente(q, C) { for (const y of [-0.22, 0.14]) { const p = [-C * 0.3, (y - 0.1) * C, 0, (y + 0.1) * C, C * 0.3, (y - 0.1) * C]; linea(q, p, 'rgba(8,50,80,.6)', C * 0.2); linea(q, p, '#b8fff4', C * 0.09); } },
  lava(q, C) { const p = pBlando([-C * 0.6, -C * 0.3, -C * 0.1, -C * 0.56, C * 0.6, -C * 0.36, C * 0.56, C * 0.44, 0, C * 0.58, -C * 0.58, C * 0.4]); pieza(q, p, { color: '#ff5a14', contorno: '#2a0204', grosor: 1.6, d: C * 0.12, claro: '#ffb31f' }); for (const [x, y, r] of [[-0.14, -0.1, 0.17], [0.2, 0.18, 0.12], [0.16, -0.24, 0.07]]) { disco(q, x * C, y * C, r * C, '#ffcf2e'); disco(q, x * C - 1, y * C - 1, r * C * 0.45, '#fff6b0'); } },
  geiser(q, C) { pieza(q, pPoli([-C * 0.5, C * 0.5, -C * 0.22, -C * 0.06, C * 0.22, -C * 0.06, C * 0.5, C * 0.5]), { color: '#8a5460', contorno: '#1a040a', grosor: 1.6, d: C * 0.14 }); disco(q, 0, -C * 0.06, C * 0.17, '#ffcf4a'); },
  llave(q, C) { halo(q, 0, 0, C, '#ffe27a', 0.95); q.rotate(-0.7); for (let paso = 0; paso < 2; paso++) { q.strokeStyle = paso ? '#ffe04a' : '#4a2604'; q.lineWidth = C * (paso ? 0.15 : 0.3); q.beginPath(); q.arc(-C * 0.24, 0, C * 0.18, 0, TAU); q.moveTo(-C * 0.06, 0); q.lineTo(C * 0.42, 0); q.moveTo(C * 0.24, 0); q.lineTo(C * 0.24, C * 0.18); q.moveTo(C * 0.4, 0); q.lineTo(C * 0.4, C * 0.2); q.stroke(); } },
  puerta(q, C) { const p = new Path2D(); p.roundRect(-C * 0.5, -C * 0.5, C, C, C * 0.12); pieza(q, p, { color: '#b98538', contorno: '#2a1404', grosor: 1.6, d: C * 0.14 }); for (const x of [-0.17, 0.17]) linea(q, [x * C, -C * 0.44, x * C, C * 0.44], '#5a3a10', C * 0.06); disco(q, 0, -C * 0.04, C * 0.13, '#2a1404'); q.fillStyle = '#2a1404'; q.fill(pPoli([-C * 0.06, 0, C * 0.06, 0, C * 0.1, C * 0.24, -C * 0.1, C * 0.24])); },
  palanca(q, C) { pieza(q, pElipse(0, C * 0.3, C * 0.38, C * 0.18), { color: '#8a94a8', contorno: '#141a28', grosor: 1.6, d: C * 0.08 }); linea(q, [0, C * 0.26, C * 0.24, -C * 0.28], '#141a28', C * 0.22); linea(q, [0, C * 0.26, C * 0.24, -C * 0.28], '#d8e0f0', C * 0.1); pieza(q, pCirculo(C * 0.26, -C * 0.3, C * 0.17), { color: '#ff4a5a', contorno: '#4a0410', grosor: 1.4, d: C * 0.08 }); },
  meteorito(q, C) { bloquePiedra(q, C * 0.48, '#7a5a68', 7, semilla(5)); for (const [x, y, r] of [[-0.14, -0.1, 0.13], [0.18, 0.14, 0.1]]) { disco(q, x * C, y * C, r * C, '#3c2436'); disco(q, x * C + 1, y * C + 1, r * C * 0.65, '#ff8a3a'); } },
  suelo_vivo(q, C) { pieza(q, pBlando([-C * 0.6, -C * 0.5, C * 0.55, -C * 0.55, C * 0.55, C * 0.5, -C * 0.55, C * 0.55]), { color: '#7a3284', contorno: '#14041c', grosor: 1.4, d: C * 0.18 }); for (const [x, y] of [[-0.2, -0.14], [0.18, 0.16]]) { disco(q, x * C, y * C, C * 0.14, '#14041c'); disco(q, x * C, y * C, C * 0.09, '#ff6ad0'); disco(q, x * C - 1, y * C - 1, C * 0.03, '#fff'); } },
  lucerna(q, C) { halo(q, 0, 0, C * 1.1, '#e0ff8a', 0.9); linea(q, [0, C * 0.5, C * 0.06, C * 0.1], '#2a4a20', C * 0.12); pieza(q, pCirculo(0, -C * 0.08, C * 0.28), { color: '#dfff6a', contorno: '#2a3a08', grosor: 1.4, d: C * 0.12 }); destello(q, -C * 0.09, -C * 0.18, C * 0.09, 1); },
};
/** Raíz que enlaza con sus vecinas (misma firma que el gancho `pinta` del motor). x,y = esquina. */
export function pintaRaiz(q, x, y, C, vecina) {
  const cx = x + C / 2, cy = y + C / 2;
  q.lineCap = 'round';
  for (const [ancho, color, sube] of [[0.52, '#2e1406', 0], [0.34, '#c98a4a', 0], [0.1, '#f4cf90', -0.08]]) {
    q.strokeStyle = color; q.lineWidth = C * ancho; q.beginPath(); let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && vecina(dx, dy)) { q.moveTo(cx, cy + sube * C); q.quadraticCurveTo(cx + (dx + dy) * C * 0.16, cy + (dy - dx) * C * 0.16 + sube * C, cx + dx * C * 0.5, cy + dy * C * 0.5 + sube * C); n++; }
    if (!n) { q.moveTo(x + C * 0.15, y + C * 0.7); q.quadraticCurveTo(cx, y + C * 0.1, x + C * 0.85, y + C * 0.45); }
    q.stroke();
  }
  if (hash(x | 0, y | 0, 8) < 0.4) pieza(q, pElipse(cx + C * 0.16, cy - C * 0.22, C * 0.18, C * 0.1, -0.8), { color: '#7ed43f', contorno: '#1f4a10', grosor: 1, d: 2 });
}
/** Celdas que dañan: llevan la corona de picos en todos los mundos. */
export const PELIGROSAS = new Set(['gas', 'lava', 'geiser', 'estalactita', 'cristal_negro', 'meteorito', 'suelo_vivo']);
export const CELDAS = Object.keys(FIJAS).concat('gema', 'gorda', 'luz', 'mineral');
/**
 * Una celda-objeto centrada en (x,y), de lado C. tipo: ver CELDAS. n (p. ej. c*31+r) varía color y latido.
 */
export function pintaCelda(g, mundo, tipo, x, y, C, t = 0, n = 0) {
  const id = idDe(mundo), M = MUNDOS[id];
  const late = Math.sin(t * 3 + n * 1.7);
  if (tipo === 'gema' || tipo === 'gorda') {
    const gorda = tipo === 'gorda';
    dibujaGema(g, x, y + late * C * 0.04, C * (gorda ? 0.48 : 0.36), M.gema[n % 5 === 0 ? 1 : 0], gorda);
    if ((t * 0.9 + n * 0.37) % 2 < 0.3) { g.fillStyle = '#fff'; g.fill(estrella(x + C * 0.22, y - C * 0.24, C * 0.24, 4, 0.18)); }
  } else if (tipo === 'mineral') { mineral(g, id, x, y, C); if ((t + n * 0.53) % 1.6 < 0.3) { g.fillStyle = '#fff'; g.fill(estrella(x - C * 0.24, y - C * 0.28, C * 0.22, 4, 0.18)); } }
  else if (tipo === 'luz') { halo(g, x, y, C * (1.1 + late * 0.12), '#fff27a', 0.9); disco(g, x, y, C * 0.27, '#8a4a00'); disco(g, x, y, C * 0.22, '#ffe45c'); disco(g, x - C * 0.06, y - C * 0.07, C * 0.09, '#fff'); g.fillStyle = '#fff'; g.fill(estrella(x, y, C * 0.46, 4, 0.14, t)); }
  else {
    const f = FIJAS[tipo]; if (!f) return;
    if (PELIGROSAS.has(tipo)) marcaPeligro(g, x, y, C, t + n * 0.2);
    const s = caja(`cel|${id}|${tipo}`, C, 2.3, (q) => f(q, C, M));
    if (PELIGROSAS.has(tipo)) { // encogida para que la corona de picos asome
      const k = tipo === 'gas' ? 1 + Math.sin(t * 5 + n) * 0.1 : 1, w = s.w * 0.8 * k, h = s.h * 0.8 * (2 - k); g.drawImage(s.c, x - w / 2, y - h / 2, w, h);
    } else
    estampa(g, s, x, y + (tipo === 'burbuja' || tipo === 'llave' ? late * C * 0.08 : 0));
    if (tipo === 'geiser') for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i / 3 + n * 0.1) % 1; disco(g, x + Math.sin(i * 4 + t) * C * 0.15, y - C * (0.2 + u * 1.4), C * 0.2 * (1 - u * 0.6), `rgba(255,${(210 - u * 120) | 0},90,${1 - u})`); }
  }
}
