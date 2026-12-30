// Los personajes articulados: cabeza pintada (recortada de la ilustración) sobre cuerpo, patas, brazos y alas
// dibujados aquí en el mismo estilo, cada uno en su propia estampa. Miran hacia donde van (+x = adelante):
// se voltean a izquierda o derecha y se inclinan hasta ponerse verticales, nunca boca abajo.
// Cada personaje: piezas(pal) -> estampas locales con la articulación en (0,0); anima(a) las coloca.
import { TAU, TINTA, mezcla, disco, linea } from './materiales.js';
import { hornea, pon, tenir, parpado, cejas, mordisco } from './pintados.js';

const sen = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, PI = Math.PI;
const entre = (v, a, b) => (v < a ? a : v > b ? b : v);
const suave = (u) => u * u * (3 - 2 * u);
const frac = (v) => v - Math.floor(v);
/** Recorre puntos clave [u,x,y] en un ciclo (u de 0 a 1). */
function paso(claves, u) {
  u = frac(u);
  let i = claves.length - 1; while (i > 0 && claves[i][0] > u) i--;
  const a = claves[i], b = claves[(i + 1) % claves.length], f = suave((u - a[0]) / (frac(b[0] - a[0]) || 1));
  return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

// ---------- formas con el acabado de la pintura ----------
function relleno(g, ruta, base, lin, x, y, r, gr = 3.2) {
  const d = g.createRadialGradient(x - r * 0.45, y - r * 0.55, r * 0.1, x, y, r * 1.25);
  d.addColorStop(0, mezcla(base, '#ffffff', 0.38)); d.addColorStop(0.5, base); d.addColorStop(1, mezcla(base, lin, 0.38));
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = lin; g.lineWidth = gr * 2; g.stroke(ruta); g.fillStyle = d; g.fill(ruta);
}
const elip = (x, y, rx, ry, ang = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, ang, 0, TAU); return p; };
const poli = (v) => { const p = new Path2D(); p.moveTo(v[0], v[1]); for (let i = 2; i < v.length; i += 2) p.lineTo(v[i], v[i + 1]); p.closePath(); return p; };
/** Segmento de extremidad de la articulación (0,0) a (largo,0), grueso a0 → a1. */
function hueso(largo, a0, a1) {
  const p = new Path2D();
  p.moveTo(0, -a0); p.quadraticCurveTo(largo * 0.5, -(a0 + a1) * 0.62, largo, -a1); p.arc(largo, 0, a1, -PI / 2, PI / 2); p.quadraticCurveTo(largo * 0.5, (a0 + a1) * 0.62, 0, a0); p.arc(0, 0, a0, PI / 2, PI * 1.5); p.closePath(); return p;
}
const segmento = (largo, a0, a1, color, lin) => ({ caja: [-a0 - 5, -a0 - a1 - 5, largo + a0 + a1 + 10, (a0 + a1) * 2 + 10], pinta: (g) => { relleno(g, hueso(largo, a0, a1), color, lin, largo / 2, 0, largo * 0.7, 2.6); linea(g, [largo * 0.18, -a0 * 0.45, largo * 0.72, -a1 * 0.5], 'rgba(255,255,255,.45)', 2); } });

/** Segmento de insecto: quitina oscura, anillos, rótula y una espina. */
const quitina = (largo, a0, a1, color, lin) => ({ caja: [-a0 - 6, -a0 - a1 - 8, largo + a0 + a1 + 12, (a0 + a1) * 2 + 14], pinta: (g) => {
  relleno(g, poli([largo * 0.55, a0 * 0.6, largo * 0.68, a0 + 7, largo * 0.78, a0 * 0.5]), mezcla(color, lin, 0.3), lin, largo * 0.6, a0, 6, 2);
  relleno(g, hueso(largo, a0, a1), color, lin, largo / 2, 0, largo * 0.7, 2.8);
  g.strokeStyle = mezcla(color, lin, 0.6); g.lineWidth = 1.8; for (const k of [0.4, 0.66]) { g.beginPath(); g.moveTo(largo * k, -a0 * 0.82); g.quadraticCurveTo(largo * k + 3, 0, largo * k, a0 * 0.82); g.stroke(); }
  linea(g, [largo * 0.16, -a0 * 0.45, largo * 0.34, -a0 * 0.55], 'rgba(255,255,255,.6)', 2.2); disco(g, 0, 0, a0 * 0.55, mezcla(color, lin, 0.45));
} });

