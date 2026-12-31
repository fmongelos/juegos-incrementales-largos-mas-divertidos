// Abrir un cofre: 1,5 s de temblor y luz (se salta con un toque) y las piezas. El premio ya está guardado.
import { el, boton, marco, pic, hoja, barra, pon, mete, manoEncima } from './componentes.js';
import { icoPieza, rareza } from './armeria.js';
import { cofre } from '../arte/equipo.js';
import * as B from '../meta/botin.js';

const PCT = (v) => String(Math.round(v * 10) / 10).replace('.', ',') + ' %';
const COLOR = { comun: '#b9b2c8', raro: '#4fb4ff', epico: '#c070ff', legendario: '#ffc23d', mitico: '#ff4f86' };
const NOMBRE = { comun: 'Común', raro: 'Raro', epico: 'Épico', legendario: 'Legendario', mitico: 'Mítico' };

export function monta(raiz, app, extra) {
  const p = app.perfil, pend = B.cofresPendientes(p);
  if (!pend.total) return app.abrir('equipo', { pestana: 'objetos' });
  const tipo = pend[0].tipo, prob = B.probabilidades(p, tipo), gar = B.garantias(p);
  let abriendo = 0, res = null;
  // una idea cada vez: el primer cofre es solo el cofre; las repetidas se explican cuando hay alguna
  const mias = B.piezas(p).filter((q) => q.hallada), novato = !mias.length, hayRepetidas = mias.some((q) => q.copias > 1);
  const R = ['comun', 'raro', 'epico', 'legendario', 'mitico'];
  // mejor = su hueco está vacío, o es de más rareza que la puesta
  const mejora = (o) => { const todas = B.piezas(p), yo = todas.find((q) => q.id === o.id), va = todas.find((q) => q.hueco === o.hueco && q.puesta); return yo && !yo.puesta && (!va || R.indexOf(yo.rareza) > R.indexOf(va.rareza)); };
  const chica = innerHeight < 640;
  const escena = pic(Math.min(360, innerWidth - 24), chica ? 190 : 300, (g, w, h) => {
    const u = abriendo ? (performance.now() - abriendo) / 1000 : 0;
    cofre(g, w / 2, h * 0.62, Math.min(w * 0.7, h * 0.8), performance.now() / 1000, { tipo, estado: !abriendo ? 'cerrado' : u < 0.8 ? 'tiembla' : u < 1.5 ? 'abriendo' : 'abierto', p: (u - 0.8) / 0.7 });
  }, { vivo: true });
  const salida = el('div', { class: 'botin destacado' }, el('h2', {}, prob.nombre));
  const principal = () => raiz.querySelector('footer .principal');
  const manda = (texto, fn) => { principal().querySelector('.rotulo').textContent = texto; principal().onclick = fn; principal().querySelector('.manita')?.remove(); };
  const despues = () => {
    const q = B.cofresPendientes(p).total;
    manda(q ? `OTRO COFRE (${q})` : 'SEGUIR', () => (q ? monta(raiz, app) : app.abrir('equipo', { pestana: 'objetos' })));
  };
  const modo = p.botin.porDefecto;
  const probabilidades = () => hoja(raiz, [el('h2', {}, 'Probabilidades'),
    el('div', { class: 'odds' }, Object.entries(prob.real).filter(([, v]) => v).map(([r, v]) => el('span', { style: 'border-color:' + COLOR[r] }, `${NOMBRE[r]} ${PCT(v)}`))),
    el('div', { class: 'seguros' }, gar.rarezas.filter((x) => x.posible && prob.base[x.rareza] !== undefined && x.cada > 1).slice(0, 2).map((x) => el('div', {}, el('span', {}, `${NOMBRE[x.rareza]} seguro en ${x.faltan}`), barra(1 - x.faltan / x.cada)))),
    hayRepetidas ? el('p', {}, 'Si sale repetida:') : null,
    hayRepetidas ? el('div', { class: 'fila' }, [['preguntar', 'Pregunta'], ['fundir', 'Fundir'], ['chatarra', 'Chatarra']].map(([id, t]) => boton(t, () => { app.haz(B.porDefecto(p, id), 'clic'); raiz.querySelector('.velo')?.remove(); monta(raiz, app); }, 'quieta corta' + (modo === id ? ' lista' : '')))) : null]);

  const revela = () => {
    if (res.hecho) return;
    res.hecho = true; abriendo = performance.now() - 2000; app.suena('premio');
    pinta(0);
  };
  // una pieza cada vez, en grande
  function pinta(i) {
    const o = res.piezas[i], q = o && B.piezas(p).find((x) => x.id === o.id);
    const sigue = () => (i + 1 < res.piezas.length ? pinta(i + 1) : despues());
    if (!q) { pon(salida, el('h2', {}, `+${res.chatarra} de chatarra`)); return despues(); }
    pon(salida, el('div', { class: 'fila' }, icoPieza(q, 76), el('div', { class: 'datos' }, el('strong', {}, q.nombre), rareza(q.rareza))),
      o.completa ? el('p', {}, '★ ¡Conjunto completo! Mejora para siempre') : null,
      el('p', { class: 'bueno' }, 'Sirve para: ' + q.desc), el('p', { class: 'malo' }, '▼ ' + q.contra),
      o.puedeFundir ? el('div', { class: 'fila' },
        boton('Fundir', () => { if (app.haz(B.fundir(p, o.id), 'premio')) { o.puedeFundir = false; pinta(i); } }, 'quieta corta'),
        boton(el('span', {}, `Chatarra +${o.valeChatarra}`), () => { if (app.haz(B.reciclar(p, o.id))) { o.puedeFundir = false; pinta(i); } }, 'quieta corta')) : null);
    if (mejora(o)) {
      manda('PONÉRMELO', () => { if (app.haz(B.equipar(p, o.id), 'premio')) { mete(salida, el('strong', { class: 'bueno' }, '¡Puesto!')); sigue(); } });
      if (!Object.keys(p.puesto).length) principal().append(manoEncima());
    } else manda(i + 1 < res.piezas.length ? 'SIGUIENTE' : 'SEGUIR', () => (i + 1 < res.piezas.length ? pinta(i + 1) : (B.cofresPendientes(p).total ? monta(raiz, app) : app.abrir('equipo', { pestana: 'objetos' }))));
  }
  const abre = () => {
    if (res) return revela();
    const r = B.abrirCofre(p, tipo);
    if (!app.haz(r, 'cofre')) return;
    res = r; abriendo = performance.now();
    manda('SALTAR', revela);
    setTimeout(() => { if (res === r && escena.isConnected) revela(); }, 1500);
  };
  escena.style.pointerEvents = 'auto'; escena.onclick = abre;

  marco(raiz, app, { titulo: 'Cofre', volver: () => app.abrir('equipo', { pestana: 'objetos' }), monedas: ['chatarra'], clase: 'calma-armeria', escena, seccion: 'equipo',
    cuerpo: [salida, novato ? null : boton('Probabilidades', probabilidades, 'quieta corta')], principal: { texto: 'ABRIR', onclick: abre, mano: novato } });
  if (extra?.abre) abre();
}
