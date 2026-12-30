// Seis escenas del Mar Hundido (13 columnas). Letras propias: w agua · > < corrientes · o burbuja · A almeja · k coral
const e = (id, mapa, bichos) => ({ id, mapa, bichos });
export const MAR = {
  ley: { w: 'agua', '>': 'corriente', '<': 'corriente_i', o: 'burbuja', A: 'almeja', k: 'dura' }, bicho: 'erizo',
  lista: [
    e('m-camara', [       // el aljibe: el cofre está seco bajo el agua; las almejas solo abren si se la bajas
      '  wwwwwww    ', '  wwwwwww    ', '  ttttttt    ', ' kkk...kkk   ', ' kA..C..Ak   ', ' kk.....kk   ', '  kkkkkkk    ']),
    e('m-bifurca', [      // izquierda, la corriente te lleva; derecha, erizos y perlas
      '  ttt # ttt  ', ' >>>>>#  RR  ', '  g   # GgGgG', ' <<<<<#  o   ', '  g   # MgMgM', ' >>>>>#  RR  ', '  o   #  GGG '], [[9, 3], [11, 5]]),
    e('m-persecucion', [  // erizos cayendo por un pozo inundado
      ' ..www..     ', '   .www..    ', '     .ww..   ', '      .ww..  ', '     ..ww.   ', '    ..ww.    ', '   gGGGg     '], [[3, 0], [7, 2], [6, 5]]),
    e('m-riego', [        // baja el agua del depósito hasta la fila de almejas
      'kwwwwwwwwk   ', 'kwwwwwwwwk   ', 'kkkkttkkkk   ', '    tt       ', '    tt       ', '  A.A..A.A   ', '  kkkkkkkk   ']),
    e('m-escondite', [
      '        ?    ', '             ', '  kkkkkkk    ', '  k..o..k    ', '  k.GGG.t    ', '  k.ggg.k    ', '  kkkkkkk    ']),
    e('m-arena', [        // bolsa de aire con guardianes espinosos
      'kkkkktttkkkkk', 'k....o.o....k', 'k.g.......g.k', 'k...R...R...k', 'k.....G.....k', 'kwwwwwwwwwwwk', 'kkkkktttkkkkk'], [[3, 2], [9, 2], [6, 3]]),
  ],
};
