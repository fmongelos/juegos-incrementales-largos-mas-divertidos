// Museo: hallazgos por mundo y logros. Primero lo que se puede recoger.
import { el, boton, ic, barra } from './componentes.js';
import { escaparate, olvida } from './escaparate.js';
import { premio } from './misiones.js';
import * as S from '../meta/museo.js';
import * as L from '../meta/logros.js';

let pestana = 'salas';
export function monta(raiz, app) {
  const p = app.perfil, rehaz = () => monta(raiz, app);
  const recoge = (r) => { app.haz(r, 'premio'); olvida('Museo'); rehaz(); };
  const items = pestana === 'salas'
    ? S.lista(p).map((s) => {
      const van = s.hallazgos.filter((h) => h.hallado).length, total = s.hallazgos.length || 1;
      return { id: s.id, nombre: s.nombre, sub: s.reclamado ? 'Premio recogido' : `${van} de ${total} hallazgos`,
        como: `Salen excavando: te faltan ${total - van}.`, dibuja: (lado) => { const c = ic('hallazgo', lado * 0.8, s.nombre); if (!van) c.style.opacity = '.45'; return c; },
        nota: el('div', { class: 'ancha' }, barra(van / total, `${van}/${total}`), el('small', {}, `Al completarla: ${s.bono.replace(/\biman\b/i, 'imán')}. Salen excavando.`)),
        accion: s.puede ? { texto: 'RECOGER PREMIO', onclick: () => recoge(S.reclamar(p, s.id)) } : null, orden: s.puede ? 2 : van / total };
    })
    : L.lista(p).map((l) => ({ id: l.id, nombre: l.nombre, sub: l.desc.replace(/\biman\b/gi, 'imán'),
      dibuja: (lado) => ic(l.reclamado ? 'est_hecho' : 'estrellaPremio', lado * 0.8),
      nota: el('div', { class: 'ancha' }, l.hecho ? null : barra(l.avance, `${l.va}/${l.meta}`), premio(app, l.premio, p.mundo)),
      accion: l.puede ? { texto: 'RECOGER', onclick: () => recoge(L.reclamar(p, l.id)) } : null, orden: l.puede ? 2 : l.reclamado ? -1 : l.avance }));
  escaparate(raiz, app, { titulo: 'Museo', volver: 'madriguera', monedas: [], clase: 'calma-museo', rehaz, items: items.sort((a, b) => b.orden - a.orden),
    pestanas: el('div', { class: 'subpestanas', role: 'tablist' }, [['salas', 'Hallazgos', 'hallazgo'], ['logros', 'Logros', 'estrellaPremio']].map(([id, t, i]) =>
      el('button', { type: 'button', role: 'tab', 'aria-selected': String(pestana === id), onclick: () => { pestana = id; olvida('Museo'); raiz.dataset.pantalla = ''; rehaz(); } }, ic(i, 24), el('span', {}, t)))) });
}
