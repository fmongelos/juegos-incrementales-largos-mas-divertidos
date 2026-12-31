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

## v4.1 (la partida se poda)

Retiradas, porque su función ya no existe:
- «las mutaciones se abren con los viajes» (abuso) y «una mutación pausa, se elige y puede evolucionar» (motor): no hay mutaciones.

Cambiadas sin aflojar límites:
- «cofres: cerca de 0,8 por viaje» parte de un perfil con 5 viajes (antes del cuarto no hay cofres).
- «tras el primer viaje siempre se puede comprar algo» mira las tarjetas, no el catálogo viejo.
- «300 vidas al azar» incluye recuperar un viaje cortado, para seguir llegando a las 25 acciones.
- «cortar el viaje nunca rinde más» mide gemas en vez de ámbar.

Nuevas (v4.test): cifras, resultado que suma y puertas; barra de energía igual a la tarjeta; frenesí por personaje; metas sin «N/N» sin cobrar ni viajes de otro mundo; huevos a nivel 1 y polvo estelar a gemas.

### v4.1 en `v4.test` y `sistemas.test`: qué cambia en cada una y por qué

- **Contrato de tarjetas:** ya no hay adelanto de las Grutas; ahora exige exactamente 9 y que las de Grutas salgan al llegar.
- **Una moneda:** se quitan las comprobaciones de mutaciones; exige que no haya ninguna y que el viaje no traiga mineral.
- **Seis migraciones (y las dos de 0 viajes):** el suelo es la fortuna antigua ÷10 (antes, sin dividir). Se mantienen árbol, piezas, aliados, tope de regalo y cifra del aviso.
- **Meta nunca ya cumplida / metas a tiro:** con menos de 5 viajes exige que no haya meta; desde ahí, lo de antes.
- **Primer cofre:** llega en el viaje 4 (antes en el 2) y exige que no haya ninguno en los tres primeros.
- **Amuleto de la Corona, ritmo de piezas:** el perfil parte pasado el viaje 3. «Ritmo» conserva sus límites (8 a 14 piezas, 6 viajes de sequía); para cumplirlos la sequía asegurada baja de 5 a 4 viajes.
- **Nueva:** una partida v4.0 conserva todo, sus gemas quedan en ÷10 y ningún precio supera el antiguo ÷10.

## v4.2 y v4.3 (nueve tarjetas, energía en segundos)

Cambiadas, y por qué:
- «tarjetas: el contrato»: lo de otro mundo ya no entra por llegar, sino al ocupar el hueco de una tarjeta llena.
- «la barra de energía arranca con lo que dice la tarjeta»: ahora exige además los mismos segundos que antes en la salida del Huerto.
- «las piezas enseñan sus cifras»: la pega se dice «Energía: 1 % peor», sin signo menos.
- «fmt»: desde 1000 se abrevia («9,5 k»).

Nuevas: nueve huecos estables; comprar todo; cada compra cambia una cifra; metas en enteros y sin subir; aviso con la cifra real; pieza repetida sin confirmación; 1 s = 1 s en todos los estratos; el cañón no cuesta energía.

Reequilibrio: salir a propósito cobra además solo el 70 % de lo comido (con el suelo más duro, entrar y salir a los 8 s rendía un 31 % más por minuto). Un viaje cortado solo sigue cobrando todo.

## v4.3: rápido siempre, largo por distancia

- Nuevas: velocidad por estrato (`tools/vel.mjs`), salto de dureza ≤ 2,5, geoda sin encierro, personaje ganado antes de tiempo.
- Cambiadas: la velocidad base esperada (3,5 con 10 % de bono: 3,85). Metas «9 topos de una» y «80 gemas sin parar»; las de hondura, a escala de los mundos nuevos.
- La regla de velocidad admite en la prueba 1 de cada 25 viajes algo más lento, con suelo de 2 casillas/s y 65 % parado.
- `tools/bot.mjs`: si lleva un segundo sin avanzar, rodea.

## Ronda del loop 6 (piezas y metas)
Pruebas cambiadas: las piezas ya no tienen `contra`; `migrar` devuelve cuatro líneas {icono, texto}; el mar tiene 5 escenas; la primera pieza se pone sola. Nuevas (v4.4 en tests/v4.test.mjs): se pone sola, ninguna quita nada, sin columnas de metal, toda meta se puede cumplir, aviso, corazón despierto, «comprar todo».

## Loop 7
Cambiadas: salir paga lo comido entero y ningún premio por hondura, así que `abuso` ya no exige que un corte a media bajada rinda igual que terminar (hasta +25 %); lo elegido a mano no lo cambia ni una pieza mejor; el aviso de vuelta tiene otras líneas.

## Loop 8
Nuevas (v4.6): las partes del resultado suman lo que sube el saldo (300 viajes), corazón despierto, «comprar todo» desde diez, frases de seis palabras, lo nuevo pendiente de Equipo, excavar 100 m cuenta.

## Loop 9
Cambiadas: los personajes ya no salen de metas ni esperan un número de viajes; la carta de otro mundo se abre en el viaje que dice, jugando donde sea. Nuevas (v4.7): condiciones a la vista, cifras sin equipo, adormilarse sin dedo.
Nuevas (v4.8): estreno de cartas nunca vistas, metas de tres mundos tras el tercer corazón, frase en todos los niveles.
