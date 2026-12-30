// Equipo: personajes y aliados. Subir de nivel, talentos y la elección de forma.
import { el, boton, marco, pic, ic, hoja, precio, candado, barra } from './componentes.js';
import { retrato, silueta, PERSONAJES as ARTE_P } from '../arte/personajes.js';
import { retratoEquipado } from '../arte/equipo.js';
import { aliado, huevo } from '../arte/aliados.js';
import { equipoPuesto } from './sistemas.js';
import * as P from '../meta/progreso.js';

let pestana = 'personajes', mirando = null;

const consigue = (datos, id) => {
  for (const m of datos.MISIONES) { const s = m.estrellas.find((e) => e.premio?.personaje === id); if (s) return `Misión «${m.nombre}»: ${s.texto}`; }
  return 'Llega pronto';
};

export function monta(raiz, app, extra) {
  if (extra?.pestana) pestana = extra.pestana;
  const p = app.perfil, datos = app.datos;
  const cat = () => P.catalogo(p, datos);
  const rehaz = () => monta(raiz, app);
  const nivel = (tipo, id) => {
    const a = cat().find((x) => x.tipo === tipo && x.id === id);
    if (!a) return null;
    if (a.estado === 'max') return el('div', { class: 'fila' }, ic('est_hecho', 30), 'Nivel máximo');
    return boton([ic('est_subir', 28), `Nivel ${a.nivel + 1}`, precio(app, a.coste, a.falta)], () => { if (app.compra(tipo, id)) rehaz(); }, a.estado === 'comprable' ? 'verde' : 'apagado');
  };
  let cuerpo;
  function pestanas() {
    return el('div', { class: 'pestanas', role: 'tablist' }, [['personajes', 'Personajes', 'est_vida'], ['aliados', 'Aliados', 'huevo']].map(([id, t, i]) =>
      el('button', { type: 'button', role: 'tab', 'aria-selected': String(pestana === id), onclick: () => { pestana = id; raiz.dataset.pantalla = ''; rehaz(); } }, ic(i, 28), el('span', {}, t))));
  }

  if (pestana === 'personajes') {
    const todos = Object.keys(ARTE_P), sel = mirando || p.personaje, mio = p.personajes[sel], def = datos.PERSONAJES.find((x) => x.id === sel);
    const huecos = mio ? P.huecosTalento(p, sel) : 0;
    cuerpo = [
      el('div', { class: 'tira' }, todos.map((id) => {
        const tengo = !!p.personajes[id];
        return boton([
          pic(56, 56, (g) => (tengo ? retrato(g, 28, 30, 52, 1, { id }) : silueta(g, 28, 30, 52, 1, { id }))),
          el('span', {}, ARTE_P[id].nombre),
          p.personaje === id ? el('span', { class: 'sello' }, ic('est_hecho', 22, 'Elegido')) : tengo ? null : el('span', { class: 'sello' }, ic('est_candado', 20, 'Cerrado')),
        ], () => { mirando = id; rehaz(); }, 'casilla' + (sel === id ? ' marcada' : '') + (tengo ? '' : ' cerrada'));
      })),
      el('div', { class: 'ficha-pj' },
        pic(170, 160, (g, w, h, t) => (mio ? retratoEquipado(g, 85, 78, 130, t, { id: sel, equipo: equipoPuesto(app), estado: (t % 5) > 4 ? 'feliz' : 'reposo' }) : silueta(g, 85, 80, 140, t, { id: sel })), { vivo: !!mio }),
        el('h2', {}, ARTE_P[sel].nombre + (mio ? ` · nivel ${mio.nivel}` : ''))),
    ];
    if (def) cuerpo.push(
      el('div', { class: 'tarjeta arena' }, ic('est_vida', 34), el('div', { class: 'datos' }, el('strong', {}, def.pasivo), def.desventaja ? el('small', {}, 'Ojo: ' + def.desventaja.texto.toLowerCase()) : null)),
      def.habilidad ? el('div', { class: 'tarjeta magenta' }, ic('rayo', 34), el('div', { class: 'datos' }, el('strong', {}, def.habilidad.nombre), el('small', {}, def.habilidad.desc))) : null);
    if (!mio) cuerpo.push(candado(consigue(datos, sel)));
    else {
      cuerpo.push(nivel('personaje', sel));
      for (const t of def.talentos || []) {
        const tengo = mio.talentos.includes(t.id);
        cuerpo.push(el('div', { class: 'tarjeta ' + (tengo ? 'gema' : huecos > 0 ? '' : 'apag') }, ic(tengo ? 'est_hecho' : huecos > 0 ? 'est_nuevo' : 'est_candado', 30),
          el('div', { class: 'datos' }, el('strong', {}, t.nombre), el('small', {}, t.desc), !tengo && huecos <= 0 ? el('small', {}, 'Se elige al nivel 5 y 10') : null),
          !tengo && huecos > 0 ? boton('Elegir', () => { app.cambia((q) => P.elegirTalento(q, datos, sel, t.id)); app.suena('premio'); rehaz(); }, 'verde') : null));
      }
    }
    const listo = mio && p.personaje !== sel;
    marco(raiz, app, { titulo: 'Equipo', monedas: ['gemas', 'mineral'], cuerpo, pestanas: pestanas(), principal: listo ? { texto: 'LLEVAR A ' + ARTE_P[sel].nombre.toUpperCase(), onclick: () => { app.cambia((q) => P.elegirPersonaje(q, sel)); app.suena('premio'); rehaz(); } } : null });
    return;
  }

  const huecos = Math.floor(P.statsDe(p, datos).aliados);
  cuerpo = [el('div', { class: 'seccion' }, el('h2', {}, 'Te acompañan'), `${Math.min(huecos, p.equipo.length)}/${huecos}`),
    el('div', { class: 'huecos' }, [0, 1, 2].map((i) => {
      const id = i < huecos ? p.equipo[i] : null;
      return el('div', { class: 'casilla' + (id ? ' marcada' : ' vacia') },
        id ? pic(64, 64, (g, w, h, t) => aliado(g, 32, 34, 52, t, { id, ang: Math.PI / 2, nivel: p.aliados[id].nivel, formas: p.aliados[id].formas }), { vivo: true }) : ic(i < huecos ? 'est_nuevo' : 'est_candado', 34),
        el('span', {}, id ? datos.ALIADOS.find((a) => a.id === id)?.nombre : i < huecos ? 'Libre' : i === 1 ? 'Mejora Manada' : 'Más adelante'));
    }))];
  for (const h of p.huevos) cuerpo.push(el('div', { class: 'tarjeta arena' },
    pic(56, 60, (g, w, ht, t) => huevo(g, 28, 32, 54, t, { mundo: app.mundo().id, estado: 'tiembla' }), { vivo: true }),
    el('div', { class: 'datos' }, el('strong', {}, 'Un huevo te espera'), el('small', {}, 'Excava y recógelo en tu próximo viaje'))));
  for (const def of datos.ALIADOS) {
    const r = p.aliados[def.id];
    if (!r) {
      let como = 'Huevo escondido en un viaje';
      for (const m of datos.MISIONES) { const s = m.estrellas.find((e) => e.premio?.huevo === def.id); if (s) como = `«${m.nombre}»: ${s.texto}`; }
      cuerpo.push(el('div', { class: 'tarjeta apag' }, pic(56, 56, (g) => { g.globalAlpha = 0.25; aliado(g, 28, 30, 46, 1, { id: def.id, sombra: false }); }), el('div', { class: 'datos' }, el('strong', {}, def.funcion), candado(como))));
      continue;
    }
    const pend = P.formasPendientes(p, datos, def.id)[0], lleva = p.equipo.slice(0, huecos).includes(def.id);
    cuerpo.push(el('div', { class: 'tarjeta columna-t ' + (lleva ? 'madera' : '') },
      el('div', { class: 'fila-t' },
        pic(72, 72, (g, w, h, t) => aliado(g, 36, 38, 58, t, { id: def.id, ang: Math.PI / 2, nivel: r.nivel, formas: r.formas, estado: (t % 4) > 3 ? 'feliz' : 'reposo' }), { vivo: true }),
        el('div', { class: 'datos' }, el('strong', {}, `${def.nombre} · nivel ${r.nivel}`), barra(r.nivel / 10, r.nivel < 5 ? 'forma al 5' : r.nivel < 10 ? 'forma al 10' : 'máximo'))),
      // qué hace de nuevo a nivel 3 y 7
      el('div', { class: 'hitos' }, (def.hitos || []).map((h) => el('div', { class: r.nivel >= h.nivel ? 'si' : '' }, ic(r.nivel >= h.nivel ? 'est_hecho' : 'est_candado', 22, r.nivel >= h.nivel ? 'Ya lo hace' : 'Aún no'), el('b', {}, 'Nv ' + h.nivel), el('span', {}, h.desc)))),
      el('div', { class: 'fila-t' },
        boton(lleva ? 'Deja' : 'Lleva', () => { app.cambia((q) => P.equipar(q, datos, def.id)); app.suena('clic'); rehaz(); }, lleva ? '' : 'verde'),
        pend ? boton([ic('est_nuevo', 24), 'Elige forma'], () => formas(def, pend), 'verde crece') : nivel('aliado', def.id))));
  }
  function formas(def, pend) {
    hoja(raiz, [el('h2', {}, `${def.nombre} evoluciona`), el('p', {}, 'Elige una de las dos. Cambia de aspecto y de oficio.'),
      el('div', { class: 'dos' }, pend.opciones.map((o) => boton([
        pic(110, 110, (g, w, h, t) => aliado(g, 55, 60, 82, t, { id: def.id, ang: Math.PI / 2, nivel: p.aliados[def.id].nivel, formas: { ...p.aliados[def.id].formas, [pend.nivel]: o.id } }), { vivo: true }),
        el('strong', {}, o.nombre), el('small', {}, o.desc),
      ], () => { app.cambia((q) => P.elegirForma(q, datos, def.id, o.id)); app.suena('premio'); raiz.querySelector('.velo').remove(); rehaz(); }, 'casilla')))]);
  }
  marco(raiz, app, { titulo: 'Equipo', monedas: ['gemas', 'mineral'], cuerpo, pestanas: pestanas(), clase: 'f-nidal' });

}