// ---------- escarabajo ----------
function zarpa(g, x, color, lin) {
  for (const a of [-0.62, 0.02, 0.68]) relleno(g, poli([x - 2, -5, x + cos(a) * 17, sen(a) * 17 - 1, x - 1, 6]), color, lin, x + 6, 0, 10, 2.4);
  relleno(g, elip(x - 1, 0, 7.6, 7.6), mezcla(color, '#ffffff', 0.08), lin, x - 1, 0, 8, 2.6);
}
const BOLO = {
  cabeza: { e: 0.335, x: 6, y: 2 },
  color: '#3d98d0',
  piezas: (c, lin) => {
    const lejos = mezcla(c, lin, 0.46), pata = mezcla(c, lin, 0.2), oro = '#f2bd55';
    return {
      muslo: quitina(17, 7, 5.5, pata, lin), muslol: quitina(17, 7, 5.5, lejos, lin),
      pie: { caja: [-12, -14, 44, 28], pinta: (g) => { relleno(g, hueso(15, 5.5, 4), pata, lin, 7, 0, 12, 2.6); relleno(g, poli([13, -5, 27, 1, 26, 7, 12, 6]), mezcla(c, lin, 0.36), lin, 19, 2, 10, 2.4); } },
      piel: { caja: [-12, -14, 44, 28], pinta: (g) => { relleno(g, hueso(15, 5.5, 4), lejos, lin, 7, 0, 12, 2.6); relleno(g, poli([13, -5, 27, 1, 26, 7, 12, 6]), lejos, lin, 19, 2, 10, 2.4); } },
      brazo: quitina(19, 8, 6, pata, lin), brazol: quitina(19, 8, 6, lejos, lin),
      mano: { caja: [-12, -22, 56, 44], pinta: (g) => { relleno(g, hueso(17, 5.5, 6), pata, lin, 9, 0, 14, 2.6); zarpa(g, 21, mezcla(c, lin, 0.08), lin); } },
      manol: { caja: [-12, -22, 56, 44], pinta: (g) => { relleno(g, hueso(17, 5.5, 6), lejos, lin, 9, 0, 14, 2.6); zarpa(g, 21, lejos, lin); } },
      tronco: {
        caja: [-40, -36, 74, 74],
        pinta: (g) => {
          const forma = elip(-4, 2, 28, 27, -0.15);
          relleno(g, forma, c, lin, -4, 2, 30);
          g.save(); g.clip(forma);
          relleno(g, elip(7, 14, 24, 21, -0.5), '#86c3e0', lin, 7, 14, 24, 1.4);
          for (let i = 0; i < 3; i++) { g.strokeStyle = mezcla('#86c3e0', lin, 0.55); g.lineWidth = 2.2; g.beginPath(); g.arc(-22, -18, 34 + i * 9, 0.35, 1.25); g.stroke(); }
          g.restore();
        },
      },
      elitro: { // articulado arriba-delante; se abre hacia atrás
        caja: [-56, -20, 68, 60],
        pinta: (g) => {
          const p = new Path2D(); p.moveTo(3, -5); p.bezierCurveTo(-24, -20, -54, -2, -47, 28); p.bezierCurveTo(-45, 35, -38, 36, -34, 30); p.bezierCurveTo(-24, 16, -10, 9, 4, 6); p.closePath();
          relleno(g, p, mezcla(c, '#173a8a', 0.22), lin, -22, 6, 32, 3);
          g.save(); g.clip(p); linea(g, [-46, 30, -34, 30, -20, 15, 6, 5], oro, 6); for (const [x, y, r] of [[-32, 2, 5], [-41, 17, 3.6], [-16, -5, 3]]) disco(g, x, y, r, oro); linea(g, [-38, -1, -26, -9, -13, -10], 'rgba(255,255,255,.55)', 3); g.restore();
        },
      },
      ala: { caja: [-62, -16, 68, 34], pinta: (g) => { const p = new Path2D(); p.moveTo(0, -2); p.bezierCurveTo(-24, -16, -60, -10, -56, 2); p.bezierCurveTo(-52, 14, -20, 12, 0, 4); p.closePath(); g.globalAlpha = 0.78; g.fillStyle = '#d9f2ff'; g.fill(p); g.globalAlpha = 1; g.strokeStyle = lin; g.lineWidth = 2; g.stroke(p); linea(g, [-2, 0, -26, -4, -48, -1], '#6fa9cf', 1.6); linea(g, [-10, 1, -28, 5, -44, 6], '#6fa9cf', 1.4); } },
    };
  },
  anima(a) {
    const { modo, u, t, ab } = a, cava = modo === 'cava', fur = a.e === 'furia';
    // tronco: vaivén grande; el escarabajo se echa encima del cuerno y lo levanta
    const golpe = sen(u * TAU), arado = cava ? paso([[0, -0.3, 0], [0.25, 1, 0], [0.5, 0.7, 0], [0.75, -1, 0]], u)[0] : 0;
    let ha = 0.6;
    let bx = 0, by = 0, br = 0, cr = 0, cx = 0, cy = 0, abre = 0.04;
    let mc, ml, pc, pl; // manos y pies (cerca, lejos)
    const andar = (f, x0, amp, alto) => { const v = frac(f); return v < 0.6 ? [x0 + amp - (v / 0.6) * amp * 2, 44] : [x0 - amp + suave((v - 0.6) / 0.4) * amp * 2, 44 - sen(((v - 0.6) / 0.4) * PI) * alto]; };
    if (cava) {
      // la zarpa sube por delante, clava, arrastra la tierra bajo la tripa y vuelve
      const PALA = [[0, 50, 2], [0.25, 54, 38], [0.5, 4, 42], [0.75, -4, 16]], ALTA = [[0, 44, -22], [0.25, 56, 22], [0.5, 8, 40], [0.75, 0, 8]];
      // el cuerno: alto, clava hacia delante y abajo, ara y sale de un tirón hacia arriba
      ha = paso([[0, 0.75, 0], [0.25, 2.1, 0], [0.5, 1.9, 0], [0.75, 0.3, 0]], u)[0];
      mc = paso(PALA, u); ml = paso(ALTA, u + 0.5);
      pc = andar(u * 2, -20, 11, 9); pl = andar(u * 2 + 0.5, -10, 11, 9);
      bx = arado * 6; by = golpe * 5; br = arado * 0.14; cr = arado * (fur ? 0.45 : 0.35); cx = max(0, arado) * 9; cy = arado * 5;
      abre = 0.12 + abs(sen(u * TAU * 2 + 0.9)) * (fur ? 0.75 : 0.45);
    } else if (modo === 'anda') {
      mc = andar(u, 22, 17, 17); ml = andar(u + 0.5, 30, 17, 17); pc = andar(u + 0.5, -18, 15, 14); pl = andar(u, -8, 15, 14);
      by = -abs(sen(u * TAU)) * 6 + 2; br = sen(u * TAU) * 0.08; cr = sen(u * TAU * 2 + 1) * 0.16; cy = sen(u * TAU * 2) * 3;
      abre = 0.03 + max(0, sen(u * TAU * 2)) * 0.14;
    } else if (modo === 'embiste') {
      mc = andar(u, 30, 22, 12); ml = andar(u + 0.2, 36, 22, 12); pc = andar(u + 0.5, -26, 20, 10); pl = andar(u + 0.7, -16, 20, 10);
      cr = 0.3 + sen(t * 30) * 0.05; ha = 1.45; cx = 8; cy = 6; br = 0.1; by = sen(t * 24) * 2; abre = 0.8 + sen(t * 36) * 0.18;
    } else if (modo === 'golpe') {
      const s = sen(t * 34);
      ha = 0.1 + s * 0.2; bx = -9 + s * 4; br = -0.22; cr = -0.55 + s * 0.12; cx = -6; abre = 0.6 + s * 0.3;
      mc = [-24 + s * 5, 30]; ml = [46 - s * 5, -18]; pc = [-30, 40]; pl = [-2, 40 + s * 4];
    } else if (modo === 'feliz') {
      const salto = abs(sen(t * 7));
      ha = 0.2 + sen(t * 14) * 0.25; by = -salto * 14; cr = sen(t * 7) * 0.18; br = -0.25;
      mc = [-26 - salto * 8, 6 - salto * 22 + sen(t * 14) * 8]; ml = [50 + sen(t * 14) * 6, -12 - salto * 16]; pc = [-20 - salto * 6, 44 - salto * 16]; pl = [-4 + salto * 6, 44 - salto * 16]; abre = 0.2 + salto * 0.4;
    } else { // en casa: respira, mira a los lados y se rasca el cuerno
      const r = sen(t * 2.4), mirar = sen(t * 0.9);
      ha = 0.05; br = -0.42; by = r * 2.4; cr = 0.24 + suave(entre(mirar * 2, -1, 1) / 2 + 0.5) * 0.36 - 0.34; cx = mirar * 4;
      const G = a.G; mc = [24 + G * 16, 26 + r * 3 - G * (48 - sen(t * 16) * 6)]; ml = [32 + G * 12, 18 - r * 3 - G * 30]; cr -= G * 0.25; ha += G * sen(t * 16) * 0.12; pc = [-20, 44]; pl = [0, 44]; abre = 0.04 + max(0, r) * 0.08;
    }
    const tronco = (x, y) => { const c = cos(br), s = sen(br); return [bx + x * c - y * s, by + x * s + y * c]; };
    const pierna = (raiz, fin, l) => a.miembro(l ? 'muslol' : 'muslo', l ? 'piel' : 'pie', tronco(...raiz), [fin[0], fin[1]], 17, 18, -1);
    const brazo = (raiz, fin, l) => a.miembro(l ? 'brazol' : 'brazo', l ? 'manol' : 'mano', tronco(...raiz), [fin[0] + bx * 0.5, fin[1] + by * 0.5], 19, 23, 1);
    pierna([-4, 20], pl, true); brazo([10, 2], ml, true);
    if (abre > 0.2) { const bate = sen(t * 55) * 0.28; a.pon('ala', ...tronco(-6, -18), br + abre * 0.75 + bate, 1.05, 1); }
    a.pon('tronco', bx, by, br, 1 - golpe * (cava ? 0.04 : 0), 1 + golpe * (cava ? 0.05 : sen(t * 2.4) * 0.02));
    pierna([-17, 20], pc, false);
    a.pon('elitro', ...tronco(0, -20), br + abre * 0.85);
    a.cabeza(...tronco(10 + cx, -6 + cy), cr, cava ? ab : 0, ha);
    brazo([2, 12], mc, false);
    if (cava) a.tierra(40, 44, u - 0.25);
  },
};

