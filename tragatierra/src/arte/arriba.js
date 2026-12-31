// Versión compacta (?mov=compacto#debug; en partida se usa primos.js). Bolo, Hilda y Zumbo: juguetes rechonchos con la hechura y EL MOVIMIENTO DE MORDI (pintados.js: compás,
// cabezazo, bocado, parpadeo, rastro). Cabeza grande vista desde arriba, UN cuerpo que nunca se despega y va como mucho
// 35° detrás, y patas cortas. Sin volteos. Los retratos siguen de frente.
import { TAU, TINTA } from './materiales.js';
import { hornea, pon, compas, cabezazo, terronesLados, CABECEO, BOCADO } from './pintados.js';
import { chispazo, rebote } from './esqueleto.js';

const sen = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, PI = Math.PI;
const entre = (v, a, b) => (v < a ? a : v > b ? b : v);
const corto = (a) => Math.atan2(sen(a), cos(a));
const frac = (v) => v - Math.floor(v);
const GRADO = PI / 180;

const ZANCADA = 48, TOPE_HZ = 2.5, TOPE_GIRO = 720 * GRADO; // unidades por ciclo de patas, ciclos/s, rad/s
const RETRASO = 35 * GRADO; // lo más que se queda atrás el cuerpo
const TALLA = 1.14;
const ESTADO = new WeakMap(); // por objeto de opciones: en partida es siempre el mismo

/** Rumbo (casi el real: nunca anda de lado), fase de las patas según lo andado y ángulo del cuerpo. */
function marcha(p) {
  let m = ESTADO.get(p.o);
  const o = p.o, S = p.S || 1, dt = m ? p.t - m.t : -1, quiere = Math.atan2(p.dy, p.dx);
  if (m && dt === 0) return m;
  if (!m || dt < 0 || dt > 0.3) { m = { t: p.t, x: o.x ?? 0, y: o.y ?? 0, ang: quiere, cuerpo: quiere, fase: 0, dt: 0, giro: 0, dolor: -9, antes: p.e }; ESTADO.set(o, m); return m; }
  // sin posición (galería): la velocidad declarada
  let u = o.x === undefined ? (p.vel || 0) * 95 * dt : Math.hypot(o.x - m.x, o.y - m.y) / S;
  if (!(u < 120)) u = 0;
  m.x = o.x; m.y = o.y; m.t = p.t; m.dt = dt;
  let da = corto(quiere - m.ang);
  if (abs(da) > 3.05 && m.sentido) da = abs(da) * m.sentido; // media vuelta justa: seguir girando hacia el mismo lado
  const paso = entre(da * (1 - Math.exp(-dt * 24)), -TOPE_GIRO * dt, TOPE_GIRO * dt);
  if (abs(paso) > 0.01) m.sentido = Math.sign(paso);
  m.ang = corto(m.ang + paso); m.giro += ((paso / dt) - m.giro) * (1 - Math.exp(-dt * 8));
  m.fase += min(TOPE_HZ * dt, u / ZANCADA);
  if (p.e === 'dolor' && m.antes !== 'dolor') m.dolor = p.t;
  m.antes = p.e;
  return m;
}

