// Materiales y sombreado de Tragatierra. Luz siempre desde arriba a la izquierda.
// Sin acceso al DOM al importar: los lienzos se crean al dibujar por primera vez.
export const TAU = Math.PI * 2;
export const TINTA = '#1d0926';

// ---------- color ----------
const memoRGB = new Map();
export function rgb(c) {
  let v = memoRGB.get(c);
  if (!v) {
    if (c[0] === '#') {
      const h = c.length === 4 ? c.replace(/\w/g, '$&$&') : c;
      v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    } else v = c.match(/[\d.]+/g).slice(0, 3).map(Number);
    memoRGB.set(c, v);
  }
  return v;
}
export function mezcla(a, b, k) {
  const x = rgb(a), y = rgb(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
export const alfa = (c, a) => `rgba(${rgb(c).join(',')},${a})`;
/** Sombra: se enfría hacia ciruela, nunca gris. Luz: se calienta hacia crema. */
export const sombra = (c, k = 0.34) => mezcla(c, '#2a0b52', k);
export const luz = (c, k = 0.38) => mezcla(c, '#fff6d8', k);

// ---------- azar fijo ----------
export function hash(a, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function semilla(n) { let i = 0; return () => hash(n, ++i, 77); }

// ---------- lienzos y caché de sprites ----------
let ESCALA = 0;
const cache = new Map();
let pixeles = 0;
const MAX_PIXELES = 7e6; // ~28 MB
export const estadisticas = { creados: 0, vaciados: 0, get pixeles() { return pixeles; }, get sprites() { return cache.size; } };
export function escala() { return ESCALA || Math.min(2, globalThis.devicePixelRatio || 1); }
/** Fija la densidad (el motor la baja si va lento). Vacía la caché. */
export function configura({ escala: e } = {}) { if (e && e !== ESCALA) { ESCALA = e; vaciar(); } }
export const hay = (clave) => cache.has(clave);
export function vaciar() { cache.clear(); pixeles = 0; }
export function lienzo(w, h) {
  w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
  if (typeof document === 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}
/** Sprite cacheado de w x h px CSS; `pintar(q)` recibe el origen en el centro. */
export function sprite(clave, w, h, pintar) {
  let s = cache.get(clave);
  if (s) return s;
  const e = escala(), c = lienzo(w * e, h * e), q = c.getContext('2d');
  q.scale(e, e); q.translate(w / 2, h / 2); q.lineJoin = 'round'; q.lineCap = 'round';
  pintar(q);
  s = { c, w, h };
  pixeles += c.width * c.height;
  if (pixeles > MAX_PIXELES) { // fuera la mitad más antigua
    for (const [k, v] of cache) { cache.delete(k); pixeles -= v.c.width * v.c.height; if (pixeles < MAX_PIXELES / 2) break; }
    estadisticas.vaciados++;
  }
  cache.set(clave, s); estadisticas.creados++;
  return s;
}
export function estampa(g, s, x, y) {
  const m = g.getTransform(); // sin giro y a la densidad de la caché: se estampa en píxeles enteros, que cuesta una décima parte
  if (m.b === 0 && m.c === 0 && m.a === escala() && m.d === m.a) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.c, Math.round(m.e + (x - s.w / 2) * m.a), Math.round(m.f + (y - s.h / 2) * m.a)); g.setTransform(m); }
  else g.drawImage(s.c, x - s.w / 2, y - s.h / 2, s.w, s.h);
}
export function estampaGirada(g, s, x, y, ang, sx = 1, sy = sx) {
  g.save(); g.translate(x, y); if (ang) g.rotate(ang); if (sx !== 1 || sy !== 1) g.scale(sx, sy);
  g.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h); g.restore();
}

// ---------- trazados ----------
/** Apunta en el trazo su caja [x0,y0,x1,y1], para poder sombrearlo con volumen. */
function caja(p, x0, y0, x1, y1) { const c = p.caja; if (!c) p.caja = [x0, y0, x1, y1]; else { c[0] = Math.min(c[0], x0); c[1] = Math.min(c[1], y0); c[2] = Math.max(c[2], x1); c[3] = Math.max(c[3], y1); } }
function cajaPuntos(p, pts) { for (let i = 0; i < pts.length; i += 2) caja(p, pts[i], pts[i + 1], pts[i], pts[i + 1]); }
/** Path2D que recuerda su caja, para dibujarlo a mano y que `volumen` pueda sombrearlo. */
export function trazo() {
  const p = new Path2D(), envuelve = (n, puntos) => { const f = p[n].bind(p); p[n] = (...v) => { puntos(v); f(...v); }; };
  for (const n of ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo']) envuelve(n, (v) => cajaPuntos(p, v));
  for (const n of ['rect', 'roundRect']) envuelve(n, ([x, y, w, h]) => caja(p, x, y, x + w, y + h));
  return p;
}
export function pCirculo(x, y, r, p = new Path2D()) { caja(p, x - r, y - r, x + r, y + r); p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); return p; }
export function pElipse(x, y, rx, ry, a = 0, p = new Path2D()) { const R = a ? Math.max(rx, ry) : 0; caja(p, x - (R || rx), y - (R || ry), x + (R || rx), y + (R || ry)); p.moveTo(x + Math.cos(a) * rx, y + Math.sin(a) * rx); p.ellipse(x, y, rx, ry, a, 0, TAU); return p; }
export function pPoli(pts, p = new Path2D()) {
  cajaPuntos(p, pts);
  for (let i = 0; i < pts.length; i += 2) p[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]);
  p.closePath(); return p;
}
/** Curva cerrada y suave que pasa por los puntos medios del polígono. */
export function pBlando(pts, p = new Path2D()) {
  cajaPuntos(p, pts);
  const n = pts.length / 2;
  const mx = (i) => (pts[2 * (i % n)] + pts[2 * ((i + 1) % n)]) / 2, my = (i) => (pts[2 * (i % n) + 1] + pts[2 * ((i + 1) % n) + 1]) / 2;
  p.moveTo(mx(n - 1), my(n - 1));
  for (let i = 0; i < n; i++) p.quadraticCurveTo(pts[2 * i], pts[2 * i + 1], mx(i), my(i));
  p.closePath(); return p;
}
/** Simétrico respecto al eje de avance (x): se dan los puntos de la mitad de abajo, de morro a cola. */
export function simetrico(mitad) {
  const out = mitad.slice();
  for (let i = mitad.length - 2; i >= 0; i -= 2) if (Math.abs(mitad[i + 1]) > 1e-3) out.push(mitad[i], -mitad[i + 1]);
  return out;
}
export function estrella(x, y, r, n = 5, k = 0.45, a = -Math.PI / 2, p = new Path2D()) {
  for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? r * k : r, an = a + (i * Math.PI) / n; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
  p.closePath(); return p;
}
export function girado(path, ang, x = 0, y = 0, sx = 1, sy = sx) {
  const p = new Path2D();
  p.addPath(path, new DOMMatrix().translate(x, y).rotate((ang * 180) / Math.PI).scale(sx, sy));
  return p;
}

