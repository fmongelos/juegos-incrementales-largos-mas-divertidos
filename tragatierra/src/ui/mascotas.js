// Mascotas: compañía y comodidad. Tocar el dibujo es acariciar.
import { el, boton, marco, pic, candado, ic } from './componentes.js';
import { cabeceraPuesto } from './mejoras.js';
import { mascota } from '../arte/mascotas.js';
import * as M from '../meta/mascotas.js';

export function monta(raiz, app) {
  const p = app.perfil, feliz = {};
  marco(raiz, app, {
    titulo: 'Mascotas', volver: 'plaza', monedas: ['gemas'], escena: cabeceraPuesto('mascotas'),
    cuerpo: M.lista(p).map((m) => el('div', { class: 'tarjeta ' + (m.elegida ? 'oro' : m.tengo ? 'madera' : 'apag') },
      boton(pic(76, 76, (g, w, h, t) => {
        g.globalAlpha = m.tengo ? 1 : 0.25; mascota(g, 38, 42, 66, t, { id: m.id, estado: feliz[m.id] > performance.now() ? 'feliz' : 'reposo' }); g.globalAlpha = 1;
      }, { vivo: m.tengo }), () => { if (!m.tengo) return app.avisa(m.como); M.acariciar(p, m.id); feliz[m.id] = performance.now() + 1500; app.suena('topo'); }, 'llano'),
      el('div', { class: 'datos' }, el('strong', {}, m.tengo ? m.nombre : '???'), el('small', {}, m.desc), m.tengo ? el('small', {}, `♥ ${m.caricias} caricias`) : candado(m.como)),
      m.tengo ? boton(m.elegida ? ic('est_hecho', 30, 'Te acompaña') : 'Lleva', () => { app.haz(M.elegir(p, m.id), 'premio'); monta(raiz, app); }, m.elegida ? 'llano' : 'verde') : null)),
  });
}
