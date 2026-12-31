// Equipo, todo en una pantalla: tu criatura, sus 4 piezas, los personajes y las insignias de conjunto.
import { el, boton, marco, pic, hoja, botonGrande, porque, llano } from './componentes.js';
import { retrato, silueta, PERSONAJES as ARTE_P } from '../arte/personajes.js';
import { atlas } from '../arte/pintados.js';
import { RECORTES } from '../arte/recortes-datos.js';
import { dibujaEquipo, NOMBRE_HUECO } from '../arte/equipo.js';
import { criaturaViva } from './criatura.js';
import { icoPieza, rareza } from './armeria.js';
import { ASPECTOS } from '../datos/sistemas.js';
import * as P from '../meta/progreso.js';
import * as B from '../meta/botin.js';
import * as T from '../meta/tarjetas.js';

const HUECOS = ['dientes', 'coraza', 'linterna', 'amuleto'];
const PLURAL = { dientes: 'dientes', coraza: 'corazas', linterna: 'linternas', amuleto: 'amuletos' };
const como = (datos, id) => {
  for (const m of datos.MISIONES) { const s = m.estrellas.find((e) => e.premio?.personaje === id); if (s) return 'Meta: ' + s.texto; }
  return 'Llega pronto.';
};

/** La figura pintada de frente (Mordi no la tiene: va su retrato). tengo=false: en sombra. */
function figura(g, w, h, id, tengo) {
  const r = RECORTES[id]?.partes.cuerpo, img = r && atlas(id);
  if (!img) return (tengo ? retrato : silueta)(g, w / 2, h * 0.55, w * (tengo ? 1.3 : 0.9), 1, { id });
  const k = Math.min(w / r[2], h / r[3]);
  if (!tengo) { g.filter = 'brightness(0) invert(.55) sepia(1) hue-rotate(220deg)'; g.globalAlpha = 0.55; }
  g.drawImage(img, r[0], r[1], r[2], r[3], (w - r[2] * k) / 2, (h - r[3] * k) / 2, r[2] * k, r[3] * k);
  g.filter = 'none'; g.globalAlpha = 1;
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
      hoja(raiz, [el('h2', {}, q.nombre), icoPieza(q, baja ? 70 : 110), rareza(q.rareza), el('p', { class: 'bueno' }, llano(q.desc)), q.contra ? el('p', { class: 'malo' }, '▼ ' + llano(q.contra)) : null,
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

  const elige = (id) => {
    if (!p.personajes[id]) return porque(raiz, app, { dibujo: pic(130, 150, (g, w, h) => figura(g, w, h, id, false)), titulo: ARTE_P[id].nombre, texto: como(datos, id) });
    app.cambia((q) => P.elegirPersonaje(q, id)); app.suena('premio'); rehaz();
  };
  const gente = Object.keys(ARTE_P).map((id) => {
    const tengo = !!p.personajes[id], b = boton(pic(58, baja ? 58 : 74, (g, w, h) => figura(g, w, h, id, tengo)), () => elige(id), 'e-quien' + (p.personaje === id ? ' puesto' : '') + (tengo ? '' : ' no'));
    b.setAttribute('aria-label', ARTE_P[id].nombre);
    return b;
  });
  const colores = ASPECTOS.filter((a) => p.aspectos.tenidos.includes(a.id) && a.color && (!a.personaje || a.personaje === p.personaje));
  const viste = (a) => { const puesto = Object.values(p.aspectos.puestos).includes(a.id); app.cambia((q) => { const clave = a.personaje || a.tipo === 'estela' ? (a.tipo === 'estela' ? 'estela' : a.personaje) : q.personaje; if (puesto) delete q.aspectos.puestos[clave]; else q.aspectos.puestos[clave] = a.id; }); app.suena('clic'); rehaz(); };

  // conjuntos: cada uno completo da su mejora para siempre
  const conj = B.conjuntos(p).filter((c) => c.tengo > 0).sort((a, b) => b.tengo - a.tengo);
  const verConjunto = (c) => hoja(raiz, [el('h2', {}, c.nombre), el('div', { class: 'fila' }, c.piezas.map((id) => { const q = todas.find((x) => x.id === id); return icoPieza(q, 56, { bloqueada: !q.hallada }); })),
    el('p', {}, `Con los 4, para siempre: ${llano(c.bono)}`), el('p', {}, c.completo ? '¡Completo!' : `Llevas ${c.tengo} de 4`)]);
  const insignias = conj.map((c) => boton([icoPieza(todas.find((x) => x.id === c.piezas.find((id) => todas.find((y) => y.id === id).hallada)), 40),
    el('span', {}, el('strong', {}, `${c.nombre} ${c.completo ? '★' : c.tengo + '/4'}`), ` · ${llano(c.bono)}`)], () => verConjunto(c), 'e-insignia' + (c.completo ? ' lista' : '')));

  const lado = baja ? 108 : Math.min(230, innerWidth - 200);
  marco(raiz, app, { titulo: 'Equipo', cuerpo: [
    el('div', { class: 'e-maniqui' }, el('div', { class: 'e-col' }, HUECOS.slice(0, 2).map(ranura)),
      el('div', { class: 'e-centro' }, criaturaViva(lado, baja ? 128 : 220, { id: p.personaje }), el('h2', {}, ARTE_P[p.personaje].nombre)),
      el('div', { class: 'e-col' }, HUECOS.slice(2).map(ranura))),
    el('div', { class: 'e-gente' }, gente),
    colores.length ? el('div', { class: 'e-fila' }, colores.map((a) => { const b = boton(el('i', { style: 'background:' + a.color }), () => viste(a), 'e-color' + (Object.values(p.aspectos.puestos).includes(a.id) ? ' puesto' : '')); b.setAttribute('aria-label', a.nombre); return b; })) : null,
    insignias.length ? el('div', { class: 'e-sets' }, insignias) : el('p', { class: 'pronto' }, 'Junta 4 piezas iguales.'),
  ] });
}
