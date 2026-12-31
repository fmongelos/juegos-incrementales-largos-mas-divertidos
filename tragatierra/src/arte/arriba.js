// Bolo, Hilda y Zumbo en partida: vista cenital con EL MOVIMIENTO DE MORDI (pintados.js: compás, cabezazo, bocado,
// parpadeo y rastro real con culebreo); solo cambia la piel. Cadena de piezas que nunca se mete bajo la cabeza,
// patas con pie plantado en dos grupos alternos y un solo rumbo con tope de giro, sin volteos. Retratos, de frente.
import { TAU, TINTA } from './materiales.js';
import { hornea, pon, compas, cabezazo, CABECEO, BOCADO } from './pintados.js';
import { chispazo, rebote } from './esqueleto.js';

const sen = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, PI = Math.PI;
const entre = (v, a, b) => (v < a ? a : v > b ? b : v);
const corto = (a) => Math.atan2(sen(a), cos(a));
const frac = (v) => v - Math.floor(v);
const GRADO = PI / 180;

const ZANCADA = 48, TOPE_HZ = 2.5, TOPE_GIRO = 300 * GRADO; // unidades por ciclo de patas, ciclos/s, rad/s
const ESTADO = new WeakMap(); // por objeto de opciones: en partida es siempre el mismo

/** Rumbo suavizado con tope de giro, posición en el mundo y fase de las patas según lo andado y lo girado. */
function marcha(p) {
  let m = ESTADO.get(p.o);
  const o = p.o, S = p.S || 1, dt = m ? p.t - m.t : -1, quiere = Math.atan2(p.dy, p.dx);
  if (m && dt === 0) return m;
  if (!m || dt < 0 || dt > 0.3) {
    m = { t: p.t, x: o.x ?? 0, y: o.y ?? 0, wx: (o.x ?? 0) / S, wy: (o.y ?? 0) / S, ang: quiere, fase: 0, dt: 0, giro: 0, seg: [], patas: [], estela: [], dolor: -9, antes: p.e };
    for (let i = 0; i < 4; i++) m.seg[i] = quiere;
    ESTADO.set(o, m); return m;
  }
  let dx, dy;
  if (o.x === undefined) { const v = (p.vel || 0) * 95 * dt; dx = cos(m.ang) * v; dy = sen(m.ang) * v; } // sin posición (galería): la velocidad declarada
  else { dx = (o.x - m.x) / S; dy = (o.y - m.y) / S; m.x = o.x; m.y = o.y; }
  if (!(Math.hypot(dx, dy) < 120)) dx = dy = 0;
  m.wx += dx; m.wy += dy; m.t = p.t; m.dt = dt;
  let da = corto(quiere - m.ang);
  if (abs(da) > 3.05 && m.sentido) da = abs(da) * m.sentido; // media vuelta justa: seguir girando hacia el mismo lado
  const paso = entre(da * (1 - Math.exp(-dt * 12)), -TOPE_GIRO * dt, TOPE_GIRO * dt);
  if (abs(paso) > 0.01) m.sentido = Math.sign(paso);
  m.ang = corto(m.ang + paso); m.giro += ((paso / dt) - m.giro) * (1 - Math.exp(-dt * 8));
  m.fase += min(TOPE_HZ * dt, Math.hypot(dx, dy) / ZANCADA + abs(paso) / 3);
  if (p.e === 'dolor' && m.antes !== 'dolor') m.dolor = p.t;
  m.antes = p.e;
  return m;
}

