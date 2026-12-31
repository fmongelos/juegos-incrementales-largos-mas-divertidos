const seSuman = { total: true };
// Las metas, una cada vez y en palabras llanas. Ninguna lleva condiciones que se puedan incumplir sin verlo.
// Cada fila es [misión, estrella, texto, récord mínimo, cuenta, cuánto, condición];
// la misión y la estrella solo dicen dónde se apunta (y qué trae de premio): el texto dice exactamente lo que se pide.
// no sale hasta que se puede lograr en uno a tres viajes. El orden de la lista es el orden en que salen.
export default {
  huerto: [
    ['h-abajo', 0, 'Baja 60 m', 0, 'prof', 60],
    ['h-topos', 0, 'Atrapa un topo', 50, 'topos', 1],
    ['h-racha', 0, 'Come 35 gemas sin parar', 0, 'combo', 35],
    ['h-raices', 0, 'Rebota en 3 raíces', 80, 'impulsos', 3],
    ['h-yoyo', 0, 'Vuelve a subir 25 m', 60, 'subidas', 25],
    ['h-concha', 0, 'Rompe 10 rocas', 100, 'rocas', 10],
    ['h-abajo', 1, 'Baja 200 m', 0, 'prof', 200],
    ['h-curioso', 0, 'Encuentra un objeto enterrado', 80, 'raros', 1],
    ['h-descenso', 1, 'Baja 300 m', 0, 'prof', 300],
    ['h-yoyo', 2, 'Abre 3 cofres de una', 180, 'cofres', 3],
    ['h-racha', 1, 'Consigue ¡FRENESÍ! dos veces', 120, 'frenesis', 2],
    ['h-topos', 1, 'Atrapa 8 topos (se suman)', 150, 'topos', 8, seSuman],
    ['h-racha', 2, 'Come 90 gemas sin parar', 220, 'combo', 90],
    ['h-raices', 1, 'Rebota en 3 raíces seguidas', 180, 'cadena', 3],
    ['h-topos', 2, 'Tira una roca sobre un topo', 180, 'aplastados', 1],
    ['h-curioso', 2, 'Encuentra 3 objetos de una', 250, 'raros', 3],
    ['h-nabo', 0, 'Vence a Don Nabo, abajo', 408, 'guardian', 1],
    ['h-nabo', 1, 'Toca el corazón del Huerto', 408, 'corazon', 1],
  ],
  cristal: [
    ['c-entra', 1, 'Baja 100 m', 0, 'prof', 100],
    ['c-entra', 0, 'Rompe 8 cristales juntos', 0, 'resonancia', 8],
    ['c-hilda', 0, 'Baja 160 m', 0, 'prof', 160],
    ['c-racha', 0, 'Come 60 gemas sin parar', 100, 'combo', 60],
    ['c-cofres', 0, 'Abre 2 cofres de una', 120, 'cofres', 2],
    ['c-hilda', 2, 'Baja 230 m', 0, 'prof', 230],
    ['c-canto', 0, 'Rompe 15 cristales juntos', 180, 'resonancia', 15],
    ['c-fondo', 1, 'Baja 370 m', 0, 'prof', 370],
    ['c-racha', 2, 'Come 160 gemas sin parar', 300, 'combo', 160],
    ['c-geoda', 0, 'Vence a La Geoda, abajo', 476, 'guardian', 1],
    ['c-geoda', 1, 'Toca el corazón de cristal', 476, 'corazon', 1],
  ],
  panal: [
    ['p-entra', 1, 'Baja 110 m', 0, 'prof', 110],
    ['p-entra', 0, 'Cruza 12 charcos de miel', 0, 'miel', 12],
    ['p-zumbo', 0, 'Baja 180 m', 0, 'prof', 180],
    ['p-zumbo', 1, 'Pega 3 abejas en miel', 120, 'atrapadas', 3],
    ['p-racha', 0, 'Come 60 gemas sin parar', 100, 'combo', 60],
    ['p-zumbo', 2, 'Baja 250 m', 0, 'prof', 250],
    ['p-cofres', 0, 'Abre 2 cofres de una', 150, 'cofres', 2],
    ['p-fondo', 1, 'Baja 390 m', 0, 'prof', 390],
    ['p-pegajoso', 2, 'Pega 8 abejas en miel', 300, 'atrapadas', 8],
    ['p-racha', 2, 'Come 180 gemas sin parar', 350, 'combo', 180],
    ['p-reina', 0, 'Vence a la Reina, abajo', 544, 'guardian', 1],
    ['p-reina', 1, 'Toca el corazón del Panal', 544, 'corazon', 1],
  ],
};
