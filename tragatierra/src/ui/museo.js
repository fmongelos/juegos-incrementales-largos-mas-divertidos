// Museo: hallazgos por mundo y logros. Lo que falta se ve como hueco.
import { el, boton, marco, ic, barra } from './componentes.js';
import { premio } from './misiones.js';
import * as S from '../meta/museo.js';
import * as L from '../meta/logros.js';

let pestana = 'salas';
export function monta(raiz, app) {
  const p = app.perfil, rehaz = () => monta(raiz, app);
  const recoge = (r) => { app.haz(r, 'premio'); rehaz(); };
  const cuerpo = pestana === 'salas'
    ? S.lista(p).map((s) => el('div', { class: 'tarjeta columna-t ' + (s.reclamado ? 'madera' : '') },
      el('strong', {}, s.nombre),
      s.hallazgos.every((h) => h.hallado) ? null : el('small', {}, `Los que faltan salen excavando en ${s.nombre.replace(/^Sala (del|de las|de la|de) /, (_, a) => ({ del: 'el ', 'de las': 'las ', 'de la': 'la ', de: '' })[a])}.`),
      el('div', { class: 'rejilla' }, s.hallazgos.map((h) => el('div', { class: 'casilla' + (h.hallado ? ' marcada' : ' vacia') }, ic(h.hallado ? 'hallazgo' : 'est_candado', 44), el('span', {}, h.hallado ? h.nombre : '???')))),
      el('small', {}, `Al completarla: ${s.bono.replace(/\biman\b/i, 'imán')} para siempre`),
      s.puede ? boton('RECOGER PREMIO', () => recoge(S.reclamar(p, s.id)), 'verde') : s.reclamado ? el('div', { class: 'fila' }, ic('est_hecho', 26), 'Premio recogido') : barra(s.hallazgos.filter((h) => h.hallado).length / (s.hallazgos.length || 1), `${s.hallazgos.filter((h) => h.hallado).length}/${s.hallazgos.length}`)))
    : L.lista(p).sort((a, b) => b.puede - a.puede || a.reclamado - b.reclamado || b.avance - a.avance).map((l) => el('div', { class: 'tarjeta ' + (l.puede ? 'oro' : l.reclamado ? 'madera' : '') },
      ic(l.reclamado ? 'est_hecho' : 'estrellaPremio', 40),
      el('div', { class: 'datos' }, el('strong', {}, l.nombre), el('small', {}, l.desc.replace(/\biman\b/gi, 'imán')), premio(app, l.premio, p.mundo), l.hecho ? null : barra(l.avance, `${l.va}/${l.meta}`)),
      l.puede ? boton('Recoger', () => recoge(L.reclamar(p, l.id)), 'verde') : null));
  marco(raiz, app, {
    titulo: 'Museo', clase: 'f-museo', monedas: ['gemas', 'fichas'], cuerpo,
    pestanas: el('div', { class: 'pestanas', role: 'tablist' }, [['salas', 'Hallazgos', 'hallazgo'], ['logros', 'Logros', 'estrellaPremio']].map(([id, t, i]) =>
      el('button', { type: 'button', role: 'tab', 'aria-selected': String(pestana === id), onclick: () => { pestana = id; raiz.dataset.pantalla = ''; rehaz(); } }, ic(i, 28), el('span', {}, t)))),
  });
}
