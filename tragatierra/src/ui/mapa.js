// Mapa de los ocho planetas, de arriba abajo. Lo cerrado se ve con lo que falta.
import { el, boton, marco, pic, ic, hoja, barra, candado, precio } from './componentes.js';
import { planeta, ORDEN_MUNDOS } from './dibujos.js';
import { MUNDOS as ARTE } from '../arte/mundos.js';
import { GUARDIANES } from '../arte/criaturas-mundo.js';
import * as P from '../meta/progreso.js';
import { imagen, alCargar } from '../arte/imagenes.js';

let repite = null;
alCargar((id) => { if (id.startsWith('banda_')) repite?.(); });
const banda = (b, id) => { const img = imagen('banda_' + id); if (img) { b.classList.add('pintada'); b.style.setProperty('--banda', `url(${img.src})`); } };

const REGLAS = { huerto: 'Raíces que te lanzan', cristal: 'Cristales que resuenan', panal: 'La miel frena y alimenta', mar: 'El agua sigue tus túneles', fragua: 'El calor te acelera', reloj: 'Llaves y engranajes', luna: 'Poca gravedad', bostezo: 'Tu luz es tu energía' };

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, estrellas = P.estrellasTotales(p);
  const falta = (m) => {
    const r = m?.requiere; if (!m) return ['Llega pronto'];
    const l = [];
    if (r?.corazon && !p.mundos[r.corazon]?.corazon) l.push(`Despierta ${ARTE[r.corazon].nombre}`);
    if (r?.estrellas && estrellas < r.estrellas) l.push(`Estrellas ${estrellas}/${r.estrellas}`);
    return [l.join(' y '), r?.estrellas ? Math.min(1, estrellas / r.estrellas) : (p.mundos[r?.corazon]?.record || 0) / (datos.MUNDOS.find((x) => x.id === r?.corazon)?.profundo || 1)];
  };

  const detalle = (id) => {
    const m = datos.MUNDOS.find((x) => x.id === id), A = ARTE[id], abierto = m && P.mundoAbierto(p, datos, id), rm = p.mundos[id];
    const atajos = P.catalogo(p, datos).filter((a) => a.tipo === 'atajo' && a.id.startsWith(id + '-'));
    const [t, av] = abierto ? [] : falta(m);
    hoja(raiz, [
      pic(130, 130, (g, w, h, s) => planeta(g, 65, 65, 46, s, id, { despierto: rm?.corazon, bloqueado: !abierto }), { vivo: true }),
      el('h2', {}, A.nombre), el('p', {}, REGLAS[id]),
      el('p', { class: 'nota' }, 'Guardián: ' + GUARDIANES[id]),
      abierto ? el('div', { class: 'tarjeta arena' }, ic('mision_bajar', 34), el('div', { class: 'datos' }, el('strong', {}, `Récord ${rm?.record || 0} de ${m.profundo} m`), barra((rm?.record || 0) / m.profundo))) : candado(t, av),
      ...(abierto ? atajos : []).map((a) => el('div', { class: 'tarjeta' }, ic('mision_tiempo', 34), el('div', { class: 'datos' }, el('strong', {}, a.nombre), el('small', {}, a.desc), a.estado === 'bloqueado' ? el('small', {}, a.condicion) : null),
        a.nivel ? ic('est_hecho', 34, 'Construido') : boton(precio(app, a.coste, a.falta), () => { if (app.compra('atajo', a.id)) detalle(id); }, a.estado === 'comprable' ? 'verde' : 'apagado'))),
    ], abierto ? boton('VIAJAR AQUÍ', () => { app.cambia((q) => { q.mundo = id; }); app.viajar(); }, 'principal') : boton('Cerrado', () => app.avisa(t), 'apagado'));
  };

  const cuerpo = marco(raiz, app, {
    titulo: 'Planetas', clase: 'f-mapa',
    cuerpo: [
      ...ORDEN_MUNDOS.map((id, i) => {
        const m = datos.MUNDOS.find((x) => x.id === id), abierto = m && P.mundoAbierto(p, datos, id), rm = p.mundos[id], [t, av] = abierto ? [] : falta(m);
        const b = boton([
          pic(72, 72, (g, w, h, s) => planeta(g, 36, 36, 26, s, id, { despierto: rm?.corazon, bloqueado: !abierto }), { vivo: abierto }),
          el('div', { class: 'datos' }, el('strong', {}, `${i + 1}. ${ARTE[id].nombre}`),
            abierto ? el('small', { class: 'una' }, rm?.corazon ? 'Corazón despierto' : `Récord ${rm?.record || 0} de ${m.profundo} m`) : candado(m ? t : 'Pronto', av)),
          p.mundo === id ? ic('est_hecho', 30, 'Elegido') : null,
        ], () => detalle(id), 'tarjeta planeta ' + (p.mundo === id ? 'oro' : abierto ? '' : 'apag'));
        banda(b, id);
        b.style.marginLeft = i % 2 ? '18px' : '0'; b.style.width = 'calc(100% - 18px)';
        return b;
      }),
      boton([ic('estrellafugaz', 48), el('div', { class: 'datos' }, el('strong', {}, 'Universo sin fin'), el('small', {}, 'Pronto: planetas sin límite al despertar los ocho corazones. Aún faltan planetas por llegar.'), barra(Object.values(p.mundos).filter((m) => m.corazon).length / 8, `${Object.values(p.mundos).filter((m) => m.corazon).length}/8`))], () => hoja(raiz, [el('div', { class: 'universo-arte', role: 'img', 'aria-label': 'Un túnel que se abre a las estrellas' }), el('h2', {}, 'Universo sin fin'), el('p', {}, 'Cuando despierten los ocho corazones, el túnel sale al cielo.')]), 'tarjeta magenta'),
    ],
  });
  repite = () => { if (cuerpo.isConnected) monta(raiz, app); };
}
