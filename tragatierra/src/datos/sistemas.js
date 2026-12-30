// Todo el contenido de Sistemas. datos/index.js lo importa y reexporta:
//   import sistemas from './sistemas.js';  export default { ...lo demás, ...sistemas };
import { BONOS } from '../motor/bonos.js';
import { CONJUNTOS, NOMBRE_BONO } from './conjuntos.js';
import { PIEZAS, HUECOS } from './piezas.js';
import { COFRES, RAREZAS } from './cofres.js';
import { MASCOTAS } from './mascotas.js';
import { ASPECTOS } from './aspectos.js';
import { SALAS } from './museo.js';
import { LOGROS } from './logros.js';

// Tipos de mejora que el motor no traía. regla, guardian, arranque y agua quedan en st y los aplica PERMANENTE (abajo).
Object.assign(BONOS, {
  ayuda: (st, v) => { st.aliadoFuerza *= 1 + v; },
  regla: (st, v) => { st.regla = v; },
  guardian: (st, v) => { st.avanceGuardian = v; },
  arranque: (st, v) => { st.sinGasto = v; },
  agua: (st, v) => { st.agua = v; },
});
export const PERMANENTE = { id: 'permanente', ganchos: {
  porPaso(ctx, yo, dt) {
    const st = ctx.st, J = ctx.J;
    if (st.sinGasto && ctx.V.dur < st.sinGasto) J.e = Math.min(J.emax, J.e + dt);
    if (st.avanceGuardian && ctx.V.guardian) J.e += dt * st.avanceGuardian;
  },
  alImpulso(ctx, yo, clave) { if (clave === 'mundo' && ctx.st.regla) ctx.V.impulsos[0].t *= 1 + ctx.st.regla; },
  alMoverse(ctx, yo, dx, dy) {
    if (!ctx.st.agua) return;
    const k = ctx.leer(Math.floor(ctx.J.x), Math.floor(ctx.J.y));
    if (k === 'miel' || k === 'agua') ctx.acelera(1 + ctx.st.agua);
  },
} };

export const TOPES = { perforacion: 0.4, iman: 0.6, velocidad: 0.2, energia: 0.35, racha: 0.5, boca: 0.2, giro: 0.3, ayuda: 0.2, suerte: 0.2, golpe: 0.4, regla: 0.3, guardian: 0.3, arranque: 10, agua: 0.4 };
const PARTE = [0, 0, 0.25, 0.5, 1];
export const halladasDe = (p, conjunto) => HUECOS.reduce((n, h) => n + (p.piezas[conjunto + '-' + h] ? 1 : 0), 0);
// Mejoras permanentes de conjuntos (por piezas HALLADAS) y museo, sumadas por tipo y con tope.
export function bonosSistemas(p) {
  const s = {};
  const suma = (tipo, v) => { s[tipo] = Math.min(TOPES[tipo] ?? Infinity, (s[tipo] || 0) + v); };
  for (const c of CONJUNTOS) { const v = c.bono.valor * PARTE[halladasDe(p, c.id)]; if (v) suma(c.bono.tipo, v); }
  for (const sala of SALAS) if (p.museo.includes(sala.mundo)) for (const k in sala.bono) suma(k, sala.bono[k]);
  return s;
}
export const FUENTES_BONOS = [bonosSistemas];

export { CONJUNTOS, NOMBRE_BONO, PIEZAS, HUECOS, COFRES, RAREZAS, MASCOTAS, ASPECTOS, SALAS, LOGROS };
export default { PIEZAS, CONJUNTOS, COFRES, MASCOTAS, ASPECTOS, SALAS, LOGROS, FUENTES_BONOS };
