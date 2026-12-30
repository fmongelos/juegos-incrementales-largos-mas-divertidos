import { MASCOTAS } from '../datos/sistemas.js';
import { si, no, accion, azarDe } from './comun.js';

export const lista = (p) => MASCOTAS.map((m) => ({ id: m.id, nombre: m.nombre, desc: m.desc, como: m.como, tengo: !!p.mascotas[m.id], elegida: p.mascota === m.id, caricias: p.mascotas[m.id]?.caricias || 0, halo: !!m.halo }));
export const elegir = accion((p, id) => {
  if (id !== null && !p.mascotas[id]) return no('Aún no te acompaña');
  p.mascota = p.mascota === id ? null : id;
  return si({ mascota: p.mascota });
});
export const acariciar = accion((p, id = p.mascota) => {
  if (!p.mascotas[id]) return no('Aún no te acompaña');
  return si({ caricias: ++p.mascotas[id].caricias });
});
// Dudas: en plena elección de mutación, cambia las ofrecidas (una vez por viaje). `v` es el viaje en curso.
export function cambiaOpciones(p, v) {
  if (p.mascota !== 'dudas') return no('Solo Dudas sabe cambiarlas');
  if (v?.fase !== 'mutacion') return no('No hay nada que cambiar');
  if (v.cambiadas) return no('Dudas ya ha cambiado una vez en este viaje');
  const libres = v.cfg.mutaciones.filter((m) => !v.opciones.includes(m) && !v.mutaciones.some((x) => x.def === m));
  if (!libres.length) return no('No quedan otras');
  const azar = azarDe(p);
  for (let i = 0; i < v.opciones.length && libres.length; i++) v.opciones[i] = libres.splice(azar.ent(libres.length), 1)[0];
  v.cambiadas = true;
  return si({ opciones: v.opciones });
}
