// Equipo: Personaje, Aliados y Objetos. En cada una, una sola cosa grande que hacer; lo demás, detrás de una fila.
import { el, boton, marco, pic, ic, hoja, conPrecio, botonGrande, porque, porqueCerrado, carta, rejilla, llano, pronto } from './componentes.js';
import { retrato, silueta, PERSONAJES as ARTE_P } from '../arte/personajes.js';
import { dibujaEquipo, NOMBRE_HUECO, cofre } from '../arte/equipo.js';
import { aliado, huevo } from '../arte/aliados.js';
import { criaturaViva } from './criatura.js';
import { mascota } from '../arte/mascotas.js';
import { MASCOTAS } from '../datos/mascotas.js';
import { equipoPuesto } from './sistemas.js';
import { icoPieza, rareza } from './armeria.js';
import { abierta, faltaPara, visita } from './guia.js';
import * as P from '../meta/progreso.js';
import * as B from '../meta/botin.js';
import { ENCARGO_DESDE, ENCARGO_CADA } from '../datos/cofres.js';

let pestana = 'personaje', vista = null;
const HUECOS = ['dientes', 'coraza', 'linterna', 'amuleto'], R = ['comun', 'raro', 'epico', 'legendario', 'mitico'];
const PESTANAS = [['personaje', 'Personaje', 'est_vida'], ['aliados', 'Aliados', 'huevo'], ['objetos', 'Objetos', 'caparazon']];
const conjuntoDe = (id) => id.slice(0, id.lastIndexOf('-'));
const PLURAL = { dientes: 'dientes', coraza: 'corazas', linterna: 'linternas', amuleto: 'amuletos' };
/** De dónde sale hoy la pieza que falta, sin nombres que no existen en pantalla. */
const sale = (app, c) => {
  if (c.fuente !== 'mision') return 'Sale en: ' + llano(app, c.donde);
  let n = ENCARGO_DESDE; while (n <= app.perfil.viajes) n += ENCARGO_CADA;
  return `La siguiente pieza llega sola al terminar tu viaje ${n}.`;
};

const consigue = (datos, id) => {
  for (const m of datos.MISIONES) { const s = m.estrellas.find((e) => e.premio?.personaje === id); if (s) return s.texto; }
  return 'Llega pronto';
};
/** La pieza suelta que mejor le sienta a un hueco vacío o peor. */
export function mejorPieza(p) {
  for (const h of HUECOS) {
    const m = B.mejorPara(p, h);
    if (m && !m.puesta && (!p.puesto[h] || m.porque !== 'Buena para este hueco')) return { ...B.piezas(p).find((q) => q.id === m.id), porque: m.porque };
  }
  return null;
}
export const cambioPieza = (q) => el('div', { class: 'cambio-pieza' }, el('p', { class: 'bueno' }, '▲ ' + q.desc), el('p', { class: 'malo' }, '▼ ' + q.contra));

