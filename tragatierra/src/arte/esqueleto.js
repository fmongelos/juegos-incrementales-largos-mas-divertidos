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

// ---------- escarabajo ----------
function zarpa(g, x, color, lin) {
  for (const a of [-0.62, 0.02, 0.68]) relleno(g, poli([x - 2, -5, x + cos(a) * 17, sen(a) * 17 - 1, x - 1, 6]), color, lin, x + 6, 0, 10, 2.4);
  relleno(g, elip(x - 1, 0, 7.6, 7.6), mezcla(color, '#ffffff', 0.08), lin, x - 1, 0, 8, 2.6);
}
const BOLO = {
  cabeza: { e: 0.335, x: 6, y: 2 },
  color: '#3d98d0',
  piezas: (c, lin) => {
    const lejos = mezcla(c, lin, 0.34), oro = '#f2bd55';
    return {
      muslo: segmento(17, 7, 5.5, c, lin), muslol: segmento(17, 7, 5.5, lejos, lin),
      pie: { caja: [-12, -14, 44, 28], pinta: (g) => { relleno(g, hueso(15, 5.5, 4), c, lin, 7, 0, 12, 2.6); relleno(g, poli([13, -5, 27, 1, 26, 7, 12, 6]), mezcla(c, lin, 0.18), lin, 19, 2, 10, 2.4); } },
      piel: { caja: [-12, -14, 44, 28], pinta: (g) => { relleno(g, hueso(15, 5.5, 4), lejos, lin, 7, 0, 12, 2.6); relleno(g, poli([13, -5, 27, 1, 26, 7, 12, 6]), lejos, lin, 19, 2, 10, 2.4); } },
      brazo: segmento(19, 8, 6, c, lin), brazol: segmento(19, 8, 6, lejos, lin),
      mano: { caja: [-12, -22, 56, 44], pinta: (g) => { relleno(g, hueso(17, 5.5, 6), c, lin, 9, 0, 14, 2.6); zarpa(g, 21, mezcla(c, '#ffffff', 0.12), lin); } },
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
    const golpe = sen(u * TAU), arado = cava ? sen(u * TAU - 0.6) : 0;
    let bx = 0, by = 0, br = 0, cr = 0, cx = 0, cy = 0, abre = 0.04;
    let mc, ml, pc, pl; // manos y pies (cerca, lejos)
    const andar = (f, x0, amp, alto) => { const v = frac(f); return v < 0.6 ? [x0 + amp - (v / 0.6) * amp * 2, 44] : [x0 - amp + suave((v - 0.6) / 0.4) * amp * 2, 44 - sen(((v - 0.6) / 0.4) * PI) * alto]; };
    if (cava) {
      // la zarpa sube por delante, clava, arrastra la tierra bajo la tripa y vuelve
      const PALA = [[0, 48, 2], [0.25, 52, 36], [0.5, 4, 42], [0.72, -2, 18]], ALTA = [[0, 44, -22], [0.25, 54, 22], [0.5, 8, 40], [0.72, 2, 12]];
      mc = paso(PALA, u); ml = paso(ALTA, u + 0.5);
      pc = andar(u * 2, -20, 11, 9); pl = andar(u * 2 + 0.5, -10, 11, 9);
      bx = arado * 6; by = golpe * 5; br = arado * 0.14; cr = arado * (fur ? 0.5 : 0.4); cx = max(0, arado) * 9; cy = arado * 5;
      abre = 0.12 + abs(sen(u * TAU * 2)) * (fur ? 0.75 : 0.45);
    } else if (modo === 'anda') {
      mc = andar(u, 22, 17, 17); ml = andar(u + 0.5, 30, 17, 17); pc = andar(u + 0.5, -18, 15, 14); pl = andar(u, -8, 15, 14);
      by = -abs(sen(u * TAU)) * 6 + 2; br = sen(u * TAU) * 0.08; cr = sen(u * TAU * 2 + 1) * 0.16; cy = sen(u * TAU * 2) * 3;
      abre = 0.03 + max(0, sen(u * TAU * 2)) * 0.14;
    } else if (modo === 'embiste') {
      mc = andar(u, 30, 22, 12); ml = andar(u + 0.2, 36, 22, 12); pc = andar(u + 0.5, -26, 20, 10); pl = andar(u + 0.7, -16, 20, 10);
      cr = 0.42 + sen(t * 30) * 0.05; cx = 8; cy = 6; br = 0.1; by = sen(t * 24) * 2; abre = 0.8 + sen(t * 36) * 0.18;
    } else if (modo === 'golpe') {
      const s = sen(t * 34);
      bx = -9 + s * 4; br = -0.22; cr = -0.55 + s * 0.12; cx = -6; abre = 0.6 + s * 0.3;
      mc = [-24 + s * 5, 30]; ml = [46 - s * 5, -18]; pc = [-30, 40]; pl = [-2, 40 + s * 4];
    } else if (modo === 'feliz') {
      const salto = abs(sen(t * 7));
      by = -salto * 14; cr = sen(t * 7) * 0.18; br = -0.25;
      mc = [-26 - salto * 8, 6 - salto * 22 + sen(t * 14) * 8]; ml = [50 + sen(t * 14) * 6, -12 - salto * 16]; pc = [-20 - salto * 6, 44 - salto * 16]; pl = [-4 + salto * 6, 44 - salto * 16]; abre = 0.2 + salto * 0.4;
    } else { // en casa: respira, mira a los lados y se rasca el cuerno
      const r = sen(t * 2.4), mirar = sen(t * 0.9), rasca = max(0, sen(t * 0.55 - 1)) > 0.8 ? 1 : 0;
      br = -0.42; by = r * 2.4; cr = 0.24 + suave(entre(mirar * 2, -1, 1) / 2 + 0.5) * 0.36 - 0.34; cx = mirar * 4;
      mc = [24, 26 + r * 3]; ml = rasca ? [44 + sen(t * 16) * 4, -20 + sen(t * 16) * 6] : [32, 18 - r * 3]; pc = [-20, 44]; pl = [0, 44]; abre = 0.04 + max(0, r) * 0.08;
    }
    const tronco = (x, y) => { const c = cos(br), s = sen(br); return [bx + x * c - y * s, by + x * s + y * c]; };
    const pierna = (raiz, fin, l) => a.miembro(l ? 'muslol' : 'muslo', l ? 'piel' : 'pie', tronco(...raiz), [fin[0], fin[1]], 17, 18, -1);
    const brazo = (raiz, fin, l) => a.miembro(l ? 'brazol' : 'brazo', l ? 'manol' : 'mano', tronco(...raiz), [fin[0] + bx * 0.5, fin[1] + by * 0.5], 19, 23, 1);
    pierna([-4, 20], pl, true); brazo([10, 2], ml, true);
    if (abre > 0.2) { const bate = sen(t * 55) * 0.28; a.pon('ala', ...tronco(-6, -18), br + abre * 0.75 + bate, 1.05, 1); }
    a.pon('tronco', bx, by, br, 1 - golpe * (cava ? 0.04 : 0), 1 + golpe * (cava ? 0.05 : sen(t * 2.4) * 0.02));
    pierna([-17, 20], pc, false);
    a.pon('elitro', ...tronco(0, -20), br + abre * 0.85);
    a.cabeza(...tronco(10 + cx, -6 + cy), cr, cava ? ab : 0);
    brazo([2, 12], mc, false);
    if (cava) a.tierra(46, 44, u - 0.25);
  },
};

export const ESQUELETOS = { bolo: BOLO };

// ---------- hoja de estampas ----------
const EXPRESIONES = ['n', 'parp', 'feliz', 'dolor', 'blanco', 'furia'];
export function hojaEsqueleto(img, d, id, col, q, propio) {
  const E = ESQUELETOS[id], c = col && col !== propio ? col : E.color, lin = d.linea, H = { q, piezas: {}, caras: {} };
  for (const [n, p] of Object.entries(E.piezas(c, lin))) H.piezas[n] = hornea(q, ...p.caja, p.pinta);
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

const CADENCIA = { cava: 2.1, anda: 1.7, embiste: 3.2, golpe: 1, feliz: 1, casa: 0.3 };
/**
 * Pinta un personaje articulado. g en unidades del títere con el origen en su centro.
 * p: pose; m: dirección suavizada {dx,dy,s}. Como mucho 13 drawImage.
 */
export function pintaEsqueleto(g, H, d, id, p, m) {
  const { t, e } = p, E = ESQUELETOS[id], o = p.o;
  const modo = e === 'dolor' || o.choque ? 'golpe' : e === 'habilidad' ? 'embiste' : e === 'muerde' || e === 'furia' ? 'cava' : e === 'feliz' ? 'feliz' : o.vel === 0 || (!o.cola && o.vel === undefined) ? 'casa' : 'anda';
  const u = t * CADENCIA[modo] * (e === 'furia' ? 1.45 : 1) * (modo === 'anda' ? 0.75 + min(1, p.vel) : 1);
  const casa = modo === 'casa', lado = casa ? 1 : (m.s < 0 ? -1 : 1) * max(0.35, abs(m.s)), cabeceo = casa ? 0 : Math.atan2(m.dy, abs(m.dx) + 1e-3);
  const gesto = modo === 'golpe' ? (((t * 12) | 0) % 2 ? 'blanco' : 'dolor') : e === 'feliz' ? 'feliz' : e === 'furia' ? 'furia' : (t % 3.4) > 3.24 ? 'parp' : 'n';
  const vuelta = casa ? 0 : 1 - min(1, abs(m.s)); // al darse la vuelta se estira hacia arriba
  g.save(); g.scale(lado, 1 + vuelta * 0.14); g.rotate(cabeceo);
  const a = {
    modo, u, t, e, ab: entre(p.ab, 0, 1.2),
    pon(n, x, y, ang = 0, sx = 1, sy = 1) { g.save(); g.translate(x, y); g.rotate(ang); g.scale(sx, sy); pon(g, H.piezas[n]); g.restore(); },
    /** Dos huesos desde `raiz` hasta `fin`; `codo` dice hacia qué lado dobla. */
    miembro(na, nb, raiz, fin, la, lb, codo) {
      const dx = fin[0] - raiz[0], dy = fin[1] - raiz[1], l = entre(Math.hypot(dx, dy), abs(la - lb) + 1, la + lb - 0.5), base = Math.atan2(dy, dx);
      const a1 = base + codo * Math.acos(entre((la * la + l * l - lb * lb) / (2 * la * l), -1, 1)), x = raiz[0] + cos(a1) * la, y = raiz[1] + sen(a1) * la;
      this.pon(na, raiz[0], raiz[1], a1);
      this.pon(nb, x, y, Math.atan2(raiz[1] + sen(base) * l - y, raiz[0] + cos(base) * l - x));
    },
    cabeza(x, y, ang, abierta) {
      const [nx, ny] = d.rig.cabeza, k = E.cabeza.e;
      g.save(); g.translate(x + E.cabeza.x, y + E.cabeza.y); g.rotate(ang - cabeceo * 0.45); g.scale(k, k); g.translate(-nx, -ny);
      pon(g, H.cara(gesto));
      // masticar: abre y cierra de golpe
      const boca = modo === 'cava' ? max(0, sen(u * TAU * 2)) : modo === 'golpe' ? 0 : modo === 'embiste' ? 0.9 : 0;
      if (boca > 0.25) mordisco(g, d.boca[0], d.boca[1] - 6, d.boca[2] * 1.15, boca * (0.55 + abierta * 0.4), d.linea);
      g.restore();
    },
    /** Terrones que salen despedidos hacia atrás a cada golpe. */
    tierra(x, y, fase) {
      const v = frac(fase); if (v > 0.6) return;
      for (let i = 0; i < 4; i++) {
        const px = x - v * (50 + i * 22) + i * 4, py = y + 4 - sen((v / 0.6) * PI) * (5 + i * 4) + i * 3, r = (6 - i * 0.8) * (1 - v);
        g.fillStyle = i % 2 ? '#c98a4e' : '#8a5634'; g.strokeStyle = TINTA; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px - r, py); g.lineTo(px, py - r); g.lineTo(px + r, py + 1); g.lineTo(px + 1, py + r); g.closePath(); g.stroke(); g.fill();
      }
    },
  };
  E.anima(a);
  g.restore();
}