// ---------- lo que comparten los demás ----------
/** Pie que anda: apoyado va hacia atrás, en el aire vuelve adelante. */
const andar = (f, x0, y0, amp, alto) => { const v = frac(f); return v < 0.6 ? [x0 + amp - (v / 0.6) * amp * 2, y0] : [x0 - amp + suave((v - 0.6) / 0.4) * amp * 2, y0 - sen(((v - 0.6) / 0.4) * PI) * alto]; };
/** El vaivén del cuerpo y de la cabeza según lo que esté haciendo. */
function cuerpo(a) {
  const { modo, u, t } = a, k = { bx: 0, by: 0, br: 0, cx: 0, cy: 0, cr: 0, golpe: sen(u * TAU) };
  if (modo === 'cava') { const s = paso([[0, -0.4, 0], [0.25, 1, 0], [0.5, 0.6, 0], [0.75, -1, 0]], u)[0]; k.bx = s * 6; k.by = k.golpe * 6; k.br = s * 0.15; k.cr = s * 0.3; k.cx = max(0, s) * 8; k.cy = s * 5; k.golpe = s; }
  else if (modo === 'anda') { k.by = -abs(sen(u * TAU)) * 7 + 2; k.br = sen(u * TAU) * 0.1; k.cr = sen(u * TAU * 2 + 1) * 0.14; k.cy = sen(u * TAU * 2) * 3; }
  else if (modo === 'embiste') { k.br = 0.12; k.cr = 0.28 + sen(t * 30) * 0.05; k.cx = 8; k.cy = 4; k.by = sen(t * 24) * 3; }
  else if (modo === 'golpe') { const s = sen(t * 34); k.bx = -10 + s * 5; k.br = -0.25; k.cr = -0.45 + s * 0.12; k.cx = -5; }
  else if (modo === 'feliz') { const h = abs(sen(t * 7)); k.by = -h * 16; k.cr = sen(t * 7) * 0.22; k.br = -0.2; }
  else { k.br = -0.36; k.by = sen(t * 2.4) * 2.6; k.cr = sen(t * 0.9) * 0.26 + 0.1; k.cx = sen(t * 0.9) * 4; }
  k.en = (x, y) => [k.bx + x * cos(k.br) - y * sen(k.br), k.by + x * sen(k.br) + y * cos(k.br)];
  return k;
}
/** Dónde va la mano (o pata delantera) según el modo; `fase` separa la de cerca de la de lejos. */
function mano(a, fase, x, y, amp = 1) {
  const { modo, u, t } = a, lejos = fase ? 8 : 0;
  if (modo === 'cava') { const p = paso([[0, 20, -24], [0.25, 28, 6], [0.5, -18, 14], [0.75, -22, -8]], u + fase); return [x + p[0] * amp, y + p[1] * amp]; }
  if (modo === 'anda') return andar(u + fase, x + lejos, y + 12, 15 * amp, 16 * amp);
  if (modo === 'embiste') return andar(u + fase * 0.4, x + 8 + lejos, y + 6, 18 * amp, 12);
  if (modo === 'golpe') return fase ? [x + 16 + sen(t * 34) * 5, y - 30] : [x - 36 + sen(t * 34) * 5, y + 10];
  if (modo === 'feliz') { const h = abs(sen(t * 7)); return fase ? [x + 14, y - 22 - h * 14] : [x - 36 - h * 6, y - h * 26 + sen(t * 14) * 8]; }
  return [x + lejos, y + 4 + sen(t * 2.4 + fase * 6) * 3];
}
const bota = (l, color, lin) => ({ caja: [-12, -13, l + 30, 26], pinta: (g) => { relleno(g, hueso(l, 5.5, 4), color, lin, l / 2, 0, l, 2.6); relleno(g, elip(l + 3, 2, 8, 5.5), color, lin, l + 3, 2, 9, 2.4); } });
/** Pata entera de una sola pieza (cadera en 0,0), doblada: para las de lejos. */
const patita = (color, lin, largo = 26) => ({ caja: [-12, -14, largo + 26, 36], pinta: (g) => { g.save(); g.rotate(-0.25); relleno(g, hueso(largo * 0.55, 5.5, 4), color, lin, largo / 4, 0, largo / 2, 2.4); g.translate(largo * 0.55, 0); g.rotate(0.8); relleno(g, hueso(largo * 0.55, 4.5, 3.5), color, lin, largo / 4, 0, largo / 2, 2.4); g.restore(); } });
const garra = (color, lin, largo) => ({ caja: [-12, -18, largo + 34, 36], pinta: (g) => { relleno(g, hueso(largo, 5.5, 5.5), color, lin, largo / 2, 0, largo, 2.6); for (const d of [-0.6, 0, 0.6]) relleno(g, poli([largo, -4, largo + 4 + cos(d) * 11, sen(d) * 12, largo, 4]), '#fff1dc', lin, largo + 6, 0, 8, 1.8); relleno(g, elip(largo + 1, 0, 6.5, 6.5), color, lin, largo + 1, 0, 7, 2.4); } });
const lejosDe = (c, lin) => mezcla(c, lin, 0.34);

