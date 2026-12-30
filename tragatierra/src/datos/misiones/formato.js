// e(texto, cuenta, meta, premio, extra) es una estrella; m(id, mundo, tipo, nombre, dificultad, [estrellas]) una misión.
export const e = (texto, cuenta, meta, premio, extra) => ({ texto, cuenta, meta, premio, ...extra });
export const si = (f) => ({ si: (c, V) => f(c, V) });
export const total = { total: true };
export const m = (id, mundo, tipo, nombre, dificultad, estrellas) => ({ id, mundo, tipo, nombre, dificultad, estrellas });
