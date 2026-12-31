// Ida y vuelta: 300 vidas al azar con las funciones reales de meta. Tras CADA acción, guardar y leer da el mismo perfil.
import test from 'node:test';
import assert from 'node:assert/strict';
import datos from '../src/datos/index.js';
import * as T from '../src/meta/tarjetas.js';
import * as P from '../src/meta/progreso.js';
import * as B from '../src/meta/botin.js';
import * as Ru from '../src/meta/ruleta.js';
import * as Ma from '../src/meta/mascotas.js';
import * as Bz from '../src/meta/bazar.js';
import * as As from '../src/meta/aspectos.js';
import * as Mu from '../src/meta/museo.js';
import * as Lo from '../src/meta/logros.js';
import { serializa, deserializa } from '../src/meta/guardado.js';
import { creaAzar } from '../src/motor/azar.js';
import { PIEZAS, HUECOS } from '../src/datos/sistemas.js';

const VIDAS = 300, ACCIONES = 150;

test(`${VIDAS} vidas al azar: cada acción sobrevive a guardar y cargar`, () => {
  const usadas = new Set();
  for (let vida = 1; vida <= VIDAS; vida++) {
    const azar = creaAzar(vida * 7919), uno = (l) => l[Math.floor(azar() * l.length)], n = (m) => Math.floor(azar() * m);
    const p = P.nuevoPerfil(), rica = vida % 5 === 0;
    p.semilla = vida % 3 === 0 ? 2 ** 32 - 1 - vida : n(2 ** 32 - 1) + 1;
    if (rica) { p.gemas = p.ganado = uno([1e12, 2 ** 53, 1e200, 1.5e300]); p.chatarra = 1e15; p.fichas = 1e6; for (const m of datos.MUNDOS) p.minerales[m.mineral.id] = 1e18; }
    if (vida % 4 === 0) p.viajes = uno([50, 500, 1e6, 2 ** 40]);

    const viaje = () => {
      const m = uno(datos.MUNDOS), gano = azar() < 0.15;
      const misiones = datos.MISIONES.filter((x) => x.mundo === m.id);
      const estrellas = [0, 1, 2].filter(() => azar() < 0.3).map(() => [uno(misiones).id, n(3)]);
      const r = { mundo: m.id, prof: n(400), gemas: rica ? 1e17 : n(5e5), mineral: n(60), gano, guardianCaido: gano || azar() < 0.1,
        hallazgos: azar() < 0.2 ? [uno(m.hallazgos)] : [], huevos: azar() < 0.1 ? [uno(datos.ALIADOS).id] : [],
        cofres: Array.from({ length: n(4) }, () => uno(['madera', 'hierro', 'cristal', 'corazon'])), estrellas,
        cuenta: { topos: n(9), impulsos: n(9), cofres: n(3), gemas: n(500) }, dur: azar() * 90 };
      if (azar() < 0.1) { p.enCurso = r; return; }                       // viaje a medias, guardado así
      P.aplicaViaje(p, datos, p.enCurso || r);
    };
    const tienda = () => { const l = P.catalogo(p, datos).filter((a) => a.estado === 'comprable'); if (l.length) { const a = uno(l); P.comprar(p, datos, a.tipo, a.id); usadas.add('compra:' + a.tipo); } };
    const mia = () => uno(Object.keys(p.piezas)) || uno(PIEZAS).id;
    const carta = () => { const l = T.tarjetas(p).filter((t) => t.estado === 'comprable'); if (l.length && T.comprar(p, uno(l).id).ok) usadas.add('carta'); };
    const ponme = () => { if (T.ponerse(p, mia())?.ok) usadas.add('ponerse'); };
    const recupera = () => { if (p.enCurso && P.recuperaViaje(p, datos)) usadas.add('recupera'); };
    const acciones = [viaje, viaje, viaje, tienda, tienda, carta, carta, ponme, recupera,
      () => B.abrirCofre(p), () => B.abrirTodos(p), () => B.equipar(p, mia()), () => B.quitar(p, uno(HUECOS)), () => B.fundir(p, mia()), () => B.reciclar(p, mia()),
      () => B.reciclarRepetidas(p), () => B.marcar(p, mia()), () => B.porDefecto(p, uno(['preguntar', 'fundir', 'chatarra'])), () => B.fabricar(p, uno(PIEZAS).id), () => B.subir(p, mia()),
      () => B.fijarObjetivo(p, azar() < 0.2 ? null : uno(PIEZAS).id),
      () => Ru.comprarFicha(p), () => Ru.girar(p), () => Ru.elegirMineral(p, uno(Ru.opcionesMineral(p).map((x) => x.id ?? x))),
      () => Ma.elegir(p, uno(Ma.lista(p)).id), () => Ma.acariciar(p), () => Bz.comprar(p, uno(Bz.lista(p).articulos ?? Bz.lista(p))?.id),
      () => As.comprar(p, uno(As.lista(p)).id), () => As.elegir(p, uno(As.lista(p)).id), () => Mu.reclamar(p, uno(Mu.lista(p)).id), () => Lo.reclamar(p, uno(Lo.lista(p)).id),
      () => P.elegirPresion(p, n(6), uno(datos.MUNDOS).id),
      () => P.fijarMision(p, uno(datos.MISIONES).id), () => P.equipar(p, datos, uno(datos.ALIADOS).id), () => P.elegirPersonaje(p, uno(datos.PERSONAJES).id),
      () => { const d = uno(datos.PERSONAJES); if (p.personajes[d.id] && d.talentos?.length) P.elegirTalento(p, datos, d.id, uno(d.talentos).id); },
      () => { const d = uno(datos.ALIADOS); if (d.formas?.length) P.elegirForma(p, datos, d.id, uno(d.formas).id); },
      () => { p.mundo = uno(datos.MUNDOS).id; p.atajoActivo = azar() < 0.5; p.ajustes.mudo = azar() < 0.5; }];

    for (let i = 0; i < ACCIONES; i++) {
      const k = i < 6 ? 0 : n(acciones.length), r = acciones[k]();
      if (r?.ok) usadas.add(k);
      const texto = serializa(p), avisos = [], q = deserializa(texto, avisos);
      assert.ok(q && !avisos.length, `vida ${vida}, acción ${k}: ${avisos}`);
      assert.deepStrictEqual(q, p, `vida ${vida}, acción ${k}`);
    }
    P.configViaje(p, datos, { semilla: vida });
  }
  assert.ok(usadas.size > 25, 'pocas acciones con efecto: ' + usadas.size);
});
