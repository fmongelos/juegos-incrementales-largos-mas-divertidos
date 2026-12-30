# Loop 1 · QA destructivo, móvil y accesibilidad

## 1) Qué hice
- Móvil simulado (Chromium) a 390×844 y 320×568, deviceScaleFactor 1, toques reales. Soy un modelo que simula a una persona: no probé en un teléfono real, ni iOS/Safari, ni la nube (`window.claude`).
- Jugué un viaje entero con dedo a 390 (unos 40 s) y un tramo a 320. Luego usé `#debug` para dar recursos, saltar de pantalla, acelerar viajes y llegar al fondo, y leí código para confirmar causas.
- Probé: doble/triple toque, dos dedos, touchcancel, ocultar (simulado), cerrar la página, dos pestañas, almacén bloqueado y lleno, guardado corrupto, horizontal, texto 200 %, movimiento reducido, teclado, 21 viajes seguidos, consumo en menús.
- Scripts y capturas: `l1-inf/errores-movil/` (capturas en `shots/`).

## 2) Lo que funciona y no se debe tocar
1. Ocultar en pleno viaje pausa sin gastar energía; cerrar la página paga lo comido; en mutación se conserva la elección.
2. Guardado corrupto, negativo o de versión futura: se aparta, avisa y arranca sin romperse.
3. Ningún botón visible medido por debajo de 44 px en las pantallas revisadas (390 y 320).
4. Sin fugas: 21 viajes, memoria 3,6→5,1 MB y nodos estables (~840); sin NaN ni negativos; sin errores de consola (solo el aviso de AudioContext).
5. Carga ligera (95 peticiones, 710 KB). Ruleta: especial como tarde al 10.º giro y sin repetidos (300 giros); fabricar dos veces no duplica.

## 3) Hallazgos
| n.º | Gravedad | Qué (observado) | Pasos | Captura | Arreglo propuesto |
|---|---|---|---|---|---|
| 1 | GRAVE | Con "reducir movimiento" del sistema, la ruleta nunca termina: ficha gastada, sin premio en pantalla, botón clavado en SALTAR (tocarlo no hace nada). El premio sí se abona. | Sistema con movimiento reducido → Ruleta → GIRAR → esperar 4 s y tocar SALTAR | `e-reduce.png` (frente a `e-no-preference.png`) | `ui/ruleta.js`: solo mira la clase `quieto`; `reduce()` apaga la animación también por el sistema, y `acaba()` vive dentro del dibujo. Usar la misma condición o un `setTimeout(acaba)`. |
| 2 | MEDIO | El segundo toque de un doble toque cae en el botón de debajo: FABRICAR, PONER y "A LA ARMERÍA" te meten en un viaje (queda sin empezar); "¡BIEN!" gira otra vez y gasta otra ficha (4→3). Tocar rápido por varios cofres salta el botín y acaba en viaje. | Doble toque (90 ms) en esos botones | `l-fab.png`, `l-rul.png` | Ignorar toques ~350 ms tras cerrar una hoja o cambiar de pantalla. |
| 3 | MEDIO | No hay exportar/importar partida. Fuera de la nube del artefacto, borrar datos del navegador pierde todo (opinión: en iOS Safari la limpieza por inactividad lo agrava; no probado). | Ajustes completos; búsqueda en el código | `390-s-ajustes.png` | Botones "Copiar partida" y "Pegar partida" en Ajustes. |
| 4 | MEDIO | "Letra grande" a 320 px corta textos: "Apaga música, efectos y…" (oculta "vibración"), "Rompe 10 rocas en un…", "no tapa…". Con texto 200 % (forzado) además se enciman las pestañas del Taller y salen "Ante…". | Activar Letra grande a 320 | `q.png`, `f.png` | Permitir 2–3 líneas en vez de puntos suspensivos; pestañas flexibles. |
| 5 | LEVE | La vibración no tiene interruptor propio: solo "Silencio" (apaga todo). | Ajustes | `390-s-ajustes.png` | Interruptor "Vibración". |
| 6 | LEVE | Dos pestañas: la compra hecha en la vieja se deshace al pulsar "Jugar aquí"; si estaba en viaje, sigue corriendo detrás del diálogo y luego se descarta (la nueva ya pagó parte). | Abrir dos pestañas y actuar en la primera | `h-pestana.png`, `h-viaje-pestana.png` | Pasar a pasiva con el evento `storage` y pausar. |
| 7 | LEVE | Almacén bloqueado o lleno: un solo aviso de 4 s y se sigue jugando sin guardar. | Forzar error en `localStorage` | `h-bloq.png` | Indicador fijo en la Madriguera. |
| 8 | LEVE | Girar o cambiar tamaño en viaje no pausa; en horizontal queda una columna estrecha sin aviso. | Viaje → 844×390 | `g.png` | Pausar al cambiar de orientación y pedir vertical. |
| 9 | LEVE | Teclado: foco casi invisible (contorno del sistema, 1 px oscuro), se pierde tras Enter y Escape no cierra hojas. | Tab, Enter, Escape | `o.png` | `:focus-visible` claro, devolver el foco, Escape. |
| 10 | LEVE | Contraste de texto blanco: 1,85:1 sobre "Coser" verde y 2,87:1 sobre VIAJAR rosa (color de fondo muestreado; la sombra del texto ayuda). | Medida sobre captura | `390-s-sastreria.png` | Oscurecer el verde o usar texto oscuro. |
| 11 | LEVE | La Madriguera quieta sigue dibujando (~11.700 órdenes de lienzo/s, 23 % de CPU en el equipo de prueba; Plaza 17 %). Ajustes y Museo ~3 %. Oculto y en pausa no dibuja. | Métricas CDP, 3 s por pantalla | — | Bajar a 12–15 fps o parar tras unos segundos sin toques. |
| 12 | LEVE | Tras cerrar a mitad de viaje, vuelve al título sin decir qué se recuperó (el viaje cuenta como hecho). | Cerrar en viaje y reabrir | `g.png` | Aviso "Recuperado: N gemas". |
| 13 | LEVE | En la mutación, los textos del mundo ("¡nunca tan hondo!", "A dieta") quedan detrás del título. En el Museo, "iman" sin tilde. | — | `m3.png`, `390-s-museo.png` | Limpiar textos flotantes; "imán". |

Nota sobre compras repetidas (observado, opinión: aceptable): tres toques seguidos en "Nivel 2" compran tres niveles.

## 4) Ganas de volver mañana: 7/10
Opinión simulada: aguanta bien las interrupciones, arranca jugando y la Madriguera invita a mirar. Resta el miedo a perder la partida sin copia y los saltos de pantalla por toques rápidos.

## 5) Tres ideas
1. Copia de la partida en un código que se pueda guardar, con recordatorio tras hitos (corazón, guardián).
2. Protección común anti doble toque en hojas y resultados.
3. Al volver, un resumen "mientras no estabas / lo último que ganaste", incluido el viaje recuperado.
