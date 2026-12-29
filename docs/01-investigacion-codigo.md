# Investigación de código: incrementales open source

Lectura selectiva de clones superficiales (29-12-2026). No se ejecutó código. Solo principios; nada de texto, nombres ni arte. Siglas: AD (Antimatter Dimensions), KG (Kittens), TR (Trimps), EV (Evolve), SY (Synergism). Rutas relativas a cada repo. «V» = visto en código; «I» = inferencia mía.

## 1. Costes y producción
- V AD: 8 generadores; coste base 10, 100, 1e4…1e24 y multiplicador de coste 1e3…1e15 (`src/core/dimensions/antimatter-dimension.js:337-340`). Cada 10 compras, ×2 base (`:101`, `:635`). Acelerador de ritmo: factor 1/1.1245, coste base 1000 (`tickspeed.js:41,156`). I: el multiplicador de coste se aplica por lote de 10.
- V KG: coste × 1.12 (primer edificio), 1.15 (mayoría), 1.25, 1.75 y 2.5 (`js/buildings.js:358,379,491,799,1289`).
- V TR: viviendas 1.24 y 1.22 (`config.js:11509,11525`); mejoras permanentes 1.3 (`main.js:3874-3877`).
- V EV: `base × mult^cantidad`, suelo 1.005 (`src/functions.js:800-833`); casa 1.17–1.23, granja 1.32–1.36, mina 1.38–1.6 (`src/actions.js:1390,1739,2968`).
- V SY: crecimiento 1.25^k, k=1…5 por nivel; curva cuadrática desde un umbral (`src/Buy.ts:55,329,370`).

## 2. Prestigio
- V AD, capa 1: `10^(log10(AM)/308 − 0.75)` tras «romper» el límite; antes `308/div` (`src/game.js:101-103`). I: se alcanza en ~1.8e308 (tope visto en `antimatter-dimension.js:515`).
- V AD, capa 2: `5^(log10(IP)/308 − 0.7)` (`game.js:139`). Capa 3: exige 1e4000 EP y un estudio (`reality.js:120`); moneda `1000^(log10(EP)/4000 − 1)` (`machines.js:25`).
- V KG: karma desde 35 gatos con tramos crecientes (×1, +3, +4… +15); paragon = gatos − 70 (`game.js:5478-5553`); +1 % de producción por punto, con rendimiento decreciente (`js/prestige.js:560-561`).
- V EV: moneda = población/divisor + incrementos por conocimiento cuyo precio crece (×1.1 a ×1.012); tope blando 150–800; moneda secundaria con `log2` (`functions.js:1494-1538,1628-1660`).
- V SY: `(monedas/1e12)^0.5`, `(monedas/1e100)^0.03`, `(fragmentos/1e300)^0.01` (`src/Synergism.ts:2908-2957`).

## 3. Desbloqueos
- V AD: hitos por número de prestigios de capa 2 (1, 2, 3, 4, 5, 6…): cada uno automatiza o conserva progreso (`secret-formula/eternity/eternity-milestones.js:1-40`). Hay 24 archivos de autocompradores.
- V KG: muchos elementos nacen bloqueados (66 marcas `unlocked: false` en `js/science.js`, 28 en `religion.js`).
- I: cada capa nueva suele automatizar la anterior.

## 4. Progreso offline
- V AD: 20 ticks/s, máximo 100 000 ticks (opción), mínimo 33 ms por tick, techo 1e6 (`player.js:798`, `storage.js:86-88`, `game.js:903-914`).
- V TR: ticks de 100 ms, máximo 864 000 (24 h); el excedente se compensa aparte; barra de progreso (`main.js:2700,2890-2899`).
- V EV: tras ≥120 s acumula «tiempo acelerado» ×2 por 2/3 de la ausencia; tope 11 520 días de juego (`functions.js:180-196`). I: ≈8 h reales aceleradas.
- V KG: opcional en escritorio (`js/time.js:234`); máximo 10 o 40 años de juego; aparte, un recurso de aceleración, 5 por minuto (`:123,253-260`). I: ≈2.2 h / 8.9 h.
- V SY: tope 3 días más mejoras; se resuelve en 200 pasos (`src/Calculate.ts:856-870`).