// ---------- araña ----------
const HILDA = {
  color: '#9b66c4', cabeza: { e: 0.37, p: [-4, -66] },
  piezas: (c, lin) => ({
    femur: segmento(21, 6.5, 4.5, c, lin), tibia: { caja: [-10, -11, 48, 22], pinta: (g) => { relleno(g, hueso(28, 4.8, 2.6), c, lin, 14, 0, 22, 2.4); disco(g, 0, 0, 3.4, '#e7a85c'); } },
    lejos: patita(lejosDe(c, lin), lin, 42),
    abdomen: { caja: [-36, -31, 72, 62], pinta: (g) => { const f = elip(0, 0, 30, 26); relleno(g, f, c, lin, 0, 0, 30); g.save(); g.clip(f); relleno(g, poli([-26, -13, -12, -6, -6, -22, 5, -8, 20, -16, 10, 2, 22, 8, 0, 7, -8, 17, -10, 3, -28, 2]), '#e7a85c', lin, -4, -4, 22, 0.8); g.restore(); linea(g, [-20, -14, -8, -21, 6, -22], 'rgba(255,255,255,.5)', 3); } },
  }),
  anima(a) {
    const k = cuerpo(a), { modo, u, t } = a;
    const HX = [42, 17, -16, -42];
    const pie = (i, lejos) => {
      const grupo = (i + lejos) % 2, x = HX[i] + (lejos ? 9 : 0), y = lejos ? 30 : 39, bate = sen(t * 2.4 + i * 2);
      if (modo === 'cava') return i === 0 ? paso([[0, x + 14, 2], [0.3, x + 10, 38], [0.6, x - 26, 36], [0.8, x - 14, 10]], u + lejos * 0.5) : andar(u * 2 + grupo * 0.5, x, y, 11, 16);
      if (modo === 'anda') return andar(u * 1.4 + grupo * 0.5, x, y, 13, 18);
      if (modo === 'embiste') return andar(u + grupo * 0.5, x * 1.1, y - 4, 18, 20);
      if (modo === 'golpe') return [x * 1.2 + sen(t * 34 + i) * 6, i % 2 ? y : y - 34];
      if (modo === 'feliz') return i === 0 ? [x + sen(t * 14 + lejos * 3) * 9, -30] : [x, y - abs(sen(t * 7)) * 12 * grupo];
      return i === 0 ? [x - 4 * a.G + lejos * 4, y - a.G * (52 - sen(t * 15 + lejos * PI) * 12)] : [x, y + (i === 1 && bate > 0.6 ? -8 : 0)];
    };
    for (let i = 0; i < 4; i++) { const h = k.en(8 - i * 7, 8), f = pie(i, 1), dx = f[0] - h[0], dy = f[1] - h[1]; a.pon('lejos', h[0], h[1], Math.atan2(dy, dx) - 0.12, entre(Math.hypot(dx, dy) / 44, 0.55, 1.15), dx > 0 ? 1 : -1); }
    a.pon('abdomen', ...k.en(-25, -3 + sen(u * TAU * 2) * 3), k.br - 0.2 + sen(u * TAU) * 0.14, 1 - k.golpe * 0.06, 1 + k.golpe * 0.07);
    const pata = (i) => a.miembro('femur', 'tibia', k.en(12 - i * 8, 15), pie(i, 0), 21, 28, i < 2 ? -1 : 1);
    pata(3); pata(2); pata(1);
    a.cabeza(...k.en(23 + k.cx, -8 + k.cy), k.cr, a.ab);
    pata(0);
    if (modo === 'cava') a.tierra(44, 42, u - 0.25);
  },
};

// ---------- abeja ----------
const ZUMBO = {
  color: '#f9bd2c', cabeza: { e: 0.265, p: [-12, -68] },
  piezas: (c, lin) => ({
    panza: { caja: [-48, -28, 82, 56], pinta: (g) => { relleno(g, poli([-30, -6, -46, 3, -29, 9]), '#5a3418', lin, -36, 2, 10, 2.4); const f = elip(-1, 0, 29, 23); relleno(g, f, c, lin, -1, 0, 30); g.save(); g.clip(f); for (const x of [-18, 1]) { g.strokeStyle = '#4a2a16'; g.lineWidth = 9; g.beginPath(); g.arc(x + 34, 0, 34, PI - 0.9, PI + 0.9); g.stroke(); } linea(g, [-20, -13, -4, -18, 12, -15], 'rgba(255,255,255,.5)', 4); g.restore(); } },
    ala: { caja: [-22, -56, 46, 62], pinta: (g) => { const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(-24, -14, -24, -54, -4, -52); p.bezierCurveTo(16, -50, 20, -18, 0, 0); p.closePath(); g.fillStyle = 'rgba(225,246,255,.88)'; g.fill(p); g.strokeStyle = lin; g.lineWidth = 2.4; g.stroke(p); linea(g, [0, -3, -6, -24, -6, -44], '#6fa9cf', 1.8); linea(g, [-4, -18, 6, -34], '#6fa9cf', 1.5); } },
    pata: patita('#5a3418', lin, 24),
    brazo: segmento(15, 5.5, 4.5, '#5a3418', lin), mano: { caja: [-10, -14, 44, 28], pinta: (g) => { relleno(g, hueso(14, 4.5, 4.5), '#5a3418', lin, 7, 0, 12, 2.4); relleno(g, elip(17, 0, 8, 8), '#7a4a22', lin, 17, 0, 9, 2.4); for (const d of [-0.5, 0.3]) relleno(g, poli([22, d * 10 - 3, 31, d * 14, 22, d * 10 + 3]), '#fff1dc', lin, 26, d * 10, 6, 1.6); } },
  }),
  anima(a) {
    const k = cuerpo(a), { modo, u, t } = a, vuelo = sen(t * TAU * 2.1) * (modo === 'casa' ? 4 : 6);
    k.by += vuelo - a.G * 20; k.br += a.G * sen(t * 13) * 0.35;
    const bate = sen(t * TAU * (modo === 'casa' ? 3.6 : 7.3)), ala = (x, y, fase) => a.pon('ala', ...k.en(x, y), k.br - 0.25 + fase + bate * 0.85, 1, 0.8 + abs(bate) * 0.3);
    ala(6, -16, 0.45);
    for (let i = 0; i < 3; i++) a.pon('pata', ...k.en(-22 + i * 11, 15), 1.75 + sen(u * TAU * (modo === 'cava' ? 2 : 1) + i * 2.1) * 0.55 + (modo === 'embiste' ? 0.8 : 0));
    a.pon('panza', ...k.en(-17, 5), k.br - 0.32 + sen(u * TAU) * 0.16, 1 - k.golpe * 0.05, 1 + k.golpe * 0.06);
    const brazo = (x, fase) => a.miembro('brazo', 'mano', k.en(x, 14), mano(a, fase, 30 + (fase ? 8 : 0), 24 + vuelo), 15, 19, 1);
    brazo(10, 0.5);
    ala(-4, -15, -0.3);
    a.cabeza(...k.en(15 + k.cx, -7 + k.cy), k.cr, a.ab);
    brazo(1, 0);
    if (modo === 'cava') a.tierra(40, 40, u - 0.25);
  },
};

