# Estado y plan de trabajo autónomo

El usuario duerme y ha pedido avanzar solo todo lo posible. No hacerle preguntas: decidir, anotar aquí la decisión y seguir.

## Límites
- Solo este repositorio y los enlaces privados del juego. No activar GitHub Pages, ni compartir, ni gastar dinero, ni pedir claves.
- El enlace de los tres prototipos no se toca: su partida sigue ahí. Tragatierra completo va en un enlace nuevo y privado.
- Construyen y revisan subagentes; quien construye no se evalúa. Se guarda y sube a GitHub tras cada paso que funcione.

## Orden
1. Recoger Contenido, Pantallas, Sistemas y Arte; si alguno se cortó, reanudarlo desde lo que hay en disco.
2. Unir: `npm test`, móvil simulado a 390 y 320, sin errores ni simulacros. Medir economía (bueno, normal, torpe).
3. Crear el enlace privado con la versión jugable en cuanto pase lo básico, aunque falten loops.
4. Loop 1 a 5 según `05-plan-de-calidad.md`: probadores nuevos cada vez, diario en `loops/NN.md`, correcciones y actualización del enlace.
5. Después, si queda margen: Mundos 4-8, y solo entonces el universo sin fin.

## Objetivos que mandan
Mundos 1-3 en 4-5 h para un jugador normal; torpe como mucho 2,2 veces el bueno; 1-2 compras por viaje; nunca más de 3 viajes sin comprar o cumplir algo; la regla de cada mundo compensa; dedo quieto bajo el 10 %; todo lo importante visible y explicado.

## Al terminar o al quedarse sin margen
Dejar aquí qué se hizo, qué se midió, qué falla y qué sigue. Resumen breve y sincero para el usuario, con el enlace.

## Registro de la noche (30 dic, 02:05 Asunción)
- Adelanto 0.1 creado en un enlace privado nuevo: https://claude.ai/artifact/9BdQqicG6RnFpK1UvPRR7y (slug 4244fc6f-85ea-47d6-95a9-96f99cc24af4). Actualizar siempre ese mismo; las partidas deben seguir cargando.
- Prioridad nueva del usuario: personajes iguales a las ilustraciones (decisiones v1.9). Encargado: Arte.
- Contenido, Sistemas, Arte y Pantallas reanudados tras el corte por límite de uso.
- Ilustraciones recibidas: A1 a A4. Pendientes: A5 a D4, las trae el usuario por la mañana.
- Después: unir, medir y empezar el loop 1 con probadores nuevos.
- Adelanto 0.2 en el mismo enlace: personajes según las ilustraciones, portada con logotipo, historia tras el primer viaje, Plaza pintada, Presión y retos. Recorrido a 390 y 320 px sin errores; una partida de la 0.1 carga intacta (`tools/compatibilidad.mjs`).
- Pendiente antes del loop 1: equilibrio de Contenido (cambia el motor), prueba 49 (el conjunto Granjero resta un 7,2 %), personaje más grande en partida, Plaza menos apretada, medir trabajo por fotograma.
- 0.2.1 en el enlace: corrige un fallo GRAVE de guardado (la semilla de botín llega a 2^32 y se validaba hasta 1e9: tras el primer cofre, el 77 % de las partidas se apartaba como ilegible al volver). Recupera las apartadas. Pruebas en `tests/rescate.test.mjs`. No se había detectado porque ninguna prueba recargaba después de abrir un cofre: regla nueva, toda prueba de guardado recorre un perfil con TODOS los sistemas usados.
- 0.3 en el enlace: personajes pintados, correcciones de errores-movil, novato-ux, tres-jugadores y parte de visual-ambiente. Economía v2.0 aún no incluida.
- 07:00 UTC: límite de uso; se cortaron los 5 revisores del loop 2, Contenido y Sistemas, sin informes escritos. Se retoma a las 14:40 UTC.
- Llegan 15 ilustraciones: A5-A7, B1, B3-B5, C1-C4, D1-D4. Faltan B2 (La Fragua), E1 y E2 (aliados) y E3 (tenderos).
- Decisión: Mordi conserva el diseño de portada, icono y D4 (coinciden entre sí); el de C3 (con bombillas y brazos) no se usa para jugar. Los otros siete salen de C3 y C4; los guardianes, de C1 y C2.
- Llegan B2, E1, E2 y E3: lista de Gemini completa. Decisión: Miga (mini tragatierra) sigue el diseño de las crías de D4, no el de E1, para que se parezca a Mordi.
- 0.5 en el enlace: movimiento interpolado, sin juntas ni línea guía, dedo sin desfase, avance +25 %, Ver FPS y todo el arte de Gemini. Sin las pantallas simplificadas ni la economía repartida (en curso).
- 0.6 en el enlace: cinco pestañas simplificadas, ocho personajes articulados, túnel a tiempo, pausa a la izquierda, colección y novedades repartidas, cajas de chatarra. Modo sin fin apagado (SIN_FIN) hasta revisarlo. Sin medir: diferencia bueno/torpe tras los precios nuevos.
