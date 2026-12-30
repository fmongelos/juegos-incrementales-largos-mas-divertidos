// Antes de viajar (opcional): con quién, con qué riesgo y desde dónde. «Viajar» nunca depende de pasar por aquí.
import { el, boton, marco, pic, ic, barra } from './componentes.js';
import { retrato } from '../arte/personajes.js';
import { aliado } from '../arte/aliados.js';
import * as P from '../meta/progreso.js';

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, mundo = app.mundo(), rehaz = () => monta(raiz, app);
  const y = raiz.querySelector('.cuerpo')?.scrollTop || 0;
  const despierto = !!p.mundos[mundo.id]?.corazon, record = p.mundos[mundo.id]?.record || 0;
  const nivel = despierto ? P.presionDe(p, mundo.id) : 0, retos = P.retos(p, datos), mineral = mundo.mineral.nombre.toLowerCase();
  const premioSellos = retos.filter((r) => r.activo).reduce((s, r) => s + r.premio, 0);
  const gemas = Math.round(((1 + premioSellos) * (1 + 0.2 * nivel) - 1) * 100), mas = 15 * nivel;
  const fila = (icono, titulo, sub, extra, onclick, clase = '') => boton([icono, el('div', { class: 'datos' }, el('strong', {}, titulo), sub ? el('small', {}, sub) : null), extra], onclick, 'tarjeta ' + clase);
  const cuanto = (riesgo, premio) => el('div', { class: 'cuanto' }, el('span', { class: 'riesgo' }, ic('est_peligro', 22, 'Riesgo'), riesgo), el('span', { class: 'gana' }, ic('estrellaPremio', 22, 'Premio'), premio));
  marco(raiz, app, {
    titulo: 'Preparar viaje', monedas: ['gemas', 'mineral'],
    cuerpo: [
      fila(ic('mision_bajar', 44), mundo.nombre, 'Mineral: ' + mineral, null, () => app.abrir('mapa'), 'madera'),
      fila(pic(56, 56, (g) => retrato(g, 28, 30, 52, 1, { id: p.personaje })), datos.PERSONAJES.find((x) => x.id === p.personaje)?.nombre, 'Cambiar de personaje', null, () => app.abrir('equipo', { pestana: 'personajes' })),
      fila(p.equipo.length ? pic(56, 56, (g) => p.equipo.slice(0, 3).forEach((id, i, l) => aliado(g, 28 + (i - (l.length - 1) / 2) * 16, 32, 36, 1, { id, ang: Math.PI / 2, nivel: p.aliados[id]?.nivel, formas: p.aliados[id]?.formas }))) : ic('huevo', 48), 'Aliados', p.equipo.length ? 'Cambiar quién te sigue' : 'Todavía ninguno', null, () => app.abrir('equipo', { pestana: 'aliados' })),
      ...(mundo.atajos || []).map((a) => {
        const tengo = p.atajos[a.id], usa = tengo && p.atajoActivo;
        if (tengo) return fila(ic('mision_tiempo', 44), a.nombre, usa ? `Sales desde ${a.r} m` : 'Sales desde la superficie', ic(usa ? 'est_hecho' : 'est_cerrar', 30), () => { app.cambia((q) => { q.atajoActivo = !q.atajoActivo; }); rehaz(); });
        const falta = record < a.record;
        return fila(ic('est_candado', 40), a.nombre, falta ? `Atajo: llega a ${a.record} m aquí` : 'Atajo: cómpralo en el Taller', null, () => (falta ? app.avisa(`Tu récord aquí es ${record} m de ${a.record}`) : app.abrir('mejoras')), 'apag');
      }),
      el('div', { class: 'seccion' }, el('h2', {}, 'Presión')),
      despierto ? el('div', { class: 'tarjeta columna-t' },
        el('div', { class: 'niveles' }, [0, 1, 2, 3, 4, 5].map((n) => boton(String(n), () => { app.haz(P.elegirPresion(p, n), 'clic'); rehaz(); }, 'peq' + (nivel === n ? ' verde' : '')))),
        nivel ? cuanto(`Golpes +${15 * nivel} %, gasto +${8 * nivel} %, más bichos`, `Gemas +${20 * nivel} %, ${mineral} +${mas} %`) : cuanto('Sin riesgo extra', 'Premio normal'))
        : el('div', { class: 'tarjeta columna-t apag' }, el('div', { class: 'fila-t' }, ic('est_candado', 30), el('strong', { class: 'datos' }, `Despierta ${mundo.nombre}`)),
          barra(record / mundo.profundo, `${record} de ${mundo.profundo} m`), cuanto('Hasta +75 % golpes', `Hasta +100 % gemas y +75 % ${mineral}`)),
      el('div', { class: 'seccion' }, el('h2', {}, 'Retos'), gemas ? el('b', { class: 'premio-reto' }, `Total: +${gemas} % gemas`) : null),
      ...retos.map((s) => fila(ic(s.activo ? 'est_hecho' : 'est_peligro', 40), s.nombre, s.desc, el('b', { class: 'premio-reto' }, `+${Math.round(s.premio * 100)} %`, el('small', {}, 'gemas')), () => { app.haz(P.alternarSello(p, datos, s.id), 'clic'); rehaz(); }, s.activo ? 'magenta' : '')),
      p.fijadas.length ? el('div', { class: 'seccion' }, el('h2', {}, 'En el viaje'), ...P.configViaje(p, datos, { semilla: 1 }).misiones.filter((m) => p.fijadas.includes(m.def.id)).map((m) => el('small', {}, m.def.nombre))) : null,
    ],
  });
  raiz.querySelector('.cuerpo').scrollTop = y;
}