// ---------- cómo es cada uno (unidades del títere; +x es delante) ----------
const BICHOS = {
  bolo: {
    piel: '#4a92ca', honda: '#27508a', luz: '#8fd0f2', linea: '#1a1440', iris: '#3f83b8',
    cabeza: { rx: 25, ry: 30 }, ojo: { x: 2, y: 18, r: 10.5 }, boca: { x: 21, y: 13 },
    // cadena: [pieza, distancia por el rastro, separación fija con la de delante]
    cadena: [['torax', 34, 31], ['concha1', 60, 23], ['concha2', 84, 23]],
    patas: { color: '#2b5796', brillo: '#5f93d0', ancho: 9, lista: [[1, 6, 18, 36, 49], [1, -9, 20, -5, 58], [2, -6, 22, -40, 50]] }, // [pieza, cadera x, y, reposo x, y]
  },
  hilda: {
    piel: '#9563c8', honda: '#57307e', luz: '#c8a2ee', linea: '#2a0f36', iris: '#8a4fa8',
    cabeza: { rx: 25, ry: 28 }, ojo: { x: 4, y: 12, r: 10.5 }, boca: { x: 22, y: 8 },
    cadena: [['torax', 31, 29], ['abdomen', 76, 43]],
    patas: { color: '#7446a8', brillo: '#b186de', ancho: 8, lista: [[1, 10, 14, 50, 38], [1, 4, 17, 20, 60], [1, -3, 17, -17, 61], [1, -9, 14, -52, 44]] },
  },
  zumbo: {
    piel: '#f6c233', honda: '#b97d14', luz: '#ffe88a', linea: '#2a1408', iris: '#6a3a18',
    cabeza: { rx: 24, ry: 29 }, ojo: { x: 3, y: 15, r: 10.5 }, boca: { x: 21, y: 8 },
    cadena: [['torax', 33, 30], ['panza1', 59, 24], ['panza2', 83, 22]],
    patas: null,
  },
};
export const VISTA_ARRIBA = BICHOS;

// ---------- pintura de las piezas ----------
const ovalo = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
function relleno(g, color, linea, grosor = 3.2) { g.fillStyle = color; g.fill(); g.lineWidth = grosor; g.strokeStyle = linea; g.stroke(); }
function degradado(g, B, r) { const s = g.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.15); s.addColorStop(0, B.luz); s.addColorStop(0.5, B.piel); s.addColorStop(1, B.honda); return s; }
const trozo = (g, img, d, n) => { const r = d.partes[n]; g.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]); };

