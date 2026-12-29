# Qué piden mejorar los jugadores de incrementales (issues de GitHub)

Consulta: 29-12-2026, API de búsqueda de GitHub, solo lectura. **c** = comentarios, **r** = reacciones totales vistas ese día. 🟢 abierto, ⚪ cerrado (cerrado no implica resuelto).

## Conteo

| Categoría | Issues | % | Σ c | Σ r |
|---|--:|--:|--:|--:|
| Automatización/QoL | 57 | 17 | 166 | 33 |
| Información y tooltips | 51 | 15 | 131 | 18 |
| Legibilidad e interfaz | 34 | 10 | 118 | 32 |
| Balance/muros | 32 | 9 | 151 | 13 |
| Fallos que dañan la confianza | 32 | 9 | 192 | 25 |
| Guardado/nube | 28 | 8 | 106 | 4 |
| Móvil/pantallas pequeñas | 20 | 6 | 68 | 3 |
| Contenido/endgame | 19 | 6 | 113 | 6 |
| Accesibilidad | 17 | 5 | 29 | 0 |
| Rendimiento | 16 | 5 | 47 | 2 |
| Offline/inactividad | 14 | 4 | 46 | 2 |
| Comodidad visual/sonido | 14 | 4 | 47 | 6 |
| Notificaciones/confirmaciones | 9 | 3 | 23 | 1 |
| **Total** | **343** | | | |

**Método.** Juegos: Antimatter Dimensions (AD), Evolve (EV), Trimps (TR), Kittens Game (KG), Synergism (SY), Swarm Simulator (SW), SpaceCompany (SC), gooboo (GO), level13 (L13), Particle Clicker (PC) y el automatizador Kitten Scientists (KS). Descargué los issues (sin PR) más comentados, con más reacciones y recientes de cada repo, más búsquedas por palabra clave. Elegí a mano los que expresan petición o frustración, casi siempre por título y en parte por el inicio del texto; no leí comentarios. Cada issue cuenta en **una** categoría. Se excluyen idiomas, código y soporte dudoso.

**Sesgos.** Quien abre issues en GitHub suele ser un jugador técnico, de escritorio y avanzado; Discord y Reddit quedan fuera. AD y EV pesan mucho; la búsqueda devolvió solo 4 issues de KG. KS es un add-on: infla «fallos» y confirma demanda de automatización. Hay issues antiguos y algunos abiertos por desarrolladores o testers. El conteo mide esta muestra, no el mercado.

