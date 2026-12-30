# Informe: niño que toca + marketing/comercial (rol `nino-marketing`)

Aviso: soy un modelo que simula a la persona. Donde digo "el niño" es una opinión simulada; lo que va como "observado" sale de capturas, texto de pantalla o medidas. No leí el código para jugar; lo leí solo al final para confirmar dos cosas (ruleta y palabras de "pago"/"reloj"). El juego en `/tmp/claude-0/s/614324277920/scratchpad/l1` no se tocó. No usé `#debug`.

## 1) Qué hice y cuánto

- Herramienta propia: `/tmp/claude-0/s/614324277920/scratchpad/l1-inf/nino-trabajo/` (copia de `movil.mjs` adaptada: sirve la copia congelada en solo lectura, toques reales por CDP `Input.dispatchTouchEvent`, sin `#debug`).
- 390×844, tanda final de 5 partidas (~12 min): arrastre en zigzag, toma la primera carta de mutación, toca botones grandes, sigue historias. Resultado: la partida 1 no terminó en el tope de 150 s; las partidas 2–5 llegaron a la pantalla de resultado. En 3–5 el bot se quedó tocando «Siguiente meta» porque lo ponía primero en su orden (fallo del bot), y eso sirvió para confirmar el hallazgo 1. Tanda anterior: un resultado a los 47 s.
- Prueba dirigida: resultado a los 40 s; tocar «Siguiente meta» no cambió nada; «OTRA VEZ» llevó a la historia «El corazón del planeta se ha dormido».
- 320×568: pantalla inicial y una partida de 12 s (capturas en `nino-capturas/E-*`). Se juega bien.
- Capturas: `/tmp/claude-0/s/614324277920/scratchpad/l1-inf/nino-capturas/` (A-inicio-390, c-1-35-boton, c-1-37-boton, c-1-36-boton, old/c-1-mut, G-resultado, E-jugando-320, etc.).
- Procesos: todos cerrados al acabar.

## 2) Lo que funciona y no se debe tocar

1. Pantalla inicial: «ARRASTRA y llega al corazón» con el dedo dibujado. Se entiende sin leer.
2. La meta como corazón al fondo de la barra de profundidad («Corazón a 394 m», barra 86/480). Es el gancho visual más claro.
3. Las mutaciones: tres cartas con icono (nota musical, brújula, hexágono) y nombres graciosos («Mandíbula: boca más ancha», «Dientes de piedra»). Se elige con un toque.
4. Las historias (ilustración + «Saltar» pequeño y «SEGUIR/¡A EXCAVAR!» grande). La criatura con la lámpara es simpática y el arte es coherente.
5. El icono de la app (`img/icono_192.png`): gusano con lámparas comiendo una tarta. Se lee bien a tamaño de icono.

## 3) Hallazgos

| n.º | Gravedad | Qué | Pasos | Captura | Arreglo propuesto |
|---|---|---|---|---|---|
| 1 | MEDIO | La tarjeta «Siguiente meta · Baja 200 m» parece un botón (madera, flecha) pero no hace nada al tocarla. Observado: el texto de pantalla no cambió tras tocarla (prueba dirigida). | Llegar a resultado → tocar «Siguiente meta». | `nino-capturas/G-resultado.png`, `G-tras-siguiente-meta.png` | Que no parezca botón (sin relieve ni flecha), o que lleve al mapa de metas. |
| 2 | MEDIO | En el resultado aparece «¡Nuevo récord!» en los tres resultados distintos que vi (580, 1184 y 6448 gemas). Si siempre sale, la señal pierde sentido y el niño no sabe qué fue mejor. Observado en 3 de 3 resultados; no comprobé si sale siempre o solo en algunos. | Cualquier partida. | `c-1-35-boton.png` | Mostrar «récord» solo cuando lo sea, y destacar «lo mejor de hoy» con icono. |
| 3 | MEDIO | La pantalla de «Misiones» es casi solo texto: «Fijadas 0/3 · Toca una misión para fijarla · Junta 30 de ámbar · 5/30 · Cruza 2 bocas seguras en un viaje». Un niño que lee poco no sabe qué hacer. | Desde Madriguera → Misiones. | `c-1-37-boton.png` | Iconos + barra de progreso visible; menos filas; una sola misión fijada por defecto, con flecha. |
| 4 | MEDIO | La ruleta «Ruleta del Topo» tiene un contador de «Especial seguro en N giros» y «Cambiar chatarra: una ficha». Por código (`src/ui/ruleta.js`) las fichas se ganan jugando; no vi precio en dinero. No lo vi en pantalla. Es una mecánica de azar con contador de garantía: en marketing es lo más parecido a una tragaperras de la app. Hay que mantenerla gratis y sin compra. | Plaza → Ruleta (no probado en partida). | — | Mantener sin compra. Mostrar siempre las probabilidades (ya salen en %). Evitar que «fichas» se puedan comprar. |
| 5 | LEVE | «Glotonería» es la acción principal además del arrastre (botón abajo a la derecha). Se pulsa a ciegas; «habilidad lista» solo se ve en texto pequeño. | Cualquier partida. | `old/c-1-atascado-12.png` (botón abajo a la derecha) | Icono que brille cuando esté lista, y una vez explicado en la primera partida. |
| 6 | LEVE | Se acaba la energía a los ~40–60 s («¡Poca energía!» a 4–6 s del final) y la partida termina sin explicar nada. Ni frustra ni asusta, pero el niño no sabe por qué acabó. | Partida sin tocar cartas que den energía. | sin captura del momento exacto; texto de pantalla en `nino-trabajo/log-390.txt` | Un mensaje de 3 palabras al terminar: «Se acabó la energía». |
| 7 | LEVE | La madriguera tiene muchas pestañas con números («Planetas · 1», «Equipo 3», «Mejoras 6», «Misiones !», «La Plaza 2», «Museo 1») y «Preparar» + «VIAJAR». El botón grande es claro, lo demás es ruido para un niño. | Tras un resultado, salir. | (texto de pantalla) | Ocultar contadores hasta que haya algo nuevo; dejar «VIAJAR» como único botón grande. |
| 8 | LEVE | A 320 px, dos elementos sobresalen por la derecha (medido con código, no visto como problema en la captura). | 320×568 al inicio. | `E-inicio-320.png` | Revisar con captura a 320. |

