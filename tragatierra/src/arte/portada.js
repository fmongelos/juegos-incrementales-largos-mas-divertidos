// Pantalla de título: la pintura, el logo "TRAGATIERRA" tallado por código y un poco de vida.
// Coste por cuadro: 1 imagen, 1 sprite de logo, 4 halos y ~30 discos.
import { TAU, TINTA, alfa, hash, sprite, estampa, lienzo, escala, halo, disco, pCirculo } from './materiales.js';
import { imagen, pintaFija, dibujaImagen } from './imagenes.js';

const AN = 756, AL = 1344; // medidas de la pintura; las posiciones de abajo van en sus píxeles
const FAROLES = [[301, 547, 46], [192, 626, 40]], CORAZON = [378, 1263];

// Letras propias: trazos gordos en una rejilla de 8 x 12.
const LETRAS = {
  T: [8, [[0, 0, 8, 0], [4, 0, 4, 12]]],
  R: [8, [[0, 12, 0, 0, 5, 0, 7.6, 1.6, 7.6, 4.6, 5, 6.2, 0, 6.2], [3.6, 6.4, 8, 12]]],
  A: [8, [[0, 12, 0, 5, 2.4, 0.6, 4, 0, 5.6, 0.6, 8, 5, 8, 12], [0, 7.6, 8, 7.6]]],
  G: [8, [[7.8, 1.6, 5.4, 0, 2.6, 0, 0, 3, 0, 9, 2.6, 12, 5.6, 12, 8, 10, 8, 6.8, 4.6, 6.8]]],
  I: [0.6, [[0.3, 0, 0.3, 12]]],
  E: [6.6, [[6.6, 0, 0, 0, 0, 12, 6.6, 12], [0, 6, 4.8, 6]]],
};
const GR = 3.5, HUECO = 4.6, RENGLONES = [['TRAGA', 1.08], ['TIERRA', 1]];
const ancho = (p) => [...p].reduce((s, l) => s + LETRAS[l][0], 0) + HUECO * (p.length - 1);
const U_ANCHO = Math.max(...RENGLONES.map(([p, k]) => (ancho(p) + GR + 3) * k)), U_ALTO = 40;

