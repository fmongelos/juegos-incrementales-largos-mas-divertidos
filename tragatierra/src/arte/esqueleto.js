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
// angulo(a, q): a = {modo, b (compás), t, paso, G (gesto en casa), lejos, rumbo}; q = {n, papel}.
// Los papeles de "abs" devuelven el rumbo de la pieza (0 = hacia delante, positivo hacia abajo); el resto, un giro
// respecto a como está pintada. Coordenadas "fig": píxeles de la figura en la lámina (atlas = (fig - centro)*1,35).
const andar = (a, desfase) => sen(a.paso * TAU + desfase);
const fig = (c, x, y) => [(x - c[0]) * 1.35, (y - c[1]) * 1.35];
const BOLO_C = [122, 205];
/** Movimiento común de los que no son Bolo ni Hilda. q: {n, papel, rest (ángulo pintado), en (rumbo ↔ pintura)}. */
function comun(a, q) {
  const { modo, b, t, id } = a, p = q.papel;
  if (p.startsWith('ala')) { // baten; las de la polilla, grandes, más despacio
    const polilla = id === 'nox', f = polilla ? 2.6 : 7.3;
    return sen(t * TAU * (modo === 'casa' ? f * 0.45 : f)) * (polilla ? 0.26 : 0.5) * (p === 'ala' ? 1 : -1) - (modo === 'golpe' ? 0.3 : 0);
  }
  if (p === 'brazoD' || p === 'brazoI') {
    const d = p === 'brazoD', s = d ? 1 : -1; // d: el de abajo (avanzando a la derecha); el otro, arriba
    if (modo === 'cava') return s * segun(d ? b : golpe(t + a.medio, a.medio * 2), [1.5, 0.35, 0.05, 0.9]);
    if (modo === 'golpe') return s * 1.9 + sen(t * 34) * 0.3;
    if (modo === 'feliz') return s * (1.2 + sen(t * 14) * 0.6);
    if (modo === 'casa') return q.en(q.rest) + (sen(t * 2.4) * 0.12 + (d ? a.G * 0.6 : 0)) * s; // como en la pintura
    return s * (0.7 + andar(a, d ? 0 : PI) * 0.4);
  }
  if (p === 'cola') return sen(t * (modo === 'casa' ? 2.4 : 11)) * (modo === 'casa' ? 0.1 : 0.22) + (modo === 'cava' ? segun(b, [0.2, -0.25, -0.1, 0]) : 0);
  const i = q.n.charCodeAt(q.n.length - 1) % 5; // patas: cada una a su compás
  if (modo === 'cava') return segun(b, [-0.55, 0.6, 0.35, -0.1]) * (i % 2 ? 1 : -0.75);
  if (modo === 'golpe') return sen(t * 34 + i * 2) * 0.3;
  return andar(a, i * 2.1) * (modo === 'casa' ? 0.1 : 0.45);
}
const MARIONETAS = {
  // escarabajo visto de costado: todo el cuerpo gira con el rumbo, el cuerno apunta a donde cava
  bolo: {
    costado: true, escala: 1.0, ajuste: fig(BOLO_C, 80, 180),
    anclas: { brazo: fig(BOLO_C, 112, 212), muslo: fig(BOLO_C, 4, 236) },
    lejos: { muslo: [62, -4], brazo: [30, -34] }, // la otra pata y el otro brazo: la misma pieza en sombra
    talla: { muslo: 1.45, pierna: 1.45, brazo: 1.3, antebrazo: 1.35 }, abs: ['brazo', 'antebrazo', 'muslo', 'pierna'],
    angulo(a, q) {
      const { modo, t, lejos } = a, b = lejos ? golpe(t + a.medio, a.medio * 2) : a.b;
      if (q.papel === 'brazo' || q.papel === 'antebrazo') { // palean por delante de la cabeza
        const i = q.papel === 'brazo' ? 0 : 1;
        if (modo === 'cava') return segun(b, i ? [-1.15, -0.2, 0.55, 1.0] : [-0.15, 0.3, 1.0, 1.35]);
        if (modo === 'anda') return (i ? 0.05 : 0.8) + andar(a, lejos ? PI : 0) * 0.6;
        if (modo === 'embiste') return (i ? -0.25 : 0.1) + andar(a, lejos ? 1.5 : 0) * 0.3;
        if (modo === 'golpe') return (i ? 0.1 : 1.3) + sen(t * 34 + (lejos ? 2 : 0)) * 0.3;
        if (modo === 'feliz') return (i ? -1.3 : -0.5) + sen(t * 14 + (lejos ? PI : 0)) * 0.5;
        return (i ? 0.1 : 1.1) + sen(t * 2.4 + (lejos ? 2 : 0)) * 0.12 - (lejos ? 0 : a.G * (i ? 1.2 : 1.1));
      }
      const i = q.papel === 'muslo' ? 0 : 1; // empujan por detrás
      if (modo === 'cava') return segun(a.b, i ? [1.0, 2.5, 2.35, 1.6] : [1.9, 3.0, 2.8, 2.3]) + (lejos ? -0.25 : 0);
      if (modo === 'anda' || modo === 'embiste') return (i ? 1.9 : 2.4) + andar(a, lejos ? 0 : PI) * 0.6;
      if (modo === 'golpe') return (i ? 1.2 : 2.0) + sen(t * 34) * 0.25;
      if (modo === 'feliz') return (i ? 1.7 : 2.2) + abs(sen(t * 7)) * 0.5 * (i ? 1 : -1);
      return i ? 1.6 : 2.2;
    },
  },
  // araña: el cuerpo (con sus ocho patas) gira para ir en cabeza; la cabeza va aparte y nunca queda boca abajo
  hilda: {
    escala: 0.94, guia: { centro: fig([170, 150], 168, 210), cabeza: fig([170, 150], 166, 100), eje: -PI / 2, cuello: 138, tope: 0.5, giro: [-9, 9] },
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
  // abeja: vuela con la cabeza por delante, el abdomen detrás y los dos brazos paleando
  zumbo: {
    escala: 0.98, talla: { brazoD: 1.7, brazoI: 1.7, pata: 1.25 }, abs: ['brazoD', 'brazoI'], angulo: comun,
    guia: { centro: fig([112, 165], 140, 232), cabeza: fig([112, 165], 100, 108), eje: -1.24, cuello: 150, tope: 0.6, giro: [0.1, 2.3],
      brazos: { brazoD: [0, 62], brazoI: [0, -62] } }, // hombros: [delante, al lado] del centro de la cabeza, ocultos bajo ella
  },
  // ajolote: la cabeza con sus branquias por delante, cuerpo y cola detrás
  perla: {
    escala: 0.92, talla: { brazoD: 1.7, brazoI: 1.7, pata: 1.2 }, abs: ['brazoD', 'brazoI'], angulo: comun,
    guia: { centro: fig([118, 140], 118, 205), cabeza: fig([118, 140], 118, 92), eje: -PI / 2, cuello: 135, tope: 0.55, giro: [-9, 9],
      brazos: { brazoD: [10, 74], brazoI: [10, -74] } },
  },
  // salamandra: pintada ya de costado; gira entera hacia el rumbo, como Bolo
  brasa: {
    escala: 0.98, talla: { pata: 1.15 }, angulo: comun,
    guia: { entero: true, centro: fig([190, 165], 160, 180), cabeza: fig([190, 165], 230, 135), eje: 0, giro: [-9, 9] },
  },
  // robot: la caja con su ojo manda; las piernas van detrás
  tictac: {
    escala: 0.92, talla: { brazoD: 1.5, brazoI: 1.5, pata: 1.1 }, abs: ['brazoD', 'brazoI'], angulo: comun,
    guia: { centro: fig([137, 145], 137, 200), cabeza: fig([137, 145], 141, 110), eje: -PI / 2, cuello: 112, tope: 0.45, giro: [-9, 9],
      brazos: { brazoD: [6, 78], brazoI: [6, -78] } },
  },
  // polilla: cabeza por delante, las grandes alas detrás
  nox: {
    escala: 0.94, talla: { pata: 1.25 }, angulo: comun,
    guia: { centro: fig([137, 150], 137, 205), cabeza: fig([137, 150], 137, 128), eje: -PI / 2, cuello: 78, tope: 0.55, giro: [-9, 9] },
  },
};
export const ESQUELETOS = MARIONETAS;

const EXPRESIONES = ['n', 'parp', 'feliz', 'dolor', 'furia'];
/** Estampas de las piezas a q píxeles por píxel de la pintura. */
export function hojaEsqueleto(img, d, id, q) {
  const E = MARIONETAS[id], H = { q, piezas: {}, caras: {}, blancas: new Map() };
  const de = (n) => { const r = d.partes[n]; return hornea(q, r[4], r[5], r[2], r[3], (g) => g.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3])); };
  for (const [n] of d.titere) H.piezas[n] = de(n);
  for (const papel of Object.keys(E.lejos ?? {})) for (const [n, , , , , p] of d.titere) { // la pieza del otro lado: la misma, en sombra
    if (p !== papel && !(papel === 'brazo' && p === 'antebrazo') && !(papel === 'muslo' && p === 'pierna')) continue;
    const r = d.partes[n];
    H.piezas[n + '~'] = hornea(q, r[4], r[5], r[2], r[3], (g) => { g.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]); tenir(g, 'rgba(22,12,60,.42)'); });
  }
  H.piezas.m_torso = de('m_torso');
  if (E.costado) H.piezas.cuerno = de('r_cuerno');
  // la cara: en la cabeza suelta (Bolo) o en el torso, con sus gestos
  const n = E.costado ? 'r_cabeza' : 'm_cabeza', r = d.partes[n];
  H.cara = (g) => (H.caras[g] ||= hornea(q, r[4], r[5], r[2], r[3], (o) => {
    o.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]);
    if (g === 'parp' || g === 'feliz' || g === 'dolor') d.ojos.forEach(([x, y, rx, ry, piel], i) => parpado(o, x, y, rx, ry, piel, d.linea, g === 'parp' ? 'cierra' : g, i ? -1 : 1));
    if (g === 'furia') { cejas(o, d.ojos, d.linea); tenir(o, 'rgba(255,80,30,.08)'); }
  }));
  for (const g of EXPRESIONES) H.cara(g);
  for (const s of [...Object.values(H.piezas), H.cara('dolor')]) blanca(H, s); // el destello del golpe, ya hecho: en partida no se crea ningún lienzo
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
  const activo = modo === 'anda' || modo === 'cava' || modo === 'embiste';
  const vuelta = t - m.vuelta < 0.07 && t >= m.vuelta; // al cambiar de lado: estirón de dos cuadros, sin aplastarse
  const paso = cava ? segun(b, [-0.22, 0.14, 0.22, 0]) : 0;
  g.save();
  if (roca) g.translate(m.dx * roca.d, m.dy * roca.d);
  else if (cava) { // todo el cuerpo viaja en el golpe y se estira a lo largo del rumbo
    const an = Math.atan2(m.dy, m.dx);
    g.translate(m.dx * b.d, m.dy * b.d); g.rotate(an); g.scale(b.s, 1 / Math.sqrt(b.s)); g.rotate(-an);
  } else if (modo === 'golpe') { const r = max(0, 1 - edad / 0.3); g.translate(-m.dx * 16 * r + sen(t * 40) * 2.5, -m.dy * 16 * r); }
  else if (modo === 'feliz') g.translate(0, -abs(sen(t * 7)) * 14);
  else if (casa) { const r = sen(t * 2.4); g.translate(0, r * 1.5 - (id === 'zumbo' ? G * 16 : 0)); g.scale(1 - r * 0.02, 1 + r * 0.025); }
  else { const c = abs(sen(t * 2.2 * PI)); g.translate(0, -c * 5); }
  if (id === 'zumbo' && !casa) g.translate(0, sen(t * TAU * 2.1) * 4);
  g.scale(lado * (vuelta ? 0.92 : 1), vuelta ? 1.12 : 1);
  g.scale(E.escala * d.escala * mira, E.escala * d.escala); // desde aquí, píxeles de la pintura mirando a +x (mira)
  const en = (v) => (mira > 0 ? v : PI - v); // rumbo (0 = delante) → ángulo en la pintura
  const a = { id, modo: roca ? 'cava' : modo, b, t, G, rumbo, medio: CADENCIA[e === 'furia' ? 'furia' : 'cava'] / 2, paso: t * (1.4 + min(1, p.vel)), lejos: false };
  const dibuja = (s) => pon(g, blanco ? blanca(H, s) : s);
  const puesto = {};
  // cada pieza gira sobre su articulación; las hijas cuelgan de la punta movida de su madre
  const coloca = (q, lejos, x, y) => {
    a.lejos = lejos;
    const [nom, padre, px, py, , papel, rest] = q, clave = nom + (lejos ? '~' : '');
    let ang = E.angulo(a, { n: nom, papel, rest, en });
    if (E.abs?.includes(papel)) ang = en(ang) - rest;
    if (padre >= 0) {
      const M = d.titere[padre], s = puesto[M[0] + (lejos ? '~' : '')], c = cos(s.ang), sn = sen(s.ang), rx = px - M[2], ry = py - M[3], k = E.talla?.[M[5]] ?? 1;
      x = s.x + (rx * c - ry * sn) * k; y = s.y + (rx * sn + ry * c) * k;
    } else { x ??= px; y ??= py; }
    puesto[clave] = { x, y, ang };
    const k = E.talla?.[papel] ?? 1;
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(k, k); g.translate(-px, -py); dibuja(H.piezas[clave]); g.restore();
  };
  const raiz = (q) => (q[1] < 0 ? q : d.titere[q[1]]);
  if (E.costado) {
    // ----- de costado: todo el personaje gira hacia el rumbo (hasta 90°, así nunca queda del revés) -----
    const th = (activo ? rumbo : modo === 'golpe' ? rumbo - 0.35 : casa ? -0.3 : -0.15) + paso;
    g.rotate(th); g.translate(-E.ajuste[0], -E.ajuste[1]);
    const miembro = (lejos, papeles) => {
      for (const q of d.titere) if (papeles.includes(q[5])) {
        const r = raiz(q), an = E.anclas[r[5]], o2 = lejos ? E.lejos[r[5]] : [0, 0];
        coloca(q, lejos, an[0] + o2[0], an[1] + o2[1]);
      }
    };
    miembro(true, ['muslo', 'pierna']);
    dibuja(H.piezas.m_torso);
    miembro(true, ['brazo', 'antebrazo']);
    const [nx, ny] = d.rig.cabeza, [hx, hy] = d.rig.cuerno;
    const cab = cava ? segun(b, [-0.18, 0.14, 0.2, 0]) : casa ? sen(t * 0.9) * 0.12 - G * 0.18 : modo === 'golpe' ? -0.3 : 0;
    const cx = cava ? segun(b, [-14, 18, 10, 0]) : 0;
    g.save(); g.translate(nx + cx, ny); g.rotate(cab); g.translate(-nx, -ny);
    dibuja(H.cara(gesto));
    // el cuerno (pintado hacia arriba) se tiende hacia delante: apunta a donde se cava
    const cuerno = casa ? 0.55 + G * sen(t * 16) * 0.12 : modo === 'golpe' ? 0.5 : modo === 'feliz' ? 0.6 + sen(t * 14) * 0.25 : 1.3 + (cava ? segun(b, [-0.35, 0.1, 0.25, -0.05]) : 0);
    g.translate(hx, hy); g.rotate(cuerno); g.scale(0.9, 0.9); g.translate(-hx, -hy); dibuja(H.piezas.cuerno);
    g.restore();
    miembro(false, ['muslo', 'pierna']);
    miembro(false, ['brazo', 'antebrazo']);
  } else {
    // ----- cabeza por delante: el cuerpo gira detrás y la cabeza, aparte, solo se ladea -----
    const Q = E.guia, rv = casa || !(activo || modo === 'golpe') ? Q.eje : rumbo;
    const ux = cos(en(rv)), uy = sen(en(rv)), delta = casa ? 0 : entre(rv - Q.eje, Q.giro[0], Q.giro[1]);
    // en casa, la pose pintada; en viaje, el centro del conjunto queda en el origen
    const vx = Q.cabeza[0] - Q.centro[0], vy = Q.cabeza[1] - Q.centro[1];
    const cx = casa || rv === Q.eje ? Q.centro[0] : -ux * Q.cuello * 0.45, cy = casa || rv === Q.eje ? Q.centro[1] : -uy * Q.cuello * 0.45;
    const hx = casa || rv === Q.eje ? cx + vx : cx + ux * Q.cuello, hy = casa || rv === Q.eje ? cy + vy : cy + uy * Q.cuello;
    const esBrazo = (q) => !Q.entero && (q[5] === 'brazoD' || q[5] === 'brazoI');
    if (Q.entero) { // de costado: todo en el mismo giro y la cabeza solo asiente
      const th = (activo ? rumbo : modo === 'golpe' ? rumbo - 0.35 : 0) + paso;
      g.rotate(th * mira); g.translate(-Q.centro[0], -Q.centro[1]);
      for (const q of d.titere) if (q[4] < 0) coloca(q, false);
      dibuja(H.piezas.m_torso);
      const cab = cava ? segun(b, [-0.2, 0.15, 0.22, 0]) : casa ? sen(t * 0.9) * 0.1 - G * 0.2 : 0;
      const [kx, ky] = [Q.cabeza[0] - 50, Q.cabeza[1] + 30];
      g.save(); g.translate(kx + (cava ? segun(b, [-12, 16, 9, 0]) : 0), ky); g.rotate(cab); g.translate(-kx, -ky); dibuja(H.cara(gesto)); g.restore();
      for (const q of d.titere) if (q[4] > 0) coloca(q, false);
    } else {
    g.save(); g.translate(cx, cy); g.rotate((delta + paso * 0.7) * mira); g.translate(-Q.centro[0], -Q.centro[1]);
    for (const q of d.titere) if (q[4] < 0) coloca(q, false);
    dibuja(H.piezas.m_torso);
    for (const q of d.titere) if (q[4] > 0 && !esBrazo(q)) coloca(q, false);
    g.restore();
    for (const q of d.titere) if (esBrazo(q)) { // los hombros cuelgan de la cabeza, por delante
      const [ad, al] = Q.brazos[q[5]], fx = casa ? q[2] : hx + (ux * ad - uy * al * mira) * 1, fy = casa ? q[3] : hy + (uy * ad + ux * al * mira);
      coloca(q, false, fx, fy);
    }
    const lejos = cava ? segun(b, [-18, 16, 8, 0]) : 0;
    g.save(); g.translate(hx + ux * lejos, hy + uy * lejos); g.rotate((casa ? sen(t * 0.9) * 0.1 : entre(rv * 0.45, -Q.tope, Q.tope) + paso * 0.5) * mira); g.translate(-Q.cabeza[0], -Q.cabeza[1]);
    dibuja(H.cara(gesto));
    g.restore();
    }
  }
  g.restore();
  if (roca) chispazo(g, m.dx * 58, m.dy * 58 + 4, m.dx, m.dy, roca.chispa);
  else if (cava && b.f >= 7 && b.f < 13) terrones(g, m.dx * 58, m.dy * 58 + 8, m.dx, m.dy, (b.f - 7) / 6);
}
