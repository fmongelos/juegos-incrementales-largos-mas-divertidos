const seSuman = { total: true };
// Las metas, una cada vez y en palabras llanas. Ninguna lleva condiciones que se puedan incumplir sin verlo.
// Cada fila es [misión, estrella, texto, récord mínimo, cuenta, cuánto, condición];
// la misión y la estrella solo dicen dónde se apunta (y qué trae de premio): el texto dice exactamente lo que se pide.
// no sale hasta que se puede lograr en uno a tres viajes. El orden de la lista es el orden en que salen.
export default {
  huerto: [
    ['h-abajo', 0, 'Baja 190 m', 0, 'prof', 190],
    ['h-topos', 0, 'Atrapa 9 topos de una', 160, 'topos', 9],
    ['h-racha', 0, 'Come 80 gemas sin parar', 0, 'combo', 80],
    ['h-raices', 0, 'Rebota en 3 raíces', 260, 'impulsos', 3],
    ['h-concha', 0, 'Rompe 10 rocas', 320, 'rocas', 10],
    ['h-abajo', 1, 'Baja 640 m', 0, 'prof', 640],
    ['h-curioso', 0, 'Encuentra un objeto enterrado', 260, 'raros', 1],
    ['h-descenso', 1, 'Baja 960 m', 0, 'prof', 960],
    ['h-yoyo', 2, 'Abre 3 cofres (se suman)', 580, 'cofres', 3, seSuman],
    ['h-racha', 1, 'Consigue ¡FRENESÍ! dos veces', 380, 'frenesis', 2],
    ['h-topos', 1, 'Atrapa 8 topos (se suman)', 480, 'topos', 8, seSuman],
    ['h-racha', 2, 'Come 90 gemas sin parar', 700, 'combo', 90],
    ['h-raices', 1, 'Rebota en 3 raíces seguidas', 580, 'cadena', 3],
    ['h-topos', 2, 'Tira una roca sobre un topo', 580, 'aplastados', 1],
    ['h-curioso', 2, 'Encuentra 3 objetos de una', 800, 'raros', 3],
    ['h-nabo', 0, 'Vence a Don Nabo, abajo', 1310, 'guardian', 1],
    ['h-nabo', 1, 'Toca el corazón del Huerto', 1310, 'corazon', 1],
  ],
  cristal: [
    ['c-entra', 1, 'Baja 240 m', 0, 'prof', 240],
    ['c-entra', 0, 'Rompe 8 cristales juntos', 0, 'resonancia', 8],
    ['c-hilda', 0, 'Baja 380 m', 0, 'prof', 380],
    ['c-racha', 0, 'Come 60 gemas sin parar', 240, 'combo', 60],
    ['c-cofres', 0, 'Abre 2 cofres (se suman)', 290, 'cofres', 2, seSuman],
    ['c-hilda', 2, 'Baja 550 m', 0, 'prof', 550],
    ['c-canto', 0, 'Rompe 15 cristales juntos', 430, 'resonancia', 15],
    ['c-fondo', 1, 'Baja 890 m', 0, 'prof', 890],
    ['c-racha', 2, 'Come 160 gemas sin parar', 720, 'combo', 160],
    ['c-geoda', 0, 'Vence a La Geoda, abajo', 1140, 'guardian', 1],
    ['c-geoda', 1, 'Toca el corazón de cristal', 1140, 'corazon', 1],
  ],
  panal: [
    ['p-entra', 1, 'Baja 250 m', 0, 'prof', 250],
    ['p-entra', 0, 'Cruza 12 charcos de miel', 0, 'miel', 12],
    ['p-zumbo', 0, 'Baja 410 m', 0, 'prof', 410],
    ['p-zumbo', 1, 'Pega 3 abejas en miel', 280, 'atrapadas', 3],
    ['p-racha', 0, 'Come 60 gemas sin parar', 230, 'combo', 60],
    ['p-zumbo', 2, 'Baja 580 m', 0, 'prof', 580],
    ['p-cofres', 0, 'Abre 2 cofres (se suman)', 340, 'cofres', 2, seSuman],
    ['p-fondo', 1, 'Baja 900 m', 0, 'prof', 900],
    ['p-pegajoso', 2, 'Pega 5 abejas en miel', 690, 'atrapadas', 5],
    ['p-racha', 2, 'Come 180 gemas sin parar', 800, 'combo', 180],
    ['p-reina', 0, 'Vence a la Reina, abajo', 1250, 'guardian', 1],
    ['p-reina', 1, 'Toca el corazón del Panal', 1250, 'corazon', 1],
  ],
};