// ---------- pieza sombreada ----------
/**
 * Volumen de dibujo animado: base, media luna de sombra abajo-derecha, luz arriba-izquierda,
 * luz de contorno (rebote) y línea gruesa de color. `d` es el relieve en px.
 * o: {color, d, contorno, grosor, rim, brillo, textura(q)}
 */
export function pieza(g, path, o = {}) {
  const color = o.color || '#ff4fa8', d = o.d ?? 4, linea = o.contorno ?? mezcla(color, TINTA, 0.78), gr = o.grosor ?? 2;
  if (gr > 0) { g.lineJoin = 'round'; g.strokeStyle = linea; g.lineWidth = gr * 2; g.stroke(path); }
  g.save(); g.clip(path);
  g.fillStyle = o.sombra || sombra(color); g.fill(path);
  g.translate(-d * 0.75, -d); g.fillStyle = color; g.fill(path);
  if (o.brillo !== 0) {
    g.translate(-d * 1.1, -d * 1.5); g.globalAlpha = o.brillo ?? 0.55; g.fillStyle = o.claro || luz(color, 0.3);
    g.fill(path); g.globalAlpha = 1;
    g.translate(d * 0.75, d * 1.05); g.fillStyle = color; g.fill(path);
    g.translate(d * 0.35, d * 0.45);
  }
  g.translate(d * 0.75, d);
  if (o.textura) o.textura(g);
  if (o.rim !== 0) { // hilo de luz de rebote en el borde inferior derecho
    g.translate(-d * 0.22, -d * 0.28); g.strokeStyle = o.rim || luz(color, 0.55); g.globalAlpha = 0.6;
    g.lineWidth = Math.max(0.8, d * 0.24); g.stroke(path); g.globalAlpha = 1;
  }
  g.restore();
  if (gr > 0 && o.borde !== 0) { g.strokeStyle = linea; g.lineWidth = Math.max(0.8, gr * 0.55); g.stroke(path); }
}
/** Destello de esmalte: dos manchas blancas arriba a la izquierda. */
export function destello(g, x, y, r, a = 0.8) {
  g.fillStyle = `rgba(255,255,255,${a})`;
  g.beginPath(); g.ellipse(x, y, r, r * 0.55, -0.7, 0, TAU); g.fill();
  g.beginPath(); g.arc(x - r * 0.75, y + r * 1.15, r * 0.28, 0, TAU); g.fill();
}
export function disco(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
export function linea(g, pts, color, ancho) {
  g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); for (let i = 0; i < pts.length; i += 2) g[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]); g.stroke();
}
export function sombraSuave(g, x, y, rx, ry, a = 0.35) {
  // cacheada: un degradado radial nuevo por sombra y fotograma cuesta más que estamparlo
  const s = sprite('sombra' + a, 64, 64, (q) => {
    const gr = q.createRadialGradient(0, 0, 0, 0, 0, 32);
    gr.addColorStop(0, `rgba(16,0,28,${a})`); gr.addColorStop(0.6, `rgba(16,0,28,${a * 0.6})`); gr.addColorStop(1, 'rgba(16,0,28,0)');
    q.fillStyle = gr; q.beginPath(); q.arc(0, 0, 32, 0, TAU); q.fill();
  });
  g.drawImage(s.c, x - rx, y - ry, rx * 2, ry * 2);
}
/** Halo de luz (cacheado): barato para faroles, gemas y auras. */
export function halo(g, x, y, r, color, a = 1) {
  const s = sprite('halo' + color, 64, 64, (q) => {
    const gr = q.createRadialGradient(0, 0, 0, 0, 0, 32);
    gr.addColorStop(0, alfa(color, 0.85)); gr.addColorStop(0.35, alfa(color, 0.35)); gr.addColorStop(1, alfa(color, 0));
    q.fillStyle = gr; q.fillRect(-32, -32, 64, 64);
  });
  const v = g.globalAlpha; g.globalAlpha = v * a; g.drawImage(s.c, x - r, y - r, r * 2, r * 2); g.globalAlpha = v;
}

