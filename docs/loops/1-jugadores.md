# Loop 1 · Jugadores

> **Aviso:** son **jugadores simulados** por un agente, no personas. Se jugó la versión congelada v01 con clics en la interfaz (Playwright), mirando la pantalla y sin leer código ni diseño. Las esperas se saltaron con `advance()` y las ausencias desplazando el reloj. Los turnos repetidos (plantar, subir al máximo) se automatizaron: los tiempos son orientativos y las emociones, inferidas.

## A · Novata, móvil 360 px (no llega a sedimentar)

| Min | Diario |
|---|---|
| 0-1 | Entiende «mantén pulsado» y «toca un hueco». Planta una esponja. A los 60 s diría: «un acuario donde planto cosas que dan puntos; ahora, subirlas». No sabe para qué sirven el calcio ni la marea. El globo de ayuda tapa los huecos que pide tocar. |
| 1-3 | Ilusión con «Nueva especie: Alga» y Coral. La ficha, con cinco multiplicadores, asusta. «Máx.» le gasta todo y no puede plantar. Los avisos tapan el fondo. |
| 3-8 | Seis colonias y números que suben: agradable. La columna nueva pide 60 de calcio y casi no produce (9 min); no relaciona calcio con coral. |
| 8-20 | Solo sube niveles. Objetivo: «2,29 M para sedimentar»; a los 20 min lleva el 37 % y lee «22 min». No sabe qué es sedimentar. **Lo deja.** |

**¿Volvería mañana? 3/10.** Bonito, pero la meta es lejana y no se explica. Quería saber qué gana al llegar y algo que hacer mientras.

## B · Veterano de Antimatter Dimensions y Kittens, escritorio (3 sedimentos)

| Min de juego | Diario |
|---|---|
| 0-5 | Le gustan el «×1,25 aquí» antes de plantar y el desglose de producción. |
| 5-19 | Coral pronto, amplía a 3×4 y después el árbol bloquea más. Desde que coloca todo, solo «Máx.» y esperar. 1.er sedimento hacia el min 19. La previsión por columnas y la animación «El arrecife se vuelve piedra» **ilusionan**. |
| Después | Rejilla vacía, 0 plancton, 3 fósiles que dan para un +25 %, y ahora pide 32,9 M: «5 h 6 min». **Se siente pérdida.** |
| ~19-80 | 2.º sedimento. «El lecho se asienta» va abaratando la meta. Compra «Memoria del arrecife» («recuerda tu último diseño»), pero responde «aún no hay diseño guardado»: había que guardarlo a mano. Enfado. |
| Tras 10 h sin tocar | La meta de 139 M había bajado a **139 mil** (con el arrecife vacío). 3.er sedimento casi regalado. Descubre que lo óptimo es **no jugar**. |

**¿Volvería? 4/10.** Quiere decisiones con coste de oportunidad, comparar eras, estadísticas, planificar el diseño y que jugar activo rinda más que esperar.

## C · Madre con 5 min dos veces al día, móvil (3 sedimentos)

| Sesión | Diario |
|---|---|
| 1 (5 min) | Planta seis, entiende lo básico, 0,2 % del primer sedimento. Desanima algo. |
| 2 (+10 h) | «Mientras no estabas: +8,22 M». **Delicia**: ya puede sedimentar. Luego, fondo vacío: replantar consume la sesión. |
| 3 (+11 h) | Vuelve a sedimentar. Las 3 corrientes acumuladas tapan la fila superior; gastarlas tras sedimentar no daría nada. |
| 4 (+10 h) | Había cerrado sin plantar: **solo calcio**, noche perdida, sin advertencia previa. |
| 5 (+11 h) | +346 M, tercer sedimento, primera «veta». Satisfacción. |

**¿Volvería? 7/10.** El regreso es el mejor momento. Quiere replantar de un toque desde el primer día, aviso antes de irse («no hay nada plantado») y saber cuándo volver.

## Preguntas clave

- **¿Se entiende en 60 s?** Qué hacer ahora, sí; para qué, no.
- **Marea:** fases de 30 s, ×2 / ×0,5: no se llega a reaccionar y parece ruido.
- **Vecindad:** decisión real al principio (la vista previa es excelente), luego la diluyen los niveles.
- **Estratos:** la previsión gusta, pero +6 % por capa apenas pesa; el fósil sale solo de lo que ya producías. Con 3 capas empieza a haber plan.
- **¿Sedimentar ilusiona?** El momento sí; el minuto siguiente no.
- **Primer tramo aburrido:** minutos **5-8 a 19** de la primera era (solo subir niveles). La segunda es peor.

## Requisitos

| # | Veredicto | Motivo |
|---|---|---|
| 8 Interfaz clara | **Parcial** | La acción inmediata se entiende; no la meta, el calcio ni el sedimento. |
| 9 No abruma | **Parcial** | Paneles progresivos y frases cortas, pero globo + avisos + corrientes se apilan sobre el fondo, y la ficha es densa. |
| 19 Reinicio que ilusiona | **No cumple** (observado; falta medir con bots) | Cada era abre algo (especie, árbol), pero la 2.ª no fue ×1,5 más rápida: tardó unas 3 veces más. |

## 10 mejoras priorizadas

1. **Era 2 más rápida que la 1**: bajar la meta o subir mucho el premio del primer sedimento.
2. **Primer sedimento en 10-15 min para novatos**, con un hito intermedio cada 2-3 min.
3. **Revisar «el lecho se asienta»**: dividir la meta entre 1.000 hace que esperar venza a jugar, incluso con el arrecife vacío.
4. **Replantado automático o de un toque** tras sedimentar, sin guardar a mano (o guardar solo), y plancton inicial.
5. **Explicar el sedimento desde el principio**: qué se pierde, qué queda y cuánto acelera («irás ×2»).
6. **Despejar el fondo**: corrientes, avisos y ayudas fuera de la rejilla; caducar corrientes al sedimentar.
7. **Calcio comprensible**: «lo da el Coral» junto al botón bloqueado.
8. **Marea decidible**: fases más largas o una acción para aprovecharla.
9. **Estratos con más peso** y alguna elección al sedimentar.
10. **Cierre de sesión**: aviso si no hay colonias, «vuelve en X h» y resumen al regresar con siguiente paso.

Menor: tras el primer sedimento el aviso dice a la vez «4 fósiles nuevos» y «+3 fósiles».
