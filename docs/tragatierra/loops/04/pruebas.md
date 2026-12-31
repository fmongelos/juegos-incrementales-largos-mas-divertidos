# Pruebas en v4.0

`npm test`: 91 de 91.

## Retiradas (comprueban cosas que v4.0 quitó)

| Prueba | Motivo |
|---|---|
| contenido: el jornal de mineral no se paga a quien no juega | No hay mineral ni jornal: una sola moneda |
| motor: el huevo de Miga nace como tarde en el tercer viaje | No hay huevos; Miga es una tarjeta |
| sistemas: el precio de la ficha sube al comprar | No hay fichas ni ruleta |
| sistemas: cada viaje presenta como mucho un sistema nuevo | No hay cola de puestos |
| sistemas: Presión por mundo | No hay Presión |
| sistemas: retos voluntarios | No hay retos |
| sistemas: plus de mineral de la Presión y de los retos | No hay mineral, Presión ni retos |
| sistemas: viaje sin cofre de pieza, cajas de chatarra | No hay chatarra |
| sistemas: el corazón repetido da cofre de cristal | Los cofres se abren solos y no hay fichas |

## Cambiadas (la propiedad sigue, cambia cómo se mira)

- abuso, mutaciones: ninguna al principio, dos como mucho; los días especiales ya no existen.
- estrellas, atajo: se pone con la tarjeta Cañón. Ayuno y cámara oculta: la misión se pasa al viaje a mano (la cámara ya no sale como meta).
- motor, mutación: con 5 viajes (se abren en el 4).
- fuzz: además compra tarjetas y se pone piezas.
- sistemas, primer cofre: se comprueba la pieza, porque el cofre se abre solo.
- sistemas, colección: sigue pidiendo las 48 piezas en 200 viajes. **Se quita** el límite de repetidas (se venden solas y no se ven).
- sistemas, primer cofre bueno: se mira el contador, no el inventario de cofres.
- conjuntos (mismos márgenes): `tools/botin.mjs` mide Grutas y Panal con las tarjetas que se llevan allí; sin ellas la roca nueva deja casi cero gemas y el porcentaje no significa nada.

## Añadidas (tests/v4.test.mjs)

Contrato de tarjetas, apertura escalonada, una moneda, meta cobrada en el mismo resultado, meta nunca ya cumplida, metas a tiro y en palabras llanas, primera compra asegurada y migración de ocho partidas 0.5 y 0.6 (`tests/datos/`).

## Arreglos que salieron de las pruebas

- Tres piezas Madriguero venían de misiones que ya no las entregan: ahora salen en cofres.
- El desgaste de energía del Panal duraba 4 s el primer viaje con poco equipo: se separó de la dureza de la roca.
