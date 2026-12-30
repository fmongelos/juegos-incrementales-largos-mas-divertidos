// Escenas pintadas: dónde va la imagen en cada celular y dónde se para cada cosa encima.
// Todas las posiciones son fracciones de la pintura (756 x 1344).
import { TINTA, halo, madera, pieza, pCirculo, escala } from './materiales.js';
import { imagen, dibujaImagen, pintaFija, cabe } from './imagenes.js';
import { guardian } from './criaturas-mundo.js';

export const ZONAS = {
  madriguera: {
    fondo: '#3a1f22', subeCorto: 0.05,
    salas: [ // caja interior, suelo pisable y punto de los pies
      { id: 'arriba', caja: [0.28, 0.05, 0.65, 0.25], suelo: [0.34, 0.185, 0.52, 0.095], pies: [0.61, 0.245] },
      { id: 'medio', caja: [0.07, 0.39, 0.73, 0.24], suelo: [0.14, 0.52, 0.54, 0.08], pies: [0.40, 0.57] },
      { id: 'abajo', caja: [0.12, 0.70, 0.80, 0.22], suelo: [0.28, 0.84, 0.50, 0.065], pies: [0.52, 0.88] },
    ],
    luces: [[0.493, 0.11], [0.819, 0.127], [0.329, 0.418], [0.474, 0.75], [0.747, 0.737], [0.815, 0.819]],
  },
  plaza: {
    fondo: '#3a1c24', subeCorto: 0,
    // base: borde del mostrador (ahí termina el tendero); tam: su alto como fracción del alto de la pintura; toque: zona táctil
    puestos: [
      { x: 0.140, base: 0.558, tam: 0.072, toque: [0.06, 0.475, 0.17, 0.115] },
      { x: 0.712, base: 0.610, tam: 0.058, toque: [0.63, 0.545, 0.17, 0.09] },
      { x: 0.126, base: 0.792, tam: 0.086, toque: [0.02, 0.715, 0.20, 0.13] },
      { x: 0.293, base: 0.765, tam: 0.076, toque: [0.22, 0.69, 0.16, 0.10] },
      { x: 0.711, base: 0.769, tam: 0.076, toque: [0.62, 0.70, 0.16, 0.10] },
      { x: 0.897, base: 0.792, tam: 0.086, toque: [0.80, 0.72, 0.20, 0.13] },
    ],
    rueda: { x: 0.501, base: 0.858, diametro: 0.23 }, // diámetro en fracción del ANCHO
    pozo: [0.347, 0.818, 0.308, 0.059],
    luces: [[0.228, 0.183], [0.33, 0.4], [0.227, 0.468], [0.293, 0.494], [0.546, 0.493], [0.721, 0.249], [0.905, 0.188]],
  },
};

// Historia, mapa y armería: `libre` es el rectángulo donde caben texto o piezas sin tapar lo importante.
Object.assign(ZONAS, {
  historia_1: { fondo: '#1c1018', libre: [0.08, 0.80, 0.84, 0.16], luces: [[0.67, 0.71]] },
  historia_2: { fondo: '#2a1620', libre: [0.08, 0.06, 0.84, 0.16], luces: [[0.39, 0.55], [0.52, 0.57], [0.68, 0.70]] },
  historia_3: { fondo: '#2a1420', libre: [0.08, 0.77, 0.84, 0.16], luces: [] },   // quién los durmió
  escena_final: { fondo: '#2a1620', libre: [0.08, 0.77, 0.84, 0.16], luces: [] },
  escena_mapa: { fondo: '#2a1420', libre: [0.14, 0.14, 0.72, 0.64], luces: [[0.29, 0.16], [0.19, 0.35], [0.78, 0.35]] },
  escena_armeria: { fondo: '#3a2018', libre: [0.06, 0.64, 0.88, 0.24], luces: [[0.30, 0.21], [0.75, 0.16], [0.18, 0.62]] },
});

/** Dónde dibujar una pintura vertical en una pantalla w x h. En celulares largos va entre la barra de arriba
 *  y el botón de abajo (casi sin recorte); en cortos ocupa todo y las barras tapan los bordes. */