// ---------- ajolote ----------
const PERLA = {
  color: '#a9e2dc', cabeza: { e: 0.268, p: [6, -80] }, mordida: 1,
  piezas: (c, lin) => {
    const lejos = mezcla(c, lin, 0.28), aleta = '#f39bb0';
    const pata = (col) => ({ caja: [-11, -16, 46, 32], pinta: (g) => { relleno(g, hueso(17, 6.5, 5), col, lin, 8, 0, 15, 2.6); for (const d of [-0.7, 0, 0.7]) relleno(g, elip(19 + cos(d) * 6, sen(d) * 8, 4, 3.6), aleta, lin, 22, d * 6, 4, 1.8); } });
    return {
      tronco: { caja: [-32, -24, 64, 48], pinta: (g) => { const f = elip(0, 0, 26, 19); relleno(g, f, c, lin, 0, 0, 26); g.save(); g.clip(f); relleno(g, elip(5, 13, 24, 11), '#e4f7f0', lin, 5, 13, 22, 0.8); for (const [x, y] of [[-14, -9], [-4, -12], [8, -10], [-18, 0]]) disco(g, x, y, 2.6, aleta); g.restore(); } },
      cola1: { caja: [-18, -24, 52, 48], pinta: (g) => { relleno(g, poli([-2, -11, 8, -20, 30, -13, 26, -5]), aleta, lin, 12, -13, 18, 2.2); relleno(g, hueso(24, 14, 9), c, lin, 12, 0, 24); } },
      cola2: { caja: [-14, -24, 56, 48], pinta: (g) => { const p = new Path2D(); p.moveTo(0, -10); p.quadraticCurveTo(22, -24, 38, -3); p.quadraticCurveTo(30, 16, 0, 10); p.closePath(); relleno(g, p, mezcla(aleta, c, 0.35), lin, 18, -4, 24, 2.4); relleno(g, hueso(24, 8.5, 2), c, lin, 10, 0, 18, 1.8); } },
      pata: pata(c), patal: pata(lejos),
      brazo: segmento(16, 7, 5.5, c, lin), mano: garra(c, lin, 14),
    };
  },
  anima(a) {
    const k = cuerpo(a), { modo, u, t } = a, nada = u * TAU * (modo === 'casa' ? 2 : 1), amp = modo === 'casa' ? 0.22 : modo === 'golpe' ? 0.7 : 0.55;
    k.br += sen(nada) * 0.1 + a.G * sen(t * 24) * 0.22; k.cr += a.G * sen(t * 24 + 1.5) * 0.35; // se sacude como recién salido del agua
    const rema = (x, y, fase, n) => a.pon(n, ...k.en(x, y), 1.6 + sen(nada + fase) * (modo === 'casa' ? 0.2 : 0.85) + (modo === 'embiste' ? 0.9 : 0));
    rema(8, 8, PI, 'patal'); rema(-20, 7, 0, 'patal');
    const c0 = k.en(-24, 2), a1 = PI + k.br + sen(nada - 1) * amp, c1 = [c0[0] + cos(a1) * 22, c0[1] + sen(a1) * 22], a2 = a1 + sen(nada - 2.4) * amp * 1.5;
    a.pon('cola2', c1[0], c1[1], a2, 1, -1); a.pon('cola1', c0[0], c0[1], a1, 1, -1);
    a.pon('tronco', ...k.en(-9, 4), k.br, 1 - k.golpe * 0.05, 1 + k.golpe * 0.06);
    rema(-17, 13, PI, 'pata');
    a.cabeza(...k.en(17 + k.cx, -5 + k.cy + sen(nada + 1) * 2), k.cr * 0.8, a.ab);
    a.miembro('brazo', 'mano', k.en(1, 13), mano(a, 0, 28, 26, 0.95), 16, 17, 1);
    a.miembro('brazo', 'mano', k.en(12, 11), mano(a, 0.5, 42, 22, 0.8), 16, 17, 1);
    if (modo === 'cava') a.tierra(40, 40, u - 0.25);
  },
};

