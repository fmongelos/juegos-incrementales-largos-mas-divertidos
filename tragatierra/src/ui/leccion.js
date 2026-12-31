// Mientras se enseña algo nuevo, el botón grande ES la lección y la mano está encima. Una sola.
import { mano, visitado, abierta } from './guia.js';
import { recomendada } from './mejoras.js';
import { cofresPendientes } from '../meta/botin.js';

export function leccion(app) {
  const p = app.perfil, id = mano(p), ir = (texto, ...destino) => ({ texto, mano: true, onclick: () => app.abrir(...destino) });
  if (id === 'mejoras') return recomendada(app)?.estado === 'comprable' ? ir('IR A MEJORAS', 'mejoras', {}) : null;
  if (id === 'equipo') {
    if (!visitado(p, 'objetos') && (!visitado(p, 'equipo') || !abierta(p, 'aliados'))) return cofresPendientes(p).total ? ir('ABRIR COFRE', 'cofre', { abre: true }) : ir('VER MI EQUIPO', 'equipo', { pestana: 'objetos' });
    const a = app.datos.ALIADOS.find((x) => p.aliados[x.id]);
    return abierta(p, 'aliados') ? ir(a ? 'VER A ' + a.nombre.toUpperCase() : 'VER ALIADOS', 'equipo', { pestana: 'aliados', id: a?.id }) : null;
  }
  if (id === 'misiones') return ir('VER MISIONES', 'misiones', {});
  if (id === 'plaza') return ir('IR A LA PLAZA', 'plaza', {});
  return null;
}
