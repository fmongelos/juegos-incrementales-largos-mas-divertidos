// Al volver tras un tiempo: dónde ibas y un solo botón. Nada se ha perdido.
import { el, boton, marco, pic, ic, barra } from './componentes.js';
import { planeta } from './dibujos.js';
import { pintaCriatura } from './criatura.js';
import { cofresPendientes } from '../meta/botin.js';
import { abierta } from './guia.js';

export function monta(raiz, app) {
  const p = app.perfil, mundo = app.mundo(), rm = p.mundos[mundo.id], chica = innerHeight < 640;
  const cofres = abierta(p, 'equipo') ? cofresPendientes(p).total : 0;
  marco(raiz, app, {
    titulo: '¡Has vuelto!', volver: false, clase: 'calma-cueva', monedas: [],
    cuerpo: [
      el('div', { class: 'destacado' }, pic(chica ? 220 : 320, chica ? 160 : 260, (g, w, h, t) => { planeta(g, w / 2, h * 0.28, h * 0.22, t, mundo.id, { despierto: rm?.corazon }); pintaCriatura(g, w / 2, h * 0.72, w * 0.95, h * 0.54, t, { id: p.personaje, estado: 'feliz' }); }, { vivo: true }),
        el('h2', {}, `Ibas por ${mundo.nombre}`), el('div', { class: 'ancha' }, barra((rm?.record || 0) / mundo.profundo, `${Math.min(mundo.profundo, rm?.record || 0)} de ${mundo.profundo} m`))),
      cofres ? boton([ic('mision_cofre', 44), el('div', { class: 'datos' }, el('strong', {}, cofres === 1 ? '1 cofre sin abrir' : `${cofres} cofres sin abrir`))], () => app.abrir('cofre', { abre: true }), 'quieta lista') : null,
      boton('Ir a la Madriguera', () => app.abrir('madriguera'), 'quieta corta'),
    ],
    principal: { texto: 'VIAJAR', onclick: () => app.viajar() },
  });
}
