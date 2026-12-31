// Equipo, todo en una pantalla: tu criatura, sus 4 piezas, los personajes y las insignias de conjunto.
import { cifra, el, boton, marco, pic, hoja, botonGrande, porque, llano } from './componentes.js';
import { retrato, PERSONAJES as ARTE_P } from '../arte/personajes.js';
import { atlas } from '../arte/pintados.js';
import { HAY_PRIMO } from '../arte/primos.js';
import { RECORTES } from '../arte/recortes-datos.js';
import { dibujaEquipo, NOMBRE_HUECO } from '../arte/equipo.js';
import { criaturaViva } from './criatura.js';
import { aliado } from '../arte/aliados.js';
import { icoPieza, rareza } from './armeria.js';
import { CONJUNTOS, ASPECTOS } from '../datos/sistemas.js';
import { PRONTO } from '../datos/pronto.js';
import * as P from '../meta/progreso.js';
import * as B from '../meta/botin.js';
import * as T from '../meta/tarjetas.js';

const HUECOS = ['dientes', 'coraza', 'linterna', 'amuleto'];
const PLURAL = { dientes: 'dientes', coraza: 'corazas', linterna: 'linternas', amuleto: 'amuletos' };
/** La única condición que falta, con su barra: «Llega a 600 m · 482/600». */
const como = (p, id) => {
  const c = P.condicion?.(p, id);
  if (!c) return 'Próximamente';
  return el('span', { class: 'e-como' }, `${c.texto} · ${cifra(Math.floor(Math.min(c.hay, c.de)))}/${cifra(c.de)}`, barra(c));
};
const barra = (c) => el('i', { class: 'e-barra' }, el('i', { style: `width:${Math.round(100 * Math.min(1, c.hay / c.de))}%` }));

/** El retrato entero dentro de la casilla: se pinta aparte, se mide lo que ocupa y se ajusta sin recortar. */
function encaja(g, w, h, pinta) {
  const L = 240, c = document.createElement('canvas'); c.width = c.height = L;
  const q = c.getContext('2d', { willReadFrequently: true }); pinta(q, L / 2, L / 2, L * 0.55);
  const d = q.getImageData(0, 0, L, L).data;
  let x0 = L, y0 = L, x1 = 0, y1 = 0;
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) if (d[(y * L + x) * 4 + 3] > 140) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 <= x0) return;
  const k = Math.min(w * 0.94 / (x1 - x0), h * 0.94 / (y1 - y0));
  g.drawImage(c, x0, y0, x1 - x0, y1 - y0, (w - (x1 - x0) * k) / 2, (h - (y1 - y0) * k) / 2, (x1 - x0) * k, (y1 - y0) * k);
}

/** La figura pintada de frente (Mordi y sus primos van con su retrato: el mismo bicho que se juega). tengo=false: en sombra. */
function figura(g, w, h, id, tengo) {
  const pinta = (q, an, al) => {
    const r = !HAY_PRIMO[id] && RECORTES[id]?.partes.cuerpo, img = r && atlas(id);
    if (!img) return encaja(q, an, al, (c, x, y, t) => retrato(c, x, y, t, 1, { id }));
    const k = Math.min(an / r[2], al / r[3]);
    q.drawImage(img, r[0], r[1], r[2], r[3], (an - r[2] * k) / 2, (al - r[3] * k) / 2, r[2] * k, r[3] * k);
  };
  if (tengo) return pinta(g, w, h);
  // en sombra: solo lo macizo del dibujo, de un color (lo casi transparente dibujaba un recuadro)
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  const q = c.getContext('2d', { willReadFrequently: true }); pinta(q, c.width, c.height);
  const d = q.getImageData(0, 0, c.width, c.height);
  for (let j = 0; j < d.data.length; j += 4) { d.data[j] = 145; d.data[j + 1] = 130; d.data[j + 2] = 180; d.data[j + 3] = d.data[j + 3] > 200 ? 140 : 0; }
  q.putImageData(d, 0, 0);
  g.drawImage(c, 0, 0, w, h);
}

