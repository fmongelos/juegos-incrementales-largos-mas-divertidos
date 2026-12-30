// Tipos de celda comunes a todos los mundos. Cada mundo añade los suyos en `celdas`.
// Campos: hp (segundos de mordisco), gema (paga y suma racha), base (valor), atraible (imán),
// solida (irrompible y bloquea), dura/roca (le afectan las mejoras de dientes),
// cae (se desploma como roca), rompeAlCaer, golpe (multiplica el daño al caerte encima),
// alMorder(ctx,c,r) -> true si ya lo resolvió; alRomper(ctx,c,r,quien); color (partículas); pinta(g,s,pal) (dibujo).
// Dibujo provisional de Arte: un cajón de listones con una tuerca.
function pintaCaja(g, x, y, s) {
  g.fillStyle = '#8a6444'; g.fillRect(x + s * 0.08, y + s * 0.22, s * 0.84, s * 0.72);
  g.strokeStyle = '#3a2434'; g.lineWidth = Math.max(1.5, s * 0.07); g.strokeRect(x + s * 0.08, y + s * 0.22, s * 0.84, s * 0.72);
  g.beginPath(); g.moveTo(x + s * 0.08, y + s * 0.22); g.lineTo(x + s * 0.92, y + s * 0.94); g.stroke();
  g.fillStyle = '#c8ccd8'; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + s * (0.62 + 0.2 * Math.cos(i * Math.PI / 3)), y + s * (0.34 + 0.2 * Math.sin(i * Math.PI / 3))); g.closePath(); g.fill(); g.stroke();
}

export const BASE = {
  vacio: { hp: 0 },
  tierra: { hp: 0.05 },
  dura: { hp: 0.3, dura: true },
  roca: { hp: 0.75, roca: true, cae: true, color: '#bdb8c9' },
  muro: { hp: Infinity, solida: true },
  gema: { hp: 0.05, gema: true, atraible: true, base: 1 },
  gorda: { hp: 0.16, gema: true, atraible: true, base: 5 },
  luz: { hp: 0.01, atraible: true },
  raro: { hp: 0.1, color: '#ff9ad2' },
  mineral: { hp: 0.12, atraible: true },
  huevo: { hp: 0.3, color: '#ffffff' },
  // cofres: el motor solo avisa del tipo ('cofre', tipo) y lo apunta en el resumen; quien los reparte es la meta.
  cofre_madera: { hp: 0.3, cofre: 'madera' }, cofre_hierro: { hp: 0.4, cofre: 'hierro' },
  cofre_cristal: { hp: 0.5, cofre: 'cristal' }, cofre_corazon: { hp: 0.6, cofre: 'corazon' },
  // caja de chatarra: lo que hay en lugar de un cofre en los viajes sin cofre de pieza. No parece un cofre.
  caja_madera: { hp: 0.3, caja: 10, color: '#c9b49a', pinta: pintaCaja }, caja_hierro: { hp: 0.4, caja: 30, color: '#a9c4d8', pinta: pintaCaja },
  // gas: explota en cadena. Disponible para los mundos que lo usen; El Huerto no.
  gas: { hp: 0.01, gas: true, color: '#c8ff2e' },
};

export function registraCeldas(extra = {}) {
  const tipos = [], ids = {};
  for (const fuente of [BASE, extra]) for (const id in fuente) {
    const def = { ...fuente[id], id };
    if (ids[id] !== undefined) tipos[ids[id]] = def; else { ids[id] = tipos.length; tipos.push(def); }
  }
  return { tipos, ids };
}