/** El caparazón de Bolo en dos mitades que se solapan: la cúpula pintada (con sus motas) en dos élitros iguales. */
function concha(g, img, d, B, atras) {
  const [ax, ay] = d.partes.m_torso;
  for (const l of [1, -1]) {
    g.save(); g.scale(1, l);
    g.beginPath();
    if (atras) { g.moveTo(15, 0); g.bezierCurveTo(16, 18, 12, 29, -1, 28); g.bezierCurveTo(-15, 26, -24, 13, -25, 0); }
    else { g.moveTo(17, 0); g.bezierCurveTo(18, 21, 11, 32, -3, 31); g.bezierCurveTo(-12, 30, -17, 21, -17, 0); }
    g.closePath(); g.fillStyle = B.piel; g.fill(); g.save(); g.clip();
    g.drawImage(img, ax + (atras ? 24 : 88), ay + 24, 88, 126, atras ? -26 : -19, -2, atras ? 44 : 38, 34); g.restore();
    g.lineWidth = 3.4; g.strokeStyle = B.linea; g.stroke();
    g.beginPath(); if (atras) { g.moveTo(9, 23); g.quadraticCurveTo(-10, 27, -20, 8); } else { g.moveTo(10, 26); g.quadraticCurveTo(-4, 31, -12, 22); }
    g.lineWidth = 2.4; g.strokeStyle = '#e2a640'; g.stroke();
    g.restore();
  }
  g.beginPath(); g.moveTo(atras ? -25 : -17, 0); g.lineTo(atras ? 15 : 17, 0); g.lineWidth = 2.6; g.strokeStyle = B.linea; g.stroke();
}
function toraxBolo(g, B) {
  ovalo(g, 0, 0, 14, 26); relleno(g, degradado(g, B, 25), B.linea);
  ovalo(g, -1, -11, 5.5, 3.6); g.fillStyle = 'rgba(210,242,255,.75)'; g.fill();
}
function toraxHilda(g, B) {
  peluche(g, 0, 16, 20, B.piel, B.linea, 13);
  ovalo(g, -1, 0, 8, 11); g.fillStyle = 'rgba(240,178,80,.95)'; g.fill();
}
function abdomenHilda(g, img, d, B) { // el abdomen pintado, con sus manchas doradas
  ovalo(g, 0, 0, 32, 34); g.fillStyle = B.honda; g.fill();
  g.save(); g.rotate(PI / 2); const r = d.partes.r_abdomen; g.drawImage(img, r[0], r[1], r[2], r[3], -38, -32, 76, 59); g.restore();
  ovalo(g, 0, 0, 32, 34); g.lineWidth = 3.4; g.strokeStyle = B.linea; g.stroke();
}
function peluche(g, x, rx, ry, color, linea, puas = 16) {
  g.beginPath();
  for (let i = 0; i <= puas * 2; i++) { const a = (i / (puas * 2)) * TAU, k = i % 2 ? 1.14 : 0.98; g[i ? 'lineTo' : 'moveTo'](x + cos(a) * rx * k, sen(a) * ry * k); }
  g.closePath(); relleno(g, color, linea, 2.6);
}
function panza(g, B, punta) { // un tramo rayado del abdomen
  if (punta) { g.beginPath(); g.moveTo(-15, -5); g.lineTo(-26, 0); g.lineTo(-15, 5); g.closePath(); relleno(g, '#3a2318', B.linea, 2.4); }
  const rx = punta ? 18 : 17, ry = punta ? 20 : 26;
  ovalo(g, 0, 0, rx, ry); g.fillStyle = B.piel; g.fill();
  g.save(); g.clip();
  g.fillStyle = '#4a2b1c'; g.beginPath(); g.moveTo(-9, -32); g.quadraticCurveTo(-17, 0, -9, 32); g.lineTo(3, 32); g.quadraticCurveTo(-5, 0, 3, -32); g.fill();
  const s = g.createRadialGradient(-5, -7, 5, 0, 0, 32); s.addColorStop(0.4, 'rgba(60,20,0,0)'); s.addColorStop(1, 'rgba(60,20,0,.55)'); g.fillStyle = s; g.fillRect(-24, -30, 48, 60);
  g.restore();
  ovalo(g, 0, 0, rx, ry); g.lineWidth = 3.2; g.strokeStyle = B.linea; g.stroke();
}
function toraxZumbo(g, B) {
  for (const l of [-1, 1]) for (const x of [-3, 9]) { g.beginPath(); g.moveTo(x, l * 16); g.quadraticCurveTo(x - 2, l * 29, x - 10, l * 32); g.lineCap = 'round'; g.lineWidth = 7.4; g.strokeStyle = B.linea; g.stroke(); g.lineWidth = 3.6; g.strokeStyle = '#5a3a28'; g.stroke(); }
  peluche(g, 0, 16, 23, '#f7cd5e', B.linea, 15);
}
function fauces(g, B) { // la boca abierta, en el borde delantero
  ovalo(g, 0, 0, 9, 12); relleno(g, '#6b1738', B.linea, 2.8);
  ovalo(g, 2.5, 0, 4.5, 7); g.fillStyle = '#f0758c'; g.fill();
}
function colmillo(g, id, B) { // la mandíbula derecha; la izquierda es su espejo. Gira desde (0,0)
  g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.moveTo(-3, -4); g.quadraticCurveTo(10, -3, 12, -8); g.quadraticCurveTo(13, 2, 4, 5); g.quadraticCurveTo(-2, 5, -3, -4); g.closePath();
  relleno(g, id === 'bolo' ? '#f3d9a0' : id === 'hilda' ? '#b98ae0' : '#6a442c', B.linea, 2.4);
  if (id === 'hilda') { g.beginPath(); g.moveTo(8, -5); g.quadraticCurveTo(12, -6, 12, -8); g.lineWidth = 2.6; g.strokeStyle = '#fff6e8'; g.stroke(); }
}
/** Cabeza vista desde arriba, con los ojos encima: una estampa por gesto. */
function cabeza(g, img, d, id, B, gesto) {
  const { rx, ry } = B.cabeza, O = B.ojo;
  g.lineJoin = g.lineCap = 'round';
  if (id === 'zumbo') for (const l of [-1, 1]) { // antenas de abeja: hacia delante y afuera, marcan el frente
    g.beginPath(); g.moveTo(14, l * 18); g.quadraticCurveTo(35, l * 18, 35, l * 33); g.lineWidth = 4.6; g.strokeStyle = B.linea; g.stroke(); ovalo(g, 35, l * 34, 4.2, 4.2); relleno(g, '#5a3a28', B.linea, 2);
  }
  if (id === 'bolo') for (const l of [-1, 1]) { // antenas hacia los lados y atrás: delante solo va el cuerno
    g.beginPath(); g.moveTo(3, l * ry * 0.7); g.quadraticCurveTo(2, l * (ry + 11), -14, l * (ry + 11)); g.lineWidth = 5.4; g.strokeStyle = B.linea; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = B.honda; g.stroke();
    ovalo(g, -15, l * (ry + 11), 4, 4); relleno(g, B.piel, B.linea, 2);
  }
  if (id === 'zumbo') peluche(g, -9, rx * 0.8, ry * 0.95, '#f7cd5e', B.linea, 18);
  ovalo(g, 0, 0, rx, ry); relleno(g, degradado(g, B, ry), B.linea, 3.4);
  if (id === 'zumbo') { g.save(); ovalo(g, 0, 0, rx - 1.6, ry - 1.6); g.clip(); ovalo(g, -rx * 0.95, 0, rx * 0.9, ry * 1.1); g.fillStyle = '#4a2b1c'; g.fill(); g.restore(); }
  if (id === 'hilda') {
    ovalo(g, -14, 0, 8, 13); g.fillStyle = 'rgba(240,178,80,.9)'; g.fill();
    for (const l of [-1, 1]) for (const [x, y, r] of [[-4, 22, 3.8], [14, 21, 3.2]]) { ovalo(g, x, l * y, r, r); relleno(g, '#2a0f36', '#c8a2ee', 1.2); ovalo(g, x + 0.8, l * y - 0.9, r * 0.34, r * 0.34); g.fillStyle = '#fff'; g.fill(); }
  }
  for (const l of [-1, 1]) {
    ovalo(g, O.x, l * O.y, O.r + 1.6, O.r + 1.6); g.fillStyle = B.linea; g.fill();
    if (gesto === 'n' || gesto === 'furia') { ovalo(g, O.x, l * O.y, O.r, O.r); g.fillStyle = '#fbf7ff'; g.fill(); }
    else { // párpado cerrado, mueca o sonrisa del ojo, todo referido al rumbo
      ovalo(g, O.x, l * O.y, O.r, O.r); g.fillStyle = B.piel; g.fill();
      g.beginPath(); const x = O.x, y = l * O.y, r = O.r * 0.62;
      if (gesto === 'dolor') { g.moveTo(x - r * 0.7, y - r * 0.7); g.lineTo(x + r * 0.7, y + r * 0.7); g.moveTo(x + r * 0.7, y - r * 0.7); g.lineTo(x - r * 0.7, y + r * 0.7); }
      else if (gesto === 'feliz') { g.moveTo(x - r * 0.4, y - r); g.quadraticCurveTo(x + r * 1.1, y, x - r * 0.4, y + r); }
      else { g.moveTo(x, y - r); g.quadraticCurveTo(x + r * 0.5, y, x, y + r); }
      g.lineWidth = 2.6; g.strokeStyle = B.linea; g.stroke();
    }
    if (gesto === 'furia') { g.beginPath(); g.moveTo(O.x + O.r + 3, l * (O.y - O.r * 0.8)); g.lineTo(O.x + O.r * 0.3, l * (O.y + O.r)); g.lineWidth = 4; g.strokeStyle = B.linea; g.stroke(); }
  }
  if (id === 'bolo') { // cuerno: el pintado, más corto y grueso, nace entre los ojos y apunta siempre adelante
    const [hx, hy] = d.rig.cuerno;
    g.save(); g.translate(-2, 0); g.scale(1, 1.32); g.scale(0.26, 0.26); g.rotate(1.34); g.translate(-hx, -hy); trozo(g, img, d, 'r_cuerno'); g.restore();
  }
}
function pupila(g, r, iris) {
  ovalo(g, 0, 0, r * 0.66, r * 0.66); g.fillStyle = iris; g.fill();
  ovalo(g, 0, 0, r * 0.44, r * 0.44); g.fillStyle = '#190c28'; g.fill();
  g.fillStyle = '#fff'; ovalo(g, -r * 0.24, -r * 0.27, r * 0.22, r * 0.22); g.fill(); // la luz no gira: siempre arriba a la izquierda
}
function luz(g, r) {
  const s = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.35, 0, 0, r); s.addColorStop(0.45, 'rgba(20,16,70,0)'); s.addColorStop(1, 'rgba(20,16,70,.34)');
  ovalo(g, 0, 0, r, r); g.fillStyle = s; g.fill();
  ovalo(g, -r * 0.34, -r * 0.46, r * 0.22, r * 0.12); g.fillStyle = 'rgba(225,246,255,.8)'; g.fill();
}
function alaBorrosa(g, img, d) { // el ala pintada en abanico: varios fantasmas y una más marcada
  const r = d.partes.ala, k = 0.29;
  for (const [a, al] of [[-0.5, 0.2], [-0.25, 0.3], [0.25, 0.3], [0.5, 0.2], [0, 0.72]]) {
    g.save(); g.globalAlpha = al; g.rotate(a); g.rotate(PI * 0.58 + 0.72); g.scale(k, k); g.drawImage(img, r[0], r[1], r[2], r[3], -14, -r[3] + 22, r[2], r[3]); g.restore();
  }
}
const HOJAS = new Map();
function hoja(img, d, id, q) {
  let H = HOJAS.get(id);
  if (H && H.img === img && H.q * 1.1 >= q) return H;
  const B = BICHOS[id];
  H = { img, q, cabeza: {}, colmillo: hornea(q, -6, -11, 22, 20, (g) => colmillo(g, id, B)), fauces: hornea(q, -12, -15, 24, 30, (g) => fauces(g, B)), pupila: hornea(q * 1.3, -9, -9, 18, 18, (g) => pupila(g, B.ojo.r, B.iris)) };
  for (const gesto of ['n', 'parp', 'feliz', 'dolor', 'furia']) { H.cabeza[gesto] = hornea(q, -46, -48, 96, 96, (g) => cabeza(g, img, d, id, B, gesto)); H.cabeza[gesto].c.cabeza = true; }
  if (id === 'bolo') Object.assign(H, { torax: hornea(q, -17, -30, 34, 60, (g) => toraxBolo(g, B)), concha1: hornea(q, -20, -35, 40, 70, (g) => concha(g, img, d, B, false)), concha2: hornea(q, -28, -32, 47, 64, (g) => concha(g, img, d, B, true)) });
  if (id === 'hilda') Object.assign(H, { torax: hornea(q, -21, -26, 42, 52, (g) => toraxHilda(g, B)), abdomen: hornea(q, -35, -37, 70, 74, (g) => abdomenHilda(g, img, d, B)) });
  if (id === 'zumbo') Object.assign(H, { torax: hornea(q, -20, -36, 42, 72, (g) => toraxZumbo(g, B)), panza1: hornea(q, -20, -29, 40, 58, (g) => panza(g, B, false)), panza2: hornea(q, -28, -23, 48, 46, (g) => panza(g, B, true)), ala: hornea(q, -60, -12, 92, 76, (g) => alaBorrosa(g, img, d)) });
  HOJAS.set(id, H);
  return H;
}