let nuevos = new Set();   // lo que ha llegado desde la última visita: brilla mientras se está aquí
export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, baja = innerHeight < 640, todas = B.piezas(p);
  if (raiz.dataset.pantalla !== 'Equipo') nuevos = new Set((p.sinVer || []).map((x) => x.id));
  if (p.sinVer?.length) { P.visto(p); app.persiste(); }
  const brilla = (id) => (nuevos.has(id) ? ' p-nuevo' : '');
  const rehaz = () => monta(raiz, app);
  const pone = (id) => { if (app.haz(T.ponerse(p, id), 'premio')) { raiz.querySelector('.velo')?.remove(); rehaz(); } };

  const hueco = (h) => {
    const mias = todas.filter((q) => q.hallada && q.hueco === h);
    let id = p.puesto[h] || mias[0]?.id;
    if (!id) return porque(raiz, app, { titulo: NOMBRE_HUECO[h], texto: `Aún no tienes ${PLURAL[h]}. Salen en cofres.` });
    const abre = () => {
      const q = B.piezas(p).find((x) => x.id === id);
      hoja(raiz, [el('h2', {}, q.nombre), icoPieza(q, baja ? 70 : 110), rareza(q.rareza), el('p', { class: 'bueno' }, llano(q.desc)),
        mias.length > 1 ? el('div', { class: 'fila' }, mias.slice(0, 5).map((x) => boton(icoPieza(x, 50), () => { id = x.id; abre(); }, 'casilla' + (x.id === id ? ' marcada' : '')))) : null],
      p.puesto[h] === id ? [] : botonGrande({ texto: 'PONÉRMELO', onclick: () => pone(id) }));
    };
    abre();
  };
  const ranura = (h) => {
    const q = todas.find((x) => x.id === p.puesto[h]), hay = todas.some((x) => x.hallada && x.hueco === h);
    const dibujo = q ? icoPieza(q, 58) : pic(58, 58, (g) => { g.globalAlpha = hay ? 0.8 : 0.3; dibujaEquipo(g, 29, 29, 52, 1, { conjunto: 'topo', hueco: h, marco: false }); g.globalAlpha = 1; });
    return boton([dibujo, el('span', {}, NOMBRE_HUECO[h])], () => hueco(h), 'e-ranura' + (q ? ' puesta' : hay ? ' hay' : '') + (todas.some((x) => x.hueco === h && nuevos.has(x.id)) ? ' p-nuevo' : ''));
  };

  // la mejora de un conjunto, en palabras de jugador
  const premio = (c) => (CONJUNTOS.find((x) => x.id === c.id).premio || llano(c.bono)).replace(/ %/g, '\u00a0%');

  // cualquier personaje, abierto o no, cuenta lo mismo en la hoja de abajo: quién es, qué hace y cómo se consigue
  const elige = (id) => {
    const pronto = PRONTO.includes(id), tengo = !pronto && !!p.personajes[id], per = datos.PERSONAJES.find((x) => x.id === id);
    porque(raiz, app, { dibujo: pic(130, 150, (g, w, h) => figura(g, w, h, id, tengo)), titulo: ARTE_P[id].nombre,
      texto: [per?.pasivo ? [per.pasivo, el('br')] : null, el('strong', {}, tengo ? (p.personaje === id ? 'Excava contigo.' : 'Ya es tuyo.') : pronto ? 'Próximamente' : como(p, id))].flat().filter(Boolean),
      accion: tengo && p.personaje !== id ? { texto: 'ELEGIR', onclick: () => { app.cambia((q) => P.elegirPersonaje(q, id)); app.suena('premio'); raiz.querySelector('.velo')?.remove(); rehaz(); } } : undefined });
  };
  const gente = Object.keys(ARTE_P).map((id) => {
    const pronto = PRONTO.includes(id), tengo = !pronto && !!p.personajes[id], b = boton([pic(58, baja ? 58 : 74, (g, w, h) => figura(g, w, h, id, tengo)), pronto ? el('small', {}, 'Pronto') : !tengo && P.condicion?.(p, id) ? barra(P.condicion(p, id)) : null], () => elige(id), 'e-quien' + (p.personaje === id ? ' puesto' : '') + (tengo ? '' : ' no') + brilla(id));
    b.setAttribute('aria-label', ARTE_P[id].nombre);
    return b;
  });
  const colores = ASPECTOS.filter((a) => p.aspectos.tenidos.includes(a.id) && a.color && (!a.personaje || a.personaje === p.personaje));
  const viste = (a) => { const puesto = Object.values(p.aspectos.puestos).includes(a.id); app.cambia((q) => { const clave = a.personaje || a.tipo === 'estela' ? (a.tipo === 'estela' ? 'estela' : a.personaje) : q.personaje; if (puesto) delete q.aspectos.puestos[clave]; else q.aspectos.puestos[clave] = a.id; }); app.suena('clic'); rehaz(); };

  // conjuntos en un renglón: el que está más cerca, con sus cuatro piezas, y «Ver todos»
  const conj = B.conjuntos(p), hechos = conj.filter((c) => c.completo).length;
  const cuatro = (c, lado) => c.piezas.map((id) => { const q = todas.find((x) => x.id === id); return icoPieza(q, lado, { bloqueada: !q.hallada }); });
  const verConjunto = (c) => hoja(raiz, [el('h2', {}, c.nombre), el('div', { class: 'fila' }, cuatro(c, 56)),
    el('p', { class: c.completo ? 'bueno' : 'e-falta' }, `Con 4 piezas: ${premio(c)}.`), el('p', {}, c.completo ? '¡Completo!' : `Llevas ${c.tengo} de 4`)]);
  const verTodos = () => hoja(raiz, [el('h2', {}, 'Conjuntos'), ...[...conj].sort((a, b) => b.tengo - a.tengo).map((c) => boton([el('strong', {}, c.nombre), el('span', { class: 'e-cuatro' }, cuatro(c, 40)), el('b', {}, `${c.tengo}/4`)], () => verConjunto(c), 'e-insignia'))]);
  const cerca = conj.filter((c) => !c.completo && c.tengo > 0).sort((a, b) => b.tengo - a.tengo)[0] || conj.find((c) => c.completo) || conj[0];
  const boton1 = boton([...cuatro(cerca, baja ? 26 : 36), el('span', {}, `${cerca.tengo}/4`)], () => verConjunto(cerca), 'e-cerca');
  boton1.setAttribute('aria-label', `${cerca.nombre} ${cerca.tengo} de 4`);

  // tus aliados: una fila de caras con su nivel; al tocar, su frase
  const fichas = T.aliadosDe(p, datos).sort((a, b) => b.nivel - a.nivel).map((a) => {
    const cara = (lado) => pic(lado, lado, (g) => aliado(g, lado / 2, lado * 0.58, lado * 0.95, 0.2, { id: a.id, ang: Math.PI / 2, nivel: a.nivel, sombra: false }));
    const b = boton([cara(40), el('small', {}, `nv ${a.nivel}`)], () => porque(raiz, app, { dibujo: cara(120), titulo: `${a.nombre} · nivel ${a.nivel}`, texto: a.que }), 'e-amigo' + brilla(a.id));
    b.setAttribute('aria-label', `${a.nombre}, nivel ${a.nivel}`);
    return b;
  });
  const lado = baja ? 108 : Math.min(230, innerWidth - 200);
  marco(raiz, app, { titulo: 'Equipo', cuerpo: [
    el('div', { class: 'e-maniqui' }, el('div', { class: 'e-col' }, HUECOS.slice(0, 2).map(ranura)),
      el('div', { class: 'e-centro' }, criaturaViva(lado, baja ? 128 : 220, { id: p.personaje }), el('h2', {}, ARTE_P[p.personaje].nombre)),
      el('div', { class: 'e-col' }, HUECOS.slice(2).map(ranura))),
    el('div', { class: 'e-gente' }, gente),
    fichas.length ? el('div', { class: 'e-amigos' }, fichas) : null,
    colores.length ? el('div', { class: 'e-fila' }, colores.map((a) => { const b = boton(el('i', { style: 'background:' + a.color }), () => viste(a), 'e-color' + (Object.values(p.aspectos.puestos).includes(a.id) ? ' puesto' : '')); b.setAttribute('aria-label', a.nombre); return b; })) : null,
    el('div', { class: 'e-linea' }, boton1, boton(`Ver todos ${hechos}/${conj.length}`, verTodos, 'e-conjuntos')),
  ] });
}