// ---------- texturas ----------
export function motas(q, x, y, w, h, n, color, r0, r1, rnd) {
  q.fillStyle = color;
  for (let i = 0; i < n; i++) { const r = r0 + rnd() * (r1 - r0); q.beginPath(); q.ellipse(x + rnd() * w, y + rnd() * h, r, r * (0.5 + rnd() * 0.4), rnd() * 3, 0, TAU); q.fill(); }
}
function grieta(q, x, y, l, rnd) {
  q.beginPath(); q.moveTo(x, y);
  let a = rnd() * TAU;
  for (let i = 0; i < 3; i++) { a += (rnd() - 0.5) * 1.4; x += (Math.cos(a) * l) / 3; y += (Math.sin(a) * l) / 3; q.lineTo(x, y); }
  q.stroke();
}

// ---------- superficies de interfaz ----------
export const MATERIALES = {
  piedra: { color: '#6d4a78', borde: '#1d0926', texto: '#fff4e0' },
  arenisca: { color: '#e3a45e', borde: '#4a1c22', texto: '#3a1020' },
  cristal: { color: '#3fc6e0', borde: '#10204f', texto: '#06183d' },
  madera: { color: '#a8622f', borde: '#341208', texto: '#ffeccc' },
  metal: { color: '#8ea0c4', borde: '#19203d', texto: '#111836' },
  oro: { color: '#ffc23d', borde: '#5a2606', texto: '#4a1a04' },
  gema: { color: '#35d977', borde: '#06402c', texto: '#04301f' },
  magenta: { color: '#ff4fa8', borde: '#4a0a3a', texto: '#fff' },
  apagada: { color: '#4b3d5c', borde: '#1d0926', texto: '#c9b8d8' },
};
function cortado(w, h, r, j, rnd) { // contorno de pieza tallada, con esquinas irregulares
  const x = -w / 2, y = -h / 2, p = new Path2D(), k = () => r * (0.75 + rnd() * 0.5), d = () => (rnd() - 0.5) * j;
  const a = k(), b = k(), c = k(), e = k();
  p.moveTo(x + a, y);
  p.lineTo(x + w * 0.5, y + d()); p.lineTo(x + w - b, y); p.quadraticCurveTo(x + w, y, x + w, y + b);
  p.lineTo(x + w + d(), y + h * 0.55); p.lineTo(x + w, y + h - c); p.quadraticCurveTo(x + w, y + h, x + w - c, y + h);
  p.lineTo(x + w * 0.45, y + h + d()); p.lineTo(x + e, y + h); p.quadraticCurveTo(x, y + h, x, y + h - e);
  p.lineTo(x + d(), y + h * 0.45); p.lineTo(x, y + a); p.quadraticCurveTo(x, y, x + a, y);
  p.closePath(); return p;
}
function pintaSuperficie(q, material, w, h, o) {
  const m = MATERIALES[material] || MATERIALES.piedra, color = o.color || m.color, rnd = semilla(o.semilla ?? Math.round(w * 7 + h * 13));
  const r = Math.min(o.radio ?? 16, h / 2, w / 2), grueso = o.grueso ?? Math.min(6, Math.max(3, h * 0.11)), pulsado = o.pulsado ? grueso * 0.65 : 0;
  const hh = h - grueso - 6, ww = w - 6;
  const forma = cortado(ww, hh, r, material === 'metal' || material === 'oro' ? 0 : 3, rnd);
  q.translate(0, -grueso / 2);
  // sombra proyectada y canto
  q.fillStyle = 'rgba(14,0,24,.35)'; q.save(); q.translate(2, grueso + 2.5); q.fill(forma); q.restore();
  q.save(); q.translate(0, grueso); q.lineWidth = 5; q.strokeStyle = m.borde; q.stroke(forma); q.fillStyle = sombra(color, 0.55); q.fill(forma); q.restore();
  q.translate(0, pulsado);
  pieza(q, forma, {
    color, contorno: m.borde, grosor: 2.5, d: Math.min(5, hh * 0.1), brillo: 0.75,
    textura: (t) => {
      const x = -ww / 2, y = -hh / 2, n = (ww * hh) / 340;
      if (material === 'piedra' || material === 'arenisca' || material === 'apagada') {
        motas(t, x, y, ww, hh, n * 1.6, alfa(sombra(color, 0.5), 0.3), 0.8, 2.6, rnd);
        motas(t, x, y, ww, hh, n, alfa(luz(color), 0.28), 0.6, 1.8, rnd);
        t.strokeStyle = alfa(sombra(color, 0.6), 0.4); t.lineWidth = 1.2;
        for (let i = 0; i < 1 + n / 14; i++) grieta(t, x + (rnd() < 0.5 ? 0 : ww), y + rnd() * hh, 14 + rnd() * 16, rnd);
      } else if (material === 'madera') {
        for (let i = 0; i < hh / 7; i++) {
          const yy = y + i * 7 + rnd() * 4; t.strokeStyle = alfa(i % 2 ? sombra(color, 0.55) : luz(color, 0.4), 0.45); t.lineWidth = 1 + rnd() * 1.6;
          t.beginPath(); t.moveTo(x, yy); t.bezierCurveTo(x + ww * 0.3, yy - 4 * rnd(), x + ww * 0.65, yy + 5 * rnd(), x + ww, yy - 1); t.stroke();
        }
        t.strokeStyle = alfa(sombra(color, 0.6), 0.5); t.lineWidth = 1.5; t.beginPath(); t.ellipse(x + ww * (0.2 + rnd() * 0.6), y + hh * 0.7, 8, 3.5, 0, 0, TAU); t.stroke();
      } else if (material === 'metal' || material === 'oro') {
        t.fillStyle = 'rgba(255,255,255,.3)';
        for (const [a, b] of [[0.14, 0.1], [0.3, 0.04], [0.74, 0.16]]) { t.beginPath(); t.moveTo(x + ww * a + hh * 0.5, y); t.lineTo(x + ww * (a + b) + hh * 0.5, y); t.lineTo(x + ww * (a + b), y + hh); t.lineTo(x + ww * a, y + hh); t.fill(); }
      } else { // cristal, gema, magenta: facetas
        t.fillStyle = 'rgba(255,255,255,.2)';
        t.beginPath(); t.moveTo(x, y); t.lineTo(x + ww * 0.55, y); t.lineTo(x + ww * 0.3, y + hh * 0.42); t.lineTo(x, y + hh * 0.55); t.fill();
        t.fillStyle = alfa(sombra(color, 0.5), 0.28);
        t.beginPath(); t.moveTo(x + ww, y + hh); t.lineTo(x + ww * 0.42, y + hh); t.lineTo(x + ww * 0.72, y + hh * 0.6); t.lineTo(x + ww, y + hh * 0.3); t.fill();
      }
    },
  });
  const x = -ww / 2, y = -hh / 2;
  q.strokeStyle = 'rgba(255,255,255,.45)'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(x + r, y + 3.5); q.lineTo(x + Math.min(ww - r, ww * 0.6), y + 3.5); q.stroke();
  if (material === 'metal' || material === 'oro' || material === 'madera') {
    const c = material === 'madera' ? '#c9b08a' : luz(color, 0.2);
    if (hh >= 40) for (const [a, b] of [[x + 9, y + 9], [x + ww - 9, y + 9], [x + 9, y + hh - 9], [x + ww - 9, y + hh - 9]]) pieza(q, pCirculo(a, b, 3.2), { color: c, d: 1.2, grosor: 1, rim: 0 });
  }
}
/** Superficie tallada como sprite: x,y es la esquina superior izquierda. material: clave de MATERIALES.
 *  o: {radio, color, pulsado, semilla, grueso}. El contenido va centrado en (x+w/2, y+h/2 - 3 + (pulsado?3:0)). */