Nada de lo visto es miedo real. Lo más triste: «El corazón del planeta se ha dormido» (historia). Es un tono suave, lo bueno del juego.

No hay compras de dinero ni temporizadores que haya visto. En el código no encontré textos de precio en euros/dólares. Las palabras «reloj» y «paga» que aparecen son técnicas o de recompensa. Un comentario del código dice que el bazar «rota con los viajes, nunca con el reloj», lo cual va en buena dirección.

## 4) Nota de «ganas de volver mañana»

**6/10.** Por qué: el arrastre con el dedo se entiende al instante, las mutaciones y las historias dan ganas de ver qué sale, y el corazón de meta se entiende. Lo que frena: la pantalla de resultado tiene botones que no lo parecen, la misión es texto, y no vi ningún motivo para volver al día siguiente (no vi recompensa diaria ni novedad; eso no lo puedo verificar en una sola sesión). Sin esos mensajes claros, el niño vuelve por curiosidad, no por ganas.

## 5) Tres ideas que más mejorarían la experiencia

1. **Primera partida guiada con dedo fantasma**: una mano que dibuja el zigzag 3 s y señala «Glotonería» y el corazón. Cero texto, cero coste.
2. **«Lo que trajiste» al volver** (sin reloj): al abrir la app tras un viaje, la criatura cuenta en iconos lo que encontró (gemas, ámbar, carta nueva). Es un motivo de volver a mirar sin nada pagado ni con prisa.
3. **Resultado con un solo botón grande y una sola frase**: «¡Otra vez!» + un icono de la mejor cosa del viaje. Quitar «Siguiente meta» y «Puedes mejorar 6 cosas» de la misma pantalla.

## 6) Comercial y tienda (rol experto)

- **Primer minuto**: vende. El arrastre, la pantalla de mutación y el corazón de meta llegan en menos de un minuto. Gancho memorable: el gusano que come rocas y saca un corazón al fondo.
- **Momentos para grabar y compartir**: la mutación «Dientes de piedra» rompiendo rocas; el «¡Nuevo récord!» con confeti (si de verdad es un récord); el gusano comiendo un bloque grande de gemas. Son clips de 5 s.
- **Icono a tamaño pequeño**: se entiende (gusano, lámparas, comida). Sin nombre del juego en el icono; para la tienda, el nombre tiene que ir en la ficha.
- **Capturas de tienda sugeridas** (las tengo ya): 1) la partida con gemas y el corazón de meta, 2) la mutación de tres cartas, 3) la historia del gusano con la lámpara, 4) el resultado con confeti (si el récord es real), 5) la madriguera limpia (cuando se simplifique).
- **Día 2 y día 7 sin mecánicas de presión**: lo que más ayudaría es la recompensa por volver (idea 2 de arriba) y una misión sencilla que se vea con iconos. No veo reloj ni contadores de cuenta atrás; mantenerlo así.
- **Riesgo a vigilar** (opinión, no hecho): la ruleta con contador de garantía y «Cambiar chatarra» acerca el juego a un mecanismo de azar. Mientras sea gratis, sin compra y con probabilidades a la vista, es aceptable. Si alguna vez se vende una ficha, se convierte en casino y debe quitarse.
- **Sin cifras de mercado**: no tengo ni busco datos de mercado.

## Resumen de gravedades

- GRAVE: ninguno encontrado.
- MEDIO: 1 (tarjeta «Siguiente meta» que parece botón), 2 («¡Nuevo récord!» siempre), 3 (misiones como texto), 4 (ruleta con garantía; vigilar).
