// Marionetas: cada personaje es su propia pintura cortada en piezas (tools/recortar-personajes.py, TITERE).
// El torso y la cara quedan siempre delante; las extremidades lejanas van detrás y solo una o dos cercanas delante.
// Las piezas pintadas por separado que lleguen de Gemini sustituyen a estas sin tocar este archivo: mismo
// nombre, misma articulación. Todos comparten el mismo compás de excavación. Solo se mueve el dibujo.
import { TAU, TINTA, disco, linea } from './materiales.js';
import { hornea, pon, tenir, parpado, cejas } from './pintados.js';

const sen = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, PI = Math.PI;
const entre = (v, a, b) => (v < a ? a : v > b ? b : v);
const suave = (u) => u * u * (3 - 2 * u);
const frac = (v) => v - Math.floor(v);

// ---------- el compás: 15 cuadros (medio segundo a 30) ----------
// atrás (4) · golpe con estirón (3) · aplastado con terrones (2) · recuperación (6)
/** t en segundos. d: cuánto se adelanta el dibujo; s: estirón a lo largo del rumbo; k: tramo; u: avance dentro del tramo. */
export function golpe(t, paso = 0.5) {
  const f = frac(t / paso) * 15;
  if (f < 4) { const u = suave(min(1, f / 2.5)); return { k: 0, u, f, d: -9 * u, s: 1 - 0.07 * u }; }
  if (f < 7) { const u = min(1, (f - 4) / 1.5); return { k: 1, u, f, d: -9 + 25 * u, s: 1 + 0.16 * u }; }
  if (f < 9) return { k: 2, u: (f - 7) / 2, f, d: 13, s: 0.84 };
  const u = suave((f - 9) / 6); return { k: 3, u, f, d: 13 * (1 - u), s: 0.93 + 0.07 * u };
}
/** Mezcla los valores de los cuatro tramos [atrás, golpe, aplastado, recogida] siguiendo el compás. */
function segun(b, v) {
  if (b.k === 0) return v[3] + (v[0] - v[3]) * b.u;
  if (b.k === 1) return v[0] + (v[1] - v[0]) * b.u;
  if (b.k === 2) return v[2];
  return v[2] + (v[3] - v[2]) * b.u;
}

// ---------- contra la roca, chispas y terrones ----------
/** Ciclo del rebote (3 golpes por segundo): embiste, sale despedido y vuelve. */
export function rebote(t) {
  const h = frac(t * 3.2), d = h < 0.16 ? (h / 0.16) * 10 : -17 * (1 - (h - 0.16) / 0.84) ** 1.4 + (h < 0.55 ? sen(t * 70) * 2.5 : 0);
  return { d, duele: h > 0.12 && h < 0.72, chispa: h > 0.1 && h < 0.52 ? (h - 0.1) / 0.42 : -1 };
}
/** Estallido en el punto de contacto (x,y), con rumbo (ux,uy); v de 0 a 1. */
export function chispazo(g, x, y, ux, uy, v) {
  if (v < 0) return;
  const r = 9 + v * 9, a0 = Math.atan2(uy, ux);
  g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
  if (v < 0.6) {
    g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.2, rr = i % 2 ? r * 0.42 : r * (i % 4 ? 0.85 : 1.25); g[i ? 'lineTo' : 'moveTo'](cos(a) * rr, sen(a) * rr); }
    g.closePath(); g.lineWidth = 4; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = '#ffe14a'; g.fill(); disco(g, 0, 0, r * 0.32, '#ffffff');
  }
  for (const s of [-1.9, -1.15, 1.15, 1.9]) {
    const a = a0 + s, d0 = r + v * 26, d1 = d0 + 13 * (1 - v);
    linea(g, [cos(a) * d0, sen(a) * d0, cos(a) * d1, sen(a) * d1], TINTA, 6); linea(g, [cos(a) * d0, sen(a) * d0, cos(a) * d1, sen(a) * d1], '#fff6b0', 3);
  }
  g.restore();
}
/** Terrones que salen despedidos hacia atrás desde (x,y); v de 0 a 1. */
export function terrones(g, x, y, ux, uy, v) {
  if (v < 0 || v > 1) return;
  const px0 = -uy, py0 = ux; // a los lados del rumbo
  for (const [lado, atras, r] of [[1, 20, 7.5], [-1, 26, 6.5], [1.7, 44, 4.5], [-1.6, 40, 5], [0.6, 56, 3.6]]) {
    const l = lado * (14 + v * 26), a = atras * v, caida = 26 * v * v, px = x + px0 * l - ux * a, py = y + py0 * l - uy * a + caida, rr = r * (1 - v * 0.45), g0 = v * 5 + atras;
    g.fillStyle = r > 4.8 ? '#8a5634' : '#d39a5c'; g.strokeStyle = TINTA; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < 5; i++) { const an = g0 + (i / 5) * TAU, q = rr * (i % 2 ? 0.7 : 1.15); g[i ? 'lineTo' : 'moveTo'](px + cos(an) * q, py + sen(an) * q); }
    g.closePath(); g.stroke(); g.fill();
  }
}

