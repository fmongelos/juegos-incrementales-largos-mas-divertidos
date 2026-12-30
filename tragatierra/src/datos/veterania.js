// Oficio: cada viaje en un mundo, a partir del 25.º, da +1 % de energía y mordisco (hasta +90 %) y ablanda al guardián.
// Quien juega fino casi no lo necesita; quien se atasca deja de estarlo.
export default function veterania(p) {
  const n = p.mundos?.[p.mundo]?.viajes || 0;
  return n > 25 ? { oficio: Math.min(0.9, (n - 25) * 0.012) } : {};
}
