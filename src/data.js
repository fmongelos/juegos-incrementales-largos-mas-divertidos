// Datos y equilibrio de Sedimento. Sin lógica de juego.
export { CURVE } from './curve.js';

export const VERSION = 2;
export const MAX_NUM = 1e290;

export const FAMILIES = { filtrador: 'Filtradores', foto: 'Fotosintéticos', constructor: 'Constructores', simbionte: 'Simbiontes' };

// rate: plancton/s por nivel; cal: calcio/s por nivel; grow: encarecimiento por colonia repetida
export const SPECIES = [
  { id: 'esponja', name: 'Esponja', family: 'filtrador', phase: 'alta', cost: 10, grow: 2.2, rate: 0.6, cal: 0, rule: '+15 % por cada celda vacía vecina.', hint: 'Disponible desde el principio.' },
  { id: 'alga', name: 'Alga', family: 'foto', phase: 'baja', cost: 60, grow: 2.2, rate: 2.5, cal: 0, rule: '+25 % por cada vecino de otra especie.', hint: 'Produce 40 de plancton en una era.' },
  { id: 'coral', name: 'Coral', family: 'constructor', phase: null, cost: 250, grow: 2.2, rate: 0, cal: 0.08, rule: 'Da calcio; +20 % por cada coral vecino.', hint: 'Produce 300 de plancton en una era.' },
  { id: 'anemona', name: 'Anémona', family: 'simbionte', phase: null, cost: 900, grow: 2.8, rate: 0.5, cal: 0, rule: 'Sus vecinos producen +30 %.', hint: 'Produce 2.000 de plancton en una era.' },
  { id: 'mejillon', name: 'Mejillón', family: 'filtrador', phase: 'alta', cost: 1500, grow: 2.0, rate: 18, cal: 0, rule: '+30 % por cada otro mejillón en su fila.', hint: 'Sedimenta 1 vez.' },
  { id: 'posidonia', name: 'Posidonia', family: 'foto', phase: 'baja', cost: 5000, grow: 2.2, rate: 50, cal: 0, rule: '+40 % en la fila superior.', hint: 'Sedimenta 2 veces.' },
  { id: 'abanico', name: 'Abanico de mar', family: 'filtrador', phase: 'alta', cost: 15000, grow: 2.2, rate: 130, cal: 0, rule: '+50 % si no tiene nada encima en su columna.', hint: 'Sedimenta 3 veces.' },
  { id: 'estrella', name: 'Estrella', family: 'simbionte', phase: null, cost: 40000, grow: 3.0, rate: 100, cal: 0, rule: 'Copia el 25 % de su mejor vecino.', hint: 'Sedimenta 4 veces.' },
  { id: 'erizo', name: 'Erizo', family: 'constructor', phase: null, cost: 30000, grow: 2.4, rate: 0, cal: 0.12, rule: 'Más calcio por cada alga o posidonia vecina.', hint: 'Sedimenta 5 veces.' },
  { id: 'almeja', name: 'Almeja gigante', family: 'foto', phase: 'baja', cost: 120000, grow: 2.4, rate: 520, cal: 0, rule: 'Suelta todo en bajamar; +20 % por nivel de estrato debajo.', hint: 'Sedimenta 6 veces.' },
  { id: 'pulpo', name: 'Pulpo', family: 'simbionte', phase: null, cost: 400000, grow: 3.0, rate: 500, cal: 0, rule: '+60 % a su columna; solo uno por columna.', hint: 'Sedimenta 7 veces.' },
  { id: 'ballena', name: 'Caída de ballena', family: 'constructor', phase: null, cost: 2000000, grow: 1, rate: 0, cal: 0.5, rule: 'Única; +10 % global por cada especie distinta plantada.', hint: 'Sedimenta 9 veces.' },
];
export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

// Desbloqueo: {era: plancton ganado en la era} o {sed: sedimentaciones en la isla}
export const UNLOCKS = {
  esponja: {}, alga: { era: 40 }, coral: { era: 300 }, anemona: { era: 2000 },
  mejillon: { sed: 1 }, posidonia: { sed: 2 }, abanico: { sed: 3 }, estrella: { sed: 4 },
  erizo: { sed: 5 }, almeja: { sed: 6 }, pulpo: { sed: 7 }, ballena: { sed: 9 },
};

export const LEVEL_R = 1.15;
export const LEVEL_COST_K = 0.6;
export const CAL_LEVEL_FROM = 25;
export const CAL_R = 1.12;
export const CAL_TRICKLE = 0.1; // goteo mínimo: nunca hace falta un constructor