export function superficie(g, material, x, y, w, h, o = {}) {
  const s = sprite(`sup|${material}|${w}|${h}|${o.radio}|${o.color}|${o.pulsado ? 1 : 0}|${o.semilla}`, w, h, (q) => pintaSuperficie(q, material, w, h, o));
  g.drawImage(s.c, x, y, w, h);
}
export const piedra = (g, x, y, w, h, o) => superficie(g, 'piedra', x, y, w, h, o);
export const cristal = (g, x, y, w, h, o) => superficie(g, 'cristal', x, y, w, h, o);
export const madera = (g, x, y, w, h, o) => superficie(g, 'madera', x, y, w, h, o);
export const metal = (g, x, y, w, h, o) => superficie(g, 'metal', x, y, w, h, o);
/** Imagen data: de una superficie, para fondos CSS de la interfaz HTML. */
export function fondoCSS(material, w, h, o = {}) {
  const c = lienzo(w * escala(), h * escala()), q = c.getContext('2d');
  q.scale(escala(), escala());
  superficie(q, material, 0, 0, w, h, o);
  return c.toDataURL();
}
/** Barra de progreso: canal hundido y relleno de gema. v: 0..1 */
export function barra(g, x, y, w, h, v, color = '#35d977', o = {}) {
  g.save();
  const r = h / 2;
  g.beginPath(); g.roundRect(x - 2.5, y - 2.5, w + 5, h + 5, r + 2.5); g.fillStyle = o.borde || TINTA; g.fill();
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = o.fondo || '#3b1f4a'; g.fill();
  g.clip();
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, w, h * 0.3);
  const a = Math.max(0, Math.min(1, v)) * w;
  if (a > 0) {
    g.fillStyle = color; g.beginPath(); g.roundRect(x - h, y, a + h, h, r); g.fill();
    g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x, y + h * 0.16, Math.max(0, a - r), h * 0.2);
    g.fillStyle = 'rgba(30,0,60,.25)'; g.fillRect(x, y + h * 0.7, a, h * 0.3);
  }
  g.restore();
}