/** Todos los trazos del logo en unidades, con un leve baile de cada letra. */
function trazos(q, u, dy, color, grosor) {
  q.strokeStyle = color;
  let y = 0;
  RENGLONES.forEach(([palabra, k], r) => {
    let x = -ancho(palabra) / 2;
    [...palabra].forEach((l, i) => {
      const [w, lineas] = LETRAS[l];
      q.save();
      q.translate((x + w / 2) * k * u, (y + 6 * k + Math.sin(i * 2.3 + r) * 0.5 + dy) * u);
      q.rotate((hash(i, r + 7) - 0.5) * 0.09); q.scale(k * u, k * u); q.translate(-w / 2, -6);
      q.lineWidth = grosor; q.beginPath();
      for (const s of lineas) { q.moveTo(s[0], s[1]); for (let j = 2; j < s.length; j += 2) q.lineTo(s[j], s[j + 1]); }
      q.stroke(); q.restore();
      x += w + HUECO;
    });
    y += 12 * k + 6.4;
  });
}
function mordisco(u) { // esquina superior derecha de la última A
  const x = (ancho('TIERRA') / 2 - 0.2) * u, y = (12 * 1.08 + 6.4 + 1.2) * u;
  return [[x + 1.2 * u, y - 0.4 * u, 4.2 * u], [x - 2.6 * u, y - 2.8 * u, 2.6 * u], [x + 2 * u, y + 3.8 * u, 2.3 * u]];
}
function logo(an, mordido) {
  const u = an / U_ANCHO, W = an + 12, H = U_ALTO * u + 12, e = escala();
  return sprite(`logo|${Math.round(an)}|${mordido ? 1 : 0}`, W, H, (q) => {
    const capa = () => { const c = lienzo(W * e, H * e), x = c.getContext('2d'); x.scale(e, e); x.translate(W / 2, 6 + 3 * u); x.lineJoin = x.lineCap = 'round'; return [c, x]; };
    const [c, g] = capa();
    for (let i = 3; i >= 0; i--) trazos(g, u, i * 0.55, TINTA, GR + 2);       // contorno y canto
    for (let i = 3; i >= 1; i--) trazos(g, u, i * 0.55, '#6b3419', GR + 0.3); // canto de arcilla
    const [cara, f] = capa();
    trazos(f, u, 0, '#fff', GR);
    f.globalCompositeOperation = 'source-atop';
    const gr = f.createLinearGradient(0, -3 * u, 0, 35 * u);
    for (const [p, col] of [[0, '#fff0b8'], [0.2, '#ffc862'], [0.4, '#d9823a'], [0.5, '#ffe6a0'], [0.68, '#f5a94a'], [1, '#b4602c']]) gr.addColorStop(p, col);
    f.fillStyle = gr; f.fillRect(-W / 2, -6 - 3 * u, W, H);
    f.strokeStyle = 'rgba(120,52,20,.45)'; f.lineWidth = 0.45 * u; // vetas de estrato
    for (const y of [4.2, 8.6, 23.6, 28]) { f.beginPath(); for (let x = -U_ANCHO / 2; x <= U_ANCHO / 2; x += 3) f.lineTo(x * u, (y + Math.sin(x * 0.45 + y) * 0.7) * u); f.stroke(); }
    for (let i = 0; i < 90; i++) disco(f, (hash(i, 31) - 0.5) * an, (hash(i, 32) * 34 - 1) * u, (0.18 + hash(i, 33) * 0.34) * u, i % 3 ? 'rgba(110,46,18,.5)' : 'rgba(255,240,190,.75)');
    trazos(f, u, -GR * 0.3, 'rgba(255,250,215,.3)', 0.6);                     // filo de luz
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cara, 0, 0); g.setTransform(e, 0, 0, e, (W / 2) * e, (6 + 3 * u) * e);
    if (mordido) {
      const m = mordisco(u);
      g.globalCompositeOperation = 'source-atop'; g.strokeStyle = TINTA; g.lineWidth = 1.5 * u;
      for (const [x, y, r] of m) g.stroke(pCirculo(x, y, r));
      g.globalCompositeOperation = 'destination-out';
      for (const [x, y, r] of m) g.fill(pCirculo(x, y, r));
    }
    q.drawImage(c, -W / 2, -H / 2, W, H);
  });
}
/** Logo centrado en (cx,cy) con `an` px de ancho (alto = an * 0,6). t: segundos desde que se abrió. */
export function logoTragatierra(g, cx, cy, an, t = 9) {
  const mordido = t > 0.85, s = logo(Math.round(an), mordido), u = an / U_ANCHO;
  const k = Math.min(1, t / 0.6), cae = k < 1 ? -(1 - k * k) * 46 : -Math.sin(Math.min(1, (t - 0.6) / 0.25) * Math.PI) * 6 * (t < 0.85 ? 1 : 0);
  const v = g.globalAlpha; g.globalAlpha = v * Math.min(1, t / 0.25);
  estampa(g, s, cx, cy + cae); g.globalAlpha = v;
  if (mordido && t < 1.6) { // migas del mordisco
    const [[mx, my]] = mordisco(u), a = t - 0.85, oy = cy - s.h / 2 + 6 + 3 * u;
    for (let i = 0; i < 9; i++) disco(g, cx + mx + (hash(i, 41) - 0.3) * an * 0.3 * a, oy + my - (hash(i, 42) * 90 - 20) * a + 240 * a * a, (0.5 + hash(i, 43) * 0.7) * u * (1 - a / 0.75), i % 2 ? '#d9823a' : '#8a4a24');
  }
}
let corazonDe = null, corazonCapa = null;
function corazonRecortado(img) { // el corazón pintado, con borde difuso, para que lata
  if (corazonDe === img) return corazonCapa;
  const k = (img.naturalWidth || img.width) / AN, L = 170, c = lienzo(L * k, L * k), q = c.getContext('2d');
  q.drawImage(img, (CORAZON[0] - L / 2) * k, (CORAZON[1] - L / 2) * k, L * k, L * k, 0, 0, c.width, c.height);
  q.globalCompositeOperation = 'destination-in';
  const gr = q.createRadialGradient(c.width / 2, c.height / 2, c.width * 0.3, c.width / 2, c.height / 2, c.width * 0.48);
  gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, c.width, c.height);
  corazonDe = img; return (corazonCapa = c);
}
/** Pantalla de título completa en w x h. t: segundos desde que se abrió. Devuelve dónde quedó el logo y un sitio para el botón. */
export function pantallaTitulo(g, w, h, t = 0) {
  if (w > h * 1.15 && imagen('arte_presentacion')) { // pantalla apaisada: la ilustración de presentación
    dibujaImagen(g, 'arte_presentacion', 0, 0, w, h, {});
    const an = Math.min(w * 0.42, h * 0.8, 420), cy = an * 0.34 + 12;
    logoTragatierra(g, w * 0.27, cy, an, t);
    return { logo: { x: w * 0.27 - an / 2, y: cy - an * 0.3, w: an, h: an * 0.6 }, boton: { cx: w / 2, cy: h * 0.82 } };
  }
  const img = imagen('portada'), k = Math.max(w / AN, h / AL), ox = (w - AN * k) / 2, oy = (h - AL * k) / 2;
  const P = (x, y) => [ox + x * k, oy + y * k];
  if (img) {
    pintaFija(g, img, ox, oy, AN * k, AL * k, w, h, escala());
    for (let i = 0; i < 2; i++) { const [x, y, r] = FAROLES[i], [px, py] = P(x, y); halo(g, px, py, r * k * (1.5 + 0.18 * Math.sin(t * 2.6 + i * 2)), '#ffd766', 0.4 + 0.2 * Math.sin(t * 5.3 + i)); }
    const f = (t % 1.5) / 1.5, late = Math.max(0, Math.sin(f * TAU * 2.6)) * (f < 0.4 ? 1 : 0); // bum-bum... pausa
    const [hx, hy] = P(...CORAZON);
    halo(g, hx, hy, (130 + 45 * late) * k, '#ff8a7a', 0.22 + 0.35 * late);
    if (late > 0.02) { const L = 170 * k * (1 + 0.07 * late); g.drawImage(corazonRecortado(img), hx - L / 2, hy - L / 2, L, L); }
  } else { g.fillStyle = '#25122a'; g.fillRect(0, 0, w, h); }
  const v = g.globalAlpha;
  for (let i = 0; i < 22; i++) { // polvo que cae y luciérnagas
    const y = (hash(i, 52) * h * 0.75 + t * (6 + hash(i, 53) * 12)) % (h * 0.75), x = hash(i, 51) * w + Math.sin(t * 0.7 + i) * 9;
    g.globalAlpha = v * (0.18 + 0.3 * Math.abs(Math.sin(t * 1.3 + i))) * Math.min(1, y / 40, (h * 0.75 - y) / 60);
    disco(g, x, y, 0.8 + hash(i, 54) * 1.3, i % 5 ? '#e9c9a0' : '#ffe58a');
  }
  g.globalAlpha = v;
  const an = Math.min(w * 0.9, h * 0.46, 420), cy = Math.max(h * 0.17, an * 0.3 + 18);
  halo(g, w / 2, cy, an * 0.62, '#ffb45a', 0.18 * Math.min(1, t));
  logoTragatierra(g, w / 2, cy, an, t);
  return { logo: { x: (w - an) / 2, y: cy - an * 0.3, w: an, h: an * 0.6 }, boton: { cx: w / 2, cy: h * 0.82 } };
}