export const GRID_START = { cols: 3, rows: 2 };
export const EXPAND_COST = { col: { 2: 10, 3: 60, 4: 500, 5: 3000, 6: 15000 }, row: { 2: 200, 3: 5000, 4: 30000, 5: 1e5 } };

export const SEAS = [
  { id: 'somero', name: 'Mar Somero', rule: 'Aguas tranquilas, sin reglas especiales.' },
  { id: 'vivas', name: 'Mar de Mareas Vivas', rule: 'Mareas de 20 s: en fase x3, fuera x0,25.', period: 20, inPhase: 3, outPhase: 0.25 },
  { id: 'solitario', name: 'Mar Solitario', rule: 'No crecen simbiontes; todo produce +25 %.', noFamily: 'simbionte', prod: 1.25 },
  { id: 'fosa', name: 'La Fosa', rule: 'Arrecife estrecho: máximo 4 columnas y 5 filas; todo +20 %.', maxCols: 4, maxRows: 5, prod: 1.2 },
  { id: 'corrientes', name: 'Mar de Corrientes', rule: 'Al sedimentar, los estratos se corren una columna.', shift: true },
  { id: 'calizo', name: 'Mar Calizo', rule: 'Calcio x3, plancton x0,8.', prod: 0.8, calMult: 3 },
  { id: 'helado', name: 'Mar Helado', rule: 'Tocar rinde la mitad; niveles un 30 % más baratos.', tap: 0.5, levelCost: 0.7 },
];
export const SEA_BY_ID = Object.fromEntries(SEAS.map((s) => [s.id, s]));
export const ISLANDS_GOAL = 7;

export const DEPTH_START = -200;
// sedimentaciones previstas y horas previstas (jugador activo) por isla
export const PLAN = [
  { n: 14, hours: 4 }, { n: 20, hours: 10 }, { n: 24, hours: 14 }, { n: 26, hours: 17 },
  { n: 28, hours: 20 }, { n: 30, hours: 22 }, { n: 32, hours: 24 },
];

// Lecho fértil: cada una de las 6 primeras sedimentaciones multiplica la producción
export const BED_MULT = 1.6;
export const BED_AFTER = 0.08; // y cada una posterior suma esto
export const CROWD = 0.25; // competencia: cada colonia repetida reduce lo que rinden las de su especie
// El lecho se asienta: si una era se alarga, el umbral para sedimentar baja (nadie se atasca)
export const SETTLE_AFTER = 2;   // veces la duración media prevista de una era
export const SETTLE_POW = 3;
export const SETTLE_MIN = 0.001;
export const VISIBLE_STRATA = 5;
export const FOSSIL_POWER = 0.12;
export const VEIN_BONUS = 0.12;   // por veta: solo su familia
export const MOSAIC_BONUS = 0.17; // por mosaico: toda la columna

// Marea: reserva que sueltan las especies favorecidas si hay alguien delante
export const PRESENCE = 30;   // s desde la última acción
export const BURST_SHARE = 0.12; // la reserva equivale a esta fracción del ciclo en producción favorable
export const TAP_SHARE = 0.028; // por toque: 5/s = +13 % de la producción

