# Contrato técnico y de diseño (v1)

Manda sobre `00-vision.md` si hay conflicto. El motor y la interfaz se construyen en paralelo contra este documento.

## Archivos (sin bundler; módulos ES nativos, rutas relativas)
- `index.html`, `src/style.css`, `src/ui.js`, `src/art.js` (dibujos SVG): **interfaz**.
- `src/engine.js`, `src/data.js`, `src/save.js`: **motor**, sin DOM, sin Date.now ni Math.random internos (el tiempo entra por parámetro; el azar usa semilla en el estado).
- `tools/bots.mjs`, `tests/*.test.mjs` (node --test): **motor**.
- Nadie edita archivos del otro. Sin dependencias npm para el juego.

## Reglas del juego
**Rejilla.** `cells[row][col]`; fila 0 = la más alta. Empieza 3 columnas x 2 filas; máximo 7 x 4 (se amplía con Calcio y Fósiles). Una celda contiene una colonia `{sp, lv}` o `null`.

**Marea.** Ciclo de 60 s: 30 s pleamar, 30 s bajamar. Cada especie rinde x2 en su fase y x0,5 en la contraria (neutras: x1). El motor debe integrar bien las fases en saltos largos.

**Tocar el agua** (`gather`): da plancton = base + % de la producción por segundo, máximo 5 toques/s contados. Ventaja activa moderada (objetivo: +30-60 % en total), nunca obligatoria.

**Monedas:** `plankton`, `calcium`, `fossils`, `sap`.

**Especies** (id, nombre, familia, fase, regla de vecindad; vecinos = 4 ortogonales):
1. `esponja` Esponja, filtrador, pleamar: +15 % por cada celda vacía vecina.
2. `alga` Alga, foto, bajamar: +25 % por cada vecino de otra especie.
3. `coral` Coral, constructor, neutra: produce calcio; +20 % por cada coral vecino.
4. `anemona` Anémona, simbionte, neutra: vecinos +30 %; produce muy poco.
5. `mejillon` Mejillón, filtrador, pleamar: +30 % por cada mejillón en su fila.
6. `posidonia` Posidonia, foto, bajamar: +40 % en la fila superior.
7. `abanico` Abanico de mar, filtrador, pleamar: +50 % si no tiene nada encima en su columna.
8. `estrella` Estrella, simbionte, neutra: copia el 25 % de su mejor vecino.
9. `erizo` Erizo, constructor, neutra: convierte algas y posidonias vecinas en calcio extra.
10. `almeja` Almeja gigante, foto, bajamar: acumula en pleamar y lo suelta en bajamar; +20 % por nivel de estrato bajo su columna.
11. `pulpo` Pulpo, simbionte, neutra: +60 % a su columna, pero solo uno por columna.
12. `ballena` Caída de ballena, constructor, neutra: ocupa 1 celda, única; +10 % global por cada especie distinta plantada.

**Colonias.** Plantar cuesta plancton (crece por cada colonia de esa especie), subir de nivel cuesta plancton (y calcio desde nivel 25). Cada 10/25/50/100 niveles, x2. Arrancar devuelve el 50 %; mover es gratis.

**Capa 1, Sedimentar.** Condición: plancton de la era por encima de un umbral creciente. Efecto: vacía rejilla, plancton y calcio; otorga fósiles (sublineal); cada columna no vacía recibe un fósil de su especie dominante (mayor suma de niveles) con `power` según lo producido; el fondo sube metros (`depth` de -200 a 0).
- Bonificación del fósil a **su columna**: filtradores = producción de filtradores; foto = producción foto; constructores = calcio y coste menor; simbiontes = efectos de vecindad.
- Cada columna guarda 5 fósiles visibles; el exceso se **compacta** en un fósil base más fuerte. Tres fósiles seguidos de la misma familia = "veta" (bonificación extra); tres familias distintas seguidas = "mosaico" (bonificación extra distinta). Las dos estrategias deben ser viables.

**Árbol de Fósiles** (~20 nodos): ampliaciones de rejilla, especies, automatización (compra automática, plantilla, autosedimentar), marea, sin conexión, tocar.

