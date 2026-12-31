// Animación por piezas de las láminas pintadas (aliados y guardianes): cada extremidad se recorta de la
// ilustración por su polígono, se borra del cuerpo y gira sobre su articulación. Medidas en px de la lámina.
// pieza: {p: polígono | [cx,cy,rx,ry] (elipse), j: articulación, r: giro, x, y: vaivén, sx, sy: estirón,
//         f: desfase (vueltas), n: veces por ciclo, fijo: no se borra del cuerpo, borra: qué se borra si no es todo, atras: detrás del cuerpo}
const sen = Math.sin, TAU = Math.PI * 2, max = Math.max, min = Math.min;
const R = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y1];
/** Dos piezas en espejo. */
const par = (p, j, m, W) => [{ p, j, ...m }, { p: p.length === 4 ? [W - p[0], p[1], p[2], p[3]] : p.map((v, i) => (i % 2 ? v : W - v)), j: [W - j[0], j[1]], ...m, r: -(m.r || 0), x: -(m.x || 0) }];

export const ARTICULACIONES = {
  al_miga: { boca: [52, 133, 26], partes: [
    { p: R(35, 0, 100, 68), j: [72, 70], r: 0.5 }, { p: R(100, 18, 160, 72), j: [103, 75], r: 0.45, f: 0.25 },
    { p: R(128, 82, 172, 205), j: [150, 140], y: -15, sy: 0.08, f: 0.3, n: 2, fijo: false }, { p: R(172, 90, 220, 205), j: [180, 145], y: -18, r: 0.2, f: 0.55, n: 2 },
    { p: R(40, 168, 128, 205), j: [85, 168], x: 11, f: 0, n: 2 }] },
  al_baba: { partes: [{ p: [100, 0, 150, 0, 150, 72, 122, 82, 104, 30], j: [132, 80], r: 0.4 }, { p: [150, 0, 191, 0, 191, 45, 176, 45, 170, 80, 150, 76], j: [158, 82], r: 0.4, f: 0.4 }, { p: [0, 0, 100, 0, 100, 40, 118, 80, 118, 140, 0, 140], j: [60, 145], r: 0.16, sy: 0.1, f: 0.15 }], cuerpo: { sx: 0.12, sy: -0.08 } },
  al_conchi: { boca: [91, 112, 16], partes: [{ p: [40, 138, 27, 24], borra: [34, 154, 24, 14], j: [58, 122], r: 0.55, y: -10 }, { p: [142, 138, 27, 24], borra: [148, 154, 24, 14], j: [124, 122], r: -0.55, y: -10 }, { p: [91, 100, 47, 45], j: [91, 90], y: 13, r: 0.14, f: 0.25, n: 2, fijo: true }] },
  al_eco: { partes: [0, 1, 2, 3, 4].map((i) => ({ p: R(i * 28.2 - 2, 98, (i + 1) * 28.2 + 2, 166), borra: R(i * 28.2 - 2, 128, (i + 1) * 28.2 + 2, 166), j: [i * 28.2 + 14, 100], y: 5, sy: 0.3, x: 3, f: i * 0.2 })), cuerpo: { rot: 0.14, y: -7 } },
  al_gorgo: { boca: [76, 90, 17], partes: [{ p: [106, 98, 153, 98, 153, 150, 118, 165, 108, 150], borra: [122, 98, 153, 98, 153, 155, 128, 155], j: [106, 145], r: 0.55 }, { p: [76, 75, 40, 36], j: [76, 100], y: 9, r: 0.22, n: 2, fijo: true }, { p: R(28, 138, 62, 170), borra: R(28, 156, 62, 170), j: [52, 132], r: 0.4, y: -7 }, { p: R(91, 138, 125, 170), borra: R(91, 156, 125, 170), j: [101, 132], r: -0.4, y: -7 }], cuerpo: { sy: 0.07, sx: -0.05 } },
  al_lumi: { partes: [...par([0, 8, 52, 8, 60, 34, 42, 48, 36, 72, 0, 70], [48, 50], { r: 0.7, sy: 0.15, n: 3 }, 177), { p: [86, 135, 54, 52], j: [87, 96], r: 0.18, f: 0.3, fijo: true }], cuerpo: { y: -9 } },
  al_mazo: { partes: [{ p: [122, 98, 136, 52, 170, 36, 200, 45, 200, 95, 170, 115, 135, 125], j: [126, 112], r: 0.75, y: 8, n: 2 }, ...par(R(0, 128, 58, 165), [50, 122], { r: 0.35, y: -9, n: 2 }, 180), { p: [72, 40, 56, 40], j: [80, 80], r: 0.1, y: -5, f: 0.3, fijo: true }] },
  al_olfa: { partes: [...par([0, 88, 52, 92, 56, 140, 40, 168, 0, 165], [50, 112], { r: 0.75, y: 10, n: 2 }, 200), { p: [100, 88, 33, 33], j: [100, 88], sx: 0.3, sy: 0.3, r: 0.4, n: 2, fijo: true }], cuerpo: { rot: 0.1, y: 6 } },
  al_pelusa: { partes: [...par([0, 40, 46, 40, 52, 80, 30, 96, 0, 88], [50, 72], { r: 0.75, sy: 0.2, n: 3 }, 200), { p: R(70, 0, 110, 30), j: [90, 34], r: 0.5, f: 0.2 }], cuerpo: { y: -10, sy: 0.08, sx: -0.06 } },
  al_petardo: { partes: [...par(R(8, 164, 62, 200), [50, 162], { r: 0.6, y: -10, n: 2 }, 140), { p: R(86, 0, 140, 42), j: [86, 34], r: 0.35, sx: 0.25, sy: 0.25, n: 4 }], cuerpo: { rot: 0.16, y: -8 } },
  al_polo: { partes: par(R(0, 96, 76, 170), [37, 92], { r: 0.35, x: 9, n: 2 }, 182), cuerpo: { sy: 0.1, sx: -0.08, y: -6 } },
  al_trino: { partes: [...par([0, 104, 34, 98, 44, 140, 22, 158, 0, 150], [38, 112], { r: 1.0, n: 3 }, 174), { p: R(55, 0, 120, 58), j: [88, 62], r: 0.3, f: 0.2 }, ...par(R(42, 172, 86, 200), [68, 170], { y: -9, r: 0.3 }, 174)], cuerpo: { y: -12, rot: 0.1 } },
  // los tres mundos abiertos: las extremidades van DETRÁS del cuerpo, con la raíz metida dentro, y del cuerpo
  // solo se borra lo que sobresale: así no puede abrirse ninguna rendija.
  guardian_huerto: { limpio: true, nucleo: [[134, 212, 104, 101], [82, 288, 188, 288, 182, 307, 164, 312, 148, 316, 135, 329, 122, 316, 106, 312, 88, 307]], partes: [
    { p: [60, 0, 210, 0, 210, 100, 164, 124, 106, 124, 60, 100], borra: R(60, 0, 210, 108), atras: true, j: [135, 122], r: 0.24, sy: 0.07, f: 0.2 },
    { p: [0, 212, 34, 214, 48, 240, 58, 268, 54, 300, 0, 300], borra: [0, 210, 27, 216, 29, 236, 35, 256, 44, 273, 53, 283, 53, 300, 0, 300], atras: true, j: [40, 250], r: 0.42, y: -9, n: 2 },
    { p: [269, 212, 235, 214, 221, 240, 211, 268, 215, 300, 269, 300], borra: [269, 210, 242, 216, 240, 236, 234, 256, 225, 273, 216, 283, 216, 300, 269, 300], atras: true, j: [229, 250], r: -0.42, y: -9, n: 2 },
    { p: [86, 296, 103, 298, 121, 308, 122, 354, 60, 354], borra: [60, 303, 92, 302, 104, 312, 116, 321, 123, 327, 123, 354, 60, 354], atras: true, j: [101, 300], r: 0.12, y: -10 },
    { p: [183, 296, 166, 298, 148, 308, 147, 354, 209, 354], borra: [209, 303, 177, 302, 165, 312, 153, 321, 146, 327, 146, 354, 209, 354], atras: true, j: [168, 300], r: -0.12, y: -10, f: 0.5 }], cuerpo: { y: -10, sy: 0.05, sx: -0.04, rot: 0.04 } },
  guardian_cristal: { limpio: true, partes: [
    { p: [25, 0, 305, 0, 305, 136, 270, 132, 213, 90, 127, 88, 58, 124, 50, 140, 25, 140], borra: [25, 0, 305, 0, 305, 130, 270, 123, 213, 80, 164, 77, 158, 84, 146, 68, 134, 88, 127, 75, 58, 114, 50, 134, 25, 134], atras: true, j: [164, 175], sy: 0.13, sx: 0.07, hunde: true },
    { p: [0, 140, 46, 140, 50, 184, 60, 196, 58, 218, 40, 240, 0, 240], borra: [0, 140, 45, 140, 48, 186, 45, 222, 40, 240, 0, 240], atras: true, j: [56, 206], r: 0.5, y: -8, n: 2 },
    { p: [329, 140, 283, 140, 279, 184, 269, 196, 271, 218, 289, 240, 329, 240], borra: [329, 140, 284, 140, 281, 186, 283, 222, 289, 240, 329, 240], atras: true, j: [273, 206], r: -0.5, y: -8, n: 2 },
    { p: [80, 262, 100, 262, 118, 280, 134, 326, 55, 326], borra: [55, 266, 85, 268, 110, 287, 136, 289, 136, 326, 55, 326], atras: true, j: [100, 276], r: 0.07, y: -11 },
    { p: [249, 262, 229, 262, 211, 280, 195, 326, 274, 326], borra: [274, 266, 244, 268, 219, 285, 193, 289, 193, 326, 274, 326], atras: true, j: [229, 276], r: -0.07, y: -11, f: 0.5 }], cuerpo: { y: -8, sy: 0.04, rot: 0.06 } },
  guardian_panal: { limpio: true, nucleo: [[163, 142, 78, 72], [163, 196, 88, 28], [88, 176, 32, 33], [239, 176, 30, 33], [163, 248, 82, 66], [145, 302, 182, 302, 163, 335],
    [56, 204, 97, 196, 100, 214, 78, 224, 86, 242, 87, 257, 62, 256, 58, 236, 70, 228, 56, 218], [236, 196, 262, 186, 270, 168, 292, 168, 290, 195, 262, 214, 236, 214], [262, 76, 305, 76, 305, 114, 290, 124, 286, 168, 291, 194, 279, 198, 276, 256, 263, 256, 268, 190, 270, 120, 262, 108]], partes: [
    { p: [0, 76, 98, 95, 91, 112, 87, 138, 87, 154, 72, 157, 60, 170, 59, 190, 66, 200, 62, 218, 72, 240, 74, 256, 0, 256],
      borra: [[0, 66, 101, 96, 92, 112, 86, 138, 86, 153, 70, 155, 57, 168, 56, 190, 64, 199, 57, 215, 65, 240, 72, 256, 0, 256]], atras: true, j: [94, 172], r: 0.3, sx: 0.12, n: 3 },
    { p: [0, 76, 98, 95, 91, 112, 87, 138, 87, 154, 72, 157, 60, 170, 59, 190, 66, 200, 62, 218, 72, 240, 74, 256, 0, 256], espejo: true, atras: true, j: [94, 172], r: 0.3, sx: 0.12, n: 3,
      borra: [[328, 80, 300, 84, 308, 100, 298, 118, 292, 122, 288, 170, 304, 188, 303, 204, 291, 206, 287, 256, 328, 256], [244, 97, 263, 88, 262, 102, 268, 113, 277, 123, 272, 162, 262, 170, 250, 148, 243, 122], [252, 228, 276, 214, 276, 256, 252, 256]] },
    { p: R(96, 0, 232, 96), borra: R(96, 0, 232, 74), j: [164, 92], r: 0.09, f: 0.2, n: 2 }], cuerpo: { y: -13, rot: 0.05, sy: 0.03 } },
  guardian_mar: { nucleo: [[132, 168, 82, 84], [136, 236, 54, 34]], partes: [{ p: [0, 188, 40, 188, 52, 228, 72, 246, 72, 318, 0, 318], j: [62, 244], r: 0.24, y: -5 }, { p: [212, 236, 232, 205, 236, 170, 252, 136, 271, 136, 271, 270, 222, 278, 205, 262], j: [214, 250], r: 0.3, f: 0.3 }, { p: R(72, 250, 138, 318), j: [106, 262], r: 0.35, sy: 0.12, f: 0.55, n: 2 }, { p: R(138, 250, 198, 318), j: [168, 262], r: -0.35, sy: 0.12, f: 0.05, n: 2 }, { p: R(20, 0, 232, 100), borra: R(20, 0, 232, 82), j: [132, 98], r: 0.14, y: -8, f: 0.25 }], cuerpo: { y: -12, sy: 0.07, sx: -0.06 } },
  guardian_fragua: { nucleo: [[150, 135, 108, 90]], partes: [{ p: R(30, 0, 100, 72), borra: R(30, 0, 100, 40), j: [66, 66], y: -12, f: 0.1 }, { p: R(196, 0, 266, 72), borra: R(196, 0, 266, 40), j: [232, 66], y: -12, f: 0.4 }, ...par(R(0, 172, 66, 231), [66, 196], { r: 0.45, y: -16, n: 2 }, 299), { p: [150, 132, 76, 44], j: [150, 100], sy: 0.35, y: 5, n: 2, fijo: true }], cuerpo: { y: -5, sy: 0.12, sx: -0.09 } },
  guardian_reloj: { nucleo: [[141, 138, 76, 98]], partes: [...par(R(0, 108, 66, 208), [66, 190], { r: 0.6, y: -8, n: 2 }, 282), { p: R(100, 232, 184, 314), j: [141, 205], r: 0.55 }, { p: R(84, 0, 200, 56), borra: R(84, 0, 200, 44), j: [141, 55], r: 0.2, y: -12, f: 0.2, n: 2 }], cuerpo: { rot: 0.07, y: -5 } },
  guardian_luna: { nucleo: [[135, 158, 88, 62]], partes: [...par(R(0, 0, 74, 108), [44, 122], { r: 0.45, y: -8, n: 2 }, 271), { p: R(78, 20, 194, 84), j: [136, 100], y: -10, r: 0.12, f: 0.3 }, ...par([0, 176, 66, 176, 76, 200, 76, 260, 0, 260], [72, 186], { r: 0.3, y: -10, n: 2 }, 271)], cuerpo: { y: -9, sy: 0.05 } },
  guardian_bostezo: { nucleo: [[151, 160, 116, 108]], partes: [{ p: R(78, 0, 286, 72), borra: R(78, 0, 286, 56), j: [150, 75], r: 0.16, y: -7, f: 0.2 }, ...par(R(0, 160, 48, 256), [52, 180], { r: 0.45, y: -8, n: 2 }, 303), ...par(R(2, 256, 80, 300), [62, 256], { r: 0.3, y: -12 }, 303), { p: [151, 190, 112, 52], j: [151, 145], sy: 0.3, y: 8, fijo: true }], cuerpo: { y: -6, sy: 0.08, sx: -0.06 } },
};

