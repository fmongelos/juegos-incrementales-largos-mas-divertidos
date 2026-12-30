// Al volver tras un tiempo: qué estabas haciendo y qué toca. Nada se ha perdido.
import { el, boton, marco, pic, ic, barra } from './componentes.js';
import { planeta } from './dibujos.js';
import { personaje } from '../arte/personajes.js';
import { iconoMision } from './hud.js';
import { avisos } from './sistemas.js';
import * as P from '../meta/progreso.js';
import { cofresPendientes } from '../meta/botin.js';

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, mundo = app.mundo(), rm = p.mundos[mundo.id];
  const escena = pic(Math.min(360, innerWidth - 24), innerHeight < 640 ? 130 : 200, (g, w, h, t) => { planeta(g, w * 0.68, h * 0.5, h * 0.34, t, mundo.id, { despierto: rm?.corazon }); personaje(g, w * 0.26, h * 0.55 + Math.sin(t * 2) * 4, h * 0.34, t, { id: p.personaje, ang: -0.2, estado: 'feliz' }); }, { vivo: true });
  const m = datos.MISIONES.find((x) => p.fijadas.includes(x.id)) || datos.MISIONES.find((x) => x.mundo === mundo.id && !p.misiones[x.id]?.estrellas.every(Boolean));
  const i = m ? (p.misiones[m.id]?.estrellas || [false, false, false]).findIndex((x) => !x) : -1;
  const cofres = cofresPendientes(p).total, puede = P.catalogo(p, datos).filter((a) => a.estado === 'comprable').length;
  marco(raiz, app, {
    titulo: '¡Has vuelto!', volver: false, escena,
    cuerpo: [
      el('div', { class: 'tarjeta arena' }, ic('mision_bajar', 40), el('div', { class: 'datos' }, el('strong', {}, `Ibas por ${mundo.nombre}`), el('small', {}, `Récord ${rm?.record || 0} de ${mundo.profundo} m`), barra((rm?.record || 0) / mundo.profundo))),
      m && i >= 0 ? boton([ic(iconoMision(m), 44), el('div', { class: 'datos' }, el('strong', {}, m.nombre), el('small', {}, m.estrellas[i].texto))], () => app.abrir('misiones'), 'tarjeta madera') : null,
      cofres ? boton([ic('mision_cofre', 44), el('div', { class: 'datos' }, el('strong', {}, `${cofres} cofre${cofres > 1 ? 's' : ''} sin abrir`))], () => app.abrir('cofre'), 'tarjeta oro') : null,
      puede ? boton([ic('rama_boca', 44), el('div', { class: 'datos' }, el('strong', {}, `${puede} mejora${puede > 1 ? 's' : ''} a tu alcance`))], () => app.abrir('mejoras'), 'tarjeta gema') : null,
      avisos(app).museo ? boton([ic('estrellaPremio', 44), el('div', { class: 'datos' }, el('strong', {}, 'Premios por recoger en el Museo'))], () => app.abrir('museo'), 'tarjeta magenta') : null,
      boton('Ir a la Madriguera', () => app.abrir('madriguera')),
    ],
  });
}