// ---------- salamandra ----------
const BRASA = {
  color: '#f36f2b', cabeza: { e: 0.315, p: [48, -52] }, mordida: 0.7, bostezo: 1,
  piezas: (c, lin) => {
    const l = lejosDe(c, lin), panza = '#ffd166';
    return {
      tronco: { caja: [-36, -23, 72, 46], pinta: (g) => { const f = elip(0, 0, 30, 17.5); relleno(g, f, c, lin, 0, 0, 30); g.save(); g.clip(f); relleno(g, elip(4, 14, 30, 10), panza, lin, 4, 14, 26, 0.8); for (const [x, y, r] of [[-16, -8, 4], [-3, -11, 3], [10, -8, 3.6]]) disco(g, x, y, r, '#ffb03a'); g.restore(); } },
      cola: { caja: [-18, -20, 56, 40], pinta: (g) => relleno(g, hueso(28, 12, 7), c, lin, 14, 0, 26) },
      cola2: { caja: [-12, -14, 46, 28], pinta: (g) => relleno(g, hueso(22, 7.5, 3.5), c, lin, 11, 0, 20) },
      muslo: segmento(13, 8, 5.5, c, lin), muslol: segmento(13, 8, 5.5, l, lin), pie: garra(c, lin, 12), piel: garra(l, lin, 12),
    };
  },
  atlas: { llama: ['llama', -199, -55] },
  anima(a) {
    const k = cuerpo(a), { modo, u, t } = a, corre = modo === 'anda' || modo === 'embiste';
    if (corre) { const s = sen(u * TAU); k.br = s * 0.2; k.by = -abs(s) * 8 + 3; k.cy = -s * 3; }
    k.cr -= a.G * 0.45; k.cy -= a.G * 6; // bosteza y la llama se crece
    const estira = corre ? 1 + sen(u * TAU) * 0.13 : 1 - k.golpe * 0.05;
    const pata = (x, del, lejos) => {
      let f;
      if (corre) f = andar(u + (del ? 0 : 0.5) + lejos * 0.12, x + (del ? 8 : -8), 35, modo === 'embiste' ? 24 : 19, 17);
      else if (modo === 'cava') f = del ? paso([[0, x + 30, 6], [0.3, x + 26, 37], [0.62, x - 12, 36], [0.82, x + 2, 14]], u + lejos * 0.5) : andar(u * 2 + lejos * 0.5, x - 6, 36, 9, 8);
      else if (del) f = mano(a, lejos * 0.5, x + 12, 28, 0.9);
      else f = modo === 'feliz' ? [x - 8, 36 - abs(sen(t * 7)) * 16] : [x - 6 + (modo === 'golpe' ? sen(t * 34 + lejos * 3) * 6 : 0), 36];
      a.miembro(lejos ? 'muslol' : 'muslo', lejos ? 'piel' : 'pie', k.en(x * estira, 8), f, 13, 15, del ? 1 : -1);
    };
    pata(17, true, 1); pata(-17, false, 1);
    const onda = u * TAU * (modo === 'casa' ? 3 : 1), c0 = k.en(-26 * estira, 1), a1 = PI + 0.35 + sen(onda) * 0.45 + k.br, c1 = [c0[0] + cos(a1) * 24, c0[1] + sen(a1) * 24], a2 = a1 + 0.55 + sen(onda - 1.6) * 0.6, c2 = [c1[0] + cos(a2) * 20, c1[1] + sen(a2) * 20];
    a.pintada('llama', c2[0], c2[1], sen(t * 21) * 0.28 - 0.35, 0.85 + sen(t * 34) * 0.1, 1 + sen(t * 27) * 0.2 + (a.e === 'furia' ? 0.5 : 0), 0.3 * (1 + a.G * 0.7));
    a.pon('cola2', c1[0], c1[1], a2); a.pon('cola', c0[0], c0[1], a1);
    a.pon('tronco', ...k.en(-5, 6), k.br, estira, 2 - estira);
    pata(-21, false, 0);
    a.cabeza(...k.en(25 * estira + k.cx, -7 + k.cy), k.cr, a.ab);
    pata(13, true, 0);
    if (modo === 'cava') a.tierra(42, 40, u - 0.25);
  },
};

// ---------- autómata ----------
function broca(g, lin, fase) {
  const f = poli([10, -11, 38, 0, 10, 11]);
  relleno(g, f, '#c9d3da', lin, 18, 0, 18, 2.6); g.save(); g.clip(f); for (let i = -1; i < 4; i++) linea(g, [10 + (i + fase) * 9, -12, 17 + (i + fase) * 9, 12], '#66757f', 3.4); g.restore();
  relleno(g, elip(9, 0, 5.5, 12), '#dda23c', lin, 9, 0, 12, 2.4);
}
const TICTAC = {
  color: '#d9a23e', cabeza: { e: 0.3, p: [5, -23] }, boca: false,
  piezas: (c, lin) => {
    const acero = '#6f9a9e';
    return {
      muslo: segmento(13, 6, 5.5, acero, lin), pie: bota(13, c, lin), muslol: segmento(13, 6, 5.5, lejosDe(acero, lin), lin), piel: bota(13, lejosDe(c, lin), lin),
      brazo: segmento(17, 6.5, 5.5, c, lin),
      taladro0: { caja: [-10, -16, 54, 32], pinta: (g) => { relleno(g, hueso(9, 6, 6), acero, lin, 5, 0, 10, 2.4); broca(g, lin, 0); } },
      taladro1: { caja: [-10, -16, 54, 32], pinta: (g) => { relleno(g, hueso(9, 6, 6), acero, lin, 5, 0, 10, 2.4); broca(g, lin, 0.5); } },
    };
  },
  atlas: { llave: ['llave', 8, -122] },
  anima(a) {
    const k = cuerpo(a), { modo, u, t } = a;
    if (modo === 'anda') { k.br = sen(u * TAU) * 0.2; k.cr = 0; }
    if (modo === 'cava') { k.br *= 0.8; k.cr = sen(t * 44) * 0.05; k.bx += sen(t * 52) * 1.6; }
    const pierna = (x, lejos) => {
      const f = modo === 'cava' ? andar(u + lejos * 0.5, x, 42, 7, 9) : modo === 'anda' || modo === 'embiste' ? andar(u * 1.2 + lejos * 0.5, x, 42, 15, 15) : modo === 'feliz' ? [x, 42 - abs(sen(t * 7)) * 17] : [x + (modo === 'golpe' ? sen(t * 34 + lejos * 3) * 7 : 0), 42];
      a.miembro(lejos ? 'muslol' : 'muslo', lejos ? 'piel' : 'pie', k.en(x * 0.7, 18), f, 13, 15, -1);
    };
    const giro = ((t * 15) | 0) % 2;
    const brazo = (x, y, lejos) => {
      let f;
      if (modo === 'cava') { const p = paso([[0, 24, -8], [0.25, 56, 10], [0.5, 50, 22], [0.75, 22, 4]], u + lejos * 0.5); f = [p[0] + lejos * 4, p[1] - lejos * 14]; }
      else f = mano(a, lejos * 0.5, 30 + lejos * 6, 16 - lejos * 8, 0.85);
      const s = k.en(x, y), codo = [(s[0] + f[0]) / 2 - 8, (s[1] + f[1]) / 2 + 12], dir = Math.atan2(f[1] - codo[1], f[0] - codo[0]);
      a.pon('brazo', s[0], s[1], Math.atan2(codo[1] - s[1], codo[0] - s[0]), Math.hypot(codo[0] - s[0], codo[1] - s[1]) / 17);
      a.pon(`taladro${modo === 'casa' ? 0 : (giro + lejos) % 2}`, codo[0], codo[1], dir, entre(Math.hypot(f[0] - codo[0], f[1] - codo[1]) / 26, 0.75, 1.25));
    };
    brazo(8, -2, 1); pierna(12, 1);
    const g0 = modo === 'casa' ? t * 2.5 + a.G * sen((t / 3.6) * TAU) * 4 + (a.G ? t * 14 : 0) : t * 8; // en casa se da cuerda
    a.pintada('llave', ...k.en(-30, -12), k.br - PI / 2, max(0.18, abs(cos(g0))), 1, 0.33);
    pierna(-12, 0);
    a.cabeza(...k.en(k.cx * 0.5, -7 + k.cy * 0.6 - a.G * 15), k.br + k.cr * 0.5 + a.G * sen(t * 9) * 0.2, 0);
    brazo(-4, 9, 0);
    if (modo === 'cava') a.tierra(48, 30, u - 0.25);
  },
};

