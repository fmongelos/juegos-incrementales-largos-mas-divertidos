# tt-v7f: jugador que vuelve + QA

Capturas en /tmp/claude-0/s/614324277920/scratchpad/l6-inf/vuelve/. Rutas de código relativas a tt-v7f/.

## Persona 1: vuelvo a jugar

Notas: **claridad 5 · sencillez 9 · ganas de seguir 6** (con real1-6, 8; con real1-40, 4).

- **¿Entiendo qué cambió?** A medias. Veo que ahora es una sola pantalla y una moneda. No entiendo por qué tengo menos gemas, dónde están Plaza, Misiones, Museo y mis aliados, ni por qué el corazón está a 1600 m.
- **¿Perdí algo?** Creo que sí: 3988 pasa a 729, 1 M a 107 k, 5,7 M a 573 k. Siguen las piezas, los personajes, los niveles de aliados y los récords.
- **¿Sé qué hacer?** Sí: OTRA VEZ y comprar tarjetas. Después de despertar el Huerto, nada me dice que vaya al Mapa.
- **¿Pantalla sencilla?** Sí. Nueve tarjetas como máximo en todo lo que miré.
- **¿Excavar es rápido?** Sí. Con toque real, 161 m en 18 s (unos 9 m/s). Los viajes duran de 85 a 140 s de juego. No se hace pesado.

5 viajes con cada una, con un bot que barre de lado a lado (un humano puede diferir):
- real1-6: récord 321, luego 783, 994, 891, 1183 y 1095 m. Gana 1,1–2,2 k por viaje.
- real1-40: récord 480, luego 1237 m y el corazón (1600) en los viajes 2 a 5, con unos 50 s de energía de sobra desde el 3.

## Hallazgos

### GRAVE

**G1. Las metas «Abre 2 cofres de una» y «Abre 3 cofres de una» son imposibles.**
- Pasos: partida real1-6, 5 viajes. Sale «Abre 3 cofres de una 0/3» (p1-real1-6-r5-fin.png).
- Frecuencia: un solo cofre por viaje en 36 de 36 semillas (12 por mundo), bajando hasta el fondo. El cofre del corazón no suma en la cuenta.
- Afecta a h-yoyo (3), c-cofres (2), p-cofres (2) y la meta libre «Abre 2 cofres de una». Ocupan la línea de meta 4 viajes y no pagan nunca.
- Sospecha: src/datos/metas.js; LLANAS en src/meta/tarjetas.js; src/motor/viaje.js ~323-341 (un cofre suelto o el de la escena, nunca ambos).

**G2. Las gemas se dividen entre 10 y el aviso no lo dice.**
- Pasos: cargar cualquier partida de v6. Aviso: «Ahora solo hay gemas. Tienes 729. Tus mejoras siguen contigo.» (antes 3988).
- Frecuencia: 5 de 5 partidas (tt-v7f-*.png frente a v6b-*.png). real1-1: 198 a 195, parece que faltan 3.
- Los precios también bajan, pero el jugador no puede saberlo. Solo las partidas ya convertidas a v4 leen «compran lo mismo que antes».
- Sospecha: src/meta/tarjetas.js, `migrar`, texto del último `return`.

### MEDIO

**M1. Desaparecen cosas sin avisar.** Plaza, Misiones, Museo, mascota y cofres. Los cofres se abren solos (las repetidas van a chatarra) y fichas, chatarra y minerales se cambian con un tope de tres tarjetas. rico2-40 tenía 61 fichas y 2401 de chatarra. Frecuencia: toda partida vieja. src/meta/tarjetas.js `migrar`.

**M2. Los aliados no se ven.** real1-6 tenía Pelusa 4, Conchi 4 y Miga 4. En v7f Equipo no tiene aliados y solo hay tarjeta de Miga; las otras aparecen al pisar su mundo (eq-real1-6.png). Van en el viaje, pero parecen perdidos. src/ui/equipo.js; `vista` en src/meta/tarjetas.js.

