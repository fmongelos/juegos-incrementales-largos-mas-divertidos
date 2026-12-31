# Tragatierra (tt-v72): diseño y QA · 31-12-2026

**Método.** Chromium con Playwright y servidor propio en puerto libre. No soy una persona jugando: los viajes los juega `tools/bot.mjs` (bueno, normal, torpe). **Saltos de depuración** (`#debug`): gemas y viajes puestos a mano, mejoras al máximo para ir al fondo, resultados fabricados para medir textos, estado de corazones fijado. "Node" = módulos del juego sin interfaz. No he editado el juego. Capturas en `cap/`.

## GRAVE
Ninguno reproducido.

## MEDIO

**1. Mantener pulsada una mejora ya estrenada la compra.**
- Pasos: tener una tarjeta con nivel 1 o más y gemas → dejar el dedo encima 1,2 s o 3 s → soltar.
- Frecuencia: toque emulado (CDP), tarjetas con nivel, 42 de 42 compran (7 tarjetas × 2 duraciones × 320, 390 y 440). Con ratón mantenido, 27 de 27. Sin estrenar, 0 de 12 compran: ahí sale la frase y está bien.
- El gasto no se puede deshacer. No probado en móvil real, donde el navegador podría anular el toque largo.
- Archivo: `src/ui/mejoras.js`, `leyo = !t.nivel && t.que ? frase(b, t.que) : null` (la guarda solo existe para las sin estrenar).

**2. La línea de desglose se sale por los dos lados en móviles de 360 a 390 de ancho (letra normal).**
- Pasos: terminar un viaje con tres partes, p. ej. "Comidas 1548 · Hondura 304 · otros 15": la última cifra queda cortada.
- Frecuencia, viajes reales del bot: 360×780, 44 de 105 (hasta 22 px); 375×667, 38 de 105 (hasta 13 px); 390×844, 21 de 105 (hasta 9 px); 320×568 y 440×868, 0 de 105.
- Captura `cap/g-real1-6-390-v0.png`. Archivo: `src/ui/estilo.css` (`.p-partes` con `white-space:nowrap`).

**3. Equipo pide para Bolo algo que no es lo que lo da, y el jugador bueno se queda sin él.**
- Pasos: Equipo → Bolo sin abrir. Dice "Meta: Caza un topo sin usar tu habilidad y con un solo aliado". Lo que de verdad lo entrega es la meta "Atrapa 20 topos (se suman)", que sale después de "Atrapa 14 topos", solo jugando en el Huerto.
- Reproducido: el texto en la hoja, 1 de 1 (`cap/bolo.png`); la entrega, leída en `metas.js` (`h-topos` estrella 1) y `cobraMeta`.
- En la simulación, el bueno acaba sin Bolo en 5 de 5 partidas (despierta el Huerto en 11 a 13 viajes y la meta ya no vuelve a salir); normal y torpe lo consiguen en 10 de 10. Volviendo al Huerto por el Mapa la meta reaparece ("Atrapa 14 topos 0/14"), pero nada dice que haga falta.
- Archivos: `src/ui/equipo.js` (`como()`), `src/datos/metas.js`.

## LEVE
- A 320 con letra grande la pastilla de pieza pisa 3 px la bolsa de gemas: 5 de 20 viajes (`rico2-9`). `estilo.css`.
- A 390 con letra grande "faltan 76,5 k" parte en dos renglones y la "k" sale de la tarjeta. Visto en resultado fabricado (`cap/res-390g-pendiente-c.png`).
- Equipo a 320×568: la fila de conjuntos y parte de los aliados quedan bajo el borde y hay que desplazar (79 px en normal, 146 en grande), sin señal. Se llega a todo. A 390 el sexto aliado queda solo en otra fila (`cap/eq.png`).

## Repaso del informe anterior (tt-v71b)
| | Estado | Evidencia |
|---|---|---|
| M-A metas que se suman | **Corregido** | Node: 13 de 13 metas con formato v7g y 13 de 13 con formato v71b conservan el avance. Navegador: ver abajo. |
| M-B "+N ganadas" | **Corregido** | 148 viajes en navegador sin descuadre; Node, 720 viajes (596 con venta de repetidas, 128 además con pieza nueva): ganadas = subida del saldo = suma de partes. |
| M-C tira sobre título y metros | **Corregido** | 12 montajes (320/390/440, normal y grande) no tapa título ni metros. Queda el leve de 3 px. |
| M-D meta rota con letra grande | **Corregido** | La meta va en su renglón, entera, en los 12 montajes. |
| N1 rótulos bajo la barra | **Corregido** en lo medido | Topo, Raíz y ¡Cómelo todo! en el Huerto: 0 solapes con la barra superior y la pausa. |
| N2 rótulos con letra grande | **Corregido** | 39 px de alto frente a 29. |
| N3 pieza dibujada dos veces | **Corregido** | 12 de 12: una sola copia en vuelo y el original oculto. |
| N4 "Tu viaje se cortó" al llegar | **Corregido** | 12 de 12 recargas (primer corazón y ya despierto, 3 tamaños): no sale y paga una vez. |

