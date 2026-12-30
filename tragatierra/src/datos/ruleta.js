// Ruleta del Topo (decisión v1.4). Probabilidades base en %; al 10.º giro sin especial, sale seguro.
export const GARANTIA_ESPECIAL = 10;
export const SECTORES = [
  { sector: 'gemas', nombre: 'Gemas', base: 40 },
  { sector: 'mineral', nombre: 'Mineral a elegir', base: 35 },
  { sector: 'mutacion', nombre: 'Mutación para el próximo viaje', base: 17 },
  { sector: 'especial', nombre: 'Especial (sin repetir)', base: 8 },
];
export const GEMAS_MINIMO = 150, MINERAL = 12;
// El especial da una pieza que falta (rarezas como en el cofre de cristal) y, una de cada tres veces, un aspecto o estela.
export const PARTE_ASPECTO = 1 / 3;
