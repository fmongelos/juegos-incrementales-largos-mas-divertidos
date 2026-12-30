import { ASPECTOS } from '../datos/aspectos.js';
import { saldo, abona } from './progreso.js';
import { si, no, accion } from './comun.js';

const VIA = { bazar: 'Bazar viajero o Sastrería', ruleta: 'Ruleta del Topo o Sastrería', logro: 'Logro «Armario de la madriguera»', museo: 'Completa la Sala del Huerto' };
export const lista = (p) => ASPECTOS.map((a) => ({ ...a, donde: VIA[a.via], tengo: p.aspectos.tenidos.includes(a.id), elegido: p.aspectos.puestos[a.personaje] === a.id, puede: !!a.coste && Object.entries(a.coste).every(([k, v]) => saldo(p, k) >= v) }));
// Elegir el que ya está puesto vuelve al original.
export const elegir = accion((p, id) => {
  const a = ASPECTOS.find((x) => x.id === id);
  if (!a || !p.aspectos.tenidos.includes(id)) return no('Aún no tienes ese aspecto');
  if (p.aspectos.puestos[a.personaje] === id) delete p.aspectos.puestos[a.personaje]; else p.aspectos.puestos[a.personaje] = id;
  return si({ personaje: a.personaje, aspecto: p.aspectos.puestos[a.personaje] || null });
});
export const comprar = accion((p, id) => {
  const a = ASPECTOS.find((x) => x.id === id);
  if (!a?.coste) return no('No se vende: se consigue jugando');
  if (p.aspectos.tenidos.includes(id)) return no('Ya lo tienes');
  if (Object.entries(a.coste).some(([k, v]) => saldo(p, k) < v)) return no('Todavía no te alcanza');
  for (const k in a.coste) abona(p, k, -a.coste[k]);
  p.aspectos.tenidos.push(id);
  return si({ id });
});
