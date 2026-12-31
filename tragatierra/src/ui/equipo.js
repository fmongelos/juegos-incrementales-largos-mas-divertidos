// Equipo, todo en una pantalla: tu criatura, sus 4 piezas, los personajes y las insignias de conjunto.
import { el, boton, marco, pic, hoja, botonGrande, porque, llano } from './componentes.js';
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
const como = (datos, id) => {
  for (const m of datos.MISIONES) { const s = m.estrellas.find((e) => e.premio?.personaje === id); if (s) return 'Meta: ' + s.texto; }
  return 'Llega pronto.';
};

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

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, baja = innerHeight < 640, todas = B.piezas(p);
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
    return boton([dibujo, el('span', {}, NOMBRE_HUECO[h])], () => hueco(h), 'e-ranura' + (q ? ' puesta' : hay ? ' hay' : ''));
  };

  // la mejora de un conjunto, en palabras de jugador
  const premio = (c) => CONJUNTOS.find((x) => x.id === c.id).premio || llano(c.bono);

  const elige = (id) => {
    if (PRONTO.includes(id)) return porque(raiz, app, { dibujo: pic(130, 150, (g, w, h) => figura(g, w, h, id, false)), titulo: ARTE_P[id].nombre, texto: 'Pronto.' });
    if (!p.personajes[id]) return porque(raiz, app, { dibujo: pic(130, 150, (g, w, h) => figura(g, w, h, id, false)), titulo: ARTE_P[id].nombre, texto: como(datos, id) });
    app.cambia((q) => P.elegirPersonaje(q, id)); app.suena('premio'); rehaz();
  };
  const gente = Object.keys(ARTE_P).map((id) => {
    const pronto = PRONTO.includes(id), tengo = !pronto && !!p.personajes[id], b = boton([pic(58, baja ? 58 : 74, (g, w, h) => figura(g, w, h, id, tengo)), pronto ? el('small', {}, 'Pronto') : null], () => elige(id), 'e-quien' + (p.personaje === id ? ' puesto' : '') + (tengo ? '' : ' no'));
    b.setAttribute('aria-label', ARTE_P[id].nombre);
    return b;
  });
  const colores = ASPECTOS.filter((a) => p.aspectos.tenidos.includes(a.id) && a.color && (!a.personaje || a.personaje === p.personaje));
  const viste = (a) => { const puesto = Object.values(p.aspectos.puestos).includes(a.id); app.cambia((q) => { const clave = a.personaje || a.tipo === 'estela' ? (a.tipo === 'estela' ? 'estela' : a.personaje) : q.personaje; if (puesto) delete q.aspectos.puestos[clave]; else q.aspectos.puestos[clave] = a.id; }); app.suena('clic'); rehaz(); };

  // conjuntos: los completos, como insignias; y solo los dos que están más cerca de completarse
  const conj = B.conjuntos(p).filter((c) => c.tengo > 0).sort((a, b) => b.tengo - a.tengo);
  const verConjunto = (c) => hoja(raiz, [el('h2', {}, c.nombre), el('div', { class: 'fila' }, c.piezas.map((id) => { const q = todas.find((x) => x.id === id); return icoPieza(q, 56, { bloqueada: !q.hallada }); })),
    el('p', { class: c.completo ? 'bueno' : 'e-falta' }, `Con 4 piezas: ${premio(c)}.`), el('p', {}, c.completo ? '¡Completo!' : `Llevas ${c.tengo} de 4`)]);
  const icoConj = (c) => icoPieza(todas.find((x) => x.id === c.piezas.find((id) => todas.find((y) => y.id === id).hallada)), 40);
  const hechos = conj.filter((c) => c.completo);
  const verHechos = () => hoja(raiz, [el('h2', {}, 'Conjuntos'), ...hechos.map((c) => boton([icoConj(c), el('span', {}, el('strong', {}, c.nombre), ` · Con 4 piezas: ${premio(c)}`)], () => verConjunto(c), 'e-insignia'))]);
  const cerca = conj.filter((c) => !c.completo && c.tengo > 0).map((c) => boton([icoConj(c), el('span', {}, el('strong', {}, `${c.nombre} ${c.tengo}/4`), el('span', { class: 'e-falta' }, ` · Con 4 piezas: ${premio(c)}`))], () => verConjunto(c), 'e-insignia'));

  // tus aliados: quién viene contigo, a qué nivel y qué hace
  const fichas = T.aliadosDe(p, datos).sort((a, b) => b.nivel - a.nivel).map((a) => el('div', { class: 'e-amigo' }, pic(46, 46, (g) => aliado(g, 23, 27, 44, 0.2, { id: a.id, ang: Math.PI / 2, nivel: a.nivel, sombra: false })),
    el('span', {}, el('strong', {}, `${a.nombre} · nivel ${a.nivel}`), el('small', {}, a.que))));
  const lado = baja ? 108 : Math.min(230, innerWidth - 200);
  marco(raiz, app, { titulo: 'Equipo', cuerpo: [
    el('div', { class: 'e-maniqui' }, el('div', { class: 'e-col' }, HUECOS.slice(0, 2).map(ranura)),
      el('div', { class: 'e-centro' }, criaturaViva(lado, baja ? 128 : 220, { id: p.personaje }), el('h2', {}, ARTE_P[p.personaje].nombre)),
      el('div', { class: 'e-col' }, HUECOS.slice(2).map(ranura))),
    el('div', { class: 'e-gente' }, gente),
    fichas.length ? el('div', { class: 'e-amigos' }, fichas) : null,
    colores.length ? el('div', { class: 'e-fila' }, colores.map((a) => { const b = boton(el('i', { style: 'background:' + a.color }), () => viste(a), 'e-color' + (Object.values(p.aspectos.puestos).includes(a.id) ? ' puesto' : '')); b.setAttribute('aria-label', a.nombre); return b; })) : null,
    hechos.length ? el('div', { class: 'e-fila' }, boton(`Conjuntos ${hechos.length}`, verHechos, 'e-conjuntos')) : null,
    cerca.length ? el('div', { class: 'e-sets' }, cerca) : hechos.length ? null : el('p', { class: 'pronto' }, 'Junta 4 piezas iguales.'),
  ] });
}
