// Abrir un cofre: 1,5 s de temblor y luz (se salta con un toque) y las piezas. El premio ya está guardado.
import { el, boton, marco, pic, ic, chip, barra } from './componentes.js';
import { icoPieza, rareza } from './armeria.js';
import { conjuntoCasi, buscadaPieza } from './metas.js';
import { cofre } from '../arte/equipo.js';
import * as B from '../meta/botin.js';

const PCT = (v) => String(Math.round(v * 10) / 10).replace('.', ',') + ' %';
const COLOR = { comun: '#b9b2c8', raro: '#4fb4ff', epico: '#c070ff', legendario: '#ffc23d', mitico: '#ff4f86' };
const NOMBRE = { comun: 'Común', raro: 'Raro', epico: 'Épico', legendario: 'Legendario', mitico: 'Mítico' };

export function monta(raiz, app) {
  const p = app.perfil, pend = B.cofresPendientes(p);
  if (!pend.total) return app.abrir('armeria');
  const tipo = pend[0].tipo, prob = B.probabilidades(p, tipo), gar = B.garantias(p);
  let abriendo = 0, res = null;
  // una idea cada vez: el primer cofre es solo el cofre; las repetidas se explican cuando hay alguna
  const mias = B.piezas(p).filter((q) => q.hallada), novato = !mias.length, hayRepetidas = mias.some((q) => q.copias > 1);
  const R = ['comun', 'raro', 'epico', 'legendario', 'mitico'];
  // mejor = su hueco está vacío, o es de más rareza que la puesta
  const mejora = (o) => { const todas = B.piezas(p), yo = todas.find((q) => q.id === o.id), va = todas.find((q) => q.hueco === o.hueco && q.puesta); return yo && !yo.puesta && (!va || R.indexOf(yo.rareza) > R.indexOf(va.rareza)); };
  const escena = pic(Math.min(360, innerWidth - 24), innerHeight < 640 ? 170 : 250, (g, w, h) => {
    const u = abriendo ? (performance.now() - abriendo) / 1000 : 0;
    cofre(g, w / 2, h * 0.62, Math.min(w * 0.6, h * 0.8), performance.now() / 1000, { tipo, estado: !abriendo ? 'cerrado' : u < 0.8 ? 'tiembla' : u < 1.5 ? 'abriendo' : 'abierto', p: (u - 0.8) / 0.7 });
  }, { vivo: true });
  const salida = el('div', { class: 'botin' });
  const seguros = (ga) => el('div', { class: 'seguros' }, ga.rarezas.filter((x) => x.posible && prob.base[x.rareza] !== undefined && x.cada > 1).slice(0, 2).map((x) => el('div', {}, el('span', {}, `${NOMBRE[x.rareza]} seguro en ${x.faltan}`), barra(1 - x.faltan / x.cada))));

  const revela = () => {
    if (res.hecho) return;
    res.hecho = true; abriendo = performance.now() - 2000; app.suena('premio');
    salida.replaceChildren(...res.piezas.map((o, i) => tarjeta(o, i)), res.chatarra ? el('div', { class: 'fila' }, '+', chip(app.datos, 'chatarra', res.chatarra)) : '', (!novato && (buscadaPieza(app) || conjuntoCasi(app))) || '');
    const q = B.cofresPendientes(p).total;
    const principal = raiz.querySelector('footer .principal');
    principal.querySelector('.rotulo').textContent = q ? `OTRO COFRE (${q})` : 'VIAJAR';
    principal.onclick = () => (q ? monta(raiz, app) : app.viajar());
  };
  function tarjeta(o, i) {
    const t = el('div', { class: 'tarjeta aparece ' + (o.nueva ? 'arena' : '') });
    const poner = () => { if (app.haz(B.equipar(p, o.id), 'premio')) { o.puesta = true; pinta(); } };
    const pinta = () => t.replaceChildren(icoPieza(o, 66), el('div', { class: 'datos' }, el('strong', {}, o.nombre), rareza(o.rareza),
      o.completa ? el('small', {}, '★ ¡Conjunto completo! Mejora para siempre') : o.nueva ? el('small', {}, '¡Nueva!') : o.accion === 'fundida' ? el('small', {}, 'Fundida: sube de nivel') : o.accion === 'chatarra' ? el('small', {}, `Reciclada: +${o.chatarra} de chatarra`) : el('small', {}, 'Repetida'),
      o.puedeFundir ? el('div', { class: 'fila izq' },
        boton('Fundir', () => { if (app.haz(B.fundir(p, o.id), 'premio')) { o.accion = 'fundida'; o.puedeFundir = false; pinta(); } }, 'verde'),
        boton([ic('chatarra', 22), `+${o.valeChatarra}`], () => { const r = B.reciclar(p, o.id); if (app.haz(r)) { o.accion = 'chatarra'; o.chatarra = r.chatarra; o.puedeFundir = false; pinta(); } })) : null),
      o.puesta ? el('div', { class: 'fila ancho' }, ic('est_hecho', 30), el('strong', {}, '¡Puesta!')) : mejora(o) ? boton('PONER', poner, 'principal poner ancho') : null);
    pinta(); t.style.animationDelay = i * 0.12 + 's';
    return t;
  }
  const abre = () => {
    if (res) return revela();
    const r = B.abrirCofre(p, tipo);
    if (!app.haz(r, 'cofre')) return;
    res = r; abriendo = performance.now();
    raiz.querySelector('footer .principal .rotulo').textContent = 'SALTAR';
    setTimeout(() => { if (res === r && escena.isConnected) revela(); }, 1500);
  };
  escena.style.pointerEvents = 'auto'; escena.onclick = abre;

  const modo = p.botin.porDefecto;
  if (!novato) salida.append(
    el('div', { class: 'odds' }, Object.entries(prob.real).filter(([, v]) => v).map(([r, v]) => el('span', { style: 'border-color:' + COLOR[r] }, `${NOMBRE[r]} ${PCT(v)}`))),
    seguros(gar),
    hayRepetidas ? el('div', { class: 'fila' }, el('small', { class: 'entera' }, 'Si sale repetida:'), ...[['preguntar', 'Pregunta'], ['fundir', 'Fundir'], ['chatarra', 'Chatarra']].map(([id, t]) => boton(t, () => { app.haz(B.porDefecto(p, id), 'clic'); monta(raiz, app); }, 'peq' + (modo === id ? ' verde' : '')))) : '',
    buscadaPieza(app) || '');
  marco(raiz, app, { titulo: prob.nombre, volver: 'armeria', monedas: ['chatarra'], escena, cuerpo: [salida], principal: { texto: 'ABRIR', onclick: abre }, viajar: false });
}