// ---------- marionetas ----------
// angulo(a, i): giro de la pieza respecto a como está pintada. a: {modo, b (compás), t, fase de paso, G, rumbo local}
// Brazos y patas de dos piezas apuntan a un rumbo absoluto (0 = hacia delante, positivo hacia abajo).
const andar = (a, desfase) => sen(a.paso * TAU + desfase);
const MARIONETAS = {
  bolo: {
    lejos: [['muslo', 'muslo', 34, -6], ['pierna', 'pierna', 34, -6], ['brazo', 'brazo', 40, -8], ['antebrazo', 'antebrazo', 40, -8]], // copias sombreadas, detrás
    talla: { muslo: 1.2, pierna: 1.2, brazo: 1.1, antebrazo: 1.12 }, cabeza: true, inclina: (dy) => 0.5 + (dy > 0 ? dy * 0.8 : dy * 0.5), escala: 1.04,
    angulo(a, q) {
      const { modo, b, t, lejos } = a, r = a.rumbo;
      if (q.papel === 'brazo' || q.papel === 'antebrazo') {
        const i = q.papel === 'brazo' ? 0 : 1;
        if (modo === 'cava') return r + segun(b, i ? [-1.9, 0.05, 1.1, 2.5] : [-0.9, 0.25, 0.9, 1.9]) + (lejos ? -0.45 : 0) - a.th;
        if (modo === 'anda') return (i ? 0.1 : 0.9) + andar(a, lejos ? PI : 0) * 0.65 - a.th * 0.4;
        if (modo === 'embiste') return (i ? -0.2 : 0.3) + andar(a, lejos ? 1 : 0) * 0.4;
        if (modo === 'golpe') return (i ? -0.4 : 0.9) + sen(t * 34 + (lejos ? 2 : 0)) * 0.3;
        if (modo === 'feliz') return (i ? -1.7 : -1.1) + sen(t * 14 + (lejos ? PI : 0)) * 0.5;
        return (i ? 0.2 : 1.0) + sen(t * 2.4 + (lejos ? 2 : 0)) * 0.12 - (lejos ? 0 : a.G * (i ? 1.7 : 1.3)); // en casa: se rasca el cuerno
      }
      const i = q.papel === 'muslo' ? 0 : 1, base = i ? 1.75 : 2.4;
      if (modo === 'cava') return base + segun(b, i ? [0.9, -0.1, 0.2, 0.6] : [-0.55, 0.55, 0.35, -0.1]) * (lejos ? 0.7 : 1) - a.th * 0.7;
      if (modo === 'anda' || modo === 'embiste') return base + andar(a, lejos ? 0 : PI) * 0.55 - a.th * 0.5;
      if (modo === 'golpe') return base - 0.4 + sen(t * 34) * 0.25;
      if (modo === 'feliz') return base - 0.2 + abs(sen(t * 7)) * 0.5 * (i ? 1 : -1);
      return (i ? 1.65 : 2.1) - a.th;
    },
  },
  hilda: {
    inclina: () => 0, escala: 1.0,
    angulo(a, q) {
      const izq = q.n[2] === 'i', i = +q.n[3], lado = izq ? 1 : -1, grupo = (i + (izq ? 0 : 1)) % 2, { modo, b, t } = a;
      let v;
      if (modo === 'cava') v = i < 2 ? segun(b, [0.55, -0.5, -0.3, 0.15]) * (i ? 0.8 : 1) : segun(b, grupo ? [0.35, -0.25, -0.1, 0.1] : [-0.25, 0.35, 0.2, -0.1]);
      else if (modo === 'anda' || modo === 'embiste') v = andar(a, grupo * PI + i * 0.5) * 0.3;
      else if (modo === 'golpe') v = sen(t * 34 + i * 2) * 0.22 + 0.2;
      else if (modo === 'feliz') v = i < 2 ? 0.35 + sen(t * 14 + i) * 0.3 : sen(t * 7 + grupo * PI) * 0.2;
      else v = sen(t * 2.4 + i) * 0.04 + (i === 0 ? a.G * (0.3 + sen(t * 15) * 0.22) : i === 2 && izq ? max(0, sen(t * 1.7)) * 0.2 : 0);
      return v * lado;
    },
  },
  zumbo: {
    inclina: (dy) => 0.12 + max(0, dy) * 0.3, escala: 1.0,
    angulo(a, q) {
      const { modo, b, t } = a, p = q.papel;
      if (p.startsWith('ala')) return sen(t * TAU * (modo === 'casa' ? 3.6 : 7.3)) * 0.5 * (p === 'ala' ? 1 : -1) - (modo === 'golpe' ? 0.4 : 0);
      if (p === 'brazoD' || p === 'brazoI') {
        const d = p === 'brazoD';
        if (modo === 'cava') return d ? segun(b, [-0.5, 1.25, 1.7, 0.4]) : segun(b, [1.1, -2.6, -2.9, -0.6]);
        if (modo === 'golpe') return (d ? -0.5 : 0.5) + sen(t * 34) * 0.3;
        if (modo === 'feliz') return sen(t * 14) * 0.6 * (d ? 1 : -1);
        return andar(a, d ? 0 : PI) * (modo === 'casa' ? 0.15 : 0.45) + (d && modo === 'casa' ? -a.G * 0.6 : 0);
      }
      const i = q.n === 'm_pieI' ? 0 : q.n === 'm_piePI' ? 1 : 2;
      if (modo === 'cava') return segun(b, [-0.5, 0.65, 0.35, -0.1]) * (i ? 1 : 0.7);
      return andar(a, i * 2.1) * (modo === 'casa' ? 0.14 : 0.4);
    },
  },
};
export const ESQUELETOS = MARIONETAS;

