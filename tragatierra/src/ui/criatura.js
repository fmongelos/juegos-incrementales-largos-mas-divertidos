// La criatura viva en los menús: el mismo títere articulado de la partida, en reposo (respira, mira y hace su gesto).
import { pic, estaQuieto } from './componentes.js';
import { personaje } from '../arte/personajes.js';
import { dibujaPieza, conjuntoDe, CONJUNTOS } from '../arte/equipo.js';
import { halo } from '../arte/materiales.js';

// lo que ocupa cada una con tam = 100: medio ancho (se da la vuelta), por arriba y por abajo
const MEDIDA = { mordi: [188, 113, 70], bolo: [188, 120, 70], hilda: [188, 113, 70], zumbo: [188, 118, 70], perla: [137, 104, 91], brasa: [184, 182, 85], tictac: [103, 92, 91], nox: [92, 128, 91] };
const PIEZAS = { linterna: [0.88, 0.16], coraza: [0.1, 0.82], dientes: [0.9, 0.82], amuleto: [0.5, 0.92] };

/** Dentro de la caja (x,y = centro). o: {id, equipo, estado} */
export function pintaCriatura(g, x, y, w, h, t, o) {
  const [X, arriba, abajo] = MEDIDA[o.id] || MEDIDA.mordi, k = Math.min(w / (2 * X), h / (arriba + abajo));
  personaje(g, x, y + ((arriba - abajo) / 2) * k, k * 100, t, { id: o.id, estado: o.estado || 'reposo' });
  for (const hueco in PIEZAS) {
    const v = o.equipo?.[hueco], id = v && conjuntoDe(v.conjunto || v);
    if (!id) continue;
    const px = x + (PIEZAS[hueco][0] - 0.5) * w, py = y + (PIEZAS[hueco][1] - 0.5) * h + Math.sin(t * 2.6 + px) * 2, L = Math.min(56, Math.min(w, h) * 0.2);
    if (hueco === 'linterna') halo(g, px, py, L * 0.9, CONJUNTOS[id].color, 0.8);
    dibujaPieza(g, px, py, L, id, hueco);
  }
}
/** Al tocarla reacciona un momento. Devuelve «¿está contenta ahora?». */
export function mimos(lienzo, suena) {
  let hasta = 0;
  lienzo.addEventListener('pointerdown', () => { if (estaQuieto()) return; hasta = performance.now() + 1500; suena?.(); });
  return () => performance.now() < hasta;
}
export function criaturaViva(w, h, o) {
  let contenta = () => false;
  const c = pic(w, h, (g, W, H, t) => pintaCriatura(g, W / 2, H / 2, W, H, t, { ...o, estado: contenta() ? 'feliz' : o.estado }), { vivo: true, clase: 'criatura' });
  c.agil = true;
  contenta = mimos(c);
  return c;
}