const HOJAS = new WeakMap();
const lienzo = (w, h) => (typeof document === 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));
function traza(g, p) {
  g.beginPath();
  if (p.length === 4) g.ellipse(p[0], p[1], p[2], p[3], 0, 0, TAU);
  else { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); }
}
function corta(img, def) {
  let h = HOJAS.get(img);
  if (h) return h;
  const w = img.naturalWidth || img.width, al = img.naturalHeight || img.height;
  const cuerpo = lienzo(w, al), c = cuerpo.getContext('2d'); c.drawImage(img, 0, 0);
  const partes = def.partes.map((q) => {
    const xs = q.p.length === 4 ? [q.p[0] - q.p[2], q.p[0] + q.p[2]] : q.p.filter((_, i) => !(i % 2)), ys = q.p.length === 4 ? [q.p[1] - q.p[3], q.p[1] + q.p[3]] : q.p.filter((_, i) => i % 2);
    const x = max(0, Math.floor(min(...xs))), y = max(0, Math.floor(min(...ys))), an = max(1, Math.ceil(min(w, max(...xs))) - x), la = max(1, Math.ceil(min(al, max(...ys))) - y);
    const s = lienzo(an, la), g = s.getContext('2d'); g.translate(-x, -y); traza(g, q.p); g.clip(); g.drawImage(img, 0, 0);
    if (!q.fijo) for (const hueco of Array.isArray(q.borra?.[0]) ? q.borra : [q.borra || q.p]) { c.save(); c.globalCompositeOperation = 'destination-out'; traza(c, hueco); c.fill(); c.restore(); }
    return { s, x, y, q };
  });
  // alrededor de cada articulación la pintura se queda en el cuerpo: así no se abre una rendija al girar
  for (const { x, y, s, q } of def.limpio ? [] : partes) {
    if (q.fijo) continue;
    c.save(); traza(c, q.p); c.clip(); c.beginPath(); c.arc(q.j[0], q.j[1], min(s.width, s.height) * 0.42, 0, TAU); c.clip(); c.clearRect(x, y, s.width, s.height); c.drawImage(img, 0, 0); c.restore();
  }
  // el tronco nunca queda agujereado: lo de dentro se repone tal cual
  for (const e of def.nucleo || []) { c.save(); traza(c, e); c.clip(); c.clearRect(0, 0, w, al); c.drawImage(img, 0, 0); c.restore(); }
  h = { cuerpo, partes, w, h: al }; HOJAS.set(img, h); return h;
}

