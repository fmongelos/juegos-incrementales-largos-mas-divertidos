# Pruebas de errores, v7 (copia tt-v7)

Scripts en `l4-inf/errores/` (chromium táctil, 440x868 salvo que se diga). Sin errores de consola ni `pageerror` en ninguna pasada que terminó. Rutas `src/` relativas a tt-v7.

## GRAVE

**1. La meta única avanza con viajes de otro mundo y se queda «1/1» para siempre sin cobrarse.**
- Pasos: con la meta «Vence a La Geoda» (Grutas), jugar en el Huerto y vencer a Don Nabo. La línea pasa a 1/1, no paga y no cambia.
- Frecuencia: siempre (12 de 12 viajes; también salió solo en `juega.mjs`).
- Script: `meta2.mjs`, `juega.mjs`.
- Sospecha: `src/meta/tarjetas.js:142` suma `m.hay` sin mirar en qué mundo fue el viaje; el contador de paciencia sí lo mira, así que mientras se juegue fuera nunca rota.

**2. Las metas con condición se enseñan como cumplidas (60/60) y no se pagan.**
- Pasos: meta «Baja 60 m sin hacer resonar más de 3 cristales»; bajar más de 60 m haciendo resonar más.
- Resultado: «60/60», sin cobro. Dura hasta que rota (7 viajes).
- Frecuencia: siempre que se falla la condición con la profundidad hecha (`meta.mjs rico2-9`: viajes 8 a 13; `meta2.mjs`).
- Sospecha: `src/meta/tarjetas.js:142` (`hay` ignora `s.si`; habría que revisar también `s.como`, no probado).
- Relacionado: con récord 298 m sale «Baja 60 m…» 0/60, que parece ya hecha.

## MEDIO

**3. Al convertir una partida antigua se pierden los aliados ganados que estaban en huevo.**
- `real1-1` pierde Miga y Conchi, `real1-2` Miga y Pelusa, `rico2-3` Conchi (`huevos` queda `[]`, sin nivel en tarjeta ni gemas a cambio). Conchi era premio de misión y ahora es una tarjeta del Panal.
- Frecuencia: 3 de 11 partidas. Script: `mig.mjs`.
- Sospecha: `src/meta/tarjetas.js:197` (y :184).

**4. El aviso «Ahora, solo gemas» se pierde si la partida antigua traía un viaje cortado.**
- Solo se ve «Tu viaje se cortó», que sustituye a la otra hoja; al recargar ya no vuelve.
- Frecuencia: 1 de 1 (`flujo.mjs corte`, con `enCurso` sembrado).
- Sospecha: `src/main.js:141` y `:333` (`hoja()` quita la anterior).

**5. La pieza repetida no dice que se vendió.**
- Cofre con repetida: sale «Imán tozudo · Atrae las gemas · VALE», igual que una nueva sin mejora. Nunca aparece «Vendida: +N».
- Frecuencia: 6 de 6 (repetidas y templadas). Script: `cofre.mjs`.
- Sospecha: `src/ui/mejoras.js:104` (`PIEZAS.corto` va antes en la cadena `||`).

**6. Con «Letra grande», las tarjetas se cortan.**
- En 320x568 se cortan por los lados las cifras («x1,75 ▸ x2,0», «3,6 m ▸ 4,4 m») y por abajo el precio (117 px de contenido en 102). En 390x844, 158 en 145.
- Frecuencia: siempre. Script: `lay.mjs`; capturas `l-320-rico2-40-grande.png`, `l-390-real1-2-grande.png`.
- Sospecha: `src/ui/mejoras.js` (alto fijo `alto`, `arte = alto - 66`) y `src/ui/estilo.css:587-593`.

## LEVE

**7. Queda «+3 prisma» escrito en el terreno de las Grutas** (moneda retirada).
- `juega.mjs cristal`, `lay.mjs`/`meta.mjs rico2-9`. Sospecha: `src/motor/mundo.js:85`; por el código, el Huerto y el Panal dirían ámbar y jalea (no visto).

**8. Una repetida de pieza templada puede dar «polvo estelar»**, que no se ve ni se puede gastar.
- `cofre.mjs`, `templada`: estelar +2 y +1 en 2 de 3. Sospecha: `src/meta/botin.js:133`.

**9. Las tarjetas desbordan 3–7 px también con letra normal** (p. ej. 153 en 148 a 440). En las capturas el precio queda pegado al borde, legible.

**10. La mutación de ruleta pendiente desaparece al convertir** (`real1-4`, `real1-12`): ese premio de un viaje no se compensa. Es coherente con quitar la ruleta.

## Lo que pasó
- 11 partidas antiguas: gemas convertidas una sola vez (recargar no repite ni repite aviso); piezas y aliados ya activos se conservan; ninguna cifra de viaje baja por las tarjetas (las únicas bajadas vienen de la mutación de ruleta, punto 10).
- Doble toque a 90 y 220 ms en los 90 índices de botón (82 botones en Mejoras, Equipo, Mapa, Ajustes y resultado con cofre): mismo resultado que un toque.
- Recarga a medio viaje (paga una vez), al instante del final y tras comprar: sin pérdidas ni dobles.
- Dos pestañas: la primera queda avisada y al volver ve la compra de la segunda.
- Ocultar y volver: en juego (pausa), al acabar y en mutación.
- Almacén lleno o bloqueado: avisa y se puede jugar.
- Segundo dedo durante el viaje y sobre dos tarjetas: nada raro.
- Copiar y pegar partida: ida y vuelta iguales; un código antiguo se convierte; basura rechazada.
- Cofre: ponérselo, VALE, ignorar con OTRA VEZ.
- 4 personajes x 3 mundos, 20 s con habilidad: sin NaN ni errores. Caen Don Nabo, La Geoda y La Reina (esta, forzada); corazón en Huerto y Grutas.
- 31 viajes: memoria 4,6 → 6,3 MB y estable; nodos 494 → 740.
- Textos: ningún null, undefined ni NaN en lo revisado («Prisma» suelto es el nombre de una pieza).

## No probado
- Doble toque a 150 ms; botones de la pausa, el diálogo de salir, las cartas de mutación y las hojas internas.
- Cerrar la app con la carta de cofre tras un cofre abierto de verdad (mi escenario de recarga no llegó a abrir cofre).
- Corazón del Panal y vencer a La Reina jugando; planetas «Sin fin»; cambio de personaje desde Equipo con sus metas.
- iPhone/WebKit real, sonido, vibración, guardado en la nube.
- Gemas de regalo en partidas tempranas y metas lejanas (ya en arreglo).
