# Loop 2: errores (tester de móvil y accesibilidad)

Soy un modelo que simula a un tester. Todo en Chromium sin GPU con toques CDP, sobre la copia congelada `l2`. **Ronda cortada por orden del coordinador**: ver «Sin probar».

## 1) Qué hice
- A mano, 390x844: unos 4 viajes desde partida nueva, una compra, recargas (con las cartas de mutación abiertas, con la hoja de «huevo», con la hoja de compra y con la historia). Arranque mirado a 320x568.
- Mono aleatorio de 240 s: perfiles nuevo, medio y completo a 390x844 (unos 300 pasos cada uno). Sin errores de consola ni pantallas sin salida. La segunda tanda (320x568, 360x640, 430x932) se cortó sin resultado.
- Almacén bloqueado, lleno, corrupto, con copia .bak, de versión futura, reloj movido y marco sandbox (con y sin allow-same-origin).

## 2) Funciona, no tocar
1. Recargar a mitad de viaje: «Tu viaje se cortó» y lo comido se cobra.
2. Doble toque en MEJORAR: compra una sola vez.
3. Almacén bloqueado, lleno o corrupto: avisa, no se rompe y recupera la .bak.
4. En marco sandbox sin almacén se juega y avisa; sin diálogos nativos.
5. Reloj 10 años atrás o hasta 2100: carga sin errores (solo mirada la carga).

## 3) Hallazgos
| n.º | gravedad | qué | pasos | captura | arreglo |
|---|---|---|---|---|---|
| 1 | MEDIO | La tarjeta del premio de cofre muestra la palabra «null» a la derecha (parece roto) | Perfil con piezas y cofres (`/tmp/claude-0/s/614324277920/scratchpad/l2-inf/qa/medio.json` en localStorage `tragatierra.save`) > Armería > ABRIR COFRE; esperar 1,5 s. Guion: `/tmp/claude-0/s/614324277920/scratchpad/l2-inf/qa/cofre.mjs`. Visto con una Común nueva que no mejora la puesta | `/tmp/claude-0/s/614324277920/scratchpad/l2-inf/qa/cap/cofre2.png` | `src/ui/cofre.js`, `pinta()`: `t.replaceChildren(...)` nativo recibe `null` y lo escribe como texto. Filtrar: `t.replaceChildren(...[…].filter(Boolean))` |
| 2 | LEVE | Un código o guardado manipulado con `personaje:"constructor"` o `"toString"` se acepta y rompe Madriguera, Equipo y Preparar (TypeError, pantallas que no montan) | Poner en `tragatierra.save` `{"text":"{\"v\":2,\"viajes\":5,\"personaje\":\"constructor\"}","savedAt":1,"progress":1}`, recargar, abrir Equipo. Guion: `/tmp/claude-0/s/614324277920/scratchpad/l2-inf/qa/proto.mjs`. Solo ocurre con datos fabricados | (consola) | En `meta/repara.js`, validar ids contra las listas de datos (no con `obj[id]`) |
| 3 | LEVE | El mismo saneado acepta `mundo:"__proto__"`, `mascota:"toString"`, `gemas:1e308`, `viajes:1e15` (sin error observado) | `/tmp/claude-0/s/614324277920/scratchpad/l2-inf/qa/pega.mjs` | - | Igual que el 2, y topes numéricos |
| 4 | LEVE | La historia («El corazón del planeta se ha dormido») no vuelve si se recarga mientras está en pantalla: tras recargar se va a la Madriguera. Observado una vez | Acabar primeros viajes hasta que salga > recargar > tocar portada | `/tmp/claude-0/s/614324277920/scratchpad/l2-inf/qa/cap/v8.png` | Si se quiere que se vea, no darla por consumida hasta pulsar SEGUIR/Saltar (causa sin confirmar) |

Observado y descartado: la cifra de gemas del resultado parece baja mientras hay una hoja encima (cuenta animada); al cerrarla es correcta.

## Sin probar (queda para la segunda ronda)
Dos pestañas; multitoque, arrastre fuera y giro dirigidos en cada diálogo (solo al azar en el mono); tamaños 320x568/360x640/430x932/horizontal; letra grande; menos movimiento; toques de 44 px; contraste; fugas de memoria tras 30 viajes; pegar partida desde la interfaz; segundo plano dirigido; copiar partida dentro del sandbox. No leí los informes del loop 1: **no hay sección «Regresiones»**. FPS no medido (el usuario informa FPS bajos en móvil real).

## 4) Ganas de volver mañana
6/10, provisional (pocos viajes y sin medir fluidez): cada viaje abre algo nuevo, pero se encadenan muchas hojas de aviso tras el resultado (opinión).

## 5) Tres ideas (opinión)
1. Juntar los desbloqueos de un viaje en una sola hoja.
2. Validar ids al cargar contra los datos, con un test.
3. Test que recorra las pantallas y falle si aparece «null», «undefined» o «[object» en el texto.
