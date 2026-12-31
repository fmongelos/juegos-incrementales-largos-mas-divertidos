// Los 8 personajes, como en las ilustraciones: tres cuartos, de cara al jugador, con volumen.
// Cada uno es un títere por capas (cuerpo que va detrás, cabeza, ojos, boca, antenas, patas, accesorio).
// El rumbo no gira el dibujo: inclina la cabeza, mueve la cara y la mirada, y decide por dónde va el cuerpo.
// Unidades del títere: cabeza de radio 34 centrada en (0,0).
import { imagen, cabe, alCargar } from './imagenes.js';
import { atlas, pintaJuego, pintaSilueta, encuadre, anclasPintadas } from './pintados.js';
import { HAY_PRIMO } from './primos.js';
import { TAU, TINTA, mezcla, alfa, sombra, luz, pieza, disco, linea, sombraSuave, halo, sprite, escala, lienzo, pCirculo, pElipse, pPoli, pBlando } from './materiales.js';

const sen = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, hyp = Math.hypot;
const NADA = {};
const entre = (v, a, b) => (v < a ? a : v > b ? b : v);

export const PERSONAJES = {
  mordi: { nombre: 'Mordi', color: '#f57f9d', claro: '#ffd2da', fondo: '#7a1d72', linea: '#41102c', furia: '#ff8a4a' },
  bolo: { nombre: 'Bolo', color: '#2f9fdc', claro: '#bdf0ff', fondo: '#10497a', linea: '#0a1c3c', furia: '#ff8a3d' },
  hilda: { nombre: 'Hilda', color: '#9563d8', claro: '#dcc3ff', fondo: '#3c2170', linea: '#21093f', furia: '#ff5d6c' },
  zumbo: { nombre: 'Zumbo', color: '#ffc52e', claro: '#fff2a8', fondo: '#8a4a0c', linea: '#35160a', furia: '#ff7a2a' },
  perla: { nombre: 'Perla', color: '#a9e9dc', claro: '#f2fffb', fondo: '#12707f', linea: '#12374e', furia: '#ffb6cc' },
  brasa: { nombre: 'Brasa', color: '#f8702c', claro: '#ffd25a', fondo: '#7c1426', linea: '#420a16', furia: '#ffc23a' },
  tictac: { nombre: 'Tictac', color: '#dda23c', claro: '#ffe9a6', fondo: '#155e63', linea: '#3b1e06', furia: '#ff6b4a' },
  nox: { nombre: 'Nox', color: '#7462dc', claro: '#c9bcff', fondo: '#1c1454', linea: '#170c3e', furia: '#c34fe8' },
};
export const IDS_PERSONAJES = Object.keys(PERSONAJES);

// ---------- ojos y bocas ----------
/** Ojo vivo. (mx,my): hacia dónde mira, -1..1. cara: '', 'feliz', 'dolor', 'furia', 'cerrado' */
export function ojo(g, x, y, r, mx, my, cara, lado = 1, linea_ = TINTA, iris) {
  disco(g, x, y, r * 1.18, linea_);
  if (cara === 'dolor' || cara === 'feliz' || cara === 'cerrado') {
    disco(g, x, y, r, '#fff'); g.strokeStyle = linea_; g.lineWidth = Math.max(1.2, r * 0.34); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    if (cara === 'dolor') { g.moveTo(x - lado * r * 0.6, y - r * 0.5); g.lineTo(x + lado * r * 0.35, y); g.lineTo(x - lado * r * 0.6, y + r * 0.5); }
    else if (cara === 'feliz') g.arc(x, y + r * 0.28, r * 0.58, Math.PI * 1.1, Math.PI * 1.9);
    else g.arc(x, y - r * 0.3, r * 0.6, Math.PI * 0.15, Math.PI * 0.85);
    g.stroke(); return;
  }
  disco(g, x, y, r, '#efe4f0'); disco(g, x - r * 0.08, y - r * 0.11, r * 0.89, '#fffaf2'); // blanco crema con volumen
  const px = x + mx * r * 0.3, py = y + my * r * 0.3, k = cara === 'furia' ? 0.44 : 0.64;
  disco(g, px, py, r * k, '#2a0c36');
  if (iris && r > 4) disco(g, px, py + r * k * 0.22, r * k * 0.64, iris);
  disco(g, px, py, r * k * 0.6, '#190424');
  disco(g, px - r * k * 0.36, py - r * k * 0.4, r * k * 0.36, '#fff');
  if (r > 4) disco(g, px + r * k * 0.42, py + r * k * 0.38, r * k * 0.17, '#fff');
  if (cara === 'furia') { // ceño
    g.fillStyle = linea_; g.beginPath(); g.moveTo(x - r * 1.3, y - r * (lado < 0 ? 1.45 : 0.55)); g.lineTo(x + r * 1.3, y - r * (lado < 0 ? 0.55 : 1.45)); g.lineTo(x + r * 1.1, y - r * 1.6); g.lineTo(x - r * 1.1, y - r * 1.6); g.fill();
  }
}
const caraDe = (estado, t) => (estado === 'dolor' ? 'dolor' : estado === 'feliz' ? 'feliz' : estado === 'furia' ? 'furia' : (t % 3.3) < 0.12 ? 'cerrado' : '');

export function llama(g, x, y, r, t, ang = -Math.PI / 2) {
  g.save(); g.translate(x, y); g.rotate(ang);
  halo(g, r * 0.3, 0, r * 2.2, '#ff8a1e', 0.7);
  for (const [k, c] of [[1.12, '#8a1420'], [0.95, '#ff5a1c'], [0.68, '#ffb31f'], [0.38, '#fff3a0']]) {
    const L = r * k * (1.5 + sen(t * 17 + k * 9) * 0.25), w = r * k * 0.62;
    g.fillStyle = c; g.beginPath(); g.moveTo(-w * 0.5, 0); g.bezierCurveTo(-w * 0.5, -w * 1.3, w, -w, L, sen(t * 11 + k * 5) * w * 0.5); g.bezierCurveTo(w, w, -w * 0.5, w * 1.3, -w * 0.5, 0); g.fill();
  }
  g.restore();
}