// Árbol de Fósiles: cost(level) = cost * grow^level
export const FOSSIL_TREE = [
  { id: 'nutrientes', name: 'Nutrientes', desc: '+25 % de plancton por nivel.', cost: 2, grow: 1.45, max: 60 },
  { id: 'toque', name: 'Manos hábiles', desc: 'Tocar el agua rinde algo más.', cost: 3, grow: 2, max: 3 },
  { id: 'columna1', name: 'Saliente rocoso', desc: 'Permite una 5.ª columna.', cost: 6, max: 1 },
  { id: 'comprar_max', name: 'Cosecha amplia', desc: 'Subir todo de una vez.', cost: 2, max: 1 },
  { id: 'plantilla', name: 'Memoria del arrecife', desc: 'Recuerda tu último diseño y lo replanta con un botón.', cost: 2, max: 1, req: 'comprar_max' },
  { id: 'autocompra', name: 'Larvas diligentes', desc: 'Sube niveles solo.', cost: 2, max: 1, req: 'comprar_max' },
  { id: 'autosed', name: 'Lecho paciente', desc: 'Opcional: sedimenta y replanta solo.', cost: 40, max: 1, req: 'autocompra' },
  { id: 'calcificar', name: 'Calcificación', desc: '+40 % de calcio por nivel.', cost: 3, grow: 1.9, max: 10 },
  { id: 'columna2', name: 'Cornisa', desc: 'Permite una 6.ª columna.', cost: 30, max: 1, req: 'columna1' },
  { id: 'fila1', name: 'Terraza baja', desc: 'Permite una 4.ª fila.', cost: 50, max: 1, req: 'columna1' },
  { id: 'columna3', name: 'Gran plataforma', desc: 'Permite una 7.ª columna.', cost: 120, max: 1, req: 'columna2' },
  { id: 'semillas', name: 'Esporas fértiles', desc: 'Plantar cuesta 12 % menos por nivel.', cost: 5, grow: 2.2, max: 5 },
  { id: 'marea_larga', name: 'Luna llena', desc: 'La fase favorable rinde +0,25 por nivel.', cost: 10, grow: 2.5, max: 4 },
  { id: 'resaca', name: 'Resaca suave', desc: 'La fase contraria castiga menos.', cost: 15, grow: 3, max: 3 },
  { id: 'sueno', name: 'Sueño profundo', desc: '+12 h de progreso sin conexión por nivel.', cost: 6, grow: 3, max: 3 },
  { id: 'vecindad', name: 'Raíces comunes', desc: 'Bonos de vecindad +10 % por nivel.', cost: 8, grow: 2.1, max: 5 },
  { id: 'memoria', name: 'Huella fósil', desc: 'Los estratos nuevos son 15 % más fuertes.', cost: 12, grow: 2.3, max: 5 },
  { id: 'veta', name: 'Ojo de geólogo', desc: 'Vetas y mosaicos +20 % por nivel.', cost: 18, grow: 2.4, max: 4, req: 'memoria' },
  { id: 'corriente', name: 'Aguas ricas', desc: 'Las corrientes duran 25 % más por nivel.', cost: 9, grow: 2.5, max: 3 },
  { id: 'herencia', name: 'Semilla antigua', desc: 'Cada era empieza con plancton.', cost: 7, grow: 3, max: 4 },
];
export const TREE_BY_ID = Object.fromEntries(FOSSIL_TREE.map((n) => [n.id, n]));

export const SAP_TREE = [
  { id: 's_savia', name: 'Savia viva', desc: '+50 % de producción por nivel.', cost: 1, grow: 1.6, max: 30 },
  { id: 's_auto', name: 'Instinto', desc: 'Empiezas cada isla con la automatización básica.', cost: 2, max: 1 },
  { id: 's_fosil', name: 'Legado', desc: 'Empiezas cada isla con 10 fósiles por nivel.', cost: 2, grow: 2, max: 5 },
  { id: 's_grid', name: 'Cimientos', desc: 'Empiezas con una columna más.', cost: 3, grow: 3, max: 2 },
  { id: 's_toque', name: 'Pulso', desc: 'Tocar el agua rinde algo más.', cost: 2, grow: 2, max: 3 },
  { id: 's_sueno', name: 'Letargo', desc: '+12 h sin conexión.', cost: 3, max: 1 },
  { id: 's_calcio', name: 'Huesos duros', desc: '+50 % de calcio por nivel.', cost: 2, grow: 2, max: 5 },
  { id: 's_especies', name: 'Banco genético', desc: 'Especies disponibles 1 sedimentación antes por nivel.', cost: 3, grow: 2, max: 3 },
  { id: 's_estrato', name: 'Roca madre', desc: 'Estratos un 20 % más fuertes por nivel.', cost: 3, grow: 2, max: 5 },
  { id: 's_corriente', name: 'Corriente cálida', desc: 'Las corrientes llegan más a menudo.', cost: 4, max: 1 },
];
export const SAP_BY_ID = Object.fromEntries(SAP_TREE.map((n) => [n.id, n]));

