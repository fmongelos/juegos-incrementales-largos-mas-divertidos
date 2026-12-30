// Mejoras permanentes que llegan de muchas fuentes (conjuntos, museo, constelación...).
// Cada fuente devuelve {tipo: cantidad}; se suman por tipo y se aplican SOLO aquí.
// La cantidad es una fracción (0.1 = +10 %) salvo en aliados (unidades).
export const BONOS = {
  perforacion: (st, v) => { st.dura *= 1 + v; st.roca *= 1 + v; },
  iman: (st, v) => { st.iman += 3 * v; },
  velocidad: (st, v) => { st.vel *= 1 + v; },
  energia: (st, v) => { st.energia = Math.round(st.energia * (1 + v)); },
  racha: (st, v) => { st.combo *= 1 + v; },
  suerte: (st, v) => { st.raro += v; st.geoda += v / 2; },
  boca: (st, v) => { st.rad *= 1 + v; },
  aliados: (st, v) => { st.aliados += v; },
  golpe: (st, v) => { st.golpe *= 1 - v; },
  giro: (st, v) => { st.giro *= 1 + v; },
  secretos: (st, v) => { st.raro += v; },
  cofre: (st, v) => { st.cofre += v; },
  // oficio: la práctica en un mundo (ver datos/veterania.js); quien se atasca acaba pudiendo
  oficio: (st, v) => { st.energia = Math.round(st.energia * (1 + v)); st.fuerza *= 1 + v; st.golpe *= 1 - v / 3; if (v >= 0.45) st.piedad = v >= 0.8 ? 2 : 1; },
  mutacion: (st, v) => { st.mutaMeta = Math.round(st.mutaMeta * (1 - v)); },
  valor: (st, v) => { st.valor *= 1 + v; },     // cuenta para el tope de ingresos
};
export function sumaBonos(...fuentes) {
  const s = {};
  for (const f of fuentes) for (const k in f) s[k] = (s[k] || 0) + f[k];
  return s;
}
export function aplicaBonos(st, bonos) {
  for (const k in bonos) BONOS[k]?.(st, bonos[k]);
}
