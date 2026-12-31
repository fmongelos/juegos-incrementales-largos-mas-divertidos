# Entrega 1: reparto y contrato entre constructores

Cada uno escribe solo en sus archivos. Si necesita algo de otro, se lo pide por mensaje o usa el contrato de abajo; nunca lo parchea.

| Rol | Archivos |
| --- | --- |
| **Contenido** | `src/datos/{mundos,misiones,personajes,aliados,mutaciones,arbol,sellos,textos}*`, `src/motor/*` (dueño del motor), `tools/{bot,economia}.mjs`, sus pruebas |
| **Sistemas** | `src/datos/{conjuntos,piezas,cofres,mascotas,ruleta,bazar,aspectos,museo,logros}.js`, `src/meta/*`, `tools/botin.mjs`, sus pruebas |
| **Pantallas** | `src/ui/*`, `src/dibujo/*`, `src/main.js`, `src/sonido/*`, `index.html`, `tools/movil.mjs` |
| **Arte** | `src/arte/*`, galería |

`src/datos/index.js` lo edita Contenido; Sistemas exporta desde `src/datos/sistemas.js`, que Contenido importa y reexporta.

## Contrato de `src/meta/` para las pantallas
Todas las acciones devuelven `{ok, motivo?, ...resultado}`, nunca lanzan, y guardan. `motivo` es una frase lista para mostrar. Las consultas no cambian nada.

| Módulo | Consultas | Acciones |
| --- | --- | --- |
| `progreso.js` | lo actual; `puestos(p)` -> `[{id, abierto, falta, avance 0..1, aviso}]` | lo actual |
| `botin.js` | `cofresPendientes(p)`, `piezas(p)`, `conjuntos(p)` -> `[{id, rareza, tengo, de:4, bono, activo, donde}]`, `probabilidades(cofre)`, `garantias(p)`, `costeFabricar(p,id)`, `costeSubir(p,id)`, `bonosPermanentes(p)` | `abrirCofre(p)`, `abrirTodos(p)`, `equipar(p,id)`, `quitar(p,hueco)`, `fundir(p,uid)`, `reciclar(p,uid)`, `reciclarRepetidas(p)`, `marcar(p,uid)`, `fabricar(p,id)`, `subir(p,id)` |
| `ruleta.js` | `tabla(p)`, `contador(p)`, `precioFicha(p)` | `comprarFicha(p)`, `girar(p)` -> `{sector, premio}` (decidido y guardado antes de animar) |
| `mascotas.js`, `bazar.js`, `aspectos.js`, `museo.js`, `logros.js` | `lista(p)` | `elegir` / `comprar` / `reclamar` |

## Contenido de la entrega 1
Mundos 1-3 completos con guardián; Mordi, Bolo, Hilda y Zumbo; 6 aliados con sus formas; 20 mutaciones y 6 evoluciones (2 secretas); 12 conjuntos (48 piezas); 4 cofres; 4 mascotas; ruleta; bazar; 6 aspectos; museo de 3 mundos; 15 logros; misiones de los 3 mundos (4 de historia, 8 secundarias y 2 de maestría en cada uno); retos voluntarios; Presión 1-5. Los mundos 4-8 y el universo sin fin se ven en el mapa como lo que viene.

## Avisos de dirección tras ver lo construido
- La ficha parece de póquer y la ruleta tiene bombillas de tragaperras: cambiar a feria de madriguera. Los sectores miden lo que su probabilidad real.
- El tendero del bazar dice «Hoy aquí, mañana no»: contradice que nada se pierde. Cambiar la frase.
- La interfaz provisional es texto en cajas: se sustituye entera con las superficies, tenderos e iconos del arte.
- Demasiada roca marrón igual en el Mundo 1: el terreno nuevo del arte sustituye a las celdas cuadradas.

## Avisos de Contenido (motor y datos de los mundos 2 y 3)

### Para Pantallas
- **Eventos nuevos del bus:** `cofre_aparece(tipo,x,y,guardado)`, `cofre(tipo,x,y)`, `resuena(c,r,n)`, `acorde(n)`, `miel(c,r)`, `cera_cierra(c,r)`, `rebote(x,y)`, `se_rompe(c,r,id)`, `olfa(c,r)`, `red(x,y)`, `enjambre(obreras)`.
- **Celdas nuevas** (mismos ids que `arte.pintaCelda`): `cristal_r|v|a`, `cristal_negro`, `estalactita`, `miel`, `cera`, `cofre_*`. **Enemigos:** `esquirla`, `abeja` (`e.pegada > 0` = atrapada). **Guardianes:** dibujar por `mundo.id`; puntos de vida con `e.vida` y `e.vidaMax` (ya no siempre 3); Reina pegada: `e.pegada > 0`.
- Lo que cae (`V.fis.rocas`, temblores) trae `q.id`: `roca` o `estalactita`.
- Al guardián se le puede retar siempre. `V.fuerza = {pide, llevas, verde}` (y `mundo.recomienda`): mostrar «fuerza recomendada» en mapa/preparar; evento `guardian_llega(pide, llevas)`.
- La energía de `J.e` son unidades: los segundos reales son `J.e / (estrato.gasto * st.gastoMult)` (ya corregido en `ui/hud.js`). En `render.js` corregí `vidaMax: e.vidaMax`.
- Eventos `elite(e)` (`e.elite`: dibujarlo dorado), `arpegio(n)`, `subidon(n)`.
- El enjambre de Zumbo está en `yo.obreras` del personaje (se entrega en el evento). `V.mascota` es el id de la mascota.
- El resumen trae `jornal` (mineral por jugar), `desenterrado` y `mineral` (el total abonado), `presion`, `cofres`.
- `guardian.pista(V.ctx, guardian)` devuelve a dónde ir: sirve para una flecha de ayuda.

