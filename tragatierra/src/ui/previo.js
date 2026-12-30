// Antes de viajar (opcional): con quién y con qué riesgo. «Viajar» nunca depende de pasar por aquí.
import { el, boton, marco, pic, ic, hoja } from './componentes.js';
import { retrato } from '../arte/personajes.js';
import { planeta } from './dibujos.js';
import * as P from '../meta/progreso.js';

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, mundo = app.mundo(), rehaz = () => monta(raiz, app);
  const despierto = !!p.mundos[mundo.id]?.corazon, ev = P.eventoDe(p, datos);
  const nivel = despierto ? P.presionDe(p, mundo.id) : 0, retos = P.retos(p, datos), activos = retos.filter((r) => r.activo).length;
  const chica = innerHeight < 640, lado = chica ? 90 : 170;
  const fila = (dibujo, titulo, sub, fn) => boton([dibujo, el('div', { class: 'datos' }, el('strong', {}, titulo), el('small', {}, sub))], fn, 'quieta');
  const presion = () => hoja(raiz, [el('h2', {}, 'Presión'), el('p', {}, 'Más golpes a cambio de más gemas.'),
    el('div', { class: 'volumen' }, ...[['−', -1], ['+', 1]].flatMap(([s, d], i) => [boton(s, () => { app.haz(P.elegirPresion(p, Math.max(0, Math.min(P.PRESION_MAX, P.presionDe(p, mundo.id) + d))), 'clic'); rehaz(); presion(); }, 'paso'), i ? null : el('b', {}, `${P.presionDe(p, mundo.id)}/${P.PRESION_MAX}`)])),
    el('p', {}, P.presionDe(p, mundo.id) ? `Golpes +${15 * P.presionDe(p, mundo.id)} %, gemas +${20 * P.presionDe(p, mundo.id)} %` : 'Sin riesgo extra')]);
  const verRetos = (desde = 0) => hoja(raiz, [el('h2', {}, 'Retos'), el('p', {}, 'Se cobran si llegas a la mitad de tu récord.'),
    ...retos.slice(desde, desde + 3).map((s) => boton([ic(s.activo ? 'est_hecho' : 'est_peligro', 36), el('div', { class: 'datos' }, el('strong', {}, s.nombre), el('small', {}, `${s.desc}. Paga ${s.paga}`))], () => { app.haz(P.alternarSello(p, datos, s.id), 'clic'); rehaz(); verRetos(desde); }, 'quieta' + (s.activo ? ' lista' : ''))),
    retos.length > 3 ? boton('Más retos', () => verRetos(desde + 3 >= retos.length ? 0 : desde + 3), 'quieta corta') : null]);
  marco(raiz, app, {
    titulo: 'Preparar viaje', volver: 'madriguera', monedas: ['gemas', 'mineral'], clase: 'calma-cueva',
    cuerpo: [
      el('div', { class: 'destacado' }, pic(lado, lado, (g, w, h, t) => planeta(g, w / 2, h / 2, w * 0.29, t, mundo.id, { despierto }), { vivo: true }), el('h2', {}, mundo.nombre), ev ? el('p', {}, `${ev.nombre}: ${ev.desc}`) : null),
      fila(pic(48, 48, (g) => retrato(g, 24, 26, 46, 1, { id: p.personaje })), datos.PERSONAJES.find((x) => x.id === p.personaje)?.nombre, 'Cambiar criatura', () => app.abrir('equipo', { pestana: 'personajes' })),
      despierto ? fila(ic('est_peligro', 40), 'Presión ' + nivel, nivel ? 'Más riesgo, más premio' : 'Sin riesgo extra', presion) : null,
      despierto ? fila(ic('estrellaPremio', 40), 'Retos', activos ? `${activos} activos` : 'Ninguno', () => verRetos()) : null,
      ...(mundo.atajos || []).filter((a) => p.atajos[a.id]).slice(0, 1).map((a) => fila(ic('mision_tiempo', 40), a.nombre, p.atajoActivo ? `Sales desde ${a.r} m` : 'Sales desde la superficie', () => { app.cambia((q) => { q.atajoActivo = !q.atajoActivo; }); rehaz(); })),
    ],
    principal: { texto: 'VIAJAR', onclick: () => app.viajar() },
  });
}
