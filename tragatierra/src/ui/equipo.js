import { el, boton, ficha, marco, retratoDe } from './componentes.js';
import * as P from '../meta/progreso.js';
export function monta(raiz, app) {
  const pinta = () => {
    const p = app.perfil, d = app.datos, cat = P.catalogo(p, d), cuerpo = [el('h2', {}, 'Personajes')];
    const haz = (fn) => () => { app.cambia(fn); pinta(); };
    for (const c of d.PERSONAJES) {
      const tiene = p.personajes[c.id];
      cuerpo.push(el('article', {}, retratoDe(app, c.id), el('div', {},
        el('strong', {}, c.nombre), el('small', {}, c.pasivo), el('small', { class: 'pero' }, 'Pero: ' + c.desventaja.texto), el('small', {}, `${c.habilidad.nombre}: ${c.habilidad.desc}`),
        tiene ? boton(p.personaje === c.id ? 'Elegido' : 'Elegir', haz((q) => P.elegirPersonaje(q, c.id)), p.personaje === c.id ? 'activo' : '') : el('em', {}, 'Bloqueado: misión «Al ladrón»'))));
      if (tiene) {
        cuerpo.push(ficha(app, cat.find((a) => a.tipo === 'personaje' && a.id === c.id), pinta));
        if (P.huecosTalento(p, c.id) > 0) cuerpo.push(el('p', {}, 'Elige un talento:'), ...c.talentos.filter((t) => !tiene.talentos.includes(t.id)).map((t) => boton(`${t.nombre}: ${t.desc}`, haz((q) => P.elegirTalento(q, d, c.id, t.id)))));
      }
    }
    cuerpo.push(el('h2', {}, `Aliados (llevas ${p.equipo.length} de ${Math.floor(P.statsDe(p, d).aliados)})`));
    for (const a of d.ALIADOS) {
      const tiene = p.aliados[a.id];
      cuerpo.push(el('article', {}, el('div', {}, el('strong', {}, a.nombre), el('small', {}, a.funcion),
        tiene ? boton(p.equipo.includes(a.id) ? 'En el equipo' : 'Llevar', haz((q) => P.equipar(q, d, a.id)), p.equipo.includes(a.id) ? 'activo' : '') : el('em', {}, 'Aún en su huevo: búscalo excavando y en las misiones'))));
      if (tiene) {
        cuerpo.push(ficha(app, cat.find((x) => x.tipo === 'aliado' && x.id === a.id), pinta));
        for (const f of P.formasPendientes(p, d, a.id)) cuerpo.push(el('p', {}, `Forma de nivel ${f.nivel}:`), ...f.opciones.map((o) => boton(`${o.nombre}: ${o.desc}`, haz((q) => P.elegirForma(q, d, a.id, o.id)))));
      }
    }
    marco(raiz, app, 'Equipo', cuerpo);
  };
  pinta();
}