// ---------- polilla ----------
const NOX = {
  color: '#7b5ec4', cabeza: { e: 0.3, p: [-4, -32] },
  piezas: (c, lin) => ({
    panza: { caja: [-32, -22, 58, 44], pinta: (g) => { const f = elip(-3, 0, 22, 16); relleno(g, f, mezcla(c, '#ffffff', 0.12), lin, -3, 0, 22); g.save(); g.clip(f); for (const x of [-16, -6, 4]) { g.strokeStyle = '#4b347f'; g.lineWidth = 3.4; g.beginPath(); g.arc(x + 22, 0, 22, PI - 0.8, PI + 0.8); g.stroke(); } g.restore(); } },
    pata: patita('#453072', lin, 24),
    brazo: segmento(15, 5.5, 4.5, c, lin), mano: garra(c, lin, 13),
  }),
  atlas: { alaI: ['alaI', -44, 4], alaD: ['alaD', 36, 4] },
  anima(a) {
    const k = cuerpo(a), { modo, u, t } = a, bate = sen(t * TAU * (modo === 'casa' ? 0.8 : modo === 'cava' || modo === 'embiste' ? 4.2 : 3.2));
    k.by += -bate * (modo === 'casa' ? 2.5 : 6) - a.G * 14; k.cr -= a.G * 0.25;
    const ab = modo === 'casa' ? 0.15 + a.G * 0.9 : 0.75; // se despereza abriendo mucho las alas
    a.pintada('alaD', ...k.en(-2, -9), k.br + 0.5 + bate * ab, -(0.95 - abs(bate) * 0.1), 0.9, 0.23);
    for (let i = 0; i < 2; i++) a.pon('pata', ...k.en(-18 + i * 13, 11), 1.9 + sen(u * TAU + i * 2.5) * 0.6);
    a.pon('panza', ...k.en(-17, 6), k.br - 0.3 + bate * 0.12);
    a.pintada('alaI', ...k.en(-8, -5), k.br + 0.12 + bate * ab * 1.15, 1, 0.92 + bate * 0.08, 0.26);
    a.miembro('brazo', 'mano', k.en(12, 12), mano(a, 0.5, 38, 22, 0.9), 15, 16, 1);
    a.cabeza(...k.en(13 + k.cx, -3 + k.cy), k.cr, a.ab);
    a.miembro('brazo', 'mano', k.en(1, 15), mano(a, 0, 24, 28, 0.9), 15, 16, 1);
    if (modo === 'cava') a.tierra(38, 38, u - 0.25);
  },
};

export const ESQUELETOS = { bolo: BOLO, hilda: HILDA, zumbo: ZUMBO, perla: PERLA, brasa: BRASA, tictac: TICTAC, nox: NOX };

/** Terrones que salen despedidos hacia atrás a cada golpe. */
export function terrones(g, x, y, fase) {
  const v = frac(fase); if (v > 0.65) return;
  const q = v / 0.65;
  // cada terrón con su tiro: hacia atrás, sube y cae
  for (const [vx, vy, r, r0] of [[52, 34, 6.5, 0], [84, 12, 4.5, 7], [106, 30, 3.4, -5], [66, -6, 5, 3]]) {
    const px = x - vx * q + r0, py = y + 2 - vy * q * 1.6 + 46 * q * q + r0 * 0.6, t_ = r * (1 - q * 0.45), g0 = q * 5 + r0;
    g.fillStyle = r > 4.8 ? '#8a5634' : '#d39a5c'; g.strokeStyle = TINTA; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < 5; i++) { const an = g0 + (i / 5) * TAU, rr = t_ * (i % 2 ? 0.7 : 1.15); g[i ? 'lineTo' : 'moveTo'](px + cos(an) * rr, py + sen(an) * rr); }
    g.closePath(); g.stroke(); g.fill();
  }
}

// ---------- contra la roca ----------
/** Ciclo del rebote (3 golpes por segundo): embiste, sale despedido y vuelve. d: empuje hacia delante. */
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
  for (const s of [-1.9, -1.15, 1.15, 1.9]) { // rayos que saltan hacia los lados y atrás
    const a = a0 + s, d0 = r + v * 26, d1 = d0 + 13 * (1 - v);
    linea(g, [cos(a) * d0, sen(a) * d0, cos(a) * d1, sen(a) * d1], TINTA, 6); linea(g, [cos(a) * d0, sen(a) * d0, cos(a) * d1, sen(a) * d1], '#fff6b0', 3);
  }
  g.restore();
}

// ---------- hoja de estampas ----------
const EXPRESIONES = ['n', 'parp', 'feliz', 'dolor', 'blanco', 'furia'];
export function hojaEsqueleto(img, d, id, col, q, propio) {
  const E = ESQUELETOS[id], c = col && col !== propio ? col : E.color, lin = d.linea, H = { q, piezas: {}, caras: {} };
  for (const [n, p] of Object.entries(E.piezas(c, lin))) H.piezas[n] = hornea(q, ...p.caja, p.pinta);
  if (d.partes.r_cuerno) { const a = d.partes.r_cuerno, [px, py] = d.rig.cuerno; H.piezas.cuerno = hornea(min(1, q * E.cabeza.e * 1.1), a[4] - px, a[5] - py, a[2], a[3], (o) => o.drawImage(img, a[0], a[1], a[2], a[3], a[4] - px, a[5] - py, a[2], a[3])); }
  for (const [n, [parte, px, py]] of Object.entries(E.atlas || {})) { const a = d.partes[parte]; H.piezas[n] = hornea(min(1, q * E.cabeza.e * 1.2), a[4] - px, a[5] - py, a[2], a[3], (o) => o.drawImage(img, a[0], a[1], a[2], a[3], a[4] - px, a[5] - py, a[2], a[3])); }
  const r = d.partes.r_cabeza, qc = min(1, q * E.cabeza.e);
  H.cara = (g) => (H.caras[g] ||= hornea(qc, r[4], r[5], r[2], r[3], (o) => {
    o.drawImage(img, r[0], r[1], r[2], r[3], r[4], r[5], r[2], r[3]);
    if (g === 'parp' || g === 'feliz' || g === 'dolor' || g === 'blanco') d.ojos.forEach(([x, y, rx, ry, piel], i) => parpado(o, x, y, rx, ry, piel, lin, g === 'parp' ? 'cierra' : g === 'blanco' ? 'dolor' : g, i ? -1 : 1));
    if (g === 'furia') { cejas(o, d.ojos, lin); tenir(o, 'rgba(255,80,30,.22)'); }
    if (g === 'blanco') tenir(o, 'rgba(255,255,255,.6)');
  }));
  for (const g of EXPRESIONES) H.cara(g);
  return H;
}