const EXPRESIONES = ['n', 'parp', 'feliz', 'dolor', 'furia'];
/** Estampas de las piezas a q píxeles por píxel de la pintura. */
export function hojaEsqueleto(img, d, id, q) {
  const E = MARIONETAS[id], H = { q, piezas: {}, caras: {}, blancas: new Map() };
  const de = (n) => { const r = d.partes[n]; return hornea(q, r[4], r[5], r[2], r[3], (g) => g.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3])); };
  for (const [n] of d.titere) H.piezas[n] = de(n);
  if (E.lejos) for (const [papel] of E.lejos) { // la pieza del otro lado: la misma, en sombra
    const [n] = d.titere.find((x) => x[5] === papel), r = d.partes[n];
    H.piezas[n + '~'] = hornea(q, r[4], r[5], r[2], r[3], (g) => { g.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]); tenir(g, 'rgba(22,12,60,.42)'); });
  }
  if (E.cabeza) { H.piezas.cuerno = de('r_cuerno'); H.piezas.m_torso = de('m_torso'); }
  // la cara: en la cabeza suelta (Bolo) o en el torso, con sus gestos
  const n = E.cabeza ? 'r_cabeza' : 'm_torso', r = d.partes[n];
  H.cara = (g) => (H.caras[g] ||= hornea(q, r[4], r[5], r[2], r[3], (o) => {
    o.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]);
    if (g === 'parp' || g === 'feliz' || g === 'dolor') d.ojos.forEach(([x, y, rx, ry, piel], i) => parpado(o, x, y, rx, ry, piel, d.linea, g === 'parp' ? 'cierra' : g, i ? -1 : 1));
    if (g === 'furia') { cejas(o, d.ojos, d.linea); tenir(o, 'rgba(255,80,30,.08)'); }
  }));
  for (const g of EXPRESIONES) H.cara(g);
  return H;
}
/** La misma estampa en blanco, para el destello del golpe (se hace una vez). */
function blanca(H, s) {
  let b = H.blancas.get(s);
  if (!b) { b = hornea(H.q, s.x, s.y, s.w, s.h, (g) => { pon(g, s); tenir(g, 'rgba(255,255,255,.82)'); }); H.blancas.set(s, b); }
  return b;
}