// ---------- piezas pintables ----------
/** Volumen blando como en las pinturas: contorno ciruela, degradado, luz de rebote y brillo arriba a la izquierda. */
function bola(q, path, color, lin, cx, cy, r, o = NADA) {
  q.lineJoin = q.lineCap = 'round';
  if (o.borde !== 0) { q.strokeStyle = lin; q.lineWidth = o.borde || 5; q.stroke(path); }
  const gr = q.createRadialGradient(cx - r * 0.38, cy - r * 0.48, r * 0.05, cx - r * 0.12, cy - r * 0.16, r * 1.32), os = o.sombra || sombra(color);
  gr.addColorStop(0, o.claro || mezcla(color, '#ffffff', 0.3)); gr.addColorStop(0.42, color); gr.addColorStop(0.72, mezcla(color, os, 0.35)); gr.addColorStop(1, os);
  q.fillStyle = gr; q.fill(path);
  q.save(); q.clip(path);
  o.textura?.(q);
  if (o.brillo !== 0) {
    q.fillStyle = 'rgba(255,255,255,.55)'; q.fill(pElipse(cx - r * 0.45, cy - r * 0.52, r * 0.2, r * 0.11, -0.65));
    q.fill(pCirculo(cx - r * 0.66, cy - r * 0.24, r * 0.055));
  }
  q.translate(-r * 0.07, -r * 0.09); q.strokeStyle = alfa(mezcla(color, '#ffffff', 0.55), 0.6); q.lineWidth = r * 0.07; q.stroke(path);
  q.restore();
}
/** Parte de un aliado o tendero: con el mismo volumen blando que los personajes si se conoce su caja. */
export function volumen(g, path, color, lin, d = 7, extra = NADA, grosor = 3.2) {
  const c = path.caja;
  if (!c || color[0] !== '#') return pieza(g, path, { color, contorno: lin, grosor, d, ...extra });
  const w = c[2] - c[0], h = c[3] - c[1], r = max(w, h) / 2;
  g.save(); bola(g, path, color, lin, (c[0] + c[2]) / 2, (c[1] + c[3]) / 2, r, { textura: extra.textura, claro: extra.claro, borde: grosor * 1.8, brillo: r > 13 && min(w, h) > 14 ? 1 : 0 }); g.restore();
}
let K = 1; // píxeles por unidad del títere que se está pintando
/** Pieza cacheada de w x h unidades centrada en (x,y). Si llegó la pieza pintada (parte_<id>_<nombre>) manda ella. */
function parte(g, id, nombre, x, y, w, h, pintar, ang = 0, esc = 1) {
  const foto = imagen(`parte_${id}_${nombre.split('~')[0]}`);
  g.save(); g.translate(x, y); if (ang) g.rotate(ang); if (esc !== 1) g.scale(esc, esc);
  if (foto) cabe(g, foto, 0, 0, w, h);
  else {
    const k = Math.min(3.5, Math.ceil(K * 8) / 8); // casi 1:1: reescalar sprites es lo que más cuesta
    const s = sprite(`tit|${id}|${nombre}|${k}`, w * k, h * k, (q) => { q.scale(k, k); pintar(q); });
    g.drawImage(s.c, -w / 2, -h / 2, w, h);
  }
  g.restore();
}
// ---------- capas ----------
// Cada capa del títere se pinta una vez al tamaño exacto en pantalla y después solo se estampa (sin girar ni escalar).
let pintadas = 0; alCargar(() => pintadas++); // si llega una pieza pintada, las capas se rehacen
// Caché propia, por uso reciente, para que las capas no echen a los sprites del mundo (~16 MB).
const CAPAS = new Map(), TOPE_CAPAS = 4e6; let pxCapas = 0;
export const estadisticasCapas = { creadas: 0, fuera: 0, get pixeles() { return pxCapas; } };
function capa(g, k, clave, x0, y0, w, h, px, py, pintar) {
  const id = `${clave}|${k}|${pintadas}`;
  let c = CAPAS.get(id);
  if (c) { CAPAS.delete(id); CAPAS.set(id, c); } else {
    c = lienzo(w * k, h * k);
    const q = c.getContext('2d'); q.lineJoin = q.lineCap = 'round'; q.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    const antes = K; K = k / escala(); pintar(q); K = antes;
    CAPAS.set(id, c); pxCapas += c.width * c.height; estadisticasCapas.creadas++;
    for (const [viejo, v] of CAPAS) { if (pxCapas <= TOPE_CAPAS) break; CAPAS.delete(viejo); pxCapas -= v.width * v.height; estadisticasCapas.fuera++; }
  }
  const s = { c };
  const m = g.getTransform();
  if (m.b === 0 && m.c === 0 && m.a > 0 && m.d > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.c, Math.round(m.e + (px + x0) * m.a), Math.round(m.f + (py + y0) * m.d)); g.setTransform(m); }
  else g.drawImage(s.c, px + x0, py + y0, s.c.width / k, s.c.height / k);
}
/** Trazo con contorno (patas, antenas, brazos): pts = [x0,y0, cx,cy, x1,y1] */
function tubo(g, pts, color, lin, grueso) {
  g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]);
  if (pts.length === 6) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.strokeStyle = lin; g.lineWidth = grueso + 4; g.stroke(); g.strokeStyle = color; g.lineWidth = grueso; g.stroke();
}
function farol(g, x, y, t, p) {
  const fuerte = p.e === 'furia' || p.e === 'habilidad' ? 1.4 : 1;
  halo(g, x, y, 22 * fuerte, '#ffd95a', p.e === 'dolor' ? 0.4 : 0.85);
  if (!p.jaula) { disco(g, x, y, 10.4, p.P.linea); disco(g, x, y, 7.6, '#ffd23e'); disco(g, x, y, 4.8, '#fff2ae'); disco(g, x - 2.4, y - 2.6, 2.2, '#fff'); return; }
  // farolillo de jaula, como en el icono: argolla, tejadillo, vidrio encendido, barrotes y pie
  const metal = '#8b6f66', lin = p.P.linea;
  linea(g, [x - 3, y - 14, x - 3, y - 18, x + 3, y - 18, x + 3, y - 14], lin, 3.4);
  const vidrio = redondo(x - 9, y - 9, 18, 19, 6); g.strokeStyle = lin; g.lineWidth = 4.4; g.stroke(vidrio);
  const gr = g.createRadialGradient(x, y + 1, 1, x, y + 1, 12); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.55, '#ffdf6a'); gr.addColorStop(1, '#f7a928'); g.fillStyle = gr; g.fill(vidrio);
  linea(g, [x - 3.6, y - 8, x - 4.6, y + 10], metal, 2); linea(g, [x + 3.6, y - 8, x + 4.6, y + 10], metal, 2);
  for (const tapa of [pPoli([x - 12, y - 7, x - 6, y - 15, x + 6, y - 15, x + 12, y - 7]), pPoli([x - 9, y + 9, x + 9, y + 9, x + 7, y + 14, x - 7, y + 14])]) { g.strokeStyle = lin; g.lineWidth = 3; g.stroke(tapa); g.fillStyle = metal; g.fill(tapa); }
  disco(g, x - 5, y - 3, 2, '#fff');
}

// ---------- boca ----------
const APERTURA = (e, t) => {
  if (e === 'muerde') return 0.22 + abs(sen(t * 13)) * 0.92;
  if (e === 'furia') return 0.66 + abs(sen(t * 14)) * 0.36;
  if (e === 'habilidad') return 1.14 + sen(t * 20) * 0.06;
  if (e === 'dolor') return 0;
  if (e === 'feliz') return 0.98;
  return 0.66 + sen(t * 2.4) * 0.05;
};
/** Boca grande con lengua y pocos colmillos. (x,y) labio de arriba; w medio ancho. */
function boca(g, x, y, w, ab, lin, e, o = NADA) {
  g.lineJoin = g.lineCap = 'round';
  const fil = (cx, cy, a, L) => { g.fillStyle = o.diente || '#fffaf0'; g.strokeStyle = lin; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - a, cy); g.quadraticCurveTo(cx - a * 0.3, cy + L * 0.9, cx, cy + L); g.quadraticCurveTo(cx + a * 0.3, cy + L * 0.9, cx + a, cy); g.fill(); g.stroke(); };
  if (ab < 0.14) { // apretada: puchero con dos colmillitos (como asustada en el principio)
    const s = e === 'dolor' ? -1 : 1;
    g.strokeStyle = lin; g.lineWidth = 3; g.beginPath(); g.moveTo(x - w * 0.55, y + 4 - s * 3); g.quadraticCurveTo(x, y + 4 + s * 5, x + w * 0.55, y + 4 - s * 3); g.stroke();
    fil(x - w * 0.26, y + 3.4 + s * 0.6, 2.8, 5); fil(x + w * 0.26, y + 3.4 + s * 0.6, 2.8, 5); return;
  }
  const h = w * ab, p = new Path2D();
  p.moveTo(x - w, y); p.quadraticCurveTo(x, y + w * 0.24, x + w, y); p.bezierCurveTo(x + w * 0.92, y + h * 1.34, x - w * 0.92, y + h * 1.34, x - w, y); p.closePath();
  g.strokeStyle = lin; g.lineWidth = 5.4; g.stroke(p); g.fillStyle = '#5c0e30'; g.fill(p);
  g.save(); g.clip(p);
  disco(g, x + w * 0.08, y + h * 1.16, w * 0.62, '#ff6b81'); disco(g, x - w * 0.14, y + h * 1.1, w * 0.3, '#ff8b9b');
  const d = min(1, ab * 1.6), n = o.dientes || 2;
  for (const s of [-1, 1]) { fil(x + s * w * 0.55, y + w * 0.04, w * 0.17, w * 0.42 * d); if (n > 2) fil(x + s * w * 0.18, y + w * 0.1, w * 0.13, w * 0.27 * d); fil(x + s * w * 0.4, y + h * 0.99, w * 0.13, -w * 0.28 * d); }
  g.restore();
}
function cejas(g, p, x, y, r) {
  if (p.e !== 'furia' && p.e !== 'dolor' && p.e !== 'habilidad') return;
  const s = p.e === 'dolor' ? -1 : 1;
  g.strokeStyle = p.P.linea; g.lineWidth = 3.6; g.lineCap = 'round';
  for (const l of [-1, 1]) { g.beginPath(); g.moveTo(x + l * (r + 8), y - r * 1.35 - s * 3.5); g.lineTo(x + l * 3, y - r * 1.3 + s * 3.5); g.stroke(); }
}
/** Ojos (y cejas, rubor, sudor) centrados en la cara desplazada. */
function cara(g, p, sx, y, r, iris, o = NADA) {
  const x = p.fx, yy = y + p.fy, c = p.c;
  if (o.mejillas !== 0) for (const l of [-1, 1]) { g.fillStyle = o.mejillas || 'rgba(255,80,130,.34)'; g.fill(pElipse(x + l * (sx + r * 0.75), yy + r * 0.95, 5.6, 3.6)); }
  for (const l of [-1, 1]) ojo(g, x + l * sx, yy, r * (p.yaw * l < 0 ? 1 - abs(p.yaw) * 0.08 : 1), p.mx, p.my, c === 'furia' ? '' : c, l, p.P.linea, iris);
  cejas(g, p, x, yy, r);
  if (p.e === 'dolor') { const u = (p.t * 1.6) % 1, gx = x - sx - r - 3, gy = yy - 8 + u * 12; g.fillStyle = '#bfeaff'; g.strokeStyle = p.P.linea; g.lineWidth = 1.4; const d = new Path2D(); d.moveTo(gx, gy - 6); d.quadraticCurveTo(gx + 5, gy + 2, gx, gy + 3.4); d.quadraticCurveTo(gx - 5, gy + 2, gx, gy - 6); g.fill(d); g.stroke(d); }
}

