// Antes de viajar (opcional): con quién, con qué retos y desde dónde. «Viajar» nunca depende de pasar por aquí.
import { el, boton, marco, pic, ic } from './componentes.js';
import { retrato } from '../arte/personajes.js';
import { aliado } from '../arte/aliados.js';
import * as P from '../meta/progreso.js';

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, mundo = app.mundo(), rehaz = () => monta(raiz, app);
  const atajos = (mundo.atajos || []).filter((a) => p.atajos[a.id]);
  const fila = (icono, titulo, sub, extra, onclick, clase = '') => boton([icono, el('div', { class: 'datos' }, el('strong', {}, titulo), sub ? el('small', {}, sub) : null), extra], onclick, 'tarjeta ' + clase);
  marco(raiz, app, {
    titulo: 'Preparar viaje', monedas: ['gemas', 'mineral'],
    cuerpo: [
      fila(ic('mision_bajar', 44), mundo.nombre, 'Cambiar de planeta', null, () => app.abrir('mapa'), 'madera'),
      fila(pic(56, 56, (g) => retrato(g, 28, 30, 52, 1, { id: p.personaje })), datos.PERSONAJES.find((x) => x.id === p.personaje)?.nombre, 'Cambiar de personaje', null, () => app.abrir('equipo', { pestana: 'personajes' })),
      fila(p.equipo.length ? pic(56, 56, (g) => p.equipo.slice(0, 3).forEach((id, i, l) => aliado(g, 28 + (i - (l.length - 1) / 2) * 16, 32, 36, 1, { id, ang: Math.PI / 2, nivel: p.aliados[id]?.nivel, formas: p.aliados[id]?.formas }))) : ic('huevo', 48), 'Aliados', p.equipo.length ? 'Cambiar quién te sigue' : 'Todavía ninguno', null, () => app.abrir('equipo', { pestana: 'aliados' })),
      atajos.length ? fila(ic('mision_tiempo', 44), p.atajoActivo ? `Atajo: desde ${atajos.at(-1).r} m` : 'Desde la superficie', 'Toca para cambiar', ic(p.atajoActivo ? 'est_hecho' : 'est_cerrar', 30), () => { app.cambia((q) => { q.atajoActivo = !q.atajoActivo; }); rehaz(); }) : null,
      el('div', { class: 'seccion' }, el('h2', {}, 'Retos voluntarios')),
      ...datos.SELLOS.map((s) => {
        const si = p.sellos.includes(s.id);
        return fila(ic('est_peligro', 44), s.nombre, s.desc, el('b', { class: 'premio-reto' }, `+${Math.round(s.premio * 100)} %`), () => { app.cambia((q) => { q.sellos = si ? q.sellos.filter((x) => x !== s.id) : [...q.sellos, s.id]; }); app.suena('clic'); rehaz(); }, si ? 'magenta' : 'apag');
      }),
      p.mundos[mundo.id]?.corazon ? el('div', { class: 'tarjeta columna-t' }, el('strong', {}, 'Presión'), el('small', {}, 'Más reto y más premio en un planeta despierto'),
        el('div', { class: 'fila' }, [0, 1, 2, 3, 4, 5].map((n) => boton(String(n), () => { app.cambia((q) => { q.ajustes.presion = n; }); rehaz(); }, 'peq' + ((p.ajustes.presion || 0) === n ? ' verde' : ''))))) : null,
      p.fijadas.length ? el('div', { class: 'seccion' }, el('h2', {}, 'En el viaje'), ...P.configViaje(p, datos, { semilla: 1 }).misiones.filter((m) => p.fijadas.includes(m.def.id)).map((m) => el('small', {}, m.def.nombre))) : null,
    ],
  });
}