function terron(g, x, y, r, giro) {
  g.beginPath(); for (let i = 0; i < 5; i++) { const a = giro + (i / 5) * TAU, q = r * (i % 2 ? 0.7 : 1.15); g[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sen(a) * q); }
  g.closePath(); relleno(g, r > 4 ? '#8a5634' : '#d39a5c', TINTA, 2);
}

/** Patas: el pie queda plantado en el suelo mientras el cuerpo avanza; en el vuelo va a buscar el siguiente apoyo. */
function patas(g, B, m, sitios) {
  const P = B.patas, trazos = [];
  let n = 0;
  for (let i = P.lista.length - 1; i >= 0; i--) for (const l of [-1, 1]) {
    const [k, hx, hy, rx, ry] = P.lista[i], [sx, sy, a] = sitios[k], c = cos(a), s = sen(a);
    const cx = sx + c * hx - s * hy * l, cy = sy + s * hx + c * hy * l; // cadera
    const qx = sx + c * rx - s * ry * l, qy = sy + s * rx + c * ry * l; // apoyo de reposo, respecto al personaje
    const clave = i * 2 + (l > 0), u = frac(m.fase + ((i + (l < 0 ? 1 : 0)) % 2) * 0.5), vuela = u >= 0.6;
    const F = (m.patas[clave] ||= { x: m.wx + qx, y: m.wy + qy, dx: 0, dy: 0, vuela: false });
    let fx = F.x - m.wx, fy = F.y - m.wy, alza = 0;
    if (vuela) {
      if (!F.vuela) { F.dx = F.x; F.dy = F.y; }
      const v = (u - 0.6) / 0.4, e = v * v * (3 - 2 * v), tx = qx + cos(m.ang) * 12, ty = qy + sen(m.ang) * 12;
      fx = (F.dx - m.wx) * (1 - e) + tx * e; fy = (F.dy - m.wy) * (1 - e) + ty * e; alza = sen(v * PI);
      F.x = m.wx + fx; F.y = m.wy + fy;
    }
    F.vuela = vuela;
    const lejos = Math.hypot(fx - qx, fy - qy); // en una media vuelta el pie no se queda atrás
    if (lejos > 17) { fx = qx + ((fx - qx) / lejos) * 17; fy = qy + ((fy - qy) / lejos) * 17; F.x = m.wx + fx; F.y = m.wy + fy; }
    // rodilla: hacia fuera del cuerpo y algo levantada
    const largo = Math.hypot(rx - hx, ry - hy) * 0.6, d = Math.hypot(fx - cx, fy - cy) || 1, alto = min(17, max(5, Math.sqrt(max(0, largo * largo - (d * d) / 4)))) + alza * 6;
    let px = -(fy - cy) / d, py = (fx - cx) / d;
    if (px * -s * l + py * c * l < 0) { px = -px; py = -py; }
    trazos[n++] = [cx, cy, (cx + fx) / 2 + px * alto, (cy + fy) / 2 + py * alto, fx, fy, alza];
  }
  g.lineCap = g.lineJoin = 'round';
  const pasada = (desde, hasta, ancho, color) => {
    g.beginPath();
    for (const q of trazos) { g.moveTo(q[desde * 2], q[desde * 2 + 1]); for (let j = desde + 1; j <= hasta; j++) g.lineTo(q[j * 2], q[j * 2 + 1]); }
    g.lineWidth = ancho; g.strokeStyle = color; g.stroke();
  };
  pasada(0, 1, P.ancho + 5, B.linea); pasada(1, 2, P.ancho * 0.66 + 4.4, B.linea);
  pasada(0, 1, P.ancho, P.color); pasada(1, 2, P.ancho * 0.66, P.color);
  pasada(0, 1, P.ancho * 0.28, P.brillo);
  g.beginPath(); // pie: una uña en punta hacia delante de la pata
  for (const q of trazos) {
    const fx = q[4], fy = q[5], l = Math.hypot(fx - q[2], fy - q[3]) || 1, ux = (fx - q[2]) / l, uy = (fy - q[3]) / l, L = 10 + q[6] * 3;
    g.moveTo(fx - uy * 3.6, fy + ux * 3.6); g.quadraticCurveTo(fx + ux * L * 0.5 - uy * 2, fy + uy * L * 0.5 + ux * 2, fx + ux * L + cos(m.ang) * 4, fy + uy * L + sen(m.ang) * 4); g.lineTo(fx + uy * 3.6, fy - ux * 3.6); g.closePath();
  }
  g.lineWidth = 2.4; g.strokeStyle = B.linea; g.stroke(); g.fillStyle = P.color; g.fill();
}

