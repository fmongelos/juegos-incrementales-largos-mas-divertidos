// Escenas dibujadas a mano (13 columnas). Aparecen sin avisar, tres por viaje, y no se repiten en el viaje siguiente.
// Leyenda común: # piedra madre (solo tabiques verticales) · d piedra · R roca · g gema · G gema gorda · L luz · C cofre · ? hallazgo · M mineral · . hueco · t tierra
// Un espacio deja lo que hubiera. Cada mundo añade sus letras.
const e = (id, mapa, bichos) => ({ id, mapa, bichos });

export const HUERTO = {
  ley: { z: 'raiz' }, bicho: 'topo',
  lista: [
    e('h-camara', [        // cámara acorazada: solo se entra soltando las rocas o mordiendo la única grieta
      '  RRR        ', '  ttt        ', ' ddddddddd   ', ' dGgggggGd   ', ' dggLCLggd   ', ' dGgggggGd   ', ' ddddddddd   ', '    ttt      ']),
    e('h-bifurca', [       // dos caminos: el largo y tranquilo, o el corto lleno de rocas
      '  ttt # ttt  ', ' g    #  RRR ', '  g   #  ttt ', '   g  # GgGgG', '  g   #  RRR ', ' g    #  ttt ', '  g   # MGMGM', '   L  #   G  ']),
    e('h-persecucion', [   // ladrones en fuga por un túnel en zigzag
      ' ....t       ', '    ....t    ', '       ....t ', '       t.... ', '    t....    ', ' t....       ', ' gGg         '], [[2, 0], [9, 2], [4, 4]]),
    e('h-raices', [        // campo de tirachinas en cadena hacia un premio
      ' z           ', '  z     ggg  ', '   z         ', '    z   z    ', '     z z     ', '      z   z  ', '  ggg  z z   ', '        z GGG']),
    e('h-escondite', [     // cuarto oculto: la única pista es un brillo
      '        ?    ', '             ', '  ddddddd    ', '  d.....d    ', '  d.GGG.t    ', '  d.ggg.d    ', '  ddddddd    ']),
    e('h-arena', [         // corral con ladrones y cofre que hay que ganarse
      'dddddtttddddd', 'd...........d', 'd.g.......g.d', 'd...R...R...d', 'd.....G.....d', 'd.g..G.G..g.d', 'dddddtttddddd'], [[3, 2], [9, 2], [3, 5], [9, 5]]),
  ],
};

export const CRISTAL = {
  ley: { r: 'cristal_r', v: 'cristal_v', a: 'cristal_a', S: 'sello', n: 'cristal_negro', '!': 'estalactita' }, bicho: 'esquirla',
  lista: [
    e('c-camara', [        // geoda sellada: primero una veta roja, luego la verde que la toca
      ' rrrrrrr     ', '        r    ', '             ', '   SSSSSSS   ', '   SGgCgGS vv', '   SggLggSvv ', '   SSSSSSSv  ', '             ']),
    e('c-bifurca', [       // izquierda segura; derecha, cristal negro y premio
      '  ttt # ttt  ', ' aa   # n  n ', '  aa  #  GG  ', '   aa # n  n ', '  aa  #  MM  ', ' aa   # n  n ', '  g   #  GGG ']),
    e('c-persecucion', [
      ' ...         ', '  ....       ', '     ....    ', '        .... ', '     ....    ', '  ....  GGG  '], [[2, 0], [10, 3], [3, 5]]),
    e('c-cadena', [        // tres colores entrelazados: el arpegio perfecto
      'rrrrrr       ', '     rvvvvvv ', '           va', '    aaaaaaaa ', '   a         ', ' SSaSS       ', ' SGGGS       ', ' SSSSS       ']),
    e('c-escondite', [
      '  vvvvvv     ', '        v  ? ', '        SSSS ', '        SGGS ', '        SGLS ', '        SSSS ']),
    e('c-arena', [
      'dddddtttddddd', 'd.!.......!.d', 'd...........d', 'd.rrr...vvv.d', 'd.....G.....d', 'd.aaa.G.aaa.d', 'dddddtttddddd'], [[3, 2], [9, 2], [6, 3]]),
  ],
};

export const PANAL = {
  ley: { w: 'cera', m: 'miel', K: 'colmena' }, bicho: 'abeja',
  lista: [
    e('p-camara', [        // despensa real: rebózate en miel y las colmenas se abren
      '    mmmmm    ', '    mmmmm    ', '             ', '  dKKKKKKKd  ', '  dGgLCLgGd  ', '  dgggggggd  ', '  ddddddddd  ']),
    e('p-bifurca', [
      '  ttt # ttt  ', ' wgw  # mmm  ', ' wgw  # mmm  ', ' wgw  # KgK  ', ' wgw  # mmm  ', ' wMw  # KGK  ', '  g   #  G   ']),
    e('p-persecucion', [   // un enjambre te sigue: la miel te salva
      ' ...         ', '   ....  mm  ', '      .... mm', '  mm   ....  ', '  mm  ....   ', '   ....  KGK '], [[2, 0], [9, 2], [10, 3], [5, 5]]),
    e('p-cadena', [        // de charco en charco sin que se te seque el azúcar
      'mm           ', 'mm  K        ', '    mm       ', '    mm  K    ', '        mm   ', '     K  mm   ', '           mm', '        KGK mm']),
    e('p-escondite', [
      '          ?  ', '             ', ' wwwwwww     ', ' wKKKKKw     ', ' wKGGGKt     ', ' wKKKKKw  mm ', ' wwwwwww  mm ']),
    e('p-arena', [
      'dddddtttddddd', 'dmm.......mmd', 'dmm.......mmd', 'd....KKK....d', 'd....KGK....d', 'dmm..KKK..mmd', 'dddddtttddddd'], [[3, 2], [9, 2], [6, 1]]),
  ],
};
