import { boton, marco, el } from './componentes.js';
export function monta(raiz, app) {
  const pinta = () => {
    const a = app.perfil.ajustes;
    const interruptor = (texto, clave) => boton(`${texto}: ${a[clave] ? 'sí' : 'no'}`, () => { app.cambia((p) => { p.ajustes[clave] = !p.ajustes[clave]; }); pinta(); });
    marco(raiz, app, 'Ajustes', [interruptor('Silencio', 'mudo'), interruptor('Timón relativo', 'relativo'), el('p', {}, 'Habilidad: botón de abajo, o levanta el dedo y toca dos veces.')]);
  };
  pinta();
}