**Capa 2, Emerger.** A 0 m: nace una isla, se gana Savia; se reinicia todo menos Savia, islas, hitos y ajustes. Se elige el siguiente mar. 7 mares con una regla propia cada uno (p. ej. mareas de 20 s, sin simbiontes, rejilla estrecha y alta, corrientes que mueven las bonificaciones). Árbol de Savia (~10 nodos). Al completar los 7: final verdadero y modo libre.

**Hitos** (~40), cada uno +1 % de producción global y variados, no solo "llega a X".

**Eventos ligeros:** una "corriente" cada varios minutos con elección entre 2 ventajas temporales; dura en pantalla >= 60 s y se guardan hasta 3 sin conexión.

**Sin conexión:** 100 % durante 12 h (ampliable a 48 h), con la misma producción que la partida abierta sin tocar. Devuelve resumen.

## API del motor
```js
newGame(seed) -> state                    // JSON puro, state.v = versión
tick(state, dt)                           // segundos, admite dt grandes
act(state, {type, ...}) -> {ok, reason?}  // reason en español, corta
offline(state, seconds) -> {seconds, counted, gained:{...}, events:[...]}
view(state) -> v                          // todo lo que la interfaz pinta, ya calculado
serialize(state) / deserialize(text)      // save.js: versión, migración, validación
```
Acciones: `gather` · `plant {sp,r,c}` · `level {r,c,n}` (n = 1, 10, 'max') · `levelAll` · `remove {r,c}` · `move {from:[r,c],to:[r,c]}` · `expand {axis:'col'|'row'}` · `sediment` · `emerge {sea}` · `buyFossil {id}` · `buySap {id}` · `saveTemplate` · `applyTemplate` · `setting {key,value}` · `current {choice:0|1}`.

`view(state)`:
```js
{ res:{plankton,calcium,fossils,sap}, rate:{plankton,calcium},      // tasa real de la fase actual
  avgRate:{plankton,calcium},                                       // media de un ciclo
  tide:{phase:'alta'|'baja', level:0..1, left:seg},
  depth, era, seaId, islands:[...],
  grid:{rows,cols,cells:[[null|{sp,lv,rate,mult,parts:[{label,x}],costNext,cost10,maxN,costMax,canNext}]]},
  expand:{col:{cost,cur,can,unlocked}|null,row:...},
  species:[{id,name,family,phase,rule,unlocked,seen,cost,can,count,hint}],
  strata:[ [ {sp,family,power,base:bool} ... ] por columna ], strataBonus:[{family:x,...} por columna], veins:[...],
  sediment:{unlocked,can,progress:0..1,gainFossils,gainMeters,preview:[{col,sp,family,power}]},
  emerge:{can,gainSap,seas:[{id,name,rule,done}]},
  fossilTree:[{id,name,desc,cost,level,max,can,visible,req}], sapTree:[...],
  milestones:[{id,name,desc,done,progress}], current:null|{left,choices:[{name,desc}]},
  goal:{text,progress}, unlocks:{strata,tree,milestones,seas,automation},   // qué paneles existen ya
  settings, template:null|{...}, log:[{t,text}] }
```
Todos los textos visibles del motor, en español, concretos y cortos.

## Cambios v1.1 (mandan sobre lo anterior; nacen de `investigacion/diseno-y-bienestar.md`)
1. **Fósil dominante = lo que más produjo en esa columna durante toda la era**, no los niveles del último momento. Así mover gratis no permite manipularlo. Los simbiontes cuentan por la producción que añadieron a otros. `preview[]` incluye `share` (0..1) de la especie dominante.
2. **Ritmo más corto:** primera isla en 3-5 h y séptima en 80-150 h de juego. Después, modo libre.
3. **Sin atasco de calcio:** goteo mínimo de calcio siempre; ninguna mejora exige constructores.
4. **Mantener pulsado el agua equivale a tocar** (5/s) y la ventaja activa queda en +20-40 %. Nada exige clics repetidos.
5. **La marea debe importar:** al cambiar de fase, las especies favorecidas sueltan una reserva acumulada; el mejor arrecife activo y el ausente no deben ser iguales. Los bots lo miden.
6. **Plantilla no automática:** al replantar propone la última, pero muestra el efecto de cada columna con su veta/mosaico, para que cambiar una columna sea un gesto.
7. **Deshacer** la última acción de plantar, mover o arrancar: `act({type:'undo'})`, y `view.canUndo`.

