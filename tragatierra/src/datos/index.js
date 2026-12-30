// Todo el contenido del juego, junto. Añadir contenido no toca el motor.
import MUNDOS from './mundos/index.js';
import MISIONES from './misiones/index.js';
import PERSONAJES from './personajes.js';
import ALIADOS from './aliados.js';
import { MUTACIONES, EVOLUCIONES } from './mutaciones.js';
import ARBOL, { RAMAS } from './arbol.js';
import SELLOS from './sellos.js';
import veterania from './veterania.js';
import EVENTOS from './eventos.js';
import sistemas from './sistemas.js';
import { conProximos } from './proximos.js';
import { generaPlaneta } from './planetas.js';

const base = { EVENTOS, MUNDOS, MISIONES, PERSONAJES, ALIADOS, MUTACIONES, EVOLUCIONES, ARBOL, RAMAS, SELLOS,
  PIEZAS: [],                 // armería (v1.4/1.5): {id, ranura, nombre, mods(st,nivel), ganchos?}
  generaMundo: generaPlaneta,  // (id) -> planeta sin fin
  ...sistemas,        // lo que exporta Sistemas (piezas, cofres, mascotas... y FUENTES_BONOS)
  // las fuentes de Sistemas y el oficio de cada mundo
  FUENTES_BONOS: [...(sistemas.FUENTES_BONOS || []), veterania],
};

// los mundos en preparación solo entran cuando se marcan activos
export default conProximos(base, (p) => p.mundo.activo);
