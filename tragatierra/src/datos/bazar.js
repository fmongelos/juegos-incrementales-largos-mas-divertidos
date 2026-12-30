// Bazar viajero: el surtido rota cada 3 viajes (no con el reloj). Lo no comprado vuelve; nada es exclusivo.
export const CADA = 3;
export const FRASE = 'Lo que no te lleves hoy, vuelve en otra ronda.';
export const SURTIDO = [   // consumibles: una unidad por ronda
  { id: 'saco-chatarra', nombre: 'Saco de chatarra', desc: '60 de chatarra', coste: { gemas: 2500 }, da: { chatarra: 60 } },
  { id: 'cofre-hierro', nombre: 'Cofre de hierro', desc: 'Una pieza', coste: { gemas: 4000 }, da: { cofre: 'hierro' } },
  { id: 'bolsa-ambar', nombre: 'Bolsa de ámbar', desc: '15 de ámbar', coste: { gemas: 3000 }, da: { ambar: 15 } },
  { id: 'cofre-cristal', nombre: 'Cofre de cristal', desc: 'Dos piezas', coste: { gemas: 12000, ambar: 20 }, da: { cofre: 'cristal' } },
  { id: 'cofre-madera', nombre: 'Cofre de madera', desc: 'Una pieza', coste: { gemas: 1200 }, da: { cofre: 'madera' } },
];