### Para Sistemas (peticiones; no he tocado `meta/`)
1. `configViaje`: pasar `presion: p.presion?.[mundo.id] || 0` (1-5, solo con `rm.corazon`) y una acción para elegirla.
2. Una acción para activar y quitar retos en `p.sellos` (`datos.SELLOS`, ya en `sellos.js`).
3. `cumple()` de atajos: usar el récord **del mundo del atajo**, no el del Huerto.
4. Nombre del mineral en la tienda: cada mundo tiene `mundo.mineral` (`ambar`, `prisma`, `jalea`).
- Ya hecho en datos: `FUENTES_BONOS` = las vuestras más `datos/veterania.js` (bono `oficio`, en `motor/bonos.js`).

## Sistemas → Contenido y Pantallas (decisiones v2.0, puntos 6 y 7)
- **Contenido:** los premios de conjunto usan `ctx.mineral(1, x, y, 'conjunto')` (fuente sin tope en `TOPE_MINERAL`; el tope lo pone el conjunto), `J.escudo`, `V.cofres.push('madera')` y `alEstrato(ctx, yo, e)`. Mantenedlos.
- **Contenido:** la Presión solo paga su mineral extra con `r.gano`; hoy lo recorta `meta` (deja `jornal + desenterrado`). Si cambia el cálculo en `viaje.js`, avisad. Los retos ya no pagan gemas (`configViaje` los pasa con `premio: 0`); pagan `PAGA_RETO` (`datos/cofres.js`) o `sello.paga` si lo ponéis.
- **Pantallas:** en Preparar usar `retos(p, datos)` → `{paga}` (hoy `ui/previo.js` enseña `premio` en %). En el resultado: `informe.retoMineral`, `informe.retoFichas`; lo abonado es `informe.mineral`, no `r.mineral`.

## v2.0: lo que Pantallas tiene que dibujar (Contenido)
- **Fragua de gemas** (en el Taller), en `meta/progreso.js`: `fragua(p, datos)` -> `[{id, nombre, tipo:'mineral'|'maestria', da, veces, coste, abierto, alcanza}]`; `forjar(p, datos, id)` -> `{ok, motivo?, coste, da}`. `maestria` da fichas.
- **Viaje que no cuenta:** `informe.noCuenta` (salió antes de 30 s): decir «se cobra lo comido y medio mineral; no cuenta como viaje». El diálogo de salir debe avisarlo.
- **Mineral del mundo anterior:** `informe.antiguo = {id, n}`.
- **Día especial:** `cfg.evento = {id, nombre, desc}` (ya se rotula al arrancar; se puede mostrar en preparar con `eventoDe(p, datos)`).
- **Aliados:** `def.hitos = [{nivel, desc}]` para enseñar qué gana a nivel 3 y 7.

## Sistemas → Contenido: Panal con perfiles reales
- **Los 7 m del perfil pelado no son un muro para nadie:** con 38 de energía y gasto x6 en «Cera tierna» el viaje dura 6-7 s (0 golpes: se acaba la energía). Al Panal solo se llega con el corazón de las Grutas; los perfiles de `tools/economia.mjs` (bot normal, 3 semillas) entran en el viaje 76-78 y bajan de media 202 m, y al acabarlo 466 m. Nada que arreglar, salvo que se abra un Panal de prueba sin mejoras.
- Al llegar, el guardián no cae nunca (0 %) y al acabar el Panal cae en 1 de cada 5 viajes. Los conjuntos casi no cambian la profundidad.
- Corona «Mandíbula real» mordía alrededor y rompía miel (−22 % de gemas al llegar); ahora solo coge la gema de al lado.
- `src/datos/conjuntos-mundos4-8.js`: diseño de los conjuntos 13-30, sin importar todavía.

## Arte → Pantallas: fondos en calma para menús
WebP de 720x1280 (9-12 KB), ya en `img/lista.json`, con el mismo encuadre que la pintura original (las `ZONAS` de `escenas.js` siguen valiendo). Oscuros, apagados y con el centro liso: texto crema a más de 8:1.