## 5. Guardado
- V AD: JSON → deflate → base64 con prefijo y versión (`storage/serializer.js:56-110`); autoguardado 30 s (`player.js:806`); copias por intervalos y tras ausencias (`storage.js:15-60,288-296`); migraciones aparte.
- V KG: `saveVersion: 15`, migración paso a paso (`game.js:2345,3307`); LZString; cada 400 ticks, ~80 s (`:2299`); si el guardado está roto, no lo sobrescribe (`:2883`).
- V TR: LZString base64 (`main.js:219`), cada 60 s (`:41`).
- V EV: migraciones encadenadas por versión (`src/vars.js:108-351`); exporta/importa archivo (`src/index.js:37-56`).
- V SY: base64 de JSON (`src/ImportExport.ts:402`), cada 5 s (`Synergism.ts:3640-3644`).

## 6. Números
- V AD: `break_infinity.js` y notaciones seleccionables (`package.json`, `core/notations.js:18-33`). SY también usa `break_infinity.js`.
- V TR: sufijos K, M, B, T…; entero entre 1000 y 9999; corrige 999.5 para no mostrar «1000K» (`updates.js:4079-4114`).
- V KG: notación configurable; científica desde 1e4 en modo «e» (`game.js:5149-5155`).
- V SY: cambia a científica en exponente 6 (`Synergism.ts:1925-2050`).

## 7. UI/UX
- V Comprar máximo: AD `maxAll` (`antimatter-dimension.js:272`); TR selector con «Max» (`main.js:5200`); KG Shift compra todo (`core.js:2253`); EV Ctrl/Shift/Alt = ×10/×25/×100, combinables (`vars.js:1501-1503,2027-2040`).
- V Teclas: AD `m` máximo, `a` autocompradores, `d`, `g`, `c`, `e` (`core/hotkeys.js:30-101`); TR Escape cierra paneles (`main.js:20131`); EV 1–7 pestañas (`vars.js:1508-1514`).
- V Confirmaciones: AD, activables por tipo (`player.js:846-859`); el primer reinicio abre un modal (`big-crunch.js:30-33`); KG doble para borrar (`game.js:2978`), opción «sin confirmar» (`core.js:1927`).
- V Automatización: AD compra autocompradores y mejora su intervalo (`autobuyers/`).
- V Asequibilidad: KG calcula cuándo será asequible el primer elemento en cola (`js/time.js:264`); AD expone `isAffordable` (`antimatter-dimension.js:203`).

## Reglas prácticas
(I: recomendaciones derivadas; validar con pruebas.)
1. Coste `base × r^n`: r=1.12 en el primer generador, 1.15 en el resto, ≥1.25 en edificios de poder.
2. 6–8 generadores; coste base ×10–×1000 entre niveles; hito ×2 cada 10 unidades.
3. Prestigio sublineal: `floor((total/1e6)^0.5)`; cada punto +1–2 %, con tope blando.
4. Primer prestigio a los 30–60 min; máximo 3 capas en la v1.
5. Automatizar la capa previa en los primeros 1–6 prestigios.
6. Offline: 8 h base ampliable a 24 h; fórmula cerrada o ≤1000 pasos; resumen al volver.
7. Autoguardado cada 30 s y al ocultar la pestaña; `version` entera, migraciones encadenadas, 3 copias, exportar/importar.
8. Sufijos K/M/B/T hasta 1e15, luego científica; `double` basta por debajo de ~1e300.
9. Compra ×1/×10/×100/Max, teclas 1–5 para pestañas, M máximo, Escape cerrar; tiempo estimado en cada botón no asequible.
10. Confirmar solo reinicios e importación (borrado: doble), desactivable tras el primer prestigio.
