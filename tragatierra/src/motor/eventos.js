// Bus mínimo. Argumentos sueltos (hasta 6) para no crear objetos en cada mordisco.
export function creaBus() {
  const mapa = new Map();
  return {
    on(tipo, fn) { let l = mapa.get(tipo); if (!l) mapa.set(tipo, (l = [])); l.push(fn); return () => { const i = l.indexOf(fn); if (i >= 0) l.splice(i, 1); }; },
    emite(tipo, a, b, c, d, e, f) { const l = mapa.get(tipo); if (l) for (let i = 0; i < l.length; i++) l[i](a, b, c, d, e, f); },
  };
}
