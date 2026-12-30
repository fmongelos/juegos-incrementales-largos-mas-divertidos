// La Plaza: los puestos con su tendero. Los cerrados son obras con cartel de lo que falta.
import { el, boton, marco, pic, candado } from './componentes.js';
import { puesto, mostrador, tendero } from '../arte/tenderos.js';
import { ruleta } from '../arte/ruleta.js';
import { puestos } from '../meta/progreso.js';

const NOMBRE = { taller: 'Taller', nidal: 'Nidal', armeria: 'Armería', ruleta: 'Ruleta', mascotas: 'Mascotas', bazar: 'Bazar viajero', sastreria: 'Sastrería' };
const DESTINO = { taller: ['mejoras'], nidal: ['equipo', { pestana: 'aliados' }], armeria: ['armeria'], ruleta: ['ruleta'], mascotas: ['mascotas'], bazar: ['bazar'], sastreria: ['sastreria'] };

export function monta(raiz, app) {
  const w = Math.floor((Math.min(480, innerWidth) - 22) / 2), h = Math.max(104, Math.min(140, Math.round(w * 0.72)));
  marco(raiz, app, {
    titulo: 'La Plaza',
    cuerpo: [el('div', { class: 'puestos' }, puestos(app.perfil).map((s) => {
      const b = boton([
        pic(w, h, (g, W, H, t) => {
          if (s.id === 'ruleta') { g.fillStyle = '#4a2050'; g.fillRect(0, 0, W, H); ruleta(g, W / 2, H * 0.55, H * 0.34, t, { ang: s.abierto ? t * 0.4 : 0 }); }
          else { puesto(g, 0, 0, W, H, t, { id: s.id }); tendero(g, W / 2, H * 0.55, H * 0.82, t, { id: s.id }); mostrador(g, 0, 0, W, H, t, { id: s.id }); }
          if (!s.abierto) {
            g.fillStyle = '#1d0926c8'; g.fillRect(0, 0, W, H);
            g.save(); g.translate(W / 2, H * 0.45); for (const a of [-0.35, 0.35]) { g.save(); g.rotate(a); g.fillStyle = '#c98a4a'; g.strokeStyle = '#1d0926'; g.lineWidth = 3; g.beginPath(); g.roundRect(-W * 0.44, -7, W * 0.88, 14, 4); g.fill(); g.stroke(); g.restore(); } g.restore();
          }
        }, { vivo: s.abierto }),
        s.id === 'ruleta' ? el('span', { class: 'cartel' }, NOMBRE[s.id]) : null,
        s.aviso ? el('span', { class: 'globo' }, s.aviso) : null,
      ], () => { if (!s.abierto) return app.avisa(s.falta); app.abrir(...DESTINO[s.id]); }, 'llano sala puesto-b');
      return el('div', { class: 'puesto' + (s.abierto ? '' : ' cerrado') }, b, s.abierto ? null : candado(s.falta, s.avance));
    }))],
  });
}