// ---------- recorrido del cuerpo ----------
const RUTA = new Float64Array(16); let nRuta = 0, CURVA = 0; // CURVA: el cuerpo se enrosca un poco al ir en vertical, como en la portada
function ponRuta(o, dx, dy, t, S) {
  RUTA[0] = 0; RUTA[1] = 0; nRuta = 1; CURVA = abs(dy) * 15;
  if (o.cola) for (let i = 0; i < o.cola.length && nRuta < 6; i++) { const x = o.cola[i].x / S, y = o.cola[i].y / S; if (hyp(x - RUTA[2 * nRuta - 2], y - RUTA[2 * nRuta - 1]) > 3) { RUTA[2 * nRuta] = x; RUTA[2 * nRuta + 1] = y; nRuta++; } }
  // lo que falte sigue en línea contraria al rumbo
  let x = RUTA[2 * nRuta - 2], y = RUTA[2 * nRuta - 1];
  const ux = nRuta > 1 ? x - RUTA[2 * nRuta - 4] : -dx, uy = nRuta > 1 ? y - RUTA[2 * nRuta - 3] : -dy, d = hyp(ux, uy) || 1;
  RUTA[2 * nRuta] = x + (ux / d) * 200; RUTA[2 * nRuta + 1] = y + (uy / d) * 200; nRuta++;
}
const PUNTO = [0, 0, 0, 0]; // x, y, dirección hacia atrás
function enRuta(d, meneo, t) {
  for (let i = 1; i < nRuta; i++) {
    const x0 = RUTA[2 * i - 2], y0 = RUTA[2 * i - 1], ux = RUTA[2 * i] - x0, uy = RUTA[2 * i + 1] - y0, L = hyp(ux, uy);
    if (d <= L || i === nRuta - 1) { const k = d / (L || 1), w = sen(t * 7 - d * 0.05) * meneo * 0.8 * min(1, d / 40) + sen(min(d, 110) * 0.028) * CURVA; PUNTO[0] = x0 + ux * k - (uy / L) * w; PUNTO[1] = y0 + uy * k + (ux / L) * w; PUNTO[2] = ux / L; PUNTO[3] = uy / L; return PUNTO; }
    d -= L;
  }
  return PUNTO;
}

/** Cola blanda de una sola pieza: contorno primero, relleno después y un lomo de luz. */
const COLA = new Float64Array(96);
function colaLisa(g, d0, d1, r0, r1, color, lin, meneo, t) {
  const n = 30;
  for (let i = 0; i < n; i++) { const k = i / (n - 1), [x, y] = enRuta(d0 + (d1 - d0) * k, meneo, t); COLA[3 * i] = x; COLA[3 * i + 1] = y; COLA[3 * i + 2] = r0 + (r1 - r0) * k; }
  for (const [mas, c, ox, f] of [[2.4, lin, 0, 1], [0, sombra(color, 0.12), 0, 1], [0, color, -0.14, 0.82], [0, mezcla(color, '#ffffff', 0.32), -0.32, 0.34]]) {
    g.fillStyle = c; g.beginPath();
    for (let i = n - 1; i >= 0; i--) { const r = COLA[3 * i + 2], x = COLA[3 * i] + r * ox, y = COLA[3 * i + 1] + r * ox * 1.2; g.moveTo(x + r * f + mas, y); g.arc(x, y, r * f + mas, 0, TAU); }
    g.fill();
  }
  return COLA;
}
// ---------- los ocho ----------
const piel = (p) => p.col;
/** Torso blando con barriga y cuatro patas a la vista, con sus dedos (Perla y Brasa). */
function torso(g, p, d, rx, ry, os, claro, t) {
  const { P, col } = p, [x, y] = enRuta(d, 2, t);
  for (const [s, hy, fx, fy] of [[-1, -4, 43, 12], [1, -4, 43, 12], [-1, 11, 33, 33], [1, 11, 33, 33]]) {
    const paso = sen(t * 7 + (s > 0 ? 3.14 : 0) + (hy > 0 ? 3.14 : 0)) * 3, px = x + s * fx, py = y + fy + paso;
    tubo(g, [x + s * rx * 0.6, y + hy, x + s * (fx + 2), y + hy + 2, px, py], col, P.linea, 8.5);
    for (const k of [-1, 0, 1]) disco(g, px + k * 4.6 + s * 1.5, py + 3.5 - abs(k), 3.6, P.linea);
    for (const k of [-1, 0, 1]) disco(g, px + k * 4.6 + s * 1.5, py + 3.5 - abs(k), 2.1, col);
  }
  parte(g, p.id, `cuerpo~${col}`, x, y, rx * 2 + 16, ry * 2 + 16, (q) => bola(q, pElipse(0, 0, rx, ry), col, P.linea, 0, 0, rx, { sombra: os, textura: (u) => { u.fillStyle = alfa(claro, 0.85); u.fill(pElipse(0, ry * 0.45, rx * 0.62, ry * 0.72)); } }));
}
/** cabeza redonda (o la forma dada) como pieza cacheada */
const cabeza = (g, p, path, r, o, clave = 'cabeza') => parte(g, p.id, `${clave}~${p.col}`, 0, 0, 96, 96, (q) => bola(q, path(), piel(p), p.P.linea, 0, 0, r, o || NADA));