// Hitos: [id, nombre, descripción, métrica, meta]. Cada uno: +1 % de producción.
export const MILESTONES = [
  ['primera', 'Primer brote', 'Planta una colonia.', 'planted', 1],
  ['vecinos', 'Buena vecindad', 'Ten una colonia con bono de vecindad de +50 %.', 'bestAdj', 1.5],
  ['lleno3', 'Sin huecos', 'Llena todo el arrecife.', 'fullGrid', 1],
  ['toques', 'Dedos mojados', 'Toca el agua 50 veces.', 'taps', 50],
  ['toques2', 'Chapoteo', 'Toca el agua 1.000 veces.', 'taps', 1000],
  ['diversos', 'Jardín variado', 'Ten 4 especies a la vez.', 'distinct', 4],
  ['diversos2', 'Selva sumergida', 'Ten 8 especies a la vez.', 'distinct', 8],
  ['todas', 'Censo completo', 'Descubre las 12 especies.', 'seen', 12],
  ['nivel25', 'Colonia firme', 'Sube una colonia a nivel 25.', 'maxLv', 25],
  ['nivel50', 'Colonia anciana', 'Sube una colonia a nivel 50.', 'maxLv', 50],
  ['nivel100', 'Coloso', 'Sube una colonia a nivel 100.', 'maxLv', 100],
  ['prod1', 'Sopa espesa', 'Produce 100 de plancton por segundo.', 'maxRate', 100],
  ['prod2', 'Marea verde', 'Produce 10.000 por segundo.', 'maxRate', 1e4],
  ['prod3', 'Océano fértil', 'Produce 1 millón por segundo.', 'maxRate', 1e6],
  ['calcio', 'Primeras rocas', 'Acumula 100 de calcio.', 'maxCal', 100],
  ['calcio2', 'Cantera', 'Acumula 10.000 de calcio.', 'maxCal', 1e4],
  ['sed1', 'Primera capa', 'Sedimenta una vez.', 'sedTotal', 1],
  ['sed5', 'Cinco capas', 'Sedimenta 5 veces.', 'sedTotal', 5],
  ['sed25', 'Acantilado', 'Sedimenta 25 veces.', 'sedTotal', 25],
  ['sed100', 'Era geológica', 'Sedimenta 100 veces.', 'sedTotal', 100],
  ['rapida', 'Capa exprés', 'Sedimenta en menos de 5 minutos.', 'fastSed', 1],
  ['minimal', 'Poco es mucho', 'Sedimenta con 3 colonias o menos.', 'fewSed', 1],
  ['mono', 'Monocultivo', 'Sedimenta con una sola especie (4+ colonias).', 'monoSed', 1],
  ['veta', 'La veta', 'Forma una veta.', 'veins', 1],
  ['mosaico', 'El mosaico', 'Forma un mosaico.', 'mosaics', 1],
  ['veta5', 'Filón', 'Ten 5 vetas a la vez.', 'veins', 5],
  ['mosaico5', 'Vidriera', 'Ten 5 mosaicos a la vez.', 'mosaics', 5],
  ['compacto', 'Roca compacta', 'Compacta un estrato.', 'compacted', 1],
  ['ancho', 'Arrecife ancho', 'Llega a 5 columnas.', 'cols', 5],
  ['enorme', 'Gran barrera', 'Ten 24 celdas.', 'cellsN', 24],
  ['ballena', 'Descanso eterno', 'Planta una caída de ballena.', 'whale', 1],
  ['corriente1', 'A favor', 'Aprovecha una corriente.', 'currents', 1],
  ['corriente50', 'Navegante', 'Aprovecha 50 corrientes.', 'currents', 50],
  ['sinconexion', 'Buen descanso', 'Vuelve tras 8 h sin conexión.', 'longAway', 1],
  ['arbol', 'Memoria larga', 'Ten 10 niveles del árbol.', 'treeN', 10],
  ['isla1', 'Tierra a la vista', 'Haz emerger una isla.', 'islands', 1],
  ['isla2', 'Dos orillas', 'Ten 2 islas.', 'islands', 2],
  ['isla4', 'Cadena de islas', 'Ten 4 islas.', 'islands', 4],
  ['isla7', 'Archipiélago', 'Completa los 7 mares.', 'islands', 7],
  ['mitad', 'A media agua', 'Sube hasta -100 m.', 'depthUp', 100],
];

export const CURRENT_EVERY = 300;
export const CURRENT_TYPES = [
  { id: 'marea', name: 'Marea rica', desc: 'Plancton x2 durante 60 s.', dur: 60 },
  { id: 'botin', name: 'Banco de kril', desc: 'Ganas 90 s de producción al instante.' },
  { id: 'calcio', name: 'Nieve de calcio', desc: 'Calcio x3 durante 90 s.', dur: 90 },
  { id: 'toque', name: 'Bioluminiscencia', desc: 'Tocar rinde x3 durante 60 s.', dur: 60 },
];

export const OFFLINE_BASE = 12 * 3600;
export const OFFLINE_MAX = 48 * 3600;
export const AUTO_EVERY = 10;
