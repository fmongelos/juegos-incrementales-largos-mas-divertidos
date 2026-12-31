// Cofres, rarezas y economía de la chatarra (docs/tragatierra/08-conjuntos.md §6). Las cifras se ven en el juego.
export const RAREZAS = ['comun', 'raro', 'epico', 'legendario', 'mitico'];
export const NOMBRE_RAREZA = { comun: 'Común', raro: 'Raro', epico: 'Épico', legendario: 'Legendario', mitico: 'Mítico' };
export const TIPOS_COFRE = ['madera', 'hierro', 'cristal', 'corazon'];
export const COFRES = {
  madera: { nombre: 'Cofre de madera', piezas: 1, chatarra: 0, prob: [70, 25, 4.5, 0.5, 0] },
  hierro: { nombre: 'Cofre de hierro', piezas: 1, chatarra: 4, prob: [45, 38, 14, 2.7, 0.3] },
  cristal: { nombre: 'Cofre de cristal', piezas: 2, chatarra: 10, prob: [15, 40, 33, 10, 2] },
  corazon: { nombre: 'Cofre de corazón', piezas: 3, chatarra: 30, prob: [0, 25, 40, 27, 8] },
};
export const GARANTIA = [0, 6, 18, 60, 200];          // piezas sin esa rareza o mejor antes de forzarla
export const SEQUIA = [4, 4, 4, 4, 4];                // viajes sin pieza nueva antes de que el siguiente cofre la traiga seguro
// Ritmo de la colección, en tercios de pieza: cada viaje suma 1, cada pieza nueva cuesta RITMO, y no se ahorra más de CUPO_MAX.
export const RITMO = 3;
// En las Grutas y en El Panal, hasta su corazón, las piezas se reparten más: así duran todo el camino.
export const PANAL = { ritmo: 6, sequia: 7 }, GRUTAS = { ritmo: 4, sequia: 4 };
// Primera mitad de la colección: tras un viaje con cofre de madera o hierro, los siguientes traen cajas de chatarra hasta COFRE_CADA.
export const COFRE_CADA = 4, COFRE_HASTA = 24;
export const CUPO_MAX = 6;
export const PRIMERA = 'madriguero-dientes';          // el primer cofre de la partida: con ella se aprende a equipar
export const ENCARGO_DESDE = 5, ENCARGO_CADA = 4;     // viajes en que llega una pieza del conjunto novato
// Repetida de una pieza ya templada, por rareza: polvo estelar o mineral a elegir (y alguna vez, un aspecto).
export const ESTELAR = [1, 2, 5, 12, 40];
export const MINERAL_TEMPLADA = [3, 5, 8, 12, 20];
export const PARTE_ASPECTO_TEMPLADA = 0.08, PARTE_MINERAL_TEMPLADA = 0.3;
// Parte de las veces que la pieza sale de entre las que faltan de su rareza: [con menos de la mitad, con la mitad o más].
export const PREFERENCIA = [0.5, 0.25];
export const MUNDO_NUEVO = 0.5;                      // veces que se mira primero el mundo más nuevo
export const SUBE_SI_COMPLETA = 0.3;                  // rareza sin huecos: veces que sube a la siguiente
export const CORAZON_CADA = 25;                       // viajes entre cofres de corazón
export const RECICLAR = [5, 12, 35, 100, 300];
export const FABRICAR = [40, 100, 280, 900, 3200];
export const PIEZAS_PARA_FABRICAR = 2;                // solo se fabrica la 3.ª: la 4.ª sale de un cofre o de su encargo
// Recta final de una tanda (quedan pocas piezas a tu alcance): más preferencia, sequía más corta, pieza buscada y fabricar barato.
export const FINAL = { faltan: 12, preferencia: 0.75, sequia: 5, fabricar: 8, descuento: 0.5 };
export const HIERRO_ASEGURADO = 8;                    // viaje en que llega el primer cofre de hierro si no ha salido ninguno bueno
export const SUBIR = [[20, 40, 80], [48, 96, 192], [140, 280, 560], [400, 800, 1600], [1200, 2400, 4800]]; // chatarra a nivel 2, 3 y templado (4)
export const COPIAS = [1, 1, 2];                      // o bien copias: a nivel 2, 3 y templado
export const NIVEL_PIEZA = 4;
export const RAREZA_CERRADA = 3;                      // repetidas de una rareza ya completa: chatarra x3
export const FICHA = { base: 150, sube: 1.4, bajaCada: 4 };

// Retos voluntarios: pagan mineral (parte del mineral del viaje) o fichas, no gemas. Solo si el viaje llega a la mitad de tu récord.
export const PAGA_RETO = { 'sello-hambre': { mineral: 0.4 }, 'sello-cristal': { mineral: 0.3 }, 'sello-solo': { fichas: 1 } };
export const PAGA_RETO_BASE = { mineral: 0.3 };
export const textoPagaReto = (p) => (p.fichas ? `+${p.fichas} ficha` : `+${Math.round(p.mineral * 100)} % de mineral`);