// ---------- cómo es cada uno (unidades del títere; +x es delante) ----------
const BICHOS = {
  // sep: distancia fija de la cabeza al centro del cuerpo (se solapan: nunca se abre un hueco)
  bolo: {
    piel: '#4a92ca', honda: '#27508a', luz: '#8fd0f2', linea: '#1a1440', iris: '#3f83b8',
    cabeza: { rx: 27, ry: 31 }, ojo: { x: 2, y: 18, r: 10.5 }, boca: { x: 23, y: 13 }, sep: 41,
  },
  hilda: {
    piel: '#9563c8', honda: '#57307e', luz: '#c8a2ee', linea: '#2a0f36', iris: '#8a4fa8',
    cabeza: { rx: 27, ry: 30 }, ojo: { x: 4, y: 12.5, r: 10.5 }, boca: { x: 24, y: 8 }, sep: 39,
  },
  zumbo: {
    piel: '#f6c233', honda: '#b97d14', luz: '#ffe88a', linea: '#2a1408', iris: '#6a3a18',
    cabeza: { rx: 26, ry: 31 }, ojo: { x: 3, y: 16, r: 10.5 }, boca: { x: 23, y: 8 }, sep: 41,
  },
};
export const VISTA_ARRIBA = BICHOS;
/** La versión rechoncha queda aparte, solo en depuración (?mov=compacto#debug). */
export const COMPACTO = typeof location !== 'undefined' && location.hash.includes('debug') && /[?&#]mov=compacto/.test(location.search + location.hash);

// ---------- pintura de las piezas ----------
const ovalo = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
function relleno(g, color, linea, grosor = 3.2) { g.fillStyle = color; g.fill(); g.lineWidth = grosor; g.strokeStyle = linea; g.stroke(); }
function degradado(g, B, r) { const s = g.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.15); s.addColorStop(0, B.luz); s.addColorStop(0.5, B.piel); s.addColorStop(1, B.honda); return s; }
const trozo = (g, img, d, n) => { const r = d.partes[n]; g.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]); };

