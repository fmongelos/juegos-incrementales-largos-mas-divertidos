const seSuman = { total: true };
// Las metas, una cada vez y en palabras llanas. Ninguna lleva condiciones que se puedan incumplir sin verlo.
// Cada fila es [misión, estrella, texto, récord mínimo, cuenta, cuánto, condición];
// la misión y la estrella solo dicen dónde se apunta (y qué trae de premio): el texto dice exactamente lo que se pide.
// no sale hasta que se puede lograr en uno a tres viajes. El orden de la lista es el orden en que salen.
export default {
  huerto: [
    ['h-abajo', 0, 'Baja 190 m en un viaje', 0, 'prof', 190],
    ['h-topos', 0, 'Atrapa 14 topos (se suman)', 160, 'topos', 14, seSuman],
    ['h-racha', 0, '80 gemas seguidas en un viaje', 0, 'combo', 80],
    ['h-raices', 0, 'Rebota en 6 raíces (se suman)', 260, 'impulsos', 6, seSuman],
    ['h-concha', 0, 'Rompe 20 rocas (se suman)', 320, 'rocas', 20, seSuman],
    ['h-abajo', 1, 'Baja 640 m en un viaje', 0, 'prof', 640],
    ['h-curioso', 0, 'Encuentra 1 objeto enterrado', 260, 'raros', 1, seSuman],
    ['h-descenso', 1, 'Baja 960 m en un viaje', 0, 'prof', 960],
    ['h-yoyo', 2, 'Abre 3 cofres (se suman)', 580, 'cofres', 3, seSuman],
    ['h-racha', 1, '¡FRENESÍ! 3 veces (se suman)', 380, 'frenesis', 3, seSuman],
    ['h-topos', 1, 'Atrapa 20 topos (se suman)', 480, 'topos', 20, seSuman],
    ['h-racha', 2, '90 gemas seguidas en un viaje', 700, 'combo', 90],
    ['h-raices', 1, 'Rebota en 3 raíces seguidas', 580, 'cadena', 3],
    ['h-topos', 2, 'Tira una roca sobre un topo', 580, 'aplastados', 1],
    ['h-curioso', 2, 'Encuentra 4 objetos (se suman)', 800, 'raros', 4, seSuman],
    ['h-nabo', 0, 'Vence a Don Nabo, abajo', 1310, 'guardian', 1],
    ['h-nabo', 1, 'Toca el corazón del Huerto', 1310, 'corazon', 1],
  ],
  cristal: [
    ['c-entra', 1, 'Baja 240 m en un viaje', 0, 'prof', 240],
    ['c-entra', 0, 'Rompe 8 cristales juntos', 0, 'resonancia', 8],
    ['c-hilda', 0, 'Baja 380 m en un viaje', 0, 'prof', 380],
    ['c-racha', 0, '60 gemas seguidas en un viaje', 240, 'combo', 60],
    ['c-cofres', 0, 'Abre 2 cofres (se suman)', 290, 'cofres', 2, seSuman],
    ['c-hilda', 2, 'Baja 550 m en un viaje', 0, 'prof', 550],
    ['c-canto', 0, 'Rompe 15 cristales juntos', 430, 'resonancia', 15],
    ['c-fondo', 1, 'Baja 890 m en un viaje', 0, 'prof', 890],
    ['c-racha', 2, '160 gemas seguidas en un viaje', 720, 'combo', 160],
    ['c-geoda', 0, 'Vence a La Geoda, abajo', 1140, 'guardian', 1],
    ['c-geoda', 1, 'Toca el corazón de cristal', 1140, 'corazon', 1],
  ],
  panal: [
    ['p-entra', 1, 'Baja 250 m en un viaje', 0, 'prof', 250],
    ['p-entra', 0, '20 charcos de miel (se suman)', 0, 'miel', 20, seSuman],
    ['p-zumbo', 0, 'Baja 410 m en un viaje', 0, 'prof', 410],
    ['p-zumbo', 1, 'Pega 6 abejas (se suman)', 280, 'atrapadas', 6, seSuman],
    ['p-racha', 0, '60 gemas seguidas en un viaje', 230, 'combo', 60],
    ['p-zumbo', 2, 'Baja 580 m en un viaje', 0, 'prof', 580],
    ['p-cofres', 0, 'Abre 2 cofres (se suman)', 340, 'cofres', 2, seSuman],
    ['p-fondo', 1, 'Baja 900 m en un viaje', 0, 'prof', 900],
    ['p-pegajoso', 2, 'Pega 10 abejas (se suman)', 690, 'atrapadas', 10, seSuman],
    ['p-racha', 2, '180 gemas seguidas en un viaje', 800, 'combo', 180],
    ['p-reina', 0, 'Vence a la Reina, abajo', 1250, 'guardian', 1],
    ['p-reina', 1, 'Toca el corazón del Panal', 1250, 'corazon', 1],
  ],
};
// Tras el tercer corazón: metas de cualquier mundo (el texto dice cuál). [cuenta, cuánto, texto, extra]
export const DESPUES = {
  huerto: [['combo', 100, '100 gemas seguidas'], ['rocas', 12, 'rompe 12 rocas'], ['cadena', 4, '4 raíces seguidas'], ['topos', 25, 'atrapa 25 topos', seSuman],
    ['frenesis', 3, '¡FRENESÍ! 3 veces'], ['cofres', 2, 'abre 2 cofres'], ['gemas', 600, 'come 600 gemas'], ['aplastados', 2, 'aplasta 2 topos', seSuman],
    ['impulsos', 8, 'rebota en 8 raíces'], ['raros', 6, 'encuentra 6 objetos', seSuman]],
  cristal: [['resonancia', 25, 'rompe 25 cristales juntos'], ['combo', 180, '180 gemas seguidas'], ['rocas', 12, 'rompe 12 rocas'], ['frenesis', 3, '¡FRENESÍ! 3 veces'],
    ['esquirlas', 10, 'deshaz 10 esquirlas', seSuman], ['gemas', 700, 'come 700 gemas'], ['cofres', 5, 'abre 5 cofres', seSuman], ['raros', 2, 'encuentra 2 objetos'],
    ['resonancia', 40, 'rompe 40 cristales juntos']],
  panal: [['combo', 200, '200 gemas seguidas'], ['miel', 30, '30 charcos de miel', seSuman], ['frenesis', 3, '¡FRENESÍ! 3 veces'], ['atrapadas', 12, 'pega 12 abejas', seSuman],
    ['gemas', 800, 'come 800 gemas'], ['cofres', 5, 'abre 5 cofres', seSuman], ['esquivadas', 3, 'despista 3 abejas', seSuman], ['raros', 2, 'encuentra 2 objetos'],
    ['combo', 260, '260 gemas seguidas']],
};