| Id (archivo `img/<id>.webp`) | Pantalla |
| --- | --- |
| `calma_madriguera` | Madriguera |
| `calma_plaza` | Plaza |
| `calma_cueva` | Resultado y genéricas |
| `calma_mapa` | Planetas |
| `calma_armeria` | Armería |
| `calma_nidal` | Equipo / Nidal |
| `calma_museo` | Museo |
| `calma_tablon` | Misiones |

Uso: CSS `url(../../img/calma_tablon.webp) center/cover` (sin más degradado encima) o `dibujaImagen(g,'calma_plaza',…)`. Los puestos de la Plaza y la ruleta no van pintados en el fondo.

## Sistemas: colección repartida (diseño v3.0)
- **Polvo estelar: `p.estelar`** (entero). Contenido lo gasta en la Constelación. No usar `polvo`: es el mineral de la Luna.
- Con la colección templada, `abrirCofre` devuelve por pieza `accion` y `premio` = `{tipo:'estelar'|'mineral'|'aspecto', cantidad?, id?, nombre?}`; el cofre trae además `estelar`. El mineral queda en `p.ruleta.mineral` para `ruleta.elegirMineral`. Pantallas debe enseñarlo.
- `botin.mejorPara(p, hueco)` → `{id, nombre, porque (≤5 palabras), puesta}` o null. `botin.recomendado(p)` → `{puesto, accion:'abrir'|'equipar'|'fundir'|'girar'|'fabricar'|'subir'|'comprar', id, texto}` o null.
- Ritmo: ~1 pieza nueva cada 3 viajes; sin ella en 5, el siguiente cofre la trae. Primer cofre (viaje 2 como tarde): `madriguero-dientes` (boca más ancha), para enseñar a equipar. Encargos: viajes 5, 9, 13…
- Fabricar pide 2 piezas del conjunto; la 4.ª no se fabrica. Granjero y Despensa son ahora de las Grutas.
- **Cofre o caja se decide antes de salir** (`configViaje().caja`, `progreso.esViajeDeCaja(p)`): hasta 24 piezas, tras un viaje con cofre de madera o hierro, los 3 siguientes ponen en su lugar `caja_madera` (10) / `caja_hierro` (30 de chatarra), también en la cámara del Huerto. Todo lo que parece cofre abre como cofre. No hay desguace.
  - Motor: la caja se abre en el sitio, suma `resumen().chatarra` y emite `bus 'caja' (n, x, y)`; `informe.chatarra` la recoge. No cuenta para «abre cofres».
  - Pantallas: estallido corto al oír `caja`, y «+N chatarra» en el resultado si hay `informe.chatarra`.
  - **Arte: falta el dibujo «caja de chatarra»** (cajón de listones abierto con tuercas y muelles; sin tapa abombada, candado ni brillo dorado, para que no se confunda con un cofre), dos variantes: madera y hierro. Ahora hay un provisional en `motor/celdas.js` (`pintaCaja`).
- Las repetidas se funden solas por defecto; si aún no suben, `o.progreso = {tienes, piden}` («1 de 2»).

## Arte → Pantallas: barra del guardián y botón de habilidad (`src/arte/marcador.js`)
- `barraGuardian(g, w, h, {nombre, vida, vidaMax, golpe})`: en un canvas fijo bajo el HUD (≈300×44) en lugar de los iconos de `.jefe`. El guardián ya no lleva corazones encima.
- `botonHabilidad(g, tam, {id, carga, t})`: canvas de 88×88 que llena `.habilidad` (sin fondo, borde ni `<i>` propios); repintar al cambiar `carga`, y cada cuadro si está llena.
- Lienzos a `tam × devicePixelRatio` y `g.scale` antes de llamar.

## Arte → usuario: piezas sueltas que pedir a Gemini
Cada pieza, aparte y entera (también lo que hoy tapa otra), mismo trazo y color que la lámina, fondo blanco liso, sin sombra en el suelo. «Lado» = visto de costado mirando a la derecha.

| Personaje | Piezas |
| --- | --- |
| Mordi | cabeza sin boca ni ojos; boca abierta; par de ojos; un anillo del cuerpo con sus dos patitas |
| Bolo (lado) | cabeza sin cuerno; cuerno; caparazón con vientre; brazo; antebrazo con garra; muslo; pierna con pie |
| Hilda (desde arriba) | cabeza; cuerpo (tórax y abdomen) sin patas; las 4 patas de un lado, separadas y rectas |
| Zumbo | cabeza con antenas; abdomen; 2 alas; brazo con mano; pata trasera |
| Perla | cabeza con branquias; cuerpo; cola; brazo; pata trasera |
| Brasa (lado) | cabeza; cuerpo; cola con llama; pata delantera; pata trasera |
| Tictac | caja con ojo y llave; brazo con pinza; pierna con pie |
| Nox | cabeza con antenas; cuerpo con bracitos; ala superior e inferior juntas (una); pata |
