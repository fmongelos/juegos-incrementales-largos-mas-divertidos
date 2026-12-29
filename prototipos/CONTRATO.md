# Prototipos: juego activo, de un dedo, para celular

El usuario rechazó el juego anterior: «no es muy intuitivo y se trata de esperar sin hacer nada». Estos prototipos corrigen justo eso.

**Reglas comunes**
- Se entiende sin leer: en 3 segundos ya estás jugando. Nada de tutoriales; como mucho una mano animada que muestra el gesto.
- **Nunca se espera.** Ronda de ~45 s siempre activa -> resultado de un vistazo -> 2-4 mejoras comprables -> «Otra vez» en menos de 5 s. Sin ganancias pasivas ni temporizadores.
- La habilidad cuenta (jugar bien da 2-3 veces más que mal), pero toda ronda paga y nadie se atasca.
- Cada mejora se nota **en la siguiente ronda**, a la vista. Primera compra tras la ronda 1. Una mejora que cambia el modo de jugar cada 2-3 rondas. Escalada de «poquito» a «una locura» en unos 10-12 minutos de prototipo, con una meta grande visible.
- Tacto y sensación: respuesta inmediata, sacudidas breves, partículas, números que saltan, combos, sonido WebAudio sintetizado (tras el primer toque, con botón de silencio) y vibración si existe.
- Texto mínimo, español, >= 15 px; botones >= 48 px abajo, al alcance del pulgar. Celular vertical 320-430 px; usable en ordenador con ratón.
- 60 fps con cientos de objetos en un celular medio: un canvas, reutilizar objetos, sin asignaciones por fotograma; devicePixelRatio máximo 2. Pausa si la página se oculta. Respeta prefers-reduced-motion en sacudidas y destellos.

**Módulo:** `juegos/<id>.js`, un solo archivo ES sin dependencias, que exporta por defecto
`{ nombre, frase, fondo /* color CSS */, portada(canvas) /* dibujo fijo o animado y ligero para el menú */, mount(contenedor, {load, save}) -> cerrar() }`.
`cerrar()` libera todo (bucle, eventos, audio). El botón «‹» del menú ocupa la esquina superior izquierda (52 px): no pongas nada ahí. Estilos dentro del contenedor, con clases que empiecen por el id. Pantallas de iframe aisladas: sin alert, sin descargas, sin red.
Para pruebas, `mount` deja `window.__proto = { estado(), saltarRonda(), darMonedas(n) }`.
Diseño, nombre, personajes y arte propios: nada copiado de juegos existentes.

**Claridad (el usuario no encontró la acción principal del juego anterior: el botón solo aparecía al cumplir la meta)**
- Toda acción de la que el juego habla **tiene su botón visible desde el principio, siempre en el mismo sitio**. Si aún no se puede usar, se ve bloqueado, con lo que falta y una barra de progreso. Nunca aparece de la nada ni cambia de función.
- Un botón dice qué hace y qué se consigue, con palabras corrientes. Nada de términos inventados sin explicar.
- Lo que se desbloqueará después (mejoras, zonas, meta final) se ve desde el inicio, con su condición.
- En cada pantalla hay un único botón principal, el más grande, abajo. Tocar algo bloqueado explica qué falta en vez de no hacer nada.
- Prueba obligatoria: alguien que ve por primera vez cada captura debe poder decir en 5 s qué hacer, dónde tocar y qué gana.