export function monta(raiz, app, extra) {
  const p = app.perfil, datos = app.datos;
  if (extra !== undefined) { vista = null; pestana = extra?.pestana === 'aliados' ? 'aliados' : extra?.pestana === 'objetos' ? 'objetos' : extra?.pestana === 'personajes' ? 'personaje' : pestana;
    if (extra?.id) vista = pestana === 'aliados' ? 'a:' + extra.id : 'p:' + extra.id; }   // «VER» abre justo lo anunciado
  if (!abierta(p, 'aliados') && pestana === 'aliados') pestana = 'personaje';
  // la primera vez que hay piezas, la pestaña que se enseña es Objetos
  if (extra !== undefined && !extra?.pestana && !p.ajustes.vistas?.objetos && (p.ajustes.nav === 'paso' || B.piezas(p).some((q) => q.hallada))) pestana = 'objetos';
  if (pestana === 'objetos') visita(p, 'objetos');
  if (pestana === 'aliados') visita(p, 'aliados');
  const rehaz = () => monta(raiz, app);
  const otra = (v) => { vista = v; raiz.dataset.pantalla = ''; rehaz(); };
  const chica = innerHeight < 640, figuraLado = chica ? 150 : 270;
  const pinta = (o) => marco(raiz, app, { titulo: 'Equipo', monedas: [], clase: 'calma-nidal', volver: false, ...o });
  const pestanas = el('div', { class: 'subpestanas', role: 'tablist' }, PESTANAS.map(([id, t, i]) => {
    const ab = id !== 'aliados' || abierta(p, 'aliados');
    return el('button', { type: 'button', role: 'tab', 'aria-selected': String(pestana === id), class: ab ? '' : 'cerrada', onclick: () => { if (!ab) return porqueCerrado(raiz, app, 'aliados'); pestana = id; vista = null; raiz.dataset.pantalla = ''; rehaz(); } }, ic(ab ? i : 'est_candado', 24), el('span', {}, t));
  }));
  const fila = (dibujo, titulo, sub, fn, clase = '') => boton([dibujo, el('div', { class: 'datos' }, el('strong', {}, titulo), sub ? el('small', {}, sub) : null)], fn, 'quieta alta ' + clase);
  const subir = (tipo, id) => P.catalogo(p, datos).find((x) => x.tipo === tipo && x.id === id && x.estado !== 'max');
  const sube = (tipo, id) => { if (app.compra(tipo, id)) rehaz(); };

  // el precio va dentro del botón; si no llega, dice cuánto falta y lleva a viajar
  const subeONo = (a, fn) => (!a ? null : a.estado === 'comprable' ? { texto: conPrecio(app, 'SUBIR', a.coste), onclick: fn } : { texto: conPrecio(app, 'VIAJAR · te faltan', a.falta), onclick: () => app.viajar() });

  // ---------- personaje ----------
  if (pestana === 'personaje') {
    if (vista === 'todos') {
      return pinta({ volver: () => otra(null), cuerpo: rejilla(Object.keys(ARTE_P).map((id) => {
        const tengo = !!p.personajes[id], como = abierta(p, 'misiones') ? consigue(datos, id) : 'Se consigue con una misión';
        const cara = (lado) => pic(lado, lado, (g) => (tengo ? retrato : silueta)(g, lado / 2, lado * 0.53, lado * 0.92, 1, { id }));
        return carta(cara(96), ARTE_P[id].nombre, tengo ? (p.personaje === id ? 'Excava' : 'Elegir') : 'Sin conseguir',
          () => { if (!tengo) return porque(raiz, app, { dibujo: cara(120), titulo: ARTE_P[id].nombre, texto: como }); app.cambia((q) => P.elegirPersonaje(q, id)); app.suena('premio'); otra(null); }, p.personaje === id ? 'lista' : '');
      })) });
    }
    const ver = vista?.startsWith('p:') ? vista.slice(2) : null;
    if (ver && ver !== p.personaje && p.personajes[ver]) {
      return pinta({ volver: () => otra(null), cuerpo: el('div', { class: 'destacado' }, criaturaViva(Math.min(innerWidth - 24, 360), chica ? 180 : 320, { id: ver }), el('h2', {}, ARTE_P[ver].nombre), el('p', {}, datos.PERSONAJES.find((x) => x.id === ver)?.pasivo || '')),
        principal: { texto: 'ELEGIR', onclick: () => { app.cambia((q) => P.elegirPersonaje(q, ver)); app.suena('premio'); otra(null); } } });
    }
    const sel = p.personaje, mio = p.personajes[sel], def = datos.PERSONAJES.find((x) => x.id === sel);
    const talento = P.huecosTalento(p, sel) > 0 ? (def?.talentos || []).filter((t) => !mio.talentos.includes(t.id)) : [];
    const a = subir('personaje', sel);
    const eligeTalento = () => hoja(raiz, [el('h2', {}, 'Elige un talento'), ...talento.slice(0, 3).map((t) => fila(ic('est_nuevo', 36), t.nombre, t.desc, () => { app.cambia((q) => P.elegirTalento(q, datos, sel, t.id)); app.suena('premio'); raiz.querySelector('.velo')?.remove(); rehaz(); }))]);
    const sinAliados = !Object.keys(p.aliados).length && p.mascota;   // mascota sin aliados: también tiene puerta
    return pinta({ pestanas, monedas: a ? Object.keys(a.coste) : [], lanzar: !talento.length && !a, cuerpo: [
      el('div', { class: 'destacado' },
        criaturaViva(Math.min(innerWidth - 24, 360), chica ? 170 : 300, { id: sel, equipo: equipoPuesto(app) }),
        el('h2', {}, `${ARTE_P[sel].nombre} · nivel ${mio.nivel}`), el('p', {}, def?.pasivo || '')),
      a ? el('p', { class: 'pronto' }, `Subir: nivel ${mio.nivel} → ${mio.nivel + 1}, su don más fuerte.`) : null,
      boton([ic('est_vida', 28), el('span', {}, 'Cambiar de criatura')], () => otra('todos'), 'quieta corta'),
      sinAliados ? boton([ic('huevo', 28), el('span', {}, 'Tu mascota')], () => app.abrir('mascotas'), 'quieta corta') : null,
    ], principal: talento.length ? { texto: 'ELEGIR TALENTO', onclick: eligeTalento } : subeONo(a, () => sube('personaje', sel)) });
  }

  // ---------- aliados ----------
  if (pestana === 'aliados') {
    const huecos = Math.floor(P.statsDe(p, datos).aliados), mios = datos.ALIADOS.filter((d) => p.aliados[d.id]);
    const lleva = (id) => p.equipo.slice(0, huecos).includes(id);
    const dibuja = (id, lado, vivo) => pic(lado, lado, (g, w, h, t) => aliado(g, w / 2, h * 0.54, w * 0.78, t, { id, ang: Math.PI / 2, nivel: p.aliados[id].nivel, formas: p.aliados[id].formas }), { vivo });
    const formas = (def, pend) => hoja(raiz, [el('h2', {}, `${def.nombre} evoluciona`), el('p', {}, 'Elige una de las dos.'),
      el('div', { class: 'dos' }, pend.opciones.map((o) => boton([
        pic(110, 110, (g, w, h, t) => aliado(g, 55, 60, 82, t, { id: def.id, ang: Math.PI / 2, nivel: p.aliados[def.id].nivel, formas: { ...p.aliados[def.id].formas, [pend.nivel]: o.id } }), { vivo: true }),
        el('strong', {}, o.nombre), el('small', {}, o.desc),
      ], () => { app.cambia((q) => P.elegirForma(q, datos, def.id, o.id)); app.suena('premio'); raiz.querySelector('.velo').remove(); rehaz(); }, 'casilla')))]);
    const ficha = (def) => {
      const r = p.aliados[def.id], pend = P.formasPendientes(p, datos, def.id)[0], a = subir('aliado', def.id);
      return {
        cuerpo: el('div', { class: 'destacado' }, dibuja(def.id, figuraLado, true), el('h2', {}, `${def.nombre} · nivel ${r.nivel}`), el('p', {}, def.funcion)),
        principal: !lleva(def.id) ? { texto: 'LLEVAR', onclick: () => { app.cambia((q) => P.equipar(q, datos, def.id)); app.suena('clic'); rehaz(); } }
          : pend ? { texto: 'ELEGIR FORMA', onclick: () => formas(def, pend) } : subeONo(a, () => sube('aliado', def.id)),
      };
    };
    if (vista === 'todos') {
      const faltan = datos.ALIADOS.filter((d) => !p.aliados[d.id]);
      return pinta({ volver: () => otra(null), cuerpo: [
        rejilla(mios.map((d) => carta(dibuja(d.id, 96), d.nombre, lleva(d.id) ? 'Va contigo' : `Nivel ${p.aliados[d.id].nivel}`, () => otra('a:' + d.id), lleva(d.id) ? 'lista' : ''))),
        p.mascota ? fila(pic(68, 68, (g, w, h, t) => mascota(g, 34, 36, 58, t, { id: p.mascota })), MASCOTAS.find((x) => x.id === p.mascota)?.nombre || 'Mascota', 'Tu mascota', () => app.abrir('mascotas')) : null,
        faltan.length ? pronto(`Quedan ${faltan.length} aliados por descubrir`, () => porque(raiz, app, { dibujo: ic('huevo', 110), titulo: 'Aliados por descubrir', texto: 'Nacen de los huevos que encuentras excavando.' })) : null] });
    }
    const elegido = vista?.startsWith('a:') ? mios.find((d) => d.id === vista.slice(2)) : null;
    const def = elegido || mios.find((d) => lleva(d.id) && P.formasPendientes(p, datos, d.id)[0]) || mios.find((d) => !lleva(d.id) && p.equipo.length < huecos) || mios.find((d) => lleva(d.id)) || mios[0];
    if (!def) {
      const texto = p.huevos.length ? 'Recógelo en tu próximo viaje.' : 'Excava hasta encontrar un huevo.';
      const h = pic(figuraLado, figuraLado, (g, w, hh, t) => huevo(g, w / 2, hh * 0.55, w * 0.7, t, { mundo: app.mundo().id, estado: 'tiembla' }), { vivo: true });
      h.style.pointerEvents = 'auto'; h.dataset.porque = ''; h.onclick = () => porque(raiz, app, { dibujo: ic('huevo', 110), titulo: 'Aliados', texto: 'Nacen de los huevos. ' + texto });
      return pinta({ pestanas, lanzar: true, cuerpo: [el('div', { class: 'destacado' }, h, el('h2', {}, p.huevos.length ? 'Hay un huevo enterrado' : 'Aún sin aliados'), el('p', {}, texto)),
        p.mascota ? boton([ic('huevo', 28), el('span', {}, 'Tu mascota')], () => app.abrir('mascotas'), 'quieta corta') : null] });
    }
    const f = ficha(def), cuesta = subir('aliado', def.id);
    return pinta({ monedas: cuesta ? Object.keys(cuesta.coste) : [], pestanas, lanzar: !f.principal, volver: elegido ? () => otra('todos') : false, cuerpo: [f.cuerpo, boton([ic('huevo', 28), el('span', {}, 'Ver todos')], () => otra('todos'), 'quieta corta')], principal: f.principal });
  }

  // ---------- objetos ----------
  const todas = B.piezas(p), mias = todas.filter((q) => q.hallada), pend = B.cofresPendientes(p), mejor = mejorPieza(p), eq = equipoPuesto(app);
  const album = boton(ic('estrellaPremio', 28), () => otra('conjuntos'), 'llano chico'); album.setAttribute('aria-label', 'Conjuntos');
  // fundir, templar y fabricar solo aparecen cuando ya hay con qué
  const fabrica = (q) => {
    const c = B.costeFabricar(p, q.id);
    hoja(raiz, [icoPieza(q, 110), el('h2', {}, q.nombre), rareza(q.rareza), cambioPieza(q), c.motivo ? el('p', {}, c.motivo) : null],
      c.puede ? botonGrande({ texto: conPrecio(app, 'FABRICAR', { chatarra: c.chatarra }), onclick: () => { if (app.haz(B.fabricar(p, q.id), 'premio')) { raiz.querySelector('.velo')?.remove(); rehaz(); } } }) : []);
  };
  if (vista === 'conjuntos') {
    const l = B.conjuntos(p).filter((c) => c.tengo > 0 || c.disponible).sort((a, b) => b.tengo - a.tengo);
    const abre = (c) => hoja(raiz, [el('h2', {}, c.nombre),
      el('div', { class: 'cuatro' }, c.piezas.map((id) => { const q = todas.find((x) => x.id === id); const d = icoPieza(q, 64, { bloqueada: !q.hallada }); if (q.hallada) return d;
        const b = boton(d, () => { raiz.querySelector('.velo')?.remove(); if (B.costeFabricar(p, id).puede) return fabrica(q); porque(raiz, app, { dibujo: icoPieza(q, 110, { bloqueada: true }), titulo: q.nombre, texto: sale(app, c) }); }, 'llano');
        b.setAttribute('aria-label', q.nombre); b.dataset.porque = ''; return b; })),
      el('p', {}, `Con los 4, para siempre: ${llano(app, c.bono)}`), el('p', {}, c.completo ? '¡Completo!' : sale(app, c))]);
    return pinta({ volver: () => otra(null), cuerpo: [el('h2', { class: 'rotulo-s' }, 'Conjuntos'), ...l.map((c) => boton([
      el('div', { class: 'datos' }, el('strong', {}, `${c.nombre} · ${c.tengo}/4`), el('div', { class: 'cuatro' }, c.piezas.map((id) => { const q = todas.find((x) => x.id === id); return icoPieza(q, 52, { bloqueada: !q.hallada }); })))],
    () => abre(c), 'quieta alta'))] });
  }
  const pone = (id) => { if (app.haz(B.equipar(p, id), 'premio')) { raiz.querySelector('.velo')?.remove(); rehaz(); } };
  const despues = (id) => { const c = p.piezas[id]; c.nivel++; const d = B.piezas(p).find((q) => q.id === id).desc; c.nivel--; return d; };
  const hueco = (h) => {
    const m = B.mejorPara(p, h)?.id;
    const l = mias.filter((q) => q.hueco === h).sort((a, b) => (b.id === m) - (a.id === m) || R.indexOf(b.rareza) - R.indexOf(a.rareza));
    let id = l[0].id;
    const abre = () => {
      const sel = B.piezas(p).find((q) => q.id === id), s = B.costeSubir(p, id);
      const otra_ = (r, son) => { if (app.haz(r, son)) { rehaz(); abre(); } };
      hoja(raiz, [el('h2', {}, NOMBRE_HUECO[h]),
        l.length > 1 ? el('div', { class: 'fila' }, l.slice(0, 4).map((q) => boton(icoPieza(q, 54), () => { id = q.id; abre(); }, 'casilla' + (q.id === id ? ' marcada' : '')))) : null,
        icoPieza(sel, chica ? 64 : 110, { nivel: sel.nivel }), el('strong', {}, sel.nombre), rareza(sel.rareza), cambioPieza(sel),
        sel.repetidas ? el('div', { class: 'fila' }, boton('Fundir repetida', () => otra_(B.fundir(p, id), 'premio'), 'quieta corta'), boton(el('span', {}, `Chatarra +${sel.valeChatarra}`), () => otra_(B.reciclar(p, id)), 'quieta corta'))
          : s.puede ? [el('p', { class: 'pronto' }, `Nivel ${sel.nivel} → ${s.nivel}: ${llano(app, despues(id))}`), boton(el('span', {}, conPrecio(app, 'Subir de nivel', { chatarra: s.chatarra })), () => otra_(B.subir(p, id), 'premio'), 'quieta corta')] : null,
      ], sel.puesta ? [] : botonGrande({ texto: 'PONÉRMELO', onclick: () => pone(id) }));
    };
    abre();
  };
  const vacia = (h, dibujo) => {
    const b = boton([dibujo, el('span', {}, NOMBRE_HUECO[h])], () => porque(raiz, app, { dibujo: ic('est_candado', 96), titulo: NOMBRE_HUECO[h], texto: `Aún no tienes ${PLURAL[h]}. Salen en cofres.`,
      accion: pend.total ? { texto: 'ABRIR COFRE', onclick: () => app.abrir('cofre', { abre: true }) } : null }), 'ranura vacia');
    b.dataset.porque = ''; return b;
  };
  const ranura = (h) => {
    const q = todas.find((x) => x.id === p.puesto[h]), tengo = mias.some((x) => x.hueco === h);
    const dibujo = q ? icoPieza(q, 58) : pic(58, 58, (g) => { g.globalAlpha = tengo ? 0.7 : 0.3; dibujaEquipo(g, 29, 29, 52, 1, { conjunto: tengo ? conjuntoDe(mias.find((x) => x.hueco === h).id) : 'topo', hueco: h, marco: false }); g.globalAlpha = 1; });
    return tengo ? boton([dibujo, el('span', {}, NOMBRE_HUECO[h])], () => hueco(h), 'ranura' + (q ? ' puesta' : ''))
      : vacia(h, dibujo);
  };
  const lado = chica ? 110 : Math.min(200, innerWidth - 190);
  pinta({ pestanas, monedas: ['chatarra'], arriba: mias.length ? album : null, lanzar: !pend.total && !mejor, cuerpo: [
    el('div', { class: 'maniqui' }, el('div', { class: 'col' }, HUECOS.slice(0, 2).map(ranura)),
      criaturaViva(lado, lado + 50, { id: p.personaje }),
      el('div', { class: 'col' }, HUECOS.slice(2).map(ranura))),
    pend.total ? el('div', { class: 'destacado' }, pic(chica ? 90 : 150, chica ? 64 : 120, (g, w, h, t) => cofre(g, w / 2, h * 0.62, w * 0.7, t, { tipo: pend[0].tipo, estado: 'tiembla' }), { vivo: true }), el('h2', {}, pend.total === 1 ? 'Tienes un cofre' : `Tienes ${pend.total} cofres`))
      : mejor ? el('div', { class: 'destacado' }, el('div', { class: 'fila' }, icoPieza(mejor, 72), el('h2', {}, mejor.nombre)), el('small', {}, mejor.porque), cambioPieza(mejor))
        : el('p', { class: 'pronto' }, mias.length ? 'Toca un hueco para cambiar de pieza.' : 'Los cofres traen piezas: aparecen excavando.'),
  ], principal: pend.total ? { texto: 'ABRIR COFRE', onclick: () => app.abrir('cofre', { abre: true }) } : mejor ? { texto: 'PONÉRMELO', mano: !Object.keys(p.puesto).length, onclick: () => pone(mejor.id) } : null });
}
