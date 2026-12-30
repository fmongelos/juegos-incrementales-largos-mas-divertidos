import DATOS from '../datos/index.js';
import { SURTIDO, CADA, FRASE } from '../datos/bazar.js';
import { ASPECTOS } from '../datos/aspectos.js';
import { entregaPremio, saldo, abona } from './progreso.js';
import { si, no, accion } from './comun.js';

const ronda = (p) => Math.floor(p.viajes / CADA);
// Dos consumibles y un aspecto, en rueda: todo vuelve a pasar.
function surtido(p) {
  const n = ronda(p), ropa = ASPECTOS.filter((a) => a.coste && !p.aspectos.tenidos.includes(a.id));
  const l = [0, 1].map((i) => SURTIDO[(n * 2 + i) % SURTIDO.length]);
  if (ropa.length) { const a = ropa[n % ropa.length]; l.push({ id: a.id, nombre: a.nombre, desc: 'Aspecto', coste: a.coste, da: { aspecto: a.id }, aspecto: true }); }
  return l;
}
const comprado = (p, o) => (p.bazar.ronda === ronda(p) && p.bazar.comprado.includes(o.id)) || (o.aspecto && p.aspectos.tenidos.includes(o.id));
const falta = (p, coste) => Object.fromEntries(Object.entries(coste).map(([k, v]) => [k, Math.max(0, v - saldo(p, k))]));
export function lista(p) {
  return Object.assign(surtido(p).map((o) => {
    const f = falta(p, o.coste), ya = comprado(p, o);
    return { id: o.id, nombre: o.nombre, desc: o.desc, coste: o.coste, da: o.da, falta: f, comprado: ya, puede: !ya && Object.values(f).every((v) => !v) };
  }), { frase: FRASE, cambiaEn: CADA - (p.viajes % CADA) });
}
export const comprar = accion((p, id) => {
  const o = surtido(p).find((x) => x.id === id);
  if (!o) return no('Hoy no lo trae: volverá en otra ronda');
  if (comprado(p, o)) return no('Ya te lo has llevado');
  if (Object.values(falta(p, o.coste)).some(Boolean)) return no('Todavía no te alcanza');
  for (const k in o.coste) abona(p, k, -o.coste[k]);
  if (p.bazar.ronda !== ronda(p)) p.bazar = { ronda: ronda(p), comprado: [] };
  p.bazar.comprado.push(id);
  entregaPremio(p, DATOS, o.da);
  return si({ id, da: o.da });
});
