// La Constelación: estrellas que no se agotan. Cuestan gemas (siempre hay en qué gastarlas) y, cada tercer nivel,
// polvo estelar. El precio sube en línea recta, nunca se dispara. Cada 5 niveles en total, el rastro brilla más.
const e = (id, nombre, desc, efecto, mods) => ({ id, nombre, desc, efecto, mods, mundo: 'universo' });
const pct = (v) => '+' + Math.round(v) + ' %';
export const CONSTELACION = [
  e('co-aliento', 'El Fuelle', 'Cada viaje dura más', (l) => pct(2 * l), (st, l) => { st.energia = Math.round(st.energia * (1 + 0.02 * l)); }),
  e('co-colmillo', 'El Colmillo', 'Muerdes piedra y tierra antes', (l) => pct(3 * l), (st, l) => { st.fuerza *= 1 + 0.03 * l; st.dura *= 1 + 0.02 * l; }),
  e('co-manada', 'La Manada', 'Tus aliados rinden más', (l) => pct(4 * l), (st, l) => { st.aliadoFuerza *= 1 + 0.04 * l; }),
  e('co-veta', 'La Veta', 'Más mineral y más mutaciones', (l) => pct(3 * l), (st, l) => { st.mineral += 0.03 * l; st.mutaMeta = Math.max(12, Math.round(st.mutaMeta / (1 + 0.02 * l))); }),
];
export const costeEstrella = (nivel) => ({ gemas: Math.round(120000 * (1 + 0.15 * nivel)), estelar: nivel % 3 === 2 ? 2 + Math.floor(nivel / 3) : 0 });
// el brillo visible: un aura de chispas que crece cada 5 niveles
export const aura = (total) => ({ id: 'co-aura', mundo: 'universo', mods() {}, ganchos: { porPaso(ctx, yo, dt) {
  if ((yo.t = (yo.t || 0) - dt) > 0) return; yo.t = 0.18;
  const n = Math.min(8, Math.floor(total / 5));
  ctx.chispas(ctx.J.x, ctx.J.y, ['#fff27a', '#8df2ff', '#ff9ad2'][(ctx.V.t * 5 | 0) % 3], n, 2 + n * 0.4);
} } });