const TITERE = {
  mordi: {
    antenas(g, p) {
      for (const l of [-1, 1]) {
        const w = sen(p.t * (p.e === 'feliz' ? 11 : 4.2) + l * 1.3) * 3, caida = p.e === 'dolor' ? 17 : 0;
        const tx = l * (35 + max(0, p.dy) * 9) - p.dx * 9 + w + p.fx * 0.4, ty = -62 - p.dy * 7 + caida + abs(w) * 0.3;
        tubo(g, [l * 10 + p.fx * 0.5, -28, l * 14, -72 + caida * 0.6, tx, ty], p.col, p.P.linea, 4.4);
        farol(g, tx + l * 1.5, ty + 8, p.t, p);
      }
    },
    cabeza(g, p) { cabeza(g, p, () => pElipse(0, 0, 38, 35), 37); },
    rostro(g, p) {
      boca(g, p.fx * 1.15, 6 + p.fy, 23.5, p.ab, p.P.linea, p.e, { dientes: p.e === 'furia' || p.e === 'habilidad' ? 4 : 2 });
      cara(g, p, 15, -10.5, 12.6);
    },
  },

  bolo: {
    atras(g, p) {
      const { t, P, col } = p, [x, y] = enRuta(34, p.vel * 3, t);
      for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { const paso = sen(t * (8 + p.vel * 10) + i * 2.1 + (l > 0 ? 3.1 : 0)) * 4; tubo(g, [x * 0.4 + l * 14, y * 0.5 + 6 + i * 7, x * 0.4 + l * (47 - i * 3), y * 0.5 - 2 + i * 12 + paso, x * 0.4 + l * (49 - i * 6), y * 0.5 + 24 + i * 10 + paso], '#2d6aa8', P.linea, 6.4); }
      parte(g, p.id, `cuerpo~${col}`, x, y, 92, 92, (q) => bola(q, pElipse(0, 0, 41, 39), sombra(col, 0.08), P.linea, 0, 0, 41, { textura: (u) => { linea(u, [0, -40, 0, 40], P.linea, 2.6); for (const l of [-1, 1]) { u.strokeStyle = alfa('#ffffff', 0.3); u.lineWidth = 2.4; u.beginPath(); u.ellipse(l * 20, 4, 12, 26, l * 0.2, l > 0 ? 4.6 : 3.3, l > 0 ? 6 : 4.7); u.stroke(); } disco(u, -24, 12, 4, '#ffe0a0'); disco(u, 24, 12, 4, '#ffe0a0'); } }));
    },
    cabeza(g, p) {
      cabeza(g, p, () => pElipse(0, 2, 32, 30), 32);
      parte(g, p.id, 'cuerno', p.fx * 0.8, -42, 80, 70, (q) => { // cuerno de rinoceronte en Y, ancho en la base
        const c = new Path2D(); c.moveTo(-17, 29); c.bezierCurveTo(-13, 14, -9, 8, -10, -2); c.bezierCurveTo(-14, -10, -23, -12, -28, -24); c.quadraticCurveTo(-27, -31, -19, -27); c.bezierCurveTo(-13, -18, -8, -15, 0, -14); c.bezierCurveTo(8, -15, 13, -18, 19, -27); c.quadraticCurveTo(27, -31, 28, -24); c.bezierCurveTo(23, -12, 14, -10, 10, -2); c.bezierCurveTo(9, 8, 13, 14, 17, 29); c.quadraticCurveTo(0, 22, -17, 29); c.closePath();
        bola(q, c, '#ffd98c', p.P.linea, 0, 2, 30, { sombra: '#b97a34', textura: (u) => { for (const y of [10, 18]) linea(u, [-11, y - 2, 0, y + 1, 11, y - 2], 'rgba(130,70,20,.45)', 2); } });
      }, p.yaw * 0.12);
      g.strokeStyle = p.P.linea; g.lineWidth = 3; g.beginPath(); g.moveTo(p.fx * 0.8 - 21, -13); g.quadraticCurveTo(p.fx * 0.8, -21, p.fx * 0.8 + 21, -13); g.stroke(); // pliegue donde nace
    },
    rostro(g, p) {
      for (const l of [-1, 1]) tubo(g, [p.fx + l * 19, 15 + p.fy, p.fx + l * 25, 23 + p.fy + (p.e === 'muerde' ? p.ab * 2.5 : 0), p.fx + l * 17, 26 + p.fy], '#1d5f94', p.P.linea, 3.2);
      boca(g, p.fx * 1.15, 10 + p.fy, 13.5, p.ab * 0.9, p.P.linea, p.e);
      cara(g, p, 13, -5, 11.6, '#2fd0e8');
    },
  },

  hilda: {
    atras(g, p) {
      const { t, P, col } = p, [x, y] = enRuta(32, p.vel * 3, t);
      parte(g, p.id, `cuerpo~${col}`, x, y - 4, 82, 82, (q) => bola(q, pElipse(0, 0, 36, 34), sombra(col, 0.14), P.linea, 0, 0, 36, { textura: (u) => { u.fillStyle = alfa('#ffcf4a', 0.8); u.fill(pPoli([0, -28, 9, -15, 0, -2, -9, -15])); } }));
      for (const l of [-1, 1]) for (let i = 0; i < 4; i++) {
        const paso = sen(t * (7 + p.vel * 10) + i * 1.7 + (l > 0 ? 3.1 : 0)) * 3.5, a = [-0.75, -0.25, 0.3, 0.85][i];
        const cx = x * 0.25 + l * 20, cy = y * 0.25 + 6 + i * 4;
        const larga = i === 1 || i === 2 ? 7 : 0, ky = cy + sen(a) * 26 - 17 + paso * 0.5; tubo(g, [cx, cy, l * (41 + larga), ky, l * (52 + larga - abs(a) * 4), ky + 10, l * (50 + larga - abs(a) * 9), cy + sen(a) * 32 + 19 + paso], '#7a48c0', P.linea, 5);
      }
    },
    cabeza(g, p) { cabeza(g, p, () => pElipse(0, 3, 33, 29), 33); },
    rostro(g, p) {
      for (const l of [-1, 1]) { disco(g, p.fx + l * 25, -4 + p.fy, 4.6, p.P.linea); disco(g, p.fx + l * 25, -4 + p.fy, 3.2, '#ffd83a'); disco(g, p.fx + l * 25 - 1, -5 + p.fy, 1.1, '#fff'); }
      boca(g, p.fx * 1.15, 14 + p.fy, 12, p.ab * 0.85, p.P.linea, p.e);
      cara(g, p, 12.2, 0, 11.2, '#ffb31f');
      const lx = p.fx * 0.6, ly = -21 + p.fy * 0.3; // casco de minera con su lámpara
      parte(g, p.id, 'casco', lx, ly - 5, 84, 46, (q) => {
        const c = new Path2D(); c.moveTo(-29, 12); c.bezierCurveTo(-31, -26, 31, -26, 29, 12); c.quadraticCurveTo(0, 4, -29, 12); c.closePath();
        bola(q, c, '#f0a53a', '#4a1c06', 0, -4, 28, { sombra: '#a85a14' });
        bola(q, pBlando([-36, 12, -20, 4, 0, 2, 20, 4, 36, 12, 20, 14, 0, 11, -20, 14]), '#ffbe4a', '#4a1c06', 0, 8, 30, { brillo: 0, borde: 4 });
      }, p.yaw * 0.08);
      halo(g, lx + p.fx * 0.3, ly - 7, 26, '#fff0a0', 0.8); disco(g, lx + p.fx * 0.3, ly - 7, 9, '#4a1c06'); disco(g, lx + p.fx * 0.3, ly - 7, 6.6, '#fff0a0'); disco(g, lx + p.fx * 0.3 - 2, ly - 9, 2.2, '#fff');
    },
  },

  zumbo: {
    atras(g, p) {
      const { t, P, col } = p, [x, y] = enRuta(34, p.vel * 3 + 2, t), bat = sen(t * 34) * 0.22;
      for (const l of [-1, 1]) for (const [ox, oy, rx, ry, a] of [[33, -30, 31, 17, -0.75], [38, -2, 22, 12, -0.05]]) {
        g.save(); g.translate(x * 0.5 + l * ox, y * 0.5 + oy); g.rotate(l * (a + bat)); g.fillStyle = 'rgba(216,246,255,.82)'; g.strokeStyle = '#3f5f86'; g.lineWidth = 2.6; g.fill(pElipse(0, 0, rx, ry)); g.stroke(pElipse(0, 0, rx, ry)); linea(g, [-l * rx * 0.8, 2, 0, 0, l * rx * 0.7, -3], 'rgba(63,95,134,.6)', 1.4); g.restore();
      }
      const [ax, ay] = enRuta(68, p.vel * 4 + 2, t);
      tubo(g, [x, y, (x + ax) / 2, (y + ay) / 2, ax * 1.06, ay * 1.06], '#4a2418', P.linea, 3.4);
      parte(g, p.id, `cuerpo~${col}`, x, y, 90, 90, (q) => bola(q, peludo(0, 0, 37, 34, 26, 2.6), col, P.linea, 0, 0, 37, { textura: (u) => { u.fillStyle = '#48220f'; u.fill(pBlando([-48, -14, 0, -3, 48, -14, 48, 0, 0, 12, -48, 0])); u.fill(pBlando([-48, 15, 0, 26, 48, 15, 48, 48, 0, 52, -48, 48])); } }));
      for (const l of [-1, 1]) tubo(g, [l * 16, 22, l * 27, 34 + sen(t * 8 + l) * 2, l * 21, 40 + sen(t * 8 + l) * 3], '#4a2418', P.linea, 4.4);
    },
    antenas(g, p) { for (const l of [-1, 1]) { const w = sen(p.t * 5 + l) * 2.5, x = l * 25 - p.dx * 6 + w, y = -50 - p.dy * 5 + (p.e === 'dolor' ? 12 : 0); tubo(g, [l * 9 + p.fx * 0.5, -26, l * 12, -48, x, y], '#4a2418', p.P.linea, 3); disco(g, x, y, 6.4, p.P.linea); disco(g, x - 1.5, y - 1.8, 2, '#ffcf6a'); } },
    cabeza(g, p) { cabeza(g, p, () => peludo(0, 0, 33, 31, 30, 2), 33, { textura: (u) => { u.fillStyle = '#48220f'; u.fill(pBlando([-40, -40, 40, -40, 34, -16, 16, -22, 0, -13, -16, -22, -34, -16])); } }); },
    rostro(g, p) {
      boca(g, p.fx * 1.15, 9 + p.fy, 12, p.ab * 0.85, p.P.linea, p.e);
      cara(g, p, 13.2, -4, 11.6, '#e8801a');
      parte(g, p.id, 'collar', p.fx * 0.3, 32, 74, 30, (q) => bola(q, peludo(0, 0, 25, 7, 20, 2.4), '#fff0c4', p.P.linea, 0, 0, 24, { sombra: '#e0a84a', brillo: 0, borde: 4 }));
    },
  },

  perla: {
    atras(g, p) {
      const { t, P, col } = p;
      for (let i = 0; i < 4; i++) { const [x, y] = enRuta(72 + i * 12, 4, t), r = 15 - i * 2.4; g.fillStyle = '#ff9fb0'; g.strokeStyle = P.linea; g.lineWidth = 2.4; const a = pElipse(x, y - r * 0.6, r * 0.75, r); g.stroke(a); g.fill(a); } // aleta
      colaLisa(g, 56, 112, 17, 5, col, P.linea, 5, t);
      torso(g, p, 46, 24, 23, '#62b7c4', '#f2fffb', t);
    },
    antenas(g, p) {
      const { t, P } = p;
      for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { // branquias
        const a = -0.72 + i * 0.6 + sen(t * 3 + i + l) * 0.08 - p.dy * 0.14 + (p.e === 'dolor' ? 0.4 : 0), x0 = l * 27, y0 = -8 + i * 9, x1 = l * (30 + cos(a) * 24), y1 = y0 + sen(a) * 27;
        tubo(g, [x0, y0, l * 46, y0 + sen(a) * 8 - 5, x1, y1], '#ff7f90', P.linea, 7);
        for (const [k, q] of [[1, 3.8], [0.72, 3]]) { disco(g, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - 3, q, '#ffc0c8'); }
      }
    },
    cabeza(g, p) { cabeza(g, p, () => pElipse(0, 0, 38, 30), 36, { sombra: '#62b7c4' }); },
    rostro(g, p) {
      for (const [x, y] of [[-6, -23], [2, -25], [10, -21]]) disco(g, x + p.fx * 0.4, y, 2.2, '#ff9fb0');
      boca(g, p.fx * 1.15, 5 + p.fy, 14, p.ab * 0.82, p.P.linea, p.e);
      cara(g, p, 18, -6, 9.8, '#b04fa0', { mejillas: 'rgba(255,90,130,.5)' });
    },
  },

  brasa: {
    atras(g, p) {
      const { t, P, col } = p, meneo = 6 + p.vel * 6;
      const [fx, fy] = enRuta(118, 6, t); llama(g, fx, fy - 4, 14, t, -Math.PI / 2 + sen(t * 3) * 0.15);
      const c = colaLisa(g, 54, 116, 18, 5, col, P.linea, 6, t);
      for (let i = 8; i < 28; i += 5) disco(g, c[3 * i], c[3 * i + 1] - c[3 * i + 2] * 0.15, c[3 * i + 2] * 0.3, '#ffd25a');
      torso(g, p, 46, 25, 24, '#b8341c', '#ffd25a', t);
    },
  cabeza(g, p) { cabeza(g, p, () => pBlando([-42, 4, -30, -20, -17, -31, 0, -22, 17, -31, 30, -20, 42, 4, 26, 26, 0, 31, -26, 26]), 36, { sombra: '#b8341c', textura: (u) => { u.fillStyle = alfa('#ffd25a', 0.85); u.fill(pElipse(0, 27, 26, 13)); disco(u, 0, -16, 4.6, '#ffd25a'); disco(u, -29, 0, 3, '#ffd25a'); disco(u, 29, 0, 3, '#ffd25a'); } }); },
    rostro(g, p) {
      boca(g, p.fx * 1.15, 6 + p.fy, 21, p.ab * 0.7, p.P.linea, p.e, { dientes: 4 });
      for (const l of [-1, 1]) disco(g, p.fx + l * 4, 1 + p.fy, 1.7, p.P.linea);
      cara(g, p, 16.5, -13, 10, '#ffc12a');
    },
  },

  tictac: {
    atras(g, p) {
      const { t, P, col } = p, [rx, ry] = enRuta(34, p.vel * 3, t), x = rx * 1.05, y = max(ry * 0.6, 0) + 30 - abs(rx) * 0.08, paso = sen(t * (8 + p.vel * 10)) * 4;
      for (const l of [-1, 1]) { tubo(g, [x + l * 13, y + 16, x + l * 15, y + 34 + paso * l], '#8b90ae', P.linea, 7); disco(g, x + l * 16, y + 35 + paso * l, 6.6, P.linea); disco(g, x + l * 16, y + 34.4 + paso * l, 4.4, '#aeb4d0'); }
      parte(g, p.id, `cuerpo~${col}`, x, y, 62, 62, (q) => bola(q, redondo(-25, -24, 50, 50, 14), sombra(col, 0.1), P.linea, 0, 0, 34, { sombra: '#8a4f10', textura: (u) => { for (const [a, b] of [[-18, -17], [18, -17], [-18, 19], [18, 19]]) { disco(u, a, b, 3.2, P.linea); disco(u, a - 0.7, b - 0.8, 1.6, '#fff0b8'); } u.fillStyle = '#146a72'; u.fill(redondo(-13, 6, 26, 17, 5)); disco(u, -6, 14, 3.4, '#8ffaff'); linea(u, [1, 11, 9, 11, 9, 18], '#8ffaff', 1.8); } }));
      for (const l of [-1, 1]) { const b = sen(t * 6 + l) * 4 + (p.e === 'feliz' ? -16 : 0) + y - 34; tubo(g, [x + l * 22, y - 8, x + l * 45, y, x + l * 41, 42 + b], '#8b90ae', P.linea, 5); disco(g, x + l * 41, 44 + b, 7, P.linea); disco(g, x + l * 41, 44 + b, 4.6, '#dfe4f8'); disco(g, x + l * 41, 47 + b, 2.4, P.linea); }
    },
    antenas(g, p) { // la llave de cuerda en lo alto, girando
      const k = abs(sen(p.t * (p.e === 'habilidad' ? 14 : 3.4))) * 0.75 + 0.25, y = -46;
      tubo(g, [p.fx * 0.4, -28, p.fx * 0.4, y], '#cfd6ee', p.P.linea, 5);
      for (const l of [-1, 1]) { const o = pElipse(p.fx * 0.4 + l * 10.5 * k, y - 5, 9 * k + 1, 9); g.strokeStyle = p.P.linea; g.lineWidth = 9; g.stroke(o); g.strokeStyle = '#ffd35a'; g.lineWidth = 4.4; g.stroke(o); }
    },
    cabeza(g, p) {
      for (const l of [-1, 1]) { disco(g, l * 36, 0, 9.4, p.P.linea); disco(g, l * 36, 0, 6.8, '#aeb4d0'); disco(g, l * 36 - 2, -2, 2, '#fff'); }
      cabeza(g, p, () => redondo(-35, -30, 70, 60, 19), 37, { sombra: '#96560f', textura: (u) => { for (const [a, b] of [[-27, -22], [27, -22], [-27, 22], [27, 22]]) { disco(u, a, b, 2.8, p.P.linea); disco(u, a - 0.6, b - 0.7, 1.4, '#fff0b8'); } } });
    },
    rostro(g, p) {
      parte(g, p.id, 'pantalla', p.fx * 0.7, -6 + p.fy * 0.6, 68, 34, (q) => { const m = redondo(-29, -13, 58, 27, 12); q.strokeStyle = p.P.linea; q.lineWidth = 6; q.stroke(m); q.fillStyle = '#0b3540'; q.fill(m); });
      const c = p.c, x = p.fx * 0.9, y = -5 + p.fy * 0.6, tono = p.e === 'furia' || p.e === 'habilidad' ? '#ff7a50' : '#63f4ff';
      for (const l of [-1, 1]) {
        const ex = x + l * 13.5;
        if (c === 'feliz') linea(g, [ex - 7, y + 3, ex, y - 5, ex + 7, y + 3], tono, 4);
        else if (c === 'dolor') linea(g, [ex - l * 6, y - 6, ex + l * 4, y, ex - l * 6, y + 6], '#ff6b7a', 3.6);
        else if (c === 'cerrado') linea(g, [ex - 7, y, ex + 7, y], tono, 3.2);
        else { halo(g, ex, y, 17, tono, 0.8); disco(g, ex + p.mx * 2.5, y + p.my * 2.5, 8.6, tono); disco(g, ex + p.mx * 4, y + p.my * 4, 4, '#08303c'); disco(g, ex + p.mx * 4 - 2.4, y + p.my * 4 - 2.6, 2.4, '#fff'); }
      }
      cejas(g, p, x, y, 10);
      const ab = p.ab, h = 6 + ab * 9, b = redondo(p.fx - 15, 13 + p.fy * 0.7, 30, h, 4);
      g.strokeStyle = p.P.linea; g.lineWidth = 4.6; g.stroke(b); g.fillStyle = '#eef1ff'; g.fill(b);
      for (let i = -2; i <= 2; i++) linea(g, [p.fx + i * 5.6, 13 + p.fy * 0.7, p.fx + i * 5.6, 13 + p.fy * 0.7 + h], p.P.linea, 1.5);
      linea(g, [p.fx - 15, 13 + p.fy * 0.7 + h / 2, p.fx + 15, 13 + p.fy * 0.7 + h / 2], p.P.linea, 1.5);
    },
  },

  nox: {
    atras(g, p) {
      const { t, P, col } = p, [x, y] = enRuta(30, p.vel * 3 + 2, t), bat = 1 - abs(sen(t * (4 + p.vel * 6))) * 0.16;
      for (const l of [-1, 1]) {
        g.save(); g.translate(x * 0.45, y * 0.45); g.scale(l * bat, 1); g.rotate(sen(t * 4) * 0.05);
        parte(g, p.id, `ala~${col}`, 36, -4, 82, 110, (q) => {
          bola(q, pBlando([-26, 8, 14, 14, 30, 34, 14, 52, -14, 40]), mezcla(col, '#20104a', 0.25), P.linea, 2, 30, 30, { brillo: 0 });
          bola(q, pBlando([-28, -2, -6, -40, 34, -50, 36, -16, 16, 12, -22, 14]), col, P.linea, 4, -18, 36, {});
          q.fillStyle = '#ffe98a'; q.beginPath(); q.arc(17, -22, 9, -0.2, Math.PI * 1.45); q.quadraticCurveTo(22, -13, 25, -24); q.fill();
          disco(q, 12, 32, 4.4, '#9ff4ff'); for (const [a, b] of [[26, -40], [4, -26], [24, -3], [2, 22]]) disco(q, a, b, 1.8, '#fff');
        });
        g.restore();
      }
      parte(g, p.id, `cuerpo~${col}`, x, y + 4, 52, 62, (q) => bola(q, pElipse(0, 0, 21, 26), mezcla(col, '#20104a', 0.3), P.linea, 0, 0, 24, { textura: (u) => { for (const b of [2, 13]) linea(u, [-22, b - 3, 0, b + 2, 22, b - 3], '#c9bcff', 2.6); } }));
    },
    antenas(g, p) {
      for (const l of [-1, 1]) {
        const w = sen(p.t * 4 + l) * 2.5, caida = p.e === 'dolor' ? 14 : 0, x = l * 30 - p.dx * 7 + w, y = -54 - p.dy * 5 + caida;
        tubo(g, [l * 8 + p.fx * 0.5, -28, l * 10, -52, x, y], '#c9bcff', p.P.linea, 3);
        g.save(); g.translate(x - l * 6, y + 5); g.rotate(l * -0.72); const pl = peludo(0, 0, 14, 5.4, 11, 2.6); g.strokeStyle = p.P.linea; g.lineWidth = 3.4; g.stroke(pl); g.fillStyle = '#c9bcff'; g.fill(pl); linea(g, [-13, 0, 13, 0], alfa(p.P.linea, 0.6), 1.6); g.restore();
      }
    },
    cabeza(g, p) { cabeza(g, p, () => pElipse(0, -1, 32, 30), 32); },
    rostro(g, p) {
      boca(g, p.fx * 1.15, 9 + p.fy, 10.5, p.ab * 0.75, p.P.linea, p.e);
      cara(g, p, 13, -6, 10.6, '#8a46e8');
      parte(g, p.id, 'collar', p.fx * 0.3, 26, 74, 30, (q) => bola(q, peludo(0, 0, 28, 9, 20, 3), '#ece4ff', p.P.linea, 0, 0, 24, { sombra: '#9a86d8', brillo: 0, borde: 4 }));
    },
  },
};
function peludo(x, y, rx, ry, n, pico) { const p = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * TAU, k = i % 2 ? pico : -pico * 0.4; p.push(x + cos(a) * (rx + k), y + sen(a) * (ry + k)); } return pBlando(p); }
function redondo(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }

const AYUDA = { capa, ruta: (p) => ponRuta(p.o, p.dx, p.dy, p.t, p.S), punto: enRuta };
// Caja de la capa trasera de cada uno: [distancia del centro por el cuerpo, medio lado]
const TRASERA = { bolo: [30, 76], hilda: [18, 80], zumbo: [36, 92], perla: [62, 100], brasa: [66, 104], tictac: [10, 90], nox: [22, 92] };
const CAJA_CARA = { hilda: [-60, -58, 120, 104], tictac: [-52, -36, 104, 80], otra: [-54, -36, 108, 84] };
// el aura se hornea pequeña y se estampa: un degradado nuevo cada cuadro, con la cabeza grande, costaba caro
const RESPLANDORES = new Map();
function resplandor(color, fuerza) {
  const clave = color + fuerza;
  let c = RESPLANDORES.get(clave);
  if (!c) {
    c = lienzo(64, 64);
    const q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0.3, alfa(color, fuerza)); r.addColorStop(1, alfa(color, 0)); q.fillStyle = r; q.fillRect(0, 0, 64, 64);
    RESPLANDORES.set(clave, c);
  }
  return c;
}
const AURA = { furia: ['#ffd23a', 96, 0.65], habilidad: [null, 80, 0.55] };
/** ¿Está ya la pintura? Los primos de Mordi necesitan también la suya. */
const listo = (id) => !!atlas(id) && (!HAY_PRIMO[id] || !!atlas('mordi'));
/** Estampa el títere con la cabeza en el origen de g (ya en unidades del títere). */
function muneco(g, id, t, p, k) {
  const img = atlas(id, PERSONAJES[id].color); // los píxeles de la ilustración; si aún no llegaron, el títere por código
  if (img && listo(id)) { p.color = PERSONAJES[id].color; pintaJuego(g, img, AYUDA, p, k); return; }
  const T = TITERE[id], { P, col, e } = p, vivo = p.vel > 0.5 ? 12 : 8;
  const yaw = Math.round(p.yaw * 2) / 2, vy = Math.round(p.dy), lean = yaw * 0.13, animo = e === 'dolor' || e === 'feliz' || e === 'furia' || e === 'habilidad' ? e : '';
  const q2 = ((t * vivo * 0.6) | 0) & 1, f3 = ((t * 6) | 0) % 3;
  // cuerpo, detrás
  if (id === 'mordi') {
    ponRuta(p.o, p.dx, p.dy, t, p.S);
    const meneo = 3 + p.vel * 5;
    for (let i = 4; i >= 0; i--) { const [x, y] = enRuta(92 + i * 10.5, meneo * 1.6, t); capa(g, k, `bolita${i}|${P.linea}`, -28, -28, 56, 56, x, y, (q) => cuenta(q, p, i)); }
    for (let i = 3; i >= 0; i--) {
      const [x, y] = enRuta([30, 48, 64, 79][i], meneo, t), f = (((t * (vivo - 2)) | 0) + i) & 3;
      capa(g, k, `anillo${i}|${col}|${f}`, -34, -34, 68, 74, x, y, (q) => anillo(q, p, i, sen((f * Math.PI) / 2) * 3));
    }
  } else {
    const n = Math.round(Math.atan2(p.colaY, p.colaX) / (TAU / 8)), a = n * (TAU / 8), ux = cos(a), uy = sen(a), [d, m] = TRASERA[id];
    const cx = Math.round(ux * d), cy = Math.round(uy * d);
    capa(g, k, `atras|${id}|${col}|${(n + 8) % 8}|${q2}`, -m, -m, m * 2, m * 2, cx, cy, (q) => {
      q.translate(-cx, -cy);
      const s = { ...p, t: (q2 * Math.PI + 0.8) / 7, o: NADA, dx: -ux, dy: -uy, vel: 0.3 };
      ponRuta(NADA, s.dx, s.dy, s.t, 1); T.atras(q, s);
    });
  }
  // cabeza con antenas
  const fx = yaw * 6.5, fy = vy * 4.5, base = { ...p, yaw, fx, fy, dx: yaw / 1.5, dy: vy };
  capa(g, k, `cabeza|${id}|${col}|${yaw}|${vy}|${f3}|${animo}|${p.jaula ? 1 : 0}`, -78, -94, 156, 146, 0, 0, (q) => {
    const s = { ...base, t: f3 / 3 };
    q.rotate(lean); T.antenas?.(q, s); T.cabeza(q, s);
  });
  // cara: ojos, boca y lo que va por encima
  const c = caraDe(e, t), ab = Math.round(p.ab * 4) / 4, gx = entre(Math.round(p.mx * 1.4), -1, 1), gy = entre(Math.round(p.my * 1.4), -1, 1), sudor = e === 'dolor' ? ((t * 5) | 0) % 3 : 0;
  capa(g, k, `cara|${id}|${P.linea}|${yaw}|${vy}|${gx}|${gy}|${e}|${c}|${ab}|${sudor}`, ...(CAJA_CARA[id] || CAJA_CARA.otra), 0, 0, (q) => {
    const s = { ...base, t: sudor / 4.8, c, ab, mx: gx * 0.75, my: gy * 0.75 };
    q.rotate(lean); T.rostro(q, s);
  });
}
function cuenta(g, p, i) {
  const r = 7.4 - i * 1.05;
  if (i === 0) halo(g, 0, 0, r * 3.4, '#ffd95a', 0.55);
  disco(g, 0, 0, r + 1.9, p.P.linea); disco(g, 0, 0, r, '#ffc936'); disco(g, -r * 0.25, -r * 0.3, r * 0.48, '#fff3a8');
}
function anillo(g, p, i, paso) {
  const { P, col } = p, r = [27, 23.5, 20, 16.5][i];
  for (const l of [-1, 1]) { g.fillStyle = sombra(col, 0.16); g.strokeStyle = P.linea; g.lineWidth = 2.6; const pie = pElipse(l * r * 0.55, r * 0.9 + l * paso, r * 0.22, r * 0.3, -l * 0.3); g.stroke(pie); g.fill(pie); }
  parte(g, p.id, `cuerpo~${col}`, 0, 0, 62, 62, (q) => bola(q, pCirculo(0, 0, 26), col, P.linea, 0, 0, 26, { textura: (u) => { u.fillStyle = alfa('#ffe0e4', 0.6); u.fill(pElipse(0, 25, 24, 13)); u.strokeStyle = alfa(P.linea, 0.22); u.lineWidth = 2; u.beginPath(); u.arc(0, 4, 22, 0.45, 2.7); u.stroke(); disco(u, 13, -9, 3, '#ffe0e4'); disco(u, 18, 2, 1.8, '#ffe0e4'); } }), 0, r / 26);
}
function pose(id, t, o, ang, mx, my, col, S) {
  const P = PERSONAJES[id], e = o.estado || 'reposo', dx = cos(ang), dy = sen(ang), yaw = entre(dx * 1.5, -1, 1), c0 = o.cola?.[0], hay = c0 && hyp(c0.x, c0.y) > 3;
  return { id, t, e, o, P, col, S, dx, dy, yaw, fx: yaw * 6.5, fy: dy * 4.5, mx, my, ab: APERTURA(e, t), c: caraDe(e, t), colaX: hay ? c0.x : -dx, colaY: hay ? c0.y : -dy, vel: o.vel ?? (e === 'muerde' ? 0.7 : 0.25), jaula: false };
}
const CALIDOS = { mordi: 1, zumbo: 1, brasa: 1, tictac: 1 }; // los fríos no se tiñen de rojo (quedaban grises): solo se encienden
const tinte = (P, e, t, id) => (e === 'furia' ? (CALIDOS[id] ? mezcla(P.color, ((t * 9) | 0) % 2 ? '#ff2f5e' : '#ff6a3a', ((t * 9) | 0) % 2 ? 0.32 : 0.14) : mezcla(P.color, '#ffffff', ((t * 9) | 0) % 2 ? 0.2 : 0)) : e === 'dolor' && ((t * 14) | 0) % 2 ? mezcla(P.color, '#ffffff', 0.55) : P.color);

