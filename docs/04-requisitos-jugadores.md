# Lo que piden los jugadores: requisitos comprobables

Fuentes: [peticiones de GitHub](investigacion/peticiones-github.md) (G, 343 issues clasificados sobre todo por título), [reseñas por juego](investigacion/resenas-por-juego.md) (R, extractos de buscador, 23 juegos) y [diseño y bienestar](investigacion/diseno-y-bienestar.md) (D, extractos). Estado: ⬜ sin probar, ✅ comprobado, ❌ falla. Solo un probador, no quien construye, puede cambiar el estado.

| # | Qué piden | Fuente | Requisito en Sedimento | Cómo se comprueba | Estado |
| --- | --- | --- | --- | --- | --- |
| 1 | Sin muros ni repetición vacía | R 20/23, G | Espera sin decisiones < 90 s en la 1.ª hora; después siempre un objetivo próximo | Bots | ⬜ |
| 2 | Automatización a tiempo | G 57, R 8 | Compra automática disponible antes de la 3.ª sedimentación | Bots | ⬜ |
| 3 | Nada falla en silencio | G | Cada automatización dice qué hace o por qué está parada | UX | ⬜ |
| 4 | Acciones en lote | G | x10, máximo, "subir todo" y plantilla | UX | ⬜ |
| 5 | Cuánto falta para cada coste | G | Todo coste no pagable muestra tiempo estimado con la media del ciclo | UX, error < 10 % | ⬜ |
| 6 | Saber qué produce qué | G 51 | Desglose de multiplicadores cuyo producto coincide con el total | Prueba automática | ⬜ |
| 7 | Avisar de lo que necesita atención | G | Marca discreta en el panel con algo comprable; se puede apagar | UX | ⬜ |
| 8 | Interfaz clara | R 9, G 34 | Un novato explica qué hace y qué hacer ahora tras 60 s | Jugador simulado | ⬜ |
| 9 | Inicio que no abruma | R 5 | Paneles progresivos; tutorial de una frase | Jugador simulado | ⬜ |
| 10 | Sin conexión fiel y útil | R 13, G | 100 % durante 12 h, igual que abierto sin tocar (< 1 %) y con resumen | Prueba automática | ⬜ |
| 11 | No perder nunca la partida | R 11, G | Guardado cada 10 s, copia previa, nube, exportar/importar, migración | Cortes forzados | ⬜ |
| 12 | No perder recompensas | G | Corrientes guardadas; compactar fósiles nunca resta | Prueba automática | ⬜ |
| 13 | Sin bloqueos sin salida | G, D | Desde cualquier estado válido se puede progresar | Prueba con estados aleatorios | ⬜ |
| 14 | Móvil de verdad | G | 360 px, una mano, objetivos de 44 px | Capturas y táctil | ⬜ |
| 15 | Accesibilidad | G, D | Contraste AA, teclado completo, lector de pantalla, movimiento reducido, no depender solo del color | Auditoría | ⬜ |
| 16 | Números que no tiemblan | G | Cifras tabulares, paneles sin saltos de tamaño | Capturas seguidas | ⬜ |
| 17 | Rendimiento | R 11, G | CPU baja en reposo; memoria estable tras 1 h | Medición | ⬜ |
| 18 | Decisiones reales, no una receta | D | Veta y mosaico a menos del 20 %; ninguna especie > 40 % | Bots | ⬜ |
| 19 | Reinicio que ilusiona | R 5, D | Cada sedimentación acelera al menos x1,5 y abre algo nuevo en las 5 primeras | Bots | ⬜ |
| 20 | Respeto al tiempo | R 7, D | Sin compras, rachas, castigos ni avisos de miedo a perderse algo | Revisión | ⬜ |
| 21 | Un final | D | 7.ª isla con cierre propio y modo libre | Bots, revisión | ⬜ |
| 22 | Juego pensado para celular | Usuario | Contrato v1.2: una mano, tacto, sesiones de 1-5 min | Pruebas táctiles en 6 tamaños | ⬜ |
| 23 | No gastar batería | Usuario, G | <= 30 fps, pausa oculta, modo ahorro | Medición de CPU con ralentización x4 | ⬜ |