let grano = null;
/** Acabado de pintura sobre un lienzo ya dibujado: luz suave desde arriba a la izquierda, grano y contorno ciruela seguido. */
export function acabadoPintado(c, grosor) {
  const w = c.width, h = c.height, q = c.getContext('2d');
  if (!grano) {
    grano = lienzo(96, 96); const u = grano.getContext('2d'), d = u.createImageData(96, 96);
    let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s & 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 127 ? 255 : 40; d.data[i + 3] = Math.abs(v - 128) * 0.28; }
    u.putImageData(d, 0, 0);
  }
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop';
  const gr = q.createLinearGradient(w * 0.25, h * 0.2, w * 0.75, h * 0.82); gr.addColorStop(0, 'rgba(255,240,200,.3)'); gr.addColorStop(0.45, 'rgba(255,240,200,0)'); gr.addColorStop(1, 'rgba(60,14,70,.34)');
  q.fillStyle = gr; q.fillRect(0, 0, w, h);
  q.fillStyle = q.createPattern(grano, 'repeat'); q.fillRect(0, 0, w, h);
  const s = lienzo(w, h), u = s.getContext('2d', { willReadFrequently: true }); u.drawImage(c, 0, 0);
  const d = u.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) { p[i] = 42; p[i + 1] = 12; p[i + 2] = 48; p[i + 3] = p[i + 3] > 170 ? 255 : 0; } // los halos no llevan línea
  u.putImageData(d, 0, 0);
  q.globalCompositeOperation = 'destination-over';
  for (let i = 0; i < 12; i++) q.drawImage(s, Math.cos((i / 12) * TAU) * grosor, Math.sin((i / 12) * TAU) * grosor);
  q.restore();
}
