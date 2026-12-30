// La Madriguera: la casa en corte. Cada cueva es un sitio; crece al despertar corazones.
import { el, boton, marco, pic, ic } from './componentes.js';
import { cueva, adornos, planeta, mesa, ORDEN_MUNDOS } from './dibujos.js';
import { personaje } from '../arte/personajes.js';
import { aliado, huevo } from '../arte/aliados.js';
import { mascota } from '../arte/mascotas.js';
import { tendero } from '../arte/tenderos.js';
import { icono } from '../arte/iconos.js';
import * as P from '../meta/progreso.js';
import { avisos } from './sistemas.js';

export function monta(raiz, app) {
  const p = app.perfil, datos = app.datos, mundo = app.mundo();
  const corazones = Object.values(p.mundos).filter((m) => m.corazon).length;
  const alto = Math.max(300, innerHeight - 170), ancho = Math.min(480, innerWidth) - 16;
  const hPlaneta = Math.round(alto * 0.3), hSala = Math.max(84, Math.round((alto - hPlaneta - 24) / 3)), media = Math.floor((ancho - 6) / 2);
  const n = ORDEN_MUNDOS.indexOf(mundo.id) + 1;
  const puedes = (tipos) => P.catalogo(p, datos).filter((a) => a.estado === 'comprable' && tipos.includes(a.tipo)).length;
  const extra = avisos(app);

  const sala = (nombre, destino, w, h, color, semilla, dibuja, aviso, args) => {
    const b = boton(pic(w, h, (g, W, H, t) => { cueva(g, W, H, color, semilla); adornos(g, W, H, t, corazones); dibuja(g, W, H, t); }, { vivo: true }), () => app.abrir(destino, args), 'llano sala');
    b.setAttribute('aria-label', nombre);
    b.append(el('span', { class: 'cartel' }, nombre), aviso ? el('span', { class: 'globo' }, String(aviso)) : '');
    return b;
  };
  const porFijar = p.fijadas.length;
  const portal = sala(`Mundo ${n} · ${mundo.nombre}`, 'mapa', ancho, hPlaneta, '#3a2a6a', 3, (g, w, h, t) => {
    planeta(g, w * 0.73, h * 0.46, h * 0.32, t, mundo.id, { despierto: !!p.mundos[mundo.id]?.corazon });
    personaje(g, w * 0.3 + Math.sin(t) * 6, h * 0.55 + Math.sin(t * 2) * 3, h * 0.4, t, { id: p.personaje, ang: -0.15, estado: (t % 5) > 4 ? 'feliz' : 'reposo' });
    if (p.mascota) mascota(g, w * 0.12, h * 0.6, h * 0.34, t, { id: p.mascota });
  });
  const equipo = sala('Equipo', 'equipo', media, hSala, '#2a6a6a', 5, (g, w, h, t) => {
    const ids = p.equipo.slice(0, 3);
    ids.forEach((id, i) => aliado(g, w * (0.3 + i * 0.25), h * 0.58, h * 0.42, t + i, { id, ang: Math.PI / 2, nivel: p.aliados[id]?.nivel, formas: p.aliados[id]?.formas }));
    if (!ids.length) huevo(g, w / 2, h * 0.55, h * 0.45, t, { mundo: 'huerto', estado: p.huevos.length ? 'tiembla' : '' });
  }, puedes(['personaje', 'aliado']));
  const mejoras = sala('Mejoras', 'mejoras', media, hSala, '#8a4a2a', 7, (g, w, h, t) => {
    tendero(g, w * 0.42, h * 0.5, h * 0.72, t, { id: 'taller' }); mesa(g, w * 0.45, h * 0.66, w * 0.6);
    icono(g, 'dientes', w * 0.78, h * 0.55, h * 0.3);
  }, puedes(['arbol']));
  const misiones = sala('Misiones', 'misiones', media, hSala, '#6a3a7a', 11, (g, w, h) => {
    mesa(g, w / 2, h * 0.7, w * 0.6);
    ['mision_bajar', 'mision_cazar', 'mision_guardian'].forEach((k, i) => icono(g, k, w * (0.28 + i * 0.22), h * (0.46 + (i % 2) * 0.08), h * 0.34));
  }, porFijar ? 0 : '!');
  const museo = sala('Museo', 'museo', media, hSala, '#4a4a7a', 13, (g, w, h, t) => {
    mesa(g, w / 2, h * 0.64, w * 0.7);
    icono(g, 'hallazgo', w * 0.34, h * 0.48, h * 0.36); icono(g, 'estrellaPremio', w * 0.66, h * 0.48 + Math.sin(t * 2) * 2, h * 0.34);
  }, extra.museo);
  const plaza = sala('La Plaza', 'plaza', ancho, hSala, '#8a3a5a', 17, (g, w, h, t) => {
    ['nidal', 'armeria', 'mascotas', 'bazar', 'sastreria'].forEach((id, i) => tendero(g, w * (0.12 + i * 0.19), h * 0.52, h * 0.62, t + i, { id }));
    for (let i = 0; i < 9; i++) { g.fillStyle = ['#ffd23a', '#ff4fa8', '#4ff0d8'][i % 3]; g.beginPath(); const x = (i + 0.5) * (w / 9); g.moveTo(x - 9, 8); g.lineTo(x + 9, 8); g.lineTo(x, 22); g.fill(); }
    mesa(g, w / 2, h * 0.74, w * 0.9);
  }, extra.plaza);

  marco(raiz, app, {
    titulo: 'La Madriguera', volver: false, clase: 'madriguera',
    cuerpo: [portal, el('div', { class: 'salas' }, equipo, mejoras, misiones, museo), plaza],
  });
  const acciones = raiz.querySelector('.acciones');
  acciones.prepend(boton(ic('mision_tiempo', 30, 'Ajustes'), () => app.abrir('ajustes'), 'cuadrado'));
  acciones.append(boton(el('span', { class: 'columna' }, ic('mision_llevar', 30, 'Preparar viaje'), el('small', {}, 'Preparar')), () => app.abrir('previo'), 'cuadrado irse'));
}