/**
 * Pinta la lámina animada dentro de la caja (x, y, an, al), como `cabe`. u: fase del ciclo (0..1);
 * fuerza: tamaño del gesto; veces: golpes por ciclo; boca(g, x, y, medio ancho, abierta) si muerde.
 */
export function pintaArticulado(g, img, id, x, y, an, al, u, fuerza = 1, veces = 1, boca = null) {
  const def = ARTICULACIONES[id], H = corta(img, def), k = min(an / H.w, al / H.h);
  g.save(); g.translate(x + (an - H.w * k) / 2, y + (al - H.h * k) / 2); g.scale(k, k);
  const onda = (f = 0, n = 1) => sen((u * n * veces + f) * TAU);
  const b = def.cuerpo || { y: -4, sy: 0.05, sx: -0.04 }, m = onda(0.1) * fuerza;
  g.translate(H.w / 2, H.h); g.rotate((b.rot || 0) * m); g.scale(1 + (b.sx || 0) * m, 1 + (b.sy || 0) * m); g.translate(-H.w / 2, -H.h + (b.y || 0) * m);
  const pieza = ({ s, x: px, y: py, q }) => {
    const w = onda(q.f, q.n || 1), v = (q.hunde ? (w - 1) / 2 : w) * fuerza, [jx, jy] = q.j;
    g.save(); if (q.espejo) { g.translate(H.w, 0); g.scale(-1, 1); } g.translate(jx + (q.x || 0) * v, jy + (q.y || 0) * v); g.rotate((q.r || 0) * v); g.scale(1 + (q.sx || 0) * v, 1 + (q.sy || 0) * v); g.translate(-jx, -jy); g.drawImage(s, px, py); g.restore();
  };
  for (const p of H.partes) if (p.q.atras) pieza(p);
  g.drawImage(H.cuerpo, 0, 0);
  for (const p of H.partes) if (!p.q.atras) pieza(p);
  if (boca && def.boca) { const v = onda(0, 2); if (v > 0.1) boca(g, def.boca[0], def.boca[1] - def.boca[2] * 0.2, def.boca[2], v); }
  g.restore();
}
