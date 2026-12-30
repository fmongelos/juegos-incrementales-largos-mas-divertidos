import DATOS from '../datos/index.js';
import { SALAS } from '../datos/museo.js';
import { entregaPremio } from './progreso.js';
import { textoBono } from './botin.js';
import { si, no, accion } from './comun.js';

export const lista = (p) => SALAS.map((s) => {
  const m = DATOS.MUNDOS.find((x) => x.id === s.mundo);
  const hallazgos = (m?.hallazgos || []).map((nombre) => ({ nombre, hallado: p.album.includes(nombre) }));
  const completo = hallazgos.length > 0 && hallazgos.every((h) => h.hallado), reclamado = p.museo.includes(s.mundo);
  return { id: s.mundo, mundo: s.mundo, nombre: s.nombre, hallazgos, completo, reclamado, puede: completo && !reclamado, premio: s.premio, bono: Object.entries(s.bono).map(([k, v]) => textoBono(k, v)).join(', '), abierta: !!m };
});
export const reclamar = accion((p, id) => {
  const s = lista(p).find((x) => x.id === id);
  if (!s?.completo) return no('Faltan hallazgos en esta sala');
  if (s.reclamado) return no('Ya recogiste este premio');
  p.museo.push(id);
  entregaPremio(p, DATOS, s.premio);
  return si({ id, premio: s.premio });
});