/** Cuatro poses clave por ciclo, cada una sostenida un par de cuadros. */
export const sostenido = (u) => (Math.floor(u * 4) + suave(entre((frac(u * 4) - 0.45) / 0.55, 0, 1))) / 4;
const CADENCIA = { cava: 1.9, anda: 1.7, embiste: 3.2, golpe: 1, feliz: 1, casa: 0.3 };
/**
 * Pinta un personaje articulado. g en unidades del títere con el origen en su centro.
 * p: pose; m: dirección suavizada {dx,dy,s}. Como mucho 13 drawImage.
 */
export function pintaEsqueleto(g, H, d, id, p, m) {
  const { t, e } = p, E = ESQUELETOS[id], o = p.o;
  const modo = e === 'dolor' ? 'golpe' : e === 'habilidad' ? 'embiste' : e === 'muerde' || e === 'furia' ? 'cava' : e === 'feliz' ? 'feliz' : o.vel === 0 || (!o.cola && o.vel === undefined) ? 'casa' : 'anda';
  let u = t * CADENCIA[modo] * (e === 'furia' ? 1.35 : 1) * (modo === 'anda' ? 0.75 + min(1, p.vel) : 1);
  // cavando: cuatro poses clave, cada una sostenida un par de cuadros y un paso rápido entre ellas
  if (modo === 'cava') u = sostenido(u);
  // en casa: cada pocos segundos se da la vuelta a mirar y hace un gesto suyo (G va de 0 a 1 y vuelve)
  const casa = modo === 'casa', semilla = id.charCodeAt(0) * 0.37, mira = casa ? entre(sen(t * 0.55 + semilla) * 7, -1, 1) : m.s, lado = (mira < 0 ? -1 : 1) * max(0.35, abs(mira));
  const cabeceo = casa ? 0 : Math.atan2(m.dy, abs(m.dx) + 1e-3), vez = frac(t / 3.6 + semilla), G = casa && vez < 0.34 ? sen((vez / 0.34) * PI) : 0;
  const roca = o.choque && !casa && modo !== 'golpe' ? rebote(t) : null;
  const gesto = modo === 'golpe' ? (((t * 12) | 0) % 2 ? 'blanco' : 'dolor') : roca?.duele ? 'dolor' : e === 'feliz' ? 'feliz' : e === 'furia' ? 'furia' : (t % 3.4) > 3.24 ? 'parp' : 'n';
  const vuelta = 1 - min(1, abs(mira)); // al darse la vuelta se estira hacia arriba
  g.save();
  if (roca) g.translate(m.dx * roca.d, m.dy * roca.d);
  g.scale(lado, 1 + vuelta * 0.14); g.rotate(cabeceo);
  if (roca && roca.d < 0) g.scale(1 + roca.d / 110, 1 - roca.d / 130);
  const a = {
    modo, u, t, e, G, ab: entre(p.ab, 0, 1.2),
    pon(n, x, y, ang = 0, sx = 1, sy = 1) { g.save(); g.translate(x, y); g.rotate(ang); g.scale(sx, sy); pon(g, H.piezas[n]); g.restore(); },
    /** Dos huesos desde `raiz` hasta `fin`; `codo` dice hacia qué lado dobla. */
    miembro(na, nb, raiz, fin, la, lb, codo) {
      const dx = fin[0] - raiz[0], dy = fin[1] - raiz[1], l = entre(Math.hypot(dx, dy), abs(la - lb) + 1, la + lb - 0.5), base = Math.atan2(dy, dx);
      const a1 = base + codo * Math.acos(entre((la * la + l * l - lb * lb) / (2 * la * l), -1, 1)), x = raiz[0] + cos(a1) * la, y = raiz[1] + sen(a1) * la;
      this.pon(na, raiz[0], raiz[1], a1);
      this.pon(nb, x, y, Math.atan2(raiz[1] + sen(base) * l - y, raiz[0] + cos(base) * l - x));
    },
    /** Pieza recortada de la pintura, a la escala de la cabeza (o la que se diga). */
    pintada(n, x, y, ang, sx = 1, sy = 1, esc = E.cabeza.e) { this.pon(n, x, y, ang, sx * esc, sy * esc); },
    cabeza(x, y, ang, abierta, cuerno) {
      const [nx, ny] = E.cabeza.p || d.rig.cabeza, k = E.cabeza.e;
      g.save(); g.translate(x + (E.cabeza.x || 0), y + (E.cabeza.y || 0)); g.rotate(ang - cabeceo * 0.45); g.scale(k, k); g.translate(-nx, -ny);
      pon(g, H.cara(gesto));
      const giro = ang - cabeceo * 0.45; // donde cae la base del cuerno ya girada la cabeza
      // masticar: abre y cierra de golpe
      const boca = roca?.duele ? 0 : casa ? G * (E.bostezo || 0) : modo === 'cava' ? max(0, sen(u * TAU * 2)) : modo === 'golpe' ? 0 : modo === 'embiste' ? 0.9 : 0;
      if (boca > 0.25 && E.boca !== false) mordisco(g, d.boca[0], d.boca[1] - 6, d.boca[2] * 1.15 * (E.mordida || 1), boca * (0.55 + abierta * 0.4), d.linea);
      g.restore();
      if (cuerno !== undefined) {
        const [cx, cy] = d.rig.cuerno, vx = (cx - nx) * k, vy = (cy - ny) * k;
        this.pon('cuerno', x + (E.cabeza.x || 0) + vx * cos(giro) - vy * sen(giro), y + (E.cabeza.y || 0) + vx * sen(giro) + vy * cos(giro), cuerno, k * 0.85, k * 0.85);
      }
    },
    /** Terrones que salen despedidos hacia atrás a cada golpe. */
    tierra: (x, y, fase) => terrones(g, x, y, fase),
  };
  E.anima(a);
  g.restore();
  if (roca) chispazo(g, m.dx * 52, m.dy * 52 + 4, m.dx, m.dy, roca.chispa);
}