const CADENCIA = { cava: 0.5, furia: 0.4 };
/**
 * Pinta la marioneta. g en unidades del títere con el origen en su centro.
 * p: pose; m: memoria suavizada {dx,dy,s,vuelta,dolor}. Como mucho 14 drawImage.
 */
export function pintaEsqueleto(g, H, d, id, p, m) {
  const { t, e } = p, E = MARIONETAS[id], o = p.o;
  const modo = e === 'dolor' ? 'golpe' : e === 'habilidad' ? 'embiste' : e === 'muerde' || e === 'furia' ? 'cava' : e === 'feliz' ? 'feliz' : o.vel === 0 || (!o.cola && o.vel === undefined) ? 'casa' : 'anda';
  const casa = modo === 'casa', semilla = id.charCodeAt(0) * 0.37;
  const roca = o.choque && !casa && modo !== 'golpe' ? rebote(t) : null;
  const b = golpe(t, CADENCIA[e === 'furia' ? 'furia' : 'cava']), cava = modo === 'cava' && !roca;
  const lado = casa ? (sen(t * 0.55 + semilla) < 0 ? -1 : 1) : m.s < 0 ? -1 : 1, mira = d.mira || 1;
  const rumbo = casa ? 0 : Math.atan2(m.dy, abs(m.dx) + 1e-3);
  const vez = frac(t / 3.6 + semilla), G = casa && vez < 0.34 ? sen((vez / 0.34) * PI) : 0;
  const edad = t - m.dolor, blanco = modo === 'golpe' && edad >= 0 && edad < 0.07;
  const gesto = modo === 'golpe' || roca?.duele ? 'dolor' : e === 'feliz' ? 'feliz' : e === 'furia' ? 'furia' : (t % 3.4) > 3.24 ? 'parp' : 'n';
  // el torso se inclina hacia el rumbo y acompaña al golpe: se echa atrás y se vence hacia delante
  let th = casa ? 0 : modo === 'anda' || modo === 'cava' || modo === 'embiste' ? E.inclina(m.dy) : modo === 'golpe' ? -0.35 : 0;
  if (cava) th += segun(b, [-0.3, 0.28, 0.4, 0]);
  if (modo === 'embiste') th += 0.2;
  const vuelta = t - m.vuelta < 0.07 && t >= m.vuelta; // al cambiar de lado: estirón de dos cuadros, sin aplastarse
  g.save();
  if (roca) g.translate(m.dx * roca.d, m.dy * roca.d);
  else if (cava) { // todo el cuerpo viaja en el golpe y se estira a lo largo del rumbo
    const a = Math.atan2(m.dy, m.dx);
    g.translate(m.dx * b.d, m.dy * b.d); g.rotate(a); g.scale(b.s, 1 / Math.sqrt(b.s)); g.rotate(-a);
  } else if (modo === 'golpe') { const r = max(0, 1 - edad / 0.3); g.translate(-m.dx * 16 * r + sen(t * 40) * 2.5, -m.dy * 16 * r); }
  else if (modo === 'feliz') g.translate(0, -abs(sen(t * 7)) * 14);
  else if (casa) { const r = sen(t * 2.4); g.translate(0, r * 1.5 - (id === 'zumbo' ? G * 16 : 0)); g.scale(1 - r * 0.02, 1 + r * 0.025); }
  else { const paso = abs(sen(t * 2.2 * PI)); g.translate(0, -paso * 5); }
  if (id === 'zumbo' && !casa) g.translate(0, sen(t * TAU * 2.1) * 4);
  g.scale(lado * (vuelta ? 0.92 : 1), vuelta ? 1.12 : 1);
  g.scale(E.escala * d.escala * mira, E.escala * d.escala); // desde aquí, píxeles de la pintura mirando a +x
  const a = { modo: roca ? 'cava' : modo, b, t, G, rumbo, th, paso: t * (1.4 + min(1, p.vel)), lejos: false };
  const dibuja = (s) => pon(g, blanco ? blanca(H, s) : s);
  // cada pieza gira sobre su articulación; las hijas cuelgan de la punta movida de su madre
  const sitio = (q, giro, lejos) => {
    const [, padre, px, py, , , rest] = q, dos = q[5] === 'brazo' || q[5] === 'antebrazo' || q[5] === 'muslo' || q[5] === 'pierna';
    let x = px, y = py, ang = giro;
    if (dos) ang = giro - rest; // giro es el rumbo absoluto de la pieza, en el marco del torso
    if (padre >= 0) { const M = d.titere[padre], s = puesto[M[0] + (lejos ? '~' : '')]; const c = cos(s.ang), sn = sen(s.ang), rx = px - M[2], ry = py - M[3]; const k = E.talla?.[M[5]] ?? 1; x = s.x + (rx * c - ry * sn) * k; y = s.y + (rx * sn + ry * c) * k; }
    return { x, y, ang };
  };
  const puesto = {};
  const coloca = (q, lejos, dx, dy) => {
    a.lejos = lejos;
    const nombre = q[0] + (lejos ? '~' : ''), info = { n: q[0], papel: q[5] }, s = sitio(q, E.angulo(a, info), lejos);
    s.x += q[1] < 0 ? dx : 0; s.y += q[1] < 0 ? dy : 0; puesto[nombre] = s;
    const k = E.talla?.[q[5]] ?? 1;
    g.save(); g.translate(s.x, s.y); g.rotate(s.ang); g.scale(k, k); g.translate(-q[2], -q[3]); dibuja(H.piezas[nombre]); g.restore();
  };
  // el torso gira sobre su centro
  g.rotate(th);
  if (E.lejos) for (const [papel, , dx, dy] of E.lejos) coloca(d.titere.find((x) => x[5] === papel), true, dx, dy);
  for (const q of d.titere) if (q[4] < 0) coloca(q, false, 0, 0);
  if (E.cabeza) {
    dibuja(H.piezas.m_torso);
    const [nx, ny] = d.rig.cabeza, [hx, hy] = d.rig.cuerno;
    // la cabeza se echa atrás y embiste; la cara nunca queda boca abajo
    const cab = -th * 0.5 + (cava ? segun(b, [-0.25, 0.2, 0.32, 0]) : casa ? sen(t * 0.9) * 0.16 - G * 0.18 : modo === 'golpe' ? -0.3 : 0);
    const cx = cava ? segun(b, [-14, 16, 10, 0]) : 0;
    g.save(); g.translate(nx + cx, ny); g.rotate(cab); g.translate(-nx, -ny);
    dibuja(H.cara(gesto));
    // el cuerno apunta a donde cava (pintado mira casi hacia arriba)
    let cuerno = casa ? G * sen(t * 16) * 0.12 : modo === 'golpe' ? -0.3 : modo === 'feliz' ? sen(t * 14) * 0.25 : modo === 'anda' ? 0.5 : rumbo + 1.4 - th - cab;
    if (cava) cuerno += segun(b, [-0.9, 0.1, 0.35, -0.3]);
    g.translate(hx, hy); g.rotate(cuerno); g.scale(0.82, 0.82); g.translate(-hx, -hy); dibuja(H.piezas.cuerno);
    g.restore();
  } else dibuja(H.cara(gesto));
  for (const q of d.titere) if (q[4] > 0) coloca(q, false, 0, 0);
  g.restore();
  if (roca) chispazo(g, m.dx * 52, m.dy * 52 + 4, m.dx, m.dy, roca.chispa);
  else if (cava && b.f >= 7 && b.f < 13) terrones(g, m.dx * 48, m.dy * 48 + 8, m.dx, m.dy, (b.f - 7) / 6);
}