/** Unidades del títere → píxeles para un personaje de `tam`. */
const ESC = (tam) => tam / 62;
/** Boca de cada uno en unidades del títere: [y del labio, medio ancho] */
const BOCAS = { mordi: [6, 23.5], bolo: [10, 13.5], hilda: [14, 12], zumbo: [9, 12], perla: [5, 14], brasa: [6, 21], tictac: [13, 14], nox: [9, 10.5] };
/** Dónde quedan las partes del personaje (relativo a x,y, en px): para el equipo y los efectos. */
export function anclas(tam, ang = 0, id = 'mordi') {
  const S = ESC(tam), dx = cos(ang), dy = sen(ang), yaw = entre(dx * 1.5, -1, 1);
  if (atlas(id)) { const a = anclasPintadas(id, dx); return { boca: { x: a.boca[0] * S, y: a.boca[1] * S, w: a.boca[2] * S }, cuello: { x: a.cuello[0] * S, y: a.cuello[1] * S }, lomo: { x: -dx * 56 * S, y: -dy * 56 * S }, cabeza: { x: 0, y: a.cabeza * S }, costado: { x: (dx > 0 ? -1 : 1) * a.costado * S, y: 4 * S }, inclina: yaw * 0.1, radio: 34 * S, pintado: true }; }
  const [by, bw] = BOCAS[id] || BOCAS.mordi;
  return { boca: { x: yaw * 7.5 * S, y: (by + dy * 4.5) * S, w: bw * S }, cuello: { x: yaw * 2 * S, y: 37 * S }, lomo: { x: -dx * 50 * S, y: -dy * 50 * S }, cabeza: { x: yaw * 3 * S, y: -34 * S }, costado: { x: (yaw > 0 ? -48 : 48) * S, y: 4 * S }, inclina: yaw * 0.13, radio: 34 * S };
}