**M3. El corazón se aleja sin explicación.** En v6 real1-6 leía «corazón a 159 m»; ahora «Corazón 1600 m», con el récord sin convertir (321). En las ya despiertas sale «480 m · ¡Despierto! · Corazón 1600 m». 5 de 5. `profundo` en src/datos/mundos/*.js.

**M4. El veterano rico agota lo nuevo enseguida.** real1-40: un «Comprar todo» (107 k a 5,4 k, unas 40 mejoras) y corazón en el segundo viaje (p1-real1-40-r2-fin.png). Equilibrio de la conversión.

**M5. Al despertar un corazón no se anuncia el mundo nuevo, y una pieza ofrecida tapa el título.**
- Pasos: real1-6, bajar al corazón del Huerto y vencer a Don Nabo (n-fin.png).
- Se ve «1600 m · +1,1 k» y «Farol gemelo». No sale «¡Llegaste al corazón!» ni nada sobre Grutas; solo están en Mapa.
- La tarjeta de pieza sustituye el título también con «¡Nuevo récord!».
- src/ui/mejoras.js: `hallazgo || cab`.

**M6. Textos cortados en las tarjetas.**
- 320x568 tras «Comprar todo» (rico2-20): «faltan 11,9 k», «21,9 k» y «26,9 k» pierden la «k» y «750 m ▸ 900 m» se corta por los lados (ct-rico2-20-320-b.png). 4 textos de 9 tarjetas.
- 390 y 440: «cada 27 gemas ▸ 24 gemas» (Onda) no cabe (ct-rico2-40-390-b.png). Siempre que sale Onda con nivel.
- src/ui/estilo.css (.p-precio, .p-cambio); `ver` de onda en src/datos/tarjetas.js.

### LEVE

- **L1.** El aviso «Repetida: +N gemas» tapa «+X ganadas» unos 2,6 s, en cada repetida (p1-real1-40-r2-fin.png). `.p-linea`.
- **L2.** Si recargas antes de pulsar VALE, el aviso de conversión no vuelve (reproducido 1 de 1). src/main.js `migra` / `avisaV4`.
- **L3.** A 320x568 los dibujos de las tarjetas quedan en una rendija que no se reconoce (ct-real1-1-320.png). src/ui/mejoras.js, `arte = alto - 76`.

## Lo que pasó bien
- Huerto, Grutas y Panal en cada zona nueva y junto al corazón: terreno sin filas sin generar y sin fallos visibles (q-*.png).
- Guardianes: aparecen, se vencen y la orden coincide con su código (g-*.png). Los venció un bot con la pista del propio guardián, también con un perfil flojo en Huerto y Grutas. La Reina ganó al perfil flojo por energía.
- Final de corazón en los tres mundos, y lámina del tercer corazón.
- Mordi, Bolo, Hilda y Zumbo en los tres mundos: cañón (900 m), frenesí con Bocaza y Gigante altos, y subida (ch-*.png). Subida con gesto real: 16 m.
- Geodas selladas de 3 de ancho: sueltan en 1,1–1,4 s si te mueves.
- Salir desde pausa paga lo que dice: +4, +15 y +50 (más +15 de meta, mostrado aparte).
- Recarga a medias: «Tu viaje se cortó», paga una vez. Ocultar pausa y conserva. Ocultar y cerrar paga.
- «Comprar todo»: saldo y niveles exactos en 6 combinaciones.
- Metas cumplidas y cobradas en varios casos (+15, +30, +45, +60, +90, +4 k, +21 k).
- Sin null, undefined, NaN ni decimales largos. Sin errores de página (solo el aviso de AudioContext, que también da v6).

## Observaciones (no son hallazgos)
- La cámara sellada de 5 de ancho (c-camara) no suelta a quien esté dentro: 15 s atrapado en 5 maneras de moverse. Solo colocando la caja y el jugador a mano; no encontré forma de entrar jugando. src/datos/mundos/cristal.js `suelta` busca el sello a 3 celdas.
- Recargar a medias paga la hondura entera; salir por pausa, el 10 %. El código lo hace a propósito.

## No probado
- Móvil real, iOS, sonido y rendimiento.
- Bajadas continuas a fondo en los tres mundos: las zonas se probaron saltando con debug.
- Los otros 4 personajes, planetas sin fin, nube, copiar y pegar partida.
- Cada meta una por una.