## Lo que pasó
- **Partidas de tt-v7g y tt-v71b en tt-v72:** 14 casos por versión (real1-4, real1-12, rico2-9: varios viajes, pieza a mano, meta a medias, viaje cortado). Nada perdido; la única diferencia es la clave nueva de meta y, en los cortados, el pago del viaje. Recargar otra vez no cambia nada.
- **"Ganadas":** 148 viajes en 320, 390 y 440, normal y grande. Las cifras abreviadas (≥10 k) se comparan con un margen de 0,6 %.
- **Tocar compra una vez:** 27 de 27; doble toque rápido, 18 de 18 compran un solo nivel.
- **Equipo:** hojas de aliado, personaje, ranura, conjunto y "Ver todos" caben y se cierran en los 3 tamaños, normal y grande; sin desborde lateral.
- **Tres mundos hasta el corazón:** 9 de 9 en navegador (con mejoras al máximo, salto de depuración) sin errores; y las 15 partidas en Node, sin atajos, despiertan los tres.

## Ritmo
**Cómo se calcula** (`sim.mjs`, `an.mjs`): partida nueva, 5 semillas por tipo, motor y economía reales en Node. Tras cada viaje el bot compra todo lo que puede (primero lo sin estrenar, luego lo más barato). Horas = juego + 8 s por pantalla de resultado. Se sigue 250 viajes después del tercer corazón. "Algo nuevo" = zona, mundo, tarjeta, pieza, aliado, personaje, tipo de meta o corazón. El bot no cambia de personaje ni vuelve a mundos anteriores. Las cifras varían algo entre ejecuciones.

| | Bueno | Normal | Torpe |
|---|---|---|---|
| 1er corazón (h) | 0,2–0,3 | 0,6–0,7 | 1,1–1,3 |
| 2º corazón (h) | 2,2–2,6 | 3,4–3,7 | 5,5–6,1 |
| 3er corazón (h) | 2,6–3,1 | 4,5–5,1 | 7,0–8,5 |
| Viajes hasta el 3º | 71–86 | 119–132 | 164–190 |
| Viajes sin compra hasta el 3º | 11–17 | 34–40 | ≈65–72 |
| Máx. seguidos sin compra, antes / después | 1 / 5 | 2–3 / 5 | 3–5 / 5 |
| Tramo más largo sin nada nuevo, antes del 3º (min) | 10–13 | 12–16 | 39–62 |
| Lo mismo, después (h) | 1,8–3,0 | 4,4–5,2 | 6,9–7,6 |

**¿Cuándo deja de ser una decisión comprar?**
- Nunca porque sobre dinero: casi ningún viaje alcanza para todo lo abierto (1 en todo lo medido hasta el 3er corazón) y "Comprar N" (10 o más) no llegó a salir a quien compra tras cada viaje.
- Deja de haberla porque casi nunca hay nada que comprar: a partir de la hora 5–6, del 72 al 83 % de los viajes no compran nada. Después del 3er corazón, cuando hay compra posible, en un 33–50 % de las veces es una sola tarjeta (antes, en un 3–13 %).

**¿Qué queda tras el tercer corazón?**
- 167–171 niveles de tarjeta, unos 140 M de gemas: al ritmo de ese momento, 80–90 h (bueno), 115–130 h (normal), 145–155 h (torpe).
- 9–10 tarjetas que no han salido nunca y Lumi (aliado) sin conseguir.
- Metas: solo las dos genéricas ("come gemas" o "gemas seguidas"), en 249 de 249 viajes mirados (3 partidas), aunque faltan unas 90 de 126 estrellas en los datos.
- Las 48 piezas ya están (se completan entre las horas 5 y 9).

## Los tres tramos más flojos
Los arreglos son propuestas sin probar; ninguno añade pantalla, moneda ni menú.

**1. Después del tercer corazón.** Las nueve casillas quedan ocupadas por tarjetas a 450–550 k (unos 10 viajes cada compra), así que flor, sorbo, gigante, ariete, alas, racha, lumi, brote y festín no aparecen, aunque su primer nivel cuesta 150–350 k. El regalo "por no rendirte" llega a ser del 14 al 31 % de lo ingresado.
*Arreglo:* en `acomoda` (`src/meta/tarjetas.js`), una tarjeta nunca vista y más barata que la más cara de las nueve ocupa su casilla; la desplazada vuelve después.

**2. Torpe, final del Panal: hasta 62 min sin nada nuevo** (39 o más en 3 de 5 partidas; 12 y 24 en las otras dos). Entra al Panal con 38 de 48 piezas, las gasta antes de llegar al corazón (salen cofres casi cada viaje) y ya solo quedan repetidas; tampoco se abre casilla para tarjetas nuevas.
*Arreglo:* espaciar las piezas nuevas en el Panal (subir `RITMO` de 3 a unos 6 solo allí, `src/datos/cofres.js`). El arreglo 1 también cubre parte.

**3. Las Grutas, del primer al segundo corazón: el tramo más largo** (52–58 viajes el bueno, 64–67 el normal, 83–91 el torpe). Se queda sin compra en 11–13, 19–22 y 33–38 viajes; sin nada nuevo hasta 10–13, 12–16 y 39–47 min.
*Arreglo:* bajar un 20 % el precio de las Grutas (`PRECIO.cristal` en `src/datos/tarjetas.js`) y volver a pasar `sim.mjs`.

## Sin probar
- Móvil real, iPhone/Safari (en especial el toque largo), manejo con dedo, sonido, vibración y fotogramas.
- Nube, planetas sin fin, lámina final (8 corazones), aspectos y colores.
- Conseguir Bolo jugando de vuelta en el Huerto hasta el final.
- Rótulos fuera del Huerto, y contra la barra de metros. En 320 grande y 440 la caja de algunos empieza 2–4 px fuera por la izquierda; no he comprobado si llega a cortarse alguna letra.
