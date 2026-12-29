# Sedimento: visión y plan

## Idea en una frase
Cultivas un arrecife a 200 m de profundidad al ritmo de las mareas; cada reinicio lo fosiliza en un estrato que decide cómo será el siguiente, hasta que emerge una isla.

## Pilares (si algo no sirve a uno, se quita)
1. **Lo que plantas hoy es el suelo de mañana.** Prestigio con decisión: cada columna deja un fósil de su especie dominante, y ese fósil bonifica esa columna.
2. **La marea manda.** Bajamar y pleamar se alternan; cada especie rinde en una fase. Da ritmo sin exigir clics.
3. **Siempre se ve el progreso.** Metro de profundidad de -200 m a 0, siempre en pantalla. El corte geológico crece bajo el arrecife.
4. **Respeta el tiempo.** Progreso sin conexión, automatización pronto, sin compras, sin castigos, con final.

## Bucles
- **Segundos:** tocar burbujas/plancton (ayuda al inicio, nunca obligatorio), comprar, plantar.
- **Minutos:** ampliar arrecife, sinergias por vecindad, encajar con la marea.
- **~10 min -> horas: Sedimentar (capa 1).** Se reinicia el arrecife; cada columna deja un fósil; el fondo sube metros; se ganan Fósiles para un árbol de mejoras.
- **Días: Emerger (capa 2).** A 0 m nace una isla. Primer final. Se reinicia todo salvo Islas y Savia; se elige un mar nuevo con reglas propias.
- **Semanas: Archipiélago (capa 3).** 7 islas, cada una un mar distinto; al completarlas, final verdadero.

## Sistemas
- Rejilla de columnas x filas: empieza 3x2, crece hasta 7x4.
- Monedas: Plancton (principal), Calcio (estructuras y niveles), Fósiles (capa 1), Savia (capa 2). No más de 4.
- Especies: unas 12, en 4 familias: Filtradores (pleamar), Fotosintéticos (bajamar), Constructores (calcio), Simbiontes (potencian vecinos). Desbloqueo gradual.
- Vecindad: reglas simples y visibles, máximo una frase por especie.
- Estratos: cada columna conserva sus últimos N fósiles; al superar N se compactan (se fusionan en uno más fuerte), nunca se pierden.
- Árbol de Fósiles (~20 nodos), Hitos (~40 logros con bonificación), Mares (7 con reglas propias).
- Automatización: comprar máximo, autocompra, plantillas de arrecife (replantar con un botón tras sedimentar), autosedimentar.

## Ritmo objetivo (a validar con bots)
| Momento | Jugador activo |
| --- | --- |
| Primera compra | < 10 s |
| Primera planta con vecindad | < 2 min |
| Primera sedimentación | 8-15 min |
| Quinta sedimentación | < 90 min |
| Primera isla | 6-12 h |
| Séptima isla | 200-400 h |
Regla: en la primera hora, nunca más de 90 s sin algo que comprar o decidir; después, siempre un objetivo próximo visible.

## Arte y UX
- Protagonista: un corte vertical del mar; superficie arriba, arrecife en medio, estratos abajo. Agua verde-petróleo profundo, coral vivo, hueso para los fósiles. Una paleta fija. Todo dibujado con SVG o canvas propio, sin emojis.
- Móvil primero (360 px) y escritorio. Botones de 44 px. Números legibles, notación elegible.
- Tutorial integrado de una frase por paso; los sistemas aparecen cuando hacen falta.
- Español. Teclado, prefers-reduced-motion, contraste AA.

## Técnica
- `src/engine.js`: motor puro, determinista, sin DOM, usado igual por el juego y los bots. `src/data.js`: datos y equilibrio. `src/ui.js`, `src/style.css`, `src/index.html`.
- `build.mjs` une todo en `dist/index.html` sin minificar.
- Guardado versionado con migraciones, exportar/importar texto, copia de seguridad.
- Sin conexión: cálculo por intervalos, sin bloquear.

## Loops de mejora
Cada loop: 4 probadores independientes -> informe -> decido qué cambia -> un constructor corrige -> repetición de pruebas.
- **A. Equilibrio:** bots (activo, casual, ausente, óptimo, plantador ingenuo) con curva de tiempos y muros.
- **B. UX/UI:** capturas en móvil y escritorio, claridad, contraste, táctil.
- **C. Jugadores simulados:** novato, veterano de incrementales, persona con 5 min al día.
- **D. Calidad:** errores, guardado, sin conexión, rendimiento, trucos.
Diario en `docs/diario-loops.md`: qué funcionó, qué no, qué se cambió y su efecto medido.
