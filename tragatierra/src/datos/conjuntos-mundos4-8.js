// SIGUIENTE TANDA, SIN ACTIVAR: nadie importa este archivo. Diseño de los conjuntos 13-30 (mundos 4-8) de 08-conjuntos.md.
// Para activarlos faltan sus mundos, sus ganchos y medirlos como los doce primeros.
// `ve`: lo que se ve en pantalla · `dos`/`cuatro`: efecto puesto · `paga`: en qué se nota (gemas | mineral | cofres | seguridad | tiempo).
// Ningún verbo repite uno ya usado (liana, salto, empuje, racimo, cadena, fila de aliados, costura, frenar, miel, casco, mineral, cofre).
const s = (n, id, nombre, rareza, mundo, fuente, tipo, valor, piezas, verbo, paga, ve, dos, cuatro) =>
  ({ n, id, nombre, rareza, mundo, fuente, bono: { tipo, valor }, piezas, verbo, paga, ve, dos, cuatro });

export default [
  // ---------- M4 · Marea ----------
  s(13, 'ochobrazos', 'Ocho Brazos', 'raro', 4, 'cofre', 'iman', 0.075, ['Pico córneo', 'Manto', 'Ojo abisal', 'Ventosa'], 'orbitar', 'gemas',
    'Las gemas giran a tu alrededor como un anillo', 'Orbitan contigo hasta 4 gemas', 'Hasta 10; al soltar el dedo salen disparadas y recogen lo que tocan'),
  s(14, 'marinero', 'Marinero de Fondo', 'epico', 4, 'cofre', 'agua', 0.075, ['Coral', 'Burbuja', 'Medusa', 'Caracola'], 'acarrear-agua', 'seguridad',
    'Una bolsa de agua azul te sigue', 'El agua que tocas se viene contigo', 'La viertes con un doble toque: apaga lava y arrastra enemigos'),
  s(15, 'chispa', 'Chispa Abisal', 'epico', 4, 'guardian', 'carga', 0.06, ['Diente chispa', 'Piel resbalosa', 'Cebo luminoso', 'Escama viva'], 'electrizar', 'seguridad',
    'Tu rastro chisporrotea', 'Un zigzag rápido aturde al enemigo más cercano', 'La descarga recorre todo tu túnel y despeja a quien esté dentro'),
  s(16, 'farero', 'Farero', 'legendario', 4, 'guardian', 'luz', 0.15, ['Picaporte', 'Impermeable', 'Lente de faro', 'Llave salada'], 'faro', 'tiempo',
    'Un faro plantado con su haz giratorio', 'El faro ilumina y marca secretos en su haz', 'Doble toque: vuelves nadando al faro sin gastar, para bajar por otra rama'),
  // ---------- M5 · Fragua ----------
  s(17, 'fuellero', 'Fuellero', 'raro', 5, 'cofre', 'calor', 0.05, ['Tenazas rojas', 'Mandil', 'Ascua en tarro', 'Fuelle chico'], 'soplar', 'seguridad',
    'Un soplo blanco en abanico', 'Frenar en seco aparta la lava de al lado', 'El soplo la convierte en piedra pisable y empuja el calor'),
  s(18, 'fontanero', 'Fontanero de Géiseres', 'raro', 5, 'mision', 'impulso', 0.05, ['Llave inglesa', 'Peto térmico', 'Manómetro', 'Válvula'], 'geiser', 'gemas',
    'Columnas de vapor que te lanzan', 'Los géiseres te avisan antes de soplar', 'En el aire apuntas con el dedo y caes donde haya más gemas'),
  s(19, 'herrero', 'Herrero de Brasa', 'epico', 5, 'cofre', 'calor', 0.065, ['Ascuas', 'Hollín', 'Candil', 'Pedernal'], 'vitrificar', 'seguridad',
    'Las paredes de tu túnel quedan de vidrio naranja', 'El vidrio aguanta unos segundos', 'No se regenera ni se derrumba: es tu camino de vuelta y corta la lava'),
  s(20, 'yunque', 'Yunque Dormido', 'legendario', 5, 'guardian', 'guardian', 0.09, ['Martillo boca', 'Yunque dorsal', 'Chispa fija', 'Clavo primero'], 'tresgolpes', 'cofres',
    'Una grieta que crece en tres golpes', 'Tres toques en el mismo punto parten roca madre', 'También rompen la coraza del guardián y abren vetas selladas con cofre'),
  // ---------- M6 · Relojería ----------
  s(21, 'centinela', 'Centinela Jubilado', 'raro', 6, 'cofre', 'golpe', 0.06, ['Mordaza', 'Chapa', 'Ojo de cobre', 'Placa numerada'], 'disfraz', 'seguridad',
    'Te cuadriculas y parpadeas en cobre', 'En ángulo recto los centinelas te ignoran 1 s', 'Mientras traces rectas te saludan y te abren sus compuertas'),
  s(22, 'cerrajero', 'Cerrajero', 'raro', 6, 'cofre', 'cofresVisibles', 0.09, ['Ganzúa', 'Llavero', 'Cerilla larga', 'Llave maestra pequeña'], 'llave', 'cofres',
    'Una llave flota a tu lado y los cofres lejanos brillan con su color', 'Los cofres enseñan su rareza antes de abrirlos', 'Cada llave abre dos puertas; la segunda suele guardar otro cofre'),
  s(23, 'relojero', 'Relojero', 'epico', 6, 'cofre', 'regla', 0.04, ['Alicate', 'Esfera', 'Monóculo', 'Cuerda de reloj'], 'invertir', 'gemas',
    'Los engranajes cambian de sentido con un chasquido', 'Tocar un engranaje lo para', 'Lo inviertes y encadena a los vecinos: abre una ruta nueva'),
  s(24, 'titiritero', 'Titiritero', 'legendario', 6, 'guardian', 'ayuda', 0.05, ['Tijeras', 'Chaqué', 'Candileja', 'Cruceta'], 'segundo-trazo', 'gemas',
    'Un hilo de tu dedo a un aliado', 'Un segundo toque envía un aliado a un punto', 'Le dibujas la ruta entera mientras tú excavas otra'),
  // ---------- M7 · Luna ----------
  s(25, 'crateres', 'Excavador de Cráteres', 'raro', 7, 'cofre', 'iman', 0.075, ['Pala curva', 'Polvo gris', 'Reflector', 'Piedra lunar'], 'cuenca', 'mineral',
    'Un cráter redondo al aterrizar', 'Caer con impulso hunde el suelo', 'La cuenca hace rodar al centro gemas y mineral'),
  s(26, 'astronauta', 'Astronauta de Trapo', 'epico', 7, 'cofre', 'velocidad', 0.035, ['Visera', 'Escafandra remendada', 'Foco', 'Bandera'], 'saltar-islotes', 'tiempo',
    'Flotas entre islotes dejando una estela de puntos', 'Ves la curva del salto antes de darlo', 'Rebotas en los bordes y vuelves a apuntar en cada salto'),
  s(27, 'orbita', 'Órbita Lenta', 'epico', 7, 'mision', 'iman', 0.1, ['Anillo dental', 'Cinturón', 'Planetario', 'Luna de bolsillo'], 'pozo', 'gemas',
    'Un remolino violeta donde cierras el círculo', 'Un círculo atrae las gemas de dentro', 'El pozo dura y arrastra también rocas, que se despejan de tu camino'),
  // ---------- M8 · Bostezo ----------
  s(28, 'luciernagas', 'Farol de Luciérnagas', 'epico', 8, 'cofre', 'luz', 0.1, ['Boquita', 'Frasco', 'Enjambre quieto', 'Mecha'], 'fijar-luz', 'seguridad',
    'Lucecitas clavadas en la pared', 'Sueltas una luz que enseña lo que rodea', 'Donde hay luz el sueño no reconstruye el terreno'),
  s(29, 'sombra', 'Paso de Sombra', 'legendario', 8, 'cofre', 'boca', 0.06, ['Colmillo hueco', 'Capa', 'Eco', 'Reloj roto'], 'atravesar', 'tiempo',
    'Te vuelves silueta y cruzas el muro', 'Una racha larga carga un paso', 'Cruzas un muro entero sin morderlo y sales al otro lado con la racha intacta'),
  s(30, 'pesadillas', 'Atrapapesadillas', 'legendario', 8, 'guardian', 'energia', 0.095, ['Aguijón suave', 'Red tejida', 'Luna menguante', 'Pluma larga'], 'enlazar', 'tiempo',
    'Sombras atrapadas que se vuelven farolillos', 'Rodear una sombra la disuelve', 'Cada sombra enlazada se convierte en luz y devuelve energía'),
];
