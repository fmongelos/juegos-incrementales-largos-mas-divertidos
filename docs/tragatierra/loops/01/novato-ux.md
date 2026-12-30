# Loop 1: novato + experto UX

## 1) Qué hice y cuánto
- Soy un modelo que simula a una persona. Toques reales (CDP) con Playwright, dedo en zigzag automático: no mide destreza.
- 390x844: 8 viajes desde cero (el 6.º abandonado desde la pausa), historia, madriguera, Taller (1 compra), Equipo, Misiones, Plaza, Museo, Ajustes, Preparar, Planetas, cofre, Armería.
- 320x568: 1 viaje, madriguera, Taller, Misiones, Museo.
- `#debug` solo para leer el estado. Código mirado solo para confirmar las causas de 1 y 2. Capturas en `novato-ux.d/cap/`.

### Diario de novato (primeros 5 segundos)
| Pantalla | Qué hago / dónde toco / qué gano | Duda |
|---|---|---|
| Arranque | Arrastrar, llegar al corazón. Clarísimo | Barra del rayo "38 s" y barra de los dientes |
| Viaje | Comer gemas | Sale "Glotonería": la toco y no pasa nada |
| Mutación | Elegir 1 de 3. Claro | Ninguna |
| Resultado 1 | OTRA VEZ | Gané 882 pero tengo 1732 |
| Flecha atrás | Espero un menú, sale una historia | El botón dice "¡A EXCAVAR!" y lleva a la madriguera |
| Madriguera | VIAJAR; globos en Mejoras | ¿El reloj es un cronómetro? (son los Ajustes) |
| Taller | Tocar lo verde, MEJORAR. Claro | Dos filas de pestañas |
| Equipo / Aliados | Subir de nivel / recoger huevo | Mucho candado |
| Misiones | Fijar una | No veo qué gano; al tocar sale texto roto |
| Plaza | Casi todo cerrado, al tocar dice por qué | Los avisos no se van |
| Cofre | ABRIR | "Pregunta / Fundir / Chatarra" no sé qué son |
| Armería | ? | La pieza nueva no está puesta |

## 2) Lo que funciona y no hay que tocar
1. Primer arranque: mano + "ARRASTRA y llega al corazón", jugando sin menús.
2. OTRA VEZ / VIAJAR siempre fijos abajo, al alcance del pulgar: 1 toque entre viajes. El botón principal nunca se pierde.
3. Sin esperas: resultado en ~0,6 s, cartas de mutación listas en ~0,5 s.
4. Compra en el Taller: verde = puedes, hoja con antes→después, MEJORAR grande.
5. Cerrados con explicación al tocarlos ("... o haz 18 viajes").

## 3) Hallazgos
| n.º | Gravedad | Qué | Pasos | Captura | Arreglo propuesto |
|---|---|---|---|---|---|
| 1 | GRAVE | La ficha de cualquier misión muestra "[object HTMLDivElement],..." en vez de los 3 objetivos y premios (observado en "Hacia abajo", 390 y 320). Causa: `el()` usa `hijos.flat()` de 1 nivel (ui/componentes.js:8) y ui/misiones.js:39 mete un array anidado | Madriguera → Misiones → tocar una | 22-mision-tap, s09-mision-hoja | `flat(Infinity)` o `...m.estrellas.map()`; prueba que busque "[object" |
| 2 | GRAVE | Los avisos se quedan para siempre si salen dos en menos de 4 s: 5 seguían en el DOM 8 s después y tapan la cabecera de Museo, Ajustes, Planetas y Preparar, hasta recargar. Causa: main.js:34, `clearTimeout` cancela el borrado del anterior | Plaza → tocar 2 o más cerrados → salir | 25-museo, 26-reloj, 28-mapa | Quitar el `.aviso` anterior antes de crear otro |
| 3 | MEDIO | En el resultado, "Puedes mejorar N cosas" queda fuera de pantalla si hay misiones cumplidas (y=969 de 844 en el viaje 1; también en 320). Es el momento de aprender que existe el Taller | Primer viaje | 07-v1-fin, s04-fin | Ponerla arriba o fija sobre OTRA VEZ; juntar las misiones en una tarjeta |
| 4 | MEDIO | "Glotonería" no dice qué hace ni que está cargando; tocarla sin carga no responde. La explicación solo está en Equipo | Viaje 1, tocar el botón a los ~5 s | 03, 04, 38 | Aspecto apagado mientras carga; al estar lista, pulso + "¡Toca! Boca gigante"; al tocar antes, "Cargando" |
| 5 | MEDIO | Cofre: antes de tener una repetida ya pide elegir "Pregunta/Fundir/Chatarra", con probabilidades, dos contadores y dos conjuntos. Demasiado texto y jerga para el primer cofre | Viaje 4 → Abrir tu cofre | 32-cofre | El primero: solo cofre y ABRIR; lo demás al salir la primera repetida |
| 6 | MEDIO | La pieza nueva no se equipa; tras el cofre el botón lleva a la Armería, sin OTRA VEZ. Cofre → puesta → viajar: unos 7 toques | Abrir cofre | 33, 34, 35 | Botón "PONER" en la revelación (auto si el hueco está vacío) y "VIAJAR" |
| 7 | MEDIO | Viaje 3: aparecen de golpe pieza, mascota, aliado, Nidal y Armería; tarjetas sin nombre ("¡Pieza nueva!") que no se pueden tocar | 3.er viaje | run3-fin | Nombre y toque que lleve al sitio; repartir los estrenos |
| 8 | LEVE | El icono de Ajustes es un cronómetro sin texto | Madriguera, abajo izquierda | 10-madriguera | Engranaje |
| 9 | LEVE | Misma zona con dos nombres: "Grutas" en Taller, "Cristal" en Misiones. Museo: "iman" sin tilde | Comparar pestañas | 14, 21, 25 | Unificar; "Imán" |
| 10 | LEVE | La lista de misiones (14) no muestra premios y las estrellas se encienden salteadas (★☆★) | Misiones | 21 | Premio de la siguiente estrella en la fila |
| 11 | LEVE | La historia sale al pulsar atrás tras el viaje 1, y "¡A EXCAVAR!" lleva a la madriguera | Viaje 1 → flecha | 09-historia | Que excave, o cambiar el texto |
| 12 | LEVE | Jerga sin explicar: "nv", "ficha", "Presión", "Madriguero Novato", "Despierta el Huerto"; el resultado no dice que el viaje acabó por falta de energía | Varias | 27, run7-fin | Una línea de explicación la primera vez |
| 13 | LEVE | El dibujo de Mordi en título e historia (pintado, panza crema, farolillos) no es igual que el del juego (opinión visual) | Comparar | 29-recarga, 09, 01 | Adaptar el personaje del juego al diseño |

## 4) Ganas de volver mañana: 7/10
Excavar y repetir es inmediato y claro, y cada viaje deja algo. Restan el texto roto en Misiones, los avisos pegados y la avalancha de sistemas y nombres desde el viaje 3.

## 5) Tres ideas
1. Resultado con un solo "siguiente paso" destacado (mejorar, abrir cofre o poner pieza), resuelto ahí mismo sin cambiar de pantalla.
2. Estrenar un sistema por viaje, con su nombre y una frase, en lugar de cinco a la vez.
3. Meta visible para el próximo viaje, fijada sola ("Baja 200 m: +250"), sin tener que ir a Misiones.