const SITIOS = [];
/**
 * g en unidades del títere con el origen en la cabeza, como Mordi. img/d: su atlas; R: {ruta, punto}, el rastro de Mordi.
 * Como mucho 14 estampas y ningún lienzo nuevo tras la primera vez.
 */
export function pintaArriba(g, img, d, p, k, R) {
  const { id, t, e } = p, B = BICHOS[id], H = hoja(img, d, id, min(3, k)), m = marcha(p);
  const muerde = e === 'muerde' || e === 'furia' || e === 'habilidad', va = p.vel > 0.15, ab = entre(p.ab, 0, 1.2);
  const { cava, b, atras, onda, meneo } = compas(p, muerde);
  const c = cos(m.ang), s = sen(m.ang), edad = t - m.dolor;
  const gesto = e === 'dolor' ? 'dolor' : e === 'feliz' ? 'feliz' : e === 'furia' ? 'furia' : (t % 3.4) > 3.24 ? 'parp' : 'n';
  const roca = p.o.choque && muerde ? rebote(t) : null;
  const zumba = id === 'zumbo';
  // la cadena: cada pieza busca su punto del rastro real (con la onda de Mordi), a distancia fija de la de delante
  R.ruta(p);
  let x = 0, y = 0, guia = m.ang;
  SITIOS[0] = [0, 0, m.ang];
  for (let i = 0; i < B.cadena.length; i++) {
    const [nom, D, sep] = B.cadena[i];
    let [ox, oy] = R.punto(D, meneo * (zumba ? 2.2 : 1.6), t);
    const empuje = cava ? atras(i + 1).d * (0.85 - i * 0.13) : 0;
    if (nom === 'abdomen') { // llega tres o cuatro cuadros tarde
      const E = m.estela; if (m.dt > 0 || !E.length) { E.push([t, m.wx + ox, m.wy + oy]); if (E.length > 12) E.shift(); }
      let j = E.length - 1; while (j > 0 && E[j][0] > t - 0.115) j--;
      ox = E[j][1] - m.wx; oy = E[j][2] - m.wy;
    }
    let a = m.seg[i];
    if (Math.hypot(x - ox, y - oy) > 2) {
      const quiere = guia + entre(corto(Math.atan2(y - oy, x - ox) - guia), -52 * GRADO, 52 * GRADO), tope = 420 * GRADO * m.dt;
      a = corto(a + entre(corto(quiere - a) * (1 - Math.exp(-m.dt * 18)), -tope, tope));
    }
    a = guia + entre(corto(a - guia), -56 * GRADO, 56 * GRADO); // nunca se pliega sobre la cabeza
    m.seg[i] = a; guia = a;
    const o1 = onda(i + 1), lg = 1 + o1, largo = sep * (1 + o1 * 0.6);
    x -= cos(a) * largo; y -= sen(a) * largo;
    SITIOS[i + 1] = [x + c * empuje, y + s * empuje, a, lg, 1 - o1 * 0.6];
  }
  g.save();
  if (roca) g.translate(c * roca.d, s * roca.d);
  if (zumba) { const vaiven = sen(t * 1.6 * TAU); g.translate(0, vaiven * 3.5); const ancho = 1 - min(0.18, abs(m.giro) * 0.045); g.rotate(m.ang); g.scale(1, ancho); g.rotate(-m.ang); } // flota y se ladea al girar
  if (e === 'dolor') { const r = max(0, 1 - edad / 0.3); g.translate(-c * 16 * r, -s * 16 * r); }
  // lo que salta va debajo y a los lados, al compás del bocado: nunca sobre la cara
  if (roca) chispazo(g, c * 56, s * 56, c, s, roca.chispa);
  else if (cava && b.f >= 7 && b.f < 13) {
    const v = (b.f - 7) / 6;
    for (const [l, mas, r] of [[1, 0, 6.5], [-1, 4, 6], [1, 12, 4], [-1, 14, 3.6]]) { const lado = l * (35 + v * 20 + mas * 0.4), del = 26 - v * 18 - mas; terron(g, c * del - s * lado, s * del + c * lado, r * (1 - v * 0.45), v * 5 + mas); }
  }
  if (B.patas) patas(g, B, m, SITIOS);
  for (let i = B.cadena.length - 1; i >= 0; i--) {
    const [nom] = B.cadena[i], [sx, sy, a, lg, an] = SITIOS[i + 1];
    g.save(); g.translate(sx, sy); g.rotate(a); if (nom === 'abdomen') g.scale(1 + (lg - 1) * 1.1, 1 - (lg - 1) * 0.7); else g.scale(lg, an); pon(g, H[nom]); g.restore();
    if (zumba && nom === 'torax') { // alas pequeñas, echadas atrás y borrosas
      const bate = (((t * 15) | 0) % 2 ? 1 : -1) * 0.12;
      for (const l of [-1, 1]) { g.save(); g.translate(sx - sen(a) * 18 * l, sy + cos(a) * 18 * l); g.rotate(a); g.scale(0.82, 0.82 * l); g.rotate(0.2 + bate); pon(g, H.ala); g.restore(); }
    }
  }
  // la cabeza: el cabezazo, el cabeceo y el bocado de Mordi
  const boca = e === 'dolor' ? 0.15 : e === 'habilidad' ? 1.2 : e === 'feliz' ? 0.9 : cava ? BOCADO[b.k] : va ? ab * 0.5 : 0.1;
  g.save();
  if (cava) cabezazo(g, b, c, s);
  if (t - m.dolor < 0.07 && edad >= 0) g.scale(0.92, 1.12);
  if (va && muerde) g.translate(c * ab * 5, s * ab * 5);
  g.rotate(m.ang + (cava ? CABECEO[b.k] * 0.45 : 0));
  if (boca > 0.2) { g.save(); g.translate(B.boca.x + 2 + boca * 4, 0); g.scale(0.35 + boca * 0.55, 0.45 + boca * 0.5); pon(g, H.fauces); g.restore(); }
  for (const l of [-1, 1]) { g.save(); g.translate(B.boca.x, B.boca.y * l); g.scale(1.3, 1.3 * l); g.rotate(boca * 0.75 - 0.15); pon(g, H.colmillo); g.restore(); }
  pon(g, H.cabeza[gesto]);
  if (gesto === 'n' || gesto === 'furia') {
    const O = B.ojo, gx = p.mx * c + p.my * s, gy = -p.mx * s + p.my * c; // la mirada, en los ejes de la cabeza
    for (const l of [-1, 1]) { g.save(); g.translate(O.x + 2.4 + gx * 1.8, O.y * l + gy * 1.8); g.rotate(-m.ang); pon(g, H.pupila); g.restore(); }
  }
  g.restore();
  g.restore();
  if (e === 'dolor' && edad >= 0 && edad < 0.07) { g.save(); g.globalAlpha = 0.75; g.fillStyle = '#fff'; g.beginPath(); g.arc(-c * 16, -s * 16, 40, 0, TAU); g.fill(); g.restore(); }
}