## Automatización / QoL
- Autocompradores antes de que el ritmo los deje atrás: [AD#1231](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/1231) (c16 r0 ⚪), [AD#975](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/975) (c9 r0 ⚪).
- Acciones en lote: encolar toda la investigación [EV#536](https://github.com/pmotschmann/Evolve/issues/536) (c2 r4 🟢); acercar «comprar todas las mejoras» [SW#471](https://github.com/swarmsim/swarm/issues/471) (c6 r1 🟢).
- Automatizar el último clic repetitivo: [KS#274](https://github.com/cameroncondry/cbc-kitten-scientists/issues/274) (c2 r5 🟢); apagar producción sobrante [SC#479](https://github.com/sparticle999/SpaceCompany/issues/479) (c1 r5 🟢).
- Proteger del clic erróneo al comprar de más: [EV#447](https://github.com/pmotschmann/Evolve/issues/447) (c0 r5 ⚪).

**Lección:** toda acción repetida necesita automatizador o lote, y que llegue antes del hartazgo.

## Información y tooltips
- Tiempo hasta poder pagar, y que sea exacto: [SW#304](https://github.com/swarmsim/swarm/issues/304) (c15 r0 ⚪), [SC#331](https://github.com/sparticle999/SpaceCompany/issues/331) (c2 r2 🟢), [EV#430](https://github.com/pmotschmann/Evolve/issues/430) (c6 r0 ⚪), [EV#159](https://github.com/pmotschmann/Evolve/issues/159) (c2 r1 ⚪).
- Estadísticas de qué produce qué: [PC#99](https://github.com/particle-clicker/particle-clicker/issues/99) (c4 r2 ⚪).
- Dónde se consigue un recurso: [SY#154](https://github.com/Pseudo-Corp/SynergismOfficial/issues/154) (c8 r0 🟢).
- Coste visible en la cola: [EV#320](https://github.com/pmotschmann/Evolve/issues/320) (c1 r2 ⚪).

**Lección:** cada coste muestra ETA, origen y efecto real.

## Legibilidad e interfaz
- Resaltar pestañas que requieren atención: [EV#161](https://github.com/pmotschmann/Evolve/issues/161) (c3 r5 🟢).
- Ver cola de investigación y construcción sin cambiar de pestaña: [EV#646](https://github.com/pmotschmann/Evolve/issues/646) (c0 r5 🟢), [EV#396](https://github.com/pmotschmann/Evolve/issues/396) (c0 r4 🟢).
- Ocultar controles que estorban y ofrecer vista densa: [EV#535](https://github.com/pmotschmann/Evolve/issues/535) (c0 r3 🟢), [GO#37](https://github.com/Tendsty/gooboo/issues/37) (c0 r3 🟢).
- Un rediseño abre un hilo entero de opiniones y fallos: [AD#707](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/707) (c35 r0 ⚪).

**Lección:** lo accionable se ve desde donde estás.

## Balance / muros
- Penalizaciones que parecen volver algo imposible: [AD#1007](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/1007) (c22 r0 ⚪).
- Tramos demasiado rápidos y olvidables: [AD#925](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/925) (c11 r0 ⚪).
- Bloqueos sin salida: [L13#227](https://github.com/nroutasuo/level13/issues/227) (c7 r1 ⚪), [L13#36](https://github.com/nroutasuo/level13/issues/36) (c8 r0 ⚪).
- Gastar y producir menos confunde: [SW#317](https://github.com/swarmsim/swarm/issues/317) (c8 r0 ⚪); acaparar para ascender aburre [SW#237](https://github.com/swarmsim/swarm/issues/237) (c0 r1 ⚪).

**Lección:** ni callejones sin salida ni decisiones que empeoren sin avisar; simular la curva antes.

## Fallos que dañan la confianza
- Automatizaciones que dejan de funcionar en silencio: [KS#195](https://github.com/cameroncondry/cbc-kitten-scientists/issues/195) (c8 r10 ⚪), [KS#49](https://github.com/cameroncondry/cbc-kitten-scientists/issues/49) (c25 r0 ⚪), [KS#61](https://github.com/cameroncondry/cbc-kitten-scientists/issues/61) (c20 r0 ⚪).
- Perder moneda ya ganada al acabar un evento: [GO#110](https://github.com/Tendsty/gooboo/issues/110) (c3 r3 🟢).
- Récords o reinicios incorrectos: [AD#1599](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/1599) (c4 r2 ⚪), [AD#646](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/646) (c9 r0 ⚪).
- Mejora comprada que no hace nada: [PC#102](https://github.com/particle-clicker/particle-clicker/issues/102) (c12 r0 ⚪).

**Lección:** lo prometido se cumple; si una automatización no puede actuar, dice por qué.

## Guardado / nube
- Sincronizar entre dispositivos: [SW#164](https://github.com/swarmsim/swarm/issues/164) (c22 r0 ⚪).
- Importar/exportar sin perder datos: [AD#593](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/593) (c9 r0 ⚪), [PC#52](https://github.com/particle-clicker/particle-clicker/issues/52) (c1 r2 🟢).
- Progreso borrado: [SC#487](https://github.com/sparticle999/SpaceCompany/issues/487) (c2 r2 🟢).
- Cuota de almacenamiento llena: [GO#4](https://github.com/Tendsty/gooboo/issues/4) (c5 r0 🟢).

**Lección:** exportación desde el día uno, guardado versionado, copias automáticas y migraciones probadas.

## Móvil / pantallas pequeñas
- Botones que activan otro en iPad: [AD#3479](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/3479) (c14 r0 ⚪).
- Jugable al tacto: [EV#219](https://github.com/pmotschmann/Evolve/issues/219) (c4 r3 🟢).
- Controles inalcanzables en ventanas estrechas: [AD#596](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/596) (c8 r0 ⚪), [AD#1302](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/1302) (c8 r0 ⚪).
- Poder hacer scroll: [L13#230](https://github.com/nroutasuo/level13/issues/230) (c3 r0 🟢).

**Lección:** diseñar desde 360 px; nada depende de hover o Shift.

## Contenido / endgame
- Más contenido propio de la comunidad (mods): [EV#942](https://github.com/pmotschmann/Evolve/issues/942) (c23 r0 🟢).
- Logros secretos y más perks: [AD#1486](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/1486) (c21 r0 ⚪), [AD#386](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/386) (c16 r0 ⚪).
- Más capas tras el final: [PC#32](https://github.com/particle-clicker/particle-clicker/issues/32) (c1 r2 🟢).

**Lección:** dejar datos fáciles de ampliar y una meta después del final.

## Accesibilidad
- Texto alternativo: [SY#46](https://github.com/Pseudo-Corp/SynergismOfficial/issues/46) (c5 r0 🟢).
- Jugadores ciegos con lector de pantalla: [EV#63](https://github.com/pmotschmann/Evolve/issues/63) (c4 r0 ⚪), [TR#200](https://github.com/Trimps/Trimps.github.io/issues/200) (c3 r0 🟢), [TR#312](https://github.com/Trimps/Trimps.github.io/issues/312) (c3 r0 ⚪).
- Contraste insuficiente: [EV#1586](https://github.com/pmotschmann/Evolve/issues/1586) (c2 r0 🟢).

**Lección:** botones HTML reales, ARIA, contraste AA y nada solo por color.

## Rendimiento
- Fugas de memoria: [PC#42](https://github.com/particle-clicker/particle-clicker/issues/42) (c14 r0 ⚪).
- Tirones periódicos: [AD#3221](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/3221) (c8 r0 ⚪).
- CPU al 100 %: [SW#714](https://github.com/swarmsim/swarm/issues/714) (c1 r2 🟢), [SW#718](https://github.com/swarmsim/swarm/issues/718) (c6 r0 🟢); control de frecuencia de refresco [TR#136](https://github.com/Trimps/Trimps.github.io/issues/136) (c3 r0 🟢).

**Lección:** lógica separada del dibujado y probar sesiones de horas.

## Offline / inactividad
- Progreso offline que no coincide con el online: [AD#3499](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/3499) (c8 r0 ⚪), [SC#102](https://github.com/sparticle999/SpaceCompany/issues/102) (c8 r0 ⚪).
- No detecta la suspensión del PC: [EV#972](https://github.com/pmotschmann/Evolve/issues/972) (c8 r0 ⚪).
- Poder desactivarlo o pausar: [AD#824](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/824) (c3 r0 ⚪), [EV#149](https://github.com/pmotschmann/Evolve/issues/149) (c0 r1 ⚪).

**Lección:** un solo motor de simulación por marcas de tiempo, con resumen al volver.

## Comodidad visual / sonido
- Números que tiemblan: [SY#156](https://github.com/Pseudo-Corp/SynergismOfficial/issues/156) (c0 r6 🟢).
- Texto que salta y mueve el panel: [EV#1236](https://github.com/pmotschmann/Evolve/issues/1236) (c7 r0 ⚪), [AD#746](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/746) (c9 r0 ⚪).
- Apagar animaciones: [AD#2002](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/2002) (c5 r0 ⚪).
- Tema oscuro bien hecho: [SW#370](https://github.com/swarmsim/swarm/issues/370) (c3 r0 ⚪).

**Lección:** cifras tabulares, anchos fijos, opción de reducir movimiento. Casi no encontré peticiones de sonido.

## Notificaciones / confirmaciones
- Avisos que no se apagan: [AD#3115](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/3115) (c6 r0 ⚪).
- Confirmaciones que faltan o no aparecen: [AD#754](https://github.com/IvarK/AntimatterDimensionsSourceCode/issues/754) (c5 r0 ⚪), [KS#52](https://github.com/cameroncondry/cbc-kitten-scientists/issues/52) (c5 r0 ⚪).
- Confirmación ambigua que provoca pérdida: [L13#344](https://github.com/nroutasuo/level13/issues/344) (c1 r0 🟢).
- Silenciar avisos por tipo: [GO#82](https://github.com/Tendsty/gooboo/issues/82) (c0 r1 🟢).

**Lección:** avisos filtrables; confirmar solo lo irreversible, nombrando la consecuencia.

## Lo que me sorprendió
1. **Casi nadie reacciona:** el máximo visto fue [KS#195](https://github.com/cameroncondry/cbc-kitten-scientists/issues/195) (c8 r10 ⚪); el resto, 6 o menos. No hay un ranking de votos fiable.
2. Entre lo más votado están unos **números que tiemblan** ([SY#156](https://github.com/Pseudo-Corp/SynergismOfficial/issues/156) (c0 r6 🟢)).
3. Los hilos más comentados suelen ser cajones de feedback o ideas, no una sola demanda.
4. Offline y móvil salen menos de lo que esperaba, probablemente por el sesgo de la muestra, no porque importen poco.
5. La automatización es ambivalente: se pide más, y cuando falla en silencio enfada como cualquier bug grave.
