// node tools/personajes.mjs [semillas] : cada personaje frente a Mordi en gemas, mineral, cofres y profundidad.
import datos from '../src/datos/index.js';
import { nuevoPerfil, configViaje } from '../src/meta/progreso.js';
import { juega } from './bot.mjs';
const N = +process.argv[2] || 16;
const base = {};
for (const d of datos.PERSONAJES) {
  const t = { gemas: 0, mineral: 0, cofres: 0, prof: 0 };
  for (const mundo of ['huerto', 'cristal', 'panal']) for (let s = 1; s <= N; s++) {
    const p = nuevoPerfil(); p.huevos = []; p.personajes = { [d.id]: { nivel: 5, talentos: [] } }; p.personaje = d.id;
    for (const n of datos.ARBOL) p.arbol[n.id] = Math.min(n.max, 4);
    const r = juega(configViaje(p, datos, { mundo, semilla: s * 7 }), 'bueno');
    t.gemas += r.gemas / { huerto: 1, cristal: 8, panal: 40 }[mundo]; t.mineral += r.mineral; t.cofres += r.cofres.length; t.prof += r.prof;
  }
  if (d.id === 'mordi') Object.assign(base, t);
  console.log(d.id.padEnd(6), Object.keys(t).map((k) => `${k} ${(100 * t[k] / base[k] - 100).toFixed(0)} %`).join(' · '));
}
