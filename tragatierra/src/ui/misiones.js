import { el, boton, marco } from './componentes.js';
import { fijarMision } from '../meta/progreso.js';
export function monta(raiz, app) {
  const pinta = () => {
    const p = app.perfil;
    marco(raiz, app, 'Misiones', app.datos.MISIONES.map((m) => {
      const r = p.misiones[m.id], fija = p.fijadas.includes(m.id);
      return el('article', {}, el('div', {}, el('strong', {}, m.nombre), el('small', {}, `${m.tipo} · dificultad ${m.dificultad}/5`),
        ...m.estrellas.map((s, i) => el('small', { class: r?.estrellas[i] ? 'hecha' : '' }, `${r?.estrellas[i] ? '★' : '☆'} ${s.texto}${s.total ? ` (${Math.min(s.meta, r?.total[s.cuenta] || 0)}/${s.meta})` : ''}`)),
        boton(fija ? 'Fijada' : 'Fijar', () => { app.cambia((q) => fijarMision(q, m.id)); pinta(); }, fija ? 'activo' : '')));
    }));
  };
  pinta();
}