/** El caparazón de Bolo, de una pieza: la cúpula pintada (con sus motas) en dos élitros iguales y su línea central. */
function concha(g, img, d, B) {
  const [ax, ay] = d.partes.m_torso;
  for (const l of [1, -1]) {
    g.save(); g.scale(1, l);
    g.beginPath(); g.moveTo(29, 0); g.bezierCurveTo(30, 22, 18, 34, -2, 34); g.bezierCurveTo(-22, 33, -34, 19, -34, 0); g.closePath();
    g.fillStyle = B.piel; g.fill(); g.save(); g.clip(); g.drawImage(img, ax + 24, ay + 22, 150, 128, -35, -1, 66, 37); g.restore();
    g.lineWidth = 3.6; g.strokeStyle = B.linea; g.stroke();
    g.beginPath(); g.moveTo(23, 18); g.bezierCurveTo(12, 30, -18, 33, -29, 13); g.lineWidth = 2.4; g.strokeStyle = '#e2a640'; g.stroke();
    g.restore();
  }
  g.beginPath(); g.moveTo(-34, 0); g.lineTo(29, 0); g.lineWidth = 2.8; g.strokeStyle = B.linea; g.stroke();
}
function collar(g, B) { ovalo(g, 0, 0, 14, 25); relleno(g, B.honda, B.linea); }
function pie(g, B) { // patita rechoncha como las de Mordi
  ovalo(g, 0, 0, 10, 8); relleno(g, '#356bab', B.linea, 3);
  ovalo(g, -2, -2.4, 4, 2.4); g.fillStyle = 'rgba(190,230,255,.55)'; g.fill();
}
function pata(g, B) { // corta, gorda y curva, con la punta hacia atrás; sale de (0,0) hacia +x
  g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, -7, 33, 7);
  g.lineWidth = 14; g.strokeStyle = B.linea; g.stroke(); g.lineWidth = 8.4; g.strokeStyle = '#7a4bac'; g.stroke();
  g.beginPath(); g.moveTo(8, -3.6); g.quadraticCurveTo(21, -6.6, 28, 0); g.lineWidth = 2.6; g.strokeStyle = '#b58ae0'; g.stroke();
}
function abdomenHilda(g, img, d, B) { // el abdomen pintado, redondo, con sus manchas doradas
  ovalo(g, 0, 0, 31, 33); g.fillStyle = B.honda; g.fill();
  g.save(); g.rotate(PI / 2); const r = d.partes.r_abdomen; g.drawImage(img, r[0], r[1], r[2], r[3], -37, -31, 74, 57); g.restore();
  ovalo(g, 0, 0, 31, 33); g.lineWidth = 3.4; g.strokeStyle = B.linea; g.stroke();
}
function peluche(g, x, rx, ry, color, linea, puas = 16) {
  g.beginPath();
  for (let i = 0; i <= puas * 2; i++) { const a = (i / (puas * 2)) * TAU, k = i % 2 ? 1.14 : 0.98; g[i ? 'lineTo' : 'moveTo'](x + cos(a) * rx * k, sen(a) * ry * k); }
  g.closePath(); relleno(g, color, linea, 2.6);
}
function panza(g, B) { // el abdomen rayado, de una pieza
  g.beginPath(); g.moveTo(-28, -6); g.lineTo(-41, 0); g.lineTo(-28, 6); g.closePath(); relleno(g, '#3a2318', B.linea, 2.6);
  ovalo(g, 0, 0, 33, 31); g.fillStyle = B.piel; g.fill();
  g.save(); g.clip();
  g.fillStyle = '#4a2b1c';
  for (const x of [-23, -2]) { g.beginPath(); g.moveTo(x - 4, -36); g.quadraticCurveTo(x - 13, 0, x - 4, 36); g.lineTo(x + 7, 36); g.quadraticCurveTo(x - 2, 0, x + 7, -36); g.fill(); }
  const s = g.createRadialGradient(-8, -9, 8, 0, 0, 40); s.addColorStop(0.4, 'rgba(60,20,0,0)'); s.addColorStop(1, 'rgba(60,20,0,.55)'); g.fillStyle = s; g.fillRect(-36, -34, 72, 68);
  g.restore();
  ovalo(g, 0, 0, 33, 31); g.lineWidth = 3.4; g.strokeStyle = B.linea; g.stroke();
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
    g.beginPath(); g.moveTo(15, l * 19); g.quadraticCurveTo(37, l * 19, 37, l * 34); g.lineWidth = 4.6; g.strokeStyle = B.linea; g.stroke(); ovalo(g, 37, l * 35, 4.2, 4.2); relleno(g, '#5a3a28', B.linea, 2);
  }
  if (id === 'bolo') for (const l of [-1, 1]) { // antenas hacia los lados y atrás: delante solo va el cuerno
    g.beginPath(); g.moveTo(5, l * ry * 0.7); g.quadraticCurveTo(7, l * (ry + 7), -4, l * (ry + 8)); g.lineWidth = 5.4; g.strokeStyle = B.linea; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = B.honda; g.stroke();
    ovalo(g, -5, l * (ry + 8), 3.6, 3.6); relleno(g, B.piel, B.linea, 2);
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
    g.save(); g.translate(-2, 0); g.scale(1, 1.32); g.scale(0.275, 0.275); g.rotate(1.34); g.translate(-hx, -hy); trozo(g, img, d, 'r_cuerno'); g.restore();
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
  if (id === 'bolo') Object.assign(H, { collar: hornea(q, -17, -28, 34, 56, (g) => collar(g, B)), cuerpo: hornea(q, -38, -38, 71, 76, (g) => concha(g, img, d, B)), pie: hornea(q, -13, -11, 26, 22, (g) => pie(g, B)) });
  if (id === 'hilda') Object.assign(H, { cuerpo: hornea(q, -34, -36, 68, 72, (g) => abdomenHilda(g, img, d, B)), pata: hornea(q, -9, -17, 52, 34, (g) => pata(g, B)) });
  if (id === 'zumbo') Object.assign(H, { cuerpo: hornea(q, -44, -35, 80, 70, (g) => panza(g, B)), ala: hornea(q, -60, -12, 92, 76, (g) => alaBorrosa(g, img, d)) });
  HOJAS.set(id, H);
  return H;
}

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
  // el cuerpo mira hacia la cabeza desde su punto del rastro (con la onda de Mordi), nunca a más de RETRASO
  R.ruta(p);
  const [ox, oy] = R.punto(B.sep + 14, meneo * 1.4, t);
  if (Math.hypot(ox, oy) > 6) {
    const quiere = m.ang + entre(corto(Math.atan2(-oy, -ox) - m.ang), -RETRASO, RETRASO);
    m.cuerpo = corto(m.cuerpo + corto(quiere - m.cuerpo) * (1 - Math.exp(-m.dt * 14)));
  }
  m.cuerpo = m.ang + entre(corto(m.cuerpo - m.ang), -RETRASO, RETRASO);
  const a = m.cuerpo, ca = cos(a), sa = sen(a), empuje = cava ? atras(1).d * 0.25 : 0;
  const lg = id === 'hilda' ? 1 : 1 + onda(1) * 0.75; // el cuerpo se encoge un poco con cada bocado
  const bx = -ca * B.sep + c * empuje, by = -sa * B.sep + s * empuje;
  g.save();
  if (roca) g.translate(c * roca.d * 0.6, s * roca.d * 0.6);
  if (id === 'zumbo') { g.translate(0, sen(t * 1.6 * TAU) * 3); const ancho = 1 - min(0.14, abs(m.giro) * 0.03); g.rotate(m.ang); g.scale(1, ancho); g.rotate(-m.ang); } // flota y se ladea al girar
  if (e === 'dolor') { const r = max(0, 1 - edad / 0.3); g.translate(-c * 12 * r, -s * 12 * r); }
  // lo que salta, debajo y a los lados: nunca sobre la cara
  if (roca) chispazo(g, c * 56, s * 56, c, s, roca.chispa);
  else if (cava) terronesLados(g, c, s, b.f);
  g.scale(TALLA, TALLA); // del mismo bulto que Mordi
  const sello = (sp, x, y, ang) => { g.save(); g.translate(x, y); g.rotate(ang); pon(g, sp); g.restore(); };
  if (H.pie) for (const l of [-1, 1]) for (const [i, x] of [[0, 14], [1, -17]]) { // dos pares alternos que asoman bajo el caparazón
    const u = m.fase * TAU + ((i + (l > 0 ? 1 : 0)) % 2) * PI, x1 = x + sen(u) * 8, y1 = l * (32.5 + max(0, cos(u)) * 1.5);
    sello(H.pie, bx + ca * x1 - sa * y1, by + sa * x1 + ca * y1, a);
  }
  if (H.pata) for (const l of [-1, 1]) for (let i = 2; i >= 0; i--) { // tres por lado, cada una en su sector
    const u = m.fase * TAU + ((i + (l > 0 ? 1 : 0)) % 2) * PI, [hx, hy, grados] = [[-6, 22, 48], [-28, 20, 94], [-46, 22, 134]][i];
    const dir = i === 0 ? m.ang : i === 2 ? a : m.ang + corto(a - m.ang) / 2, cd = cos(dir), sd = sen(dir);
    g.save(); g.translate(cd * hx - sd * hy * l, sd * hx + cd * hy * l); g.rotate(dir); g.scale(1, l); g.rotate((grados + sen(u) * 11) * GRADO); pon(g, H.pata); g.restore();
  }
  if (H.collar) { const am = m.ang + corto(a - m.ang) / 2; sello(H.collar, -cos(am) * B.cabeza.rx * 0.8, -sen(am) * B.cabeza.rx * 0.8, am); }
  g.save(); g.translate(bx, by); g.rotate(a + (va ? sen(t * 7 - 2) * 6 * GRADO : 0)); g.scale(lg, 2 - lg); pon(g, H.cuerpo); g.restore(); // culebrea como la cola de Mordi
  if (H.ala) { // alas pequeñas, echadas atrás y borrosas de puro batir
    const bate = (((t * 15) | 0) % 2 ? 1 : -1) * 0.1;
    for (const l of [-1, 1]) { g.save(); g.translate(-ca * 22 - sa * 25 * l, -sa * 22 + ca * 25 * l); g.rotate(a); g.scale(0.8, 0.8 * l); g.rotate(0.3 + bate); pon(g, H.ala); g.restore(); }
  }
  // la cabeza: el bocado, el cabeceo y el cabezazo de Mordi, este corto para que no se despegue
  const boca = e === 'dolor' ? 0.15 : e === 'habilidad' ? 1.2 : e === 'feliz' ? 0.9 : cava ? BOCADO[b.k] : va ? ab * 0.5 : 0.1;
  g.save();
  if (cava) cabezazo(g, { d: b.d * 0.45, s: b.s }, c, s);
  if (edad < 0.07 && edad >= 0) g.scale(0.92, 1.12);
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
  if (e === 'dolor' && edad >= 0 && edad < 0.07) { g.save(); g.globalAlpha = 0.75; g.fillStyle = '#fff'; g.beginPath(); g.arc(-c * 12, -s * 12, 40, 0, TAU); g.fill(); g.restore(); }
}