## Cambios v1.2: juego para celular (petición del usuario; manda sobre lo anterior)
El celular en vertical es la plataforma principal. El escritorio debe funcionar, pero nunca decide el diseño.
1. **Una mano:** todo lo que se usa a menudo queda en la mitad inferior, al alcance del pulgar. Arriba solo se lee.
2. **Tacto primero:** cada función tiene un camino táctil visible; nada depende de pasar el cursor, clic derecho o teclado. Objetivos de 48 px, mínimo 44, también con un panel abierto y con 7 columnas.
3. **Gestos con alternativa visible:** arrastrar para mover una colonia, pasar el dedo por varias para subirlas de nivel, deslizar la hoja para cerrarla. Sin pelear con el desplazamiento, el zoom ni el gesto de volver del sistema.
4. **El arrecife siempre visible:** los paneles son hojas inferiores que no tapan la celda elegida. Un solo aviso a la vez, nunca encima de algo pulsable.
5. **Sesiones de 1 a 5 minutos:** al abrir, en menos de 3 s se ve qué se ganó y qué conviene hacer; recoger, subir y dejar listo en menos de 60 s.
6. **Interrupciones:** llamada, cambio de app o bloqueo de pantalla no pierden nada.
7. **Batería y datos:** animaciones a 30 fps como máximo, en pausa si no se ven, modo ahorro en Ajustes; carga total < 500 KB sin contar fuentes.
8. **Pantallas:** 320x568, 360x640, 360x740, 390x844, 412x915 y 430x932, con muescas y barra de gestos (safe-area), barra del navegador que aparece y desaparece (dvh), apaisado utilizable y letra del sistema al 130 %.
9. **Tacto con respuesta:** toda pulsación responde en < 100 ms; vibración breve opcional donde exista, apagable.

## Cambios v1.3: marea con altura y equilibrio (loop 1)
1. **La altura importa.** En bajamar, la fila superior queda **al sol**: fotosintéticos x3 (no x2) y filtradores x0,25 (no x0,5). En pleamar, la fila inferior recibe **corriente de fondo**: filtradores x3 y fotosintéticos x0,25. El resto de filas, como antes. Se explica en una frase: «Arriba manda el sol; abajo, la corriente».
2. `view.grid.rowTraits[r]` = `'sol' | 'corriente' | null`; `parts[]` incluye el efecto con ese nombre. `view.tide.now` = frase corta de lo que conviene ahora.
3. `view.sediment.eta` = segundos estimados por el motor para sedimentar, contando que el umbral baja con el tiempo (o `null`). La interfaz usa este dato, no calcula el suyo.
4. **Equilibrio:** `optimo` al menos 1,3x más rápido que `activo` en la primera isla; `ingenuo` como mucho 2,2x más lento que `activo`; un arrecife que ignora la altura rinde al menos un 20 % menos que el mejor.
5. Primera sedimentación alcanzable en una única sesión activa de 10 min.
6. Ninguna partida guardada pierde recursos, fósiles, metros ni islas.

## Cambios v1.4: lo que dijeron los jugadores simulados (loop 1)
1. **Jugar siempre gana a esperar.** «El lecho se asienta» (el umbral que baja solo) se limita a la mitad del umbral original como mucho y empieza tarde. Si un ritmo depende de esa bajada, se corrige la producción o la curva, no la bajada.
2. **La era 2 dura menos que la 1**, también para el novato, y ninguna de las eras 2-5 dura más que la anterior x1,3. Tras cada una de las 5 primeras sedimentaciones se nota la mejora en los primeros 60 s (mismo punto de la era anterior en la mitad de tiempo o menos).
3. **Novato:** primera sedimentación en 10-15 min plantando variado pero sin optimizar. El bot `ingenuo` lo mide.
4. **Metas intermedias en la era 1:** algo nuevo (especie, celda, hito o corriente) al 5, 15, 35 y 65 % del umbral.
5. **Plantilla gratis y automática desde la 1.ª sedimentación:** el juego recuerda el arrecife que tenías; «Replantar» lo repone de un toque, según alcance el plancton, y sigue plantando el resto solo cuando se puede pagar. `view.template` indica cuántas faltan.
6. **Antes de sedimentar se ve en dos columnas** qué se conserva y qué se pierde, y cuánto más rápida será la siguiente era (`view.sediment.speedup`, estimación del motor).