/**
 * Personaje en juego. x,y centro de la cabeza; tam ≈ diámetro (la cabeza mide ~1,1·tam; el cuerpo va detrás).
 * o: {id:'mordi', ang:rad (rumbo), estado:'reposo'|'muerde'|'furia'|'dolor'|'feliz'|'habilidad',
 *     mira:{x,y} (punto en pantalla) | rad, vel:0..1, cola:[{x,y}] relativos al centro (rastro), sombra:false}
 */
export function personaje(g, x, y, tam, t, o = NADA) {
  const id = TITERE[o.id] ? o.id : 'mordi', P = PERSONAJES[id], S = ESC(max(10, tam));
  const ang = o.ang || 0, e = o.estado || 'reposo';
  let mx = cos(ang) * 0.8, my = sen(ang) * 0.8;
  if (typeof o.mira === 'number') { mx = cos(o.mira); my = sen(o.mira); }
  else if (o.mira) { const dx = o.mira.x - x, dy = o.mira.y - y, d = hyp(dx, dy) || 1; mx = dx / d; my = dy / d; }
  const crece = e === 'habilidad' ? 1.12 : 1, m = g.getTransform(), dens = hyp(m.a, m.b) || 1;
  const k = Math.max(0.25, Math.round(S * crece * dens * 16) / 16), u = k / dens; // tamaño exacto en píxeles: se estampa sin reescalar
  g.save(); g.translate(x, y); g.scale(u, u);
  const A = AURA[e];
  if (atlas(id)) { // pintado: sombra y aura con relleno, no con estampas
    if (o.sombra !== false) { g.fillStyle = 'rgba(20,4,30,.26)'; g.beginPath(); g.ellipse(-cos(ang) * 10 + 4, -sen(ang) * 10 + 12, 46, 40, 0, 0, TAU); g.fill(); }
    if (A) g.drawImage(resplandor((e === 'furia' && id !== 'mordi' ? null : A[0]) || P.claro, A[2]), -A[1], -A[1], A[1] * 2, A[1] * 2);
    if (e === 'dolor') g.translate(sen(t * 40) * 2.5, 0);
    else g.translate(0, e === 'feliz' ? -abs(sen(t * 9)) * 5 : sen(t * (e === 'muerde' ? 9 : 2.6)) * 1.2);
  } else {
    if (o.sombra !== false) capa(g, k, 'sombra', -54, -50, 108, 100, -cos(ang) * 12 + 5, -sen(ang) * 12 + 9, (q) => sombraSuave(q, 0, 0, 52, 48, 0.32));
    if (A) { const color = A[0] || P.claro; capa(g, k, `aura|${color}`, -A[1], -A[1], A[1] * 2, A[1] * 2, 0, 0, (q) => halo(q, 0, 0, A[1], color, A[2])); }
    // vida sin reescalar: la cabeza sube, baja y tiembla
    if (e === 'dolor') g.translate(sen(t * 60) * 3, 0);
    else g.translate(0, e === 'feliz' ? -abs(sen(t * 9)) * 5 : e === 'muerde' ? sen(t * 26) * 1.8 : sen(t * 2.6) * 1.2);
  }
  muneco(g, id, t, pose(id, t, o, ang, mx, my, atlas(id) ? P.color : tinte(P, e, t, id), S), k);
  g.restore();
}

