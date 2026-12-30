// Mascotas: compañía y comodidad. Tocar el dibujo es acariciar.
import { pic } from './componentes.js';
import { escaparate } from './escaparate.js';
import { mascota } from '../arte/mascotas.js';
import * as M from '../meta/mascotas.js';

export function monta(raiz, app) {
  const p = app.perfil, rehaz = () => monta(raiz, app), feliz = {};
  const items = M.lista(p).map((m) => ({
    id: m.id, nombre: m.tengo ? m.nombre : '???', sub: m.tengo ? m.desc : m.como.replace(/secreto/g, 'hallazgo'),
    dibuja: (lado, vivo) => {
      const c = pic(lado, lado, (g, w, h, t) => { g.globalAlpha = m.tengo ? 1 : 0.3; mascota(g, w / 2, h * 0.55, w * 0.85, t, { id: m.id, estado: feliz[m.id] > performance.now() ? 'feliz' : 'reposo' }); g.globalAlpha = 1; }, { vivo: vivo && m.tengo });
      if (vivo && m.tengo) { c.style.pointerEvents = 'auto'; c.onclick = () => { M.acariciar(p, m.id); feliz[m.id] = performance.now() + 1500; app.suena('topo'); }; }
      return c;
    },
    accion: m.tengo && !m.elegida ? { texto: 'LLEVAR', onclick: () => { app.haz(M.elegir(p, m.id), 'premio'); rehaz(); } } : null,
  })).sort((a, b) => (b.nombre !== '???') - (a.nombre !== '???'));
  escaparate(raiz, app, { titulo: 'Mascotas', volver: () => app.abrir('equipo', { pestana: 'aliados' }), monedas: ['gemas'], clase: 'calma-nidal', rehaz, items });
}
