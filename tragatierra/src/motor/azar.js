// Azar con semilla (mulberry32): el viaje se repite igual con la misma semilla.
export function creaAzar(semilla = 1) {
  let a = semilla >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.entre = (x, y) => x + f() * (y - x);
  f.ent = (n) => (f() * n) | 0;
  return f;
}
export const limite = (v, a, b) => (v < a ? a : v > b ? b : v);
export const TAU = Math.PI * 2;