export function marco(id, w, h, { arriba = 56, abajo = 90 } = {}) {
  const largo = h / w > 2, Z = ZONAS[id] || {};
  const bx = 0, by = largo ? arriba : 0, bw = w, bh = largo ? h - arriba - abajo : h;
  const k = Math.max(bw / 756, bh / 1344), an = 756 * k, al = 1344 * k;
  const x = bx + (bw - an) / 2, y = by + (bh - al) / 2 - (largo ? 0 : (Z.subeCorto || 0) * al);
  const P = (fx, fy) => [x + fx * an, y + fy * al];
  return { x, y, an, al, P, R: ([fx, fy, fw, fh]) => ({ x: x + fx * an, y: y + fy * al, w: fw * an, h: fh * al }) };
}
/** Pinta la escena (y el color de relleno fuera de ella). Devuelve el marco para colocar lo demás. */
export function pintaEscena(g, id, w, h, t = 0, o) {
  const m = marco(id, w, h, o), Z = ZONAS[id], img = imagen(id);
  g.fillStyle = Z.fondo; g.fillRect(0, 0, w, h);
  if (img) {
    pintaFija(g, img, m.x, m.y, m.an, m.al, w, h, escala()); // fuera de la pintura queda transparente: se ve el relleno
    Z.luces.forEach(([fx, fy], i) => { const [px, py] = m.P(fx, fy); halo(g, px, py, m.an * (0.05 + 0.006 * Math.sin(t * 3 + i * 1.7)), '#ffc766', 0.45 + 0.15 * Math.sin(t * 5 + i)); });
  }
  return m;
}
/** Puesto todavía cerrado: tablas cruzadas y cartel con la condición. m: marco; p: ZONAS.plaza.puestos[i]. */
export function pintaCerrado(g, m, p, texto) {
  const [cx, base] = m.P(p.x, p.base), an = Math.max(44, m.an * 0.16), al = m.al * p.tam, cy = base - al * 0.45;
  for (const [ang, dy] of [[0.2, -al * 0.14], [-0.17, al * 0.16]]) {
    g.save(); g.translate(cx, cy + dy); g.rotate(ang); madera(g, -an / 2, -5, an, 11, { radio: 3 });
    for (const s of [-1, 1]) pieza(g, pCirculo(s * (an / 2 - 6), 0.5, 2.2), { color: '#8a8fa0', contorno: TINTA, grosor: 1 });
    g.restore();
  }
  if (!texto) return;
  g.save(); g.font = "900 11px 'Arial Black',system-ui,sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle';
  const ancho = Math.min(an * 1.2, g.measureText(texto).width + 14), x = Math.max(ancho / 2 + 3, Math.min(cx, m.x + m.an - ancho / 2 - 3));
  madera(g, x - ancho / 2, base - 4, ancho, 19, { radio: 5 });
  g.lineWidth = 3; g.strokeStyle = TINTA; g.strokeText(texto, x, base + 6, ancho - 8); g.fillStyle = '#ffe9b0'; g.fillText(texto, x, base + 6, ancho - 8);
  g.restore();
}
/** Cueva de fondo para antes del viaje, resultado o diario: oscurecida para que el texto se lea. */
export function fondoCueva(g, w, h, oscuro = 0.55) {
  g.fillStyle = '#1c0f18'; g.fillRect(0, 0, w, h);
  const v = g.globalAlpha; g.globalAlpha = v * (1 - oscuro); dibujaImagen(g, 'escena_cueva', 0, 0, w, h); g.globalAlpha = v;
}
/** Tarjeta de planeta o estandarte previo: la banda del mundo recortada a (x,y,w,h). false si no hay pintura. */
export function pintaBanda(g, mundo, x, y, w, h, { bloqueado = false, radio = 12 } = {}) {
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, radio); g.clip();
  const hay = dibujaImagen(g, `banda_${mundo}`, x, y, w, h);
  if (hay && bloqueado) { g.fillStyle = 'rgba(22,8,28,.6)'; g.fillRect(x, y, w, h); }
  g.restore();
  if (hay) { g.lineWidth = 3; g.strokeStyle = TINTA; g.beginPath(); g.roundRect(x, y, w, h, radio); g.stroke(); }
  return hay;
}

/**
 * Cartel de llegada del guardián en (x,y,w,h); t = segundos desde que aparece (entra con rebote).
 * o: {nombre, caza: true para el topo rey de la misión de cacería}
 */
export function tarjetaGuardian(g, mundo, x, y, w, h, t = 1, o = {}) {
  const k = Math.min(1, t / 0.45), e = 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, pie = o.nombre ? Math.min(34, h * 0.18) : 0;
  const img = o.caza ? imagen('arte_topo_rey') : imagen(`guardian_${mundo}`);
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(e, e);
  g.fillStyle = 'rgba(28,12,34,.9)'; g.strokeStyle = TINTA; g.lineWidth = 4; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16); g.fill(); g.stroke();
  halo(g, 0, -pie / 2, Math.min(w, h) * 0.55, '#ff7a3a', 0.55 + Math.sin(t * 5) * 0.12);
  if (img) cabe(g, img, 0, -pie / 2 + Math.sin(t * 3) * 2, w - 16, h - pie - 12);
  else guardian(g, 0, -pie / 2, Math.min(w, h - pie) * 0.62, t, { mundo });
  if (o.nombre) { g.font = `800 ${Math.round(pie * 0.62)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeText(o.nombre, 0, h / 2 - pie * 0.62, w - 12); g.fillStyle = '#ffe9b0'; g.fillText(o.nombre, 0, h / 2 - pie * 0.62, w - 12); }
  g.restore();
}
