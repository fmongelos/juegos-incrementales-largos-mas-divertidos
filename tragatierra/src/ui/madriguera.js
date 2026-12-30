import { el, boton, marco, retratoDe } from './componentes.js';
export function monta(raiz, app) {
  const p = app.perfil, m = app.datos.MUNDOS.find((x) => x.id === p.mundo) || app.datos.MUNDOS[0], r = p.mundos[m.id];
  const sitio = (nombre, pantalla, nota) => boton('', () => app.abrir(pantalla), 'sitio').appendChild(el('span', {}, el('strong', {}, nombre), el('small', {}, nota))).parentNode;
  marco(raiz, app, 'La Madriguera', [
    retratoDe(app, p.personaje, 96),
    el('p', { class: 'centro' }, `${m.nombre}: récord ${r?.record || 0} m de ${m.profundo}${r?.corazon ? ' · corazón despierto' : ''}`),
    el('div', { class: 'sitios' },
      sitio('Mejoras', 'mejoras', 'Gasta gemas'),
      sitio('Equipo', 'equipo', `${Object.keys(p.aliados).length} aliados`),
      sitio('Misiones', 'misiones', `${Object.values(p.misiones).reduce((s, x) => s + x.estrellas.filter(Boolean).length, 0)} estrellas`),
      sitio('Ajustes', 'ajustes', 'Sonido y mando')),
  ], false);
}
