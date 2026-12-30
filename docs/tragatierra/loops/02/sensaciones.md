# Loop 2 — Sensaciones de juego (fan de survivors y acción). PARCIAL: cortado para liberar la máquina

Soy un modelo que simula a una persona: no siento el dedo, no oigo ni noto la vibración.

## 1. Qué hice
- Toques reales a 390x844 (Chromium sin GPU): unos 2-3 viajes en el Huerto, con capturas, elección de mutación, pantalla de resultado, madriguera, taller y dos recargas.
- Acelerado con `#debug` (`V.apunta` + `T.avanzar`, sin dedo): 3 semillas por 4 estrategias de pilotaje, y 4 viajes seguidos en un mismo perfil (sin compras: mi automatismo no llegó a comprar en esa tanda).
- **Sin probar:** 320x568, Grutas y Panal, guardianes, evoluciones, personajes y aliados, botón «Glotonería», control relativo, sonido (tampoco revisé su código), y las Regresiones del loop 1 (no leí esos informes).

## 2. Lo que funciona y no tocar
1. Giro muy rápido: casi media vuelta en unos 0,25 s (ángulo del personaje muestreado por código).
2. Recarga a mitad de viaje: «Tu viaje se cortó», con lo cobrado y lo que no cuenta, explicado.
3. Recarga tras tocar «Abrir tu cofre»: el cofre seguía en el perfil.
4. Cofres dentro de anillos de piedra: objetivo que se ve venir y pide desviarse.
5. Mutaciones: 3 cartas claras, con «Mitad de X» que da un plan.

## 3. Hallazgos
| n.º | Gravedad | Qué | Pasos / medida | Captura | Arreglo propuesto |
|---|---|---|---|---|---|
| 1 | MEDIO | Avance lento y de velocidad fija: unas 2,6 casillas/s (unos 68 px/s) con el dedo lejos o cerca. El dedo marca un destino (aro) y la cabeza queda hacia y=300 de 844. Que esto sea el «movimiento raro» del reporte del móvil es una hipótesis mía. | Dedo fijo en (20,700), (370,700) y (195,120), posición leída por código, primer viaje sin mejoras. | l2-sens/05-arriba.png | Probar en el teléfono: velocidad base 3,4 casillas/s (+30 %), y comparar con el control relativo (ajuste `relativo`, hoy apagado; no lo probé). |
| 2 | MEDIO | «Líneas extrañas»: candidatas vistas, sin confirmar cuál ve la persona: (a) línea de puntos de la cabeza al aro del dedo; (b) bordes verdes a trozos, como hierba, en las paredes del túnel bajo tierra. | Cualquier viaje. | l2-sens/h2.png | (a) quitarla tras el primer viaje o bajarla a 20 % de opacidad; (b) hierba solo en la superficie y borde continuo y oscuro debajo. Pedir una captura al usuario para confirmar. |
| 3 | MEDIO | Al principio, bajar recto paga más por segundo que buscar gemas: la hondura pesa mucho. Primer viaje real: 123 comiendo + 215 por hondura. | Acelerado, perfil nuevo, semillas 3/11/29. Bajar recto: 586/679/838 gemas en 37-42 s (~18/s). Buscar gemas: 789/799/784 en 48-56 s (~15/s). Zigzag: 409/708/553 (~12/s). Es un bot y solo 3 semillas. En viajes 2-4, buscando, lo comido ya supera a la hondura (1588 contra 768). | 06-res | Primeros viajes: pago por metro x0,6 y gemas x1,4, o multiplicar el pago por hondura por la racha máxima (x1 a x1,5). |
| 4 | LEVE | Pocas decisiones aparte de dirigir: 2 mutaciones en un primer viaje de ~50 s (2-3 en los siguientes). | Acelerado. | v1-mut4 | Primera mutación hacia los 10 s (en mi viaje real llegó a los 21 s). |
| 5 | LEVE | Los avisos «+X s» se pisan y se leen «++7s». | Comer dos luces seguidas. | h2.png (2.ª imagen) | Sumar en un solo aviso durante 0,6 s. |
| 6 | LEVE (por verificar) | El diálogo de viaje cortado dio +252 gemas y 38 m; la última cifra que vi en pantalla era 28 gemas a 30 m. No confirmé la causa. | Recargar en la pantalla de mutación. | 03-recarga, h1.png | Comparar el contador con lo que se cobra. |

**FPS:** no lo juzgo (máquina sin GPU y cargada). El reporte de pocos FPS en teléfono real queda sin medir.
**Vibración:** 2-3 llamadas a `vibrate` por viaje (contadas). Es poco: propondría 10 ms en gema gorda, 25 ms en cofre y 40 ms en golpe, con un mínimo de 150 ms entre pulsos.

Capturas en `/tmp/claude-0/s/614324277920/scratchpad/l2-sens/`.

## 4. Ganas de volver mañana: 6/10 (provisional)
El primer viaje tiene ritmo de premios (cofre, mutación, apertura de la Armería), pero el avance se siente pausado para un fan de acción. Solo vi el primer mundo.

## 5. Tres ideas
1. Más velocidad y sensación de ella (estela, sacudida leve al romper piedra).
2. Racha que multiplique el pago por hondura, para que la ruta importe.
3. Primera mutación a los 10 s y que se note en la forma del bicho.