// ---------- retrato de frente ----------
// El mismo títere, con el cuerpo enroscado hacia un lado. [escala, x, y, rumbo, rastro]
const POSE = {
  mordi: [0.62, -8, 16, 2.2, [[34, -4], [52, -24], [46, -48]]], bolo: [0.7, -3, 13, 2.0, [[14, -20]]], hilda: [0.68, -2, 9, 1.8, [[7, -26]]], zumbo: [0.66, -3, 12, 2.05, [[18, -24]]],
  perla: [0.66, -7, 9, 2.3, [[30, 6], [50, -14]]], brasa: [0.6, -10, 10, 2.4, [[34, 8], [58, -14], [52, -44]]], tictac: [0.68, 0, 6, 1.6, [[6, -16]]], nox: [0.64, 0, 11, 1.62, [[2, 30]]],
};
const RASTRO = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
function pintaRetrato(g, id, t, o) {
  const [sv, xv, yv, ang, ruta] = POSE[HAY_PRIMO[id] && listo(id) ? 'mordi' : id], [s, x, y] = atlas(id) ? encuadre(id) : [sv, xv, yv], e = o.estado || 'reposo', P = PERSONAJES[id];
  const cola = ruta.map((q, i) => { RASTRO[i].x = q[0] + sen(t * 2 + i) * 2 * i; RASTRO[i].y = q[1]; return RASTRO[i]; });
  const m = g.getTransform(), dens = hyp(m.a, m.b) || 1, kk = Math.max(0.25, Math.round(s * dens * 16) / 16), u = kk / dens;
  g.save(); g.translate(x, y); g.scale(u, u);
  g.translate(0, sen(t * 2.6) * 1.2);
  const p = pose(id, t, { estado: e, cola, vel: 0.15 }, ang, o.mx ?? sen(t * 0.7) * 0.45, o.my ?? 0.12, tinte(P, e, t, id), 1);
  p.retrato = true; p.yaw = 0; p.dx = 0; p.dy = 0; p.jaula = dens * s > 1.7; // jaula solo cuando se ve grande
  muneco(g, id, t, p, kk);
  g.restore();
}
/** Retrato de frente para menús. tam = lado de la caja. o: {id, estado, mx, my, fondo:true, sombra} */
// Un retrato dibujado una sola vez en su propio lienzo se repinta cuando llega la pintura.
const pendientes = [];
function repintaAlLlegar(g, id, tam, pinta) {
  const m = g.getTransform(), lado = tam * Math.hypot(m.a, m.b) * 1.6;
  if (g.canvas.width > lado || g.canvas.height > lado || pendientes.length > 40) return;
  pendientes.push({ g, m, id, pinta });
}
alCargar((llego) => {
  for (let i = pendientes.length - 1; i >= 0; i--) {
    const q = pendientes[i]; if ((llego !== `pj_${q.id}` && !(HAY_PRIMO[q.id] && llego === 'pj_mordi')) || !listo(q.id)) continue;
    pendientes.splice(i, 1);
    q.g.save(); q.g.setTransform(1, 0, 0, 1, 0, 0); q.g.clearRect(0, 0, q.g.canvas.width, q.g.canvas.height); q.g.setTransform(q.m); q.pinta(); q.g.restore();
  }
});
export function retrato(g, x, y, tam, t, o = NADA) {
  const id = TITERE[o.id] ? o.id : 'mordi', P = PERSONAJES[id], col = { color: P.color, claro: P.claro };
  if (!listo(id)) repintaAlLlegar(g, id, tam, () => { const c = { color: P.color, claro: P.claro }; Object.assign(P, col); retrato(g, x, y, tam, t, o); Object.assign(P, c); });
  g.save(); g.translate(x, y); g.scale(tam / 100, tam / 100);
  if (o.fondo) {
    const s = sprite('retfondo' + id + Math.round(tam), tam, tam, (q) => {
      q.scale(tam / 100, tam / 100);
      pieza(q, pCirculo(0, 0, 47), { color: P.fondo, contorno: TINTA, grosor: 2.5, d: 9, textura: (u) => { u.fillStyle = alfa(P.claro, 0.11); for (let i = 0; i < 12; i += 2) { u.beginPath(); u.moveTo(0, 8); u.arc(0, 8, 80, (i / 12) * TAU, ((i + 1) / 12) * TAU); u.fill(); } } });
    });
    g.drawImage(s.c, -50, -50, 100, 100); g.scale(0.86, 0.86);
  }
  if (o.sombra !== false) sombraSuave(g, 2, 42, 34, 8, 0.4);
  if (o.estado === 'feliz') g.translate(0, -abs(sen(t * 6)) * 6);
  pintaRetrato(g, id, t, o);
  g.restore();
}

/** Silueta de personaje bloqueado: la pintura si está; si no, el propio títere en sombra con los ojos asomando. */
export function silueta(g, x, y, tam, t, o = NADA) {
  const id = TITERE[o.id] ? o.id : 'mordi', P = PERSONAJES[id];
  const pintada = imagen(`silueta_${id}`);
  if (!listo(id)) repintaAlLlegar(g, id, tam, () => silueta(g, x, y, tam, t, o));
  halo(g, x, y, tam * 0.62, mezcla(P.color, '#ffffff', 0.45), 0.7); // la despega de fondos oscuros
  const img = atlas(id);
  if (img && listo(id)) {
    const [s, ex, ey] = encuadre(id), m = g.getTransform(), dens = Math.hypot(m.a, m.b) || 1, u = s * tam / 100, k = Math.max(0.25, Math.round(u * dens * 16) / 16);
    g.save(); g.translate(x + (ex * tam) / 100, y + (ey * tam) / 100); g.scale(k / dens, k / dens);
    pintaSilueta(g, img, AYUDA, id, k, mezcla(P.color, '#ffffff', 0.55)); g.restore(); return;
  }
  if (pintada) { cabe(g, pintada, x, y, tam, tam); return; }
  const L = Math.round(tam), s = sprite(`sil|${id}|${L}`, L, L, (q) => {
    q.save(); q.scale(L / 100, L / 100); pintaRetrato(q, id, 1.3, NADA); q.restore();
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(30,10,40,.84)'; q.fillRect(-L / 2, -L / 2, L, L);
  });
  g.drawImage(s.c, x - L / 2, y - L / 2, L, L);
  const [k, px, py] = POSE[id], u = tam / 100;
  if ((t % 4) > 0.18) for (const l of [-1, 1]) { const ex = x + (px + l * 13 * k) * u, ey = y + (py - 7 * k) * u; halo(g, ex, ey, tam * 0.09, P.claro, 0.8); g.fillStyle = '#fff'; g.fill(pElipse(ex, ey, tam * 0.028, tam * 0.04)); }
}
