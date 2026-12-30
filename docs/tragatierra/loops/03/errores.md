# Tragatierra v6: pruebas de rotura

Carpeta de guiones: `/tmp/claude-0/s/614324277920/scratchpad/l3-inf/` (se ejecutan desde ella, con `nice -n 19 node X.mjs`).
Antes de todo: `node gen.mjs 1 0 1 2 4 6 12 20 40` y `node gen.mjs 2 1 3 9 20 40` (crean en `s/` las partidas con las reglas de la v5).
Móvil simulado en Chromium sin pantalla; no hay iPhone real.

## GRAVE
Ninguno. No he visto perder nada que se tuviera.

## MEDIO

### M1. Doble toque en el botón de comprar, teniendo justo: compra y arranca un viaje
- Pasos: tener exactamente 320 gemas, ir a Mejoras y tocar dos veces MEJORAR. También en Fragua con 8500 gemas: doble toque en FORJAR.
- Resultado: compra, el botón pasa en el acto a «VIAJAR · te faltan…» y el segundo toque entra en la partida.
- Frecuencia: siempre (separación de 90 a 220 ms; Mejoras 2/2, Fragua 2/2).
- Guion: `toques.mjs 120` (líneas «mejoras-exacto» y «forja-exacta»).
- Sospecha: `src/ui/componentes.js:134` (`marco` solo bloquea toques al cambiar de pantalla, no cuando el botón cambia de función); `src/ui/mejoras.js:52`, `fragua.js:15`, `bazar.js:18`, `equipo.js:54`.

### M2. Doble toque compra dos veces
- Mejoras: dos niveles (árbol 43→45). Fragua: dos forjas. Bazar: se lleva DOS cosas distintas (cofre de hierro y bolsa de ámbar), porque al comprar la primera la siguiente ocupa su sitio.
- Frecuencia: siempre, a 90 y a 220 ms.
- Guion: `toques.mjs 120` (líneas «mejoras-rico», «fragua», «bazar»).
- Misma causa que M1.

### M3. Partidas de la v5 con pocos viajes: se cierran pestañas que estaban abiertas
- Pasos: partida v5 con 1 viaje (tiene una pieza y a Bolo), abrirla en v6.
- Resultado: con 1 viaje, Equipo, Misiones y Plaza con candado; con 2, Misiones y Plaza. En v5 ninguna estaba cerrada. No se pierde nada, pero la pieza y el personaje no se pueden ver ni poner hasta jugar más.
- Frecuencia: siempre (2/2). Guiones: `compat.mjs real1-1 real1-2`, `mascota.mjs`.
- Sospecha: `src/ui/guia.js:6` (`viajes > 2 ? 'todo' : 'paso'` no distingue partida nueva de partida antigua).

### M4. Un viaje en el Huerto cuesta más por fotograma que en v5
- CPU x4, 22 s, misma partida y semilla. JS por fotograma en el Huerto: v6 media 9,4 y 10,0 ms, p95 23,5 y 20,6; v5 media 6,5 y 7,2, p95 12,4 y 13,3.
- En Grutas y Panal no hay diferencia clara (v6 5,7–7,1 ms; v5 6,4–9,0).
- Guion: `cpu.mjs tt-v5|tt-v6 huerto|cristal|panal`. Perfil: `prof.mjs`, donde v6 gasta más en `drawImage` (4,1 s frente a 3,2 s).
- Es render por software: conviene confirmarlo en un teléfono. Causa no localizada.

## LEVE
1. **Segundo dedo.** Con un dedo conduciendo, apoyar otro y levantarlo: el primero deja de mandar hasta que se levanta. 2/2. Ya pasa en v5. `multi.mjs tt-v6|tt-v5`. `src/main.js:189` y `:195`.
2. **Mascota sin camino.** Partida con mascota y ningún aliado (v5 de 1 a 3 viajes): la mascota se ve, pero no hay forma de abrir Mascotas, porque la fila solo está en Aliados → «Ver todos» y sin aliados no existe. Dura hasta el primer aliado. 2/2. `mascota.mjs`. `src/ui/equipo.js:99` y `:104`.
3. **Misiones fijadas reemplazadas.** Las que el jugador fijó en v5 se sustituyen por tres automáticas con solo abrir Misiones. Parece decisión de diseño. 6 partidas de 6 con fijadas distintas. `compat.mjs`. `src/ui/misiones.js:91`.
4. **Texto al 200 %** (forzado con fuente raíz): los rótulos de la barra se pisan, el botón grande tapa el contenido (a 320 quedan 20 px de cuerpo en Equipo y Misiones) y las pestañas se enciman. v5 también se rompía. Probado a 440 y 320. `tallas.mjs 200 320x568`; capturas `s/h200.png` y `s/h5.png`. No sé si la app del iPhone llega a escalar así el iframe.
5. **Textos.** «Tienes 1234567 fichas» sin abreviar; «1 planetas despiertos» al pegar una partida; el título «Ruleta del To…» se corta a 320 con números grandes. `tallas.mjs normal 320x568`, `inter.mjs export`. `ruleta.js`, `plaza.js:34`, `ajustes.js:5`.

## Lo que pasó
- **Partidas v5 → v6** (11: de 1 a 40 viajes, hasta 47 piezas y tres mundos): todos los campos guardados idénticos; mismos puestos, mundos, huecos de aliado y estadísticas; 20 pantallas sin errores de consola ni «null/undefined/NaN».
- **Recargar** a 1 s, a 25 s y en las cartas: cobra lo comido una sola vez. Recargar en los 650 ms antes del resultado, abriendo un cofre o girando la ruleta: sin pérdida ni doble cobro.
- **Segundo plano** en juego, cartas y fin de viaje: bien. **Dos pestañas**, ida y vuelta: no se pisan.
- **Almacenamiento** bloqueado, lleno, o lleno a media sesión: se juega y avisa.
- **Exportar/importar:** vuelve idéntica; los códigos vacíos, basura, cortados o de versión futura se rechazan.
- **Dedo fuera de la pantalla, touchcancel, girar** (queda en pausa), botón de pausa y salir: bien.
- **Tamaños** 320×568, 375×667 y letra grande a 390 y 430: sin botones fuera.
- **Memoria:** 30 viajes acelerados, 6,5 → 7,3 MB, nodos y oyentes estables.
- **Guardianes:** Don Nabo y La Geoda caen y despiertan el corazón; perder contra Don Nabo deja una herida. **Cajas de chatarra:** sustituyen al cofre en los tres viajes siguientes y suman chatarra.

## Lo que no probé
- iPhone real ni WebKit; vibración y sonido.
- Guardado en la nube y relevo (`window.claude.hot`).
- Vencer a La Reina Zángana: mi bot no lo logra ni en v5 ni en v6.
- Planetas sin fin jugados y Constelación comprada (solo abrir la pantalla).
- 375×667 y 430×932 con letra normal o 200 % más allá de lo dicho; 390×844 normal solo en `compat.mjs`.
- Toques dobles en Sastrería y «reclamar» no mostraron problema claro; misiones «¡BIEN!» no la probé.
