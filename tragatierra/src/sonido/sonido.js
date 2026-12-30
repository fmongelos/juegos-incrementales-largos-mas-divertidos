// Sonido sintetizado y vibración. Solo escucha el bus. Arranca tras el primer toque.
export function creaSonido() {
  let ac = null, salida = null, ruido = null, tCrunch = 0, mudo = false;
  const ahora = () => performance.now() / 1000;
  function audio() {
    if (ac || mudo) { if (ac?.state === 'suspended' && !mudo) ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); salida = ac.createGain(); salida.gain.value = 0.5; salida.connect(ac.destination);
    ruido = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
    const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tono(f, dur, tipo = 'sine', vol = 0.18, f2 = 0, en = 0) {
    if (!ac || mudo) return;
    const t = ac.currentTime + en, o = ac.createOscillator(), v = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(v).connect(salida); o.start(t); o.stop(t + dur);
  }
  function soplo(dur, freq, vol, tipo = 'bandpass') {
    if (!ac || mudo) return;
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = ruido; f.type = tipo; f.frequency.value = freq;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(v).connect(salida); s.start(t, Math.random() * 0.2, dur);
  }
  const vibra = (p) => { try { if (!mudo && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); } catch { /* sin vibración */ } };
  const escala = (notas, dur, tipo, vol, paso) => notas.forEach((f, i) => tono(f, dur, tipo, vol, 0, i * paso));
  const SONIDOS = {
    luz: () => tono(330, 0.3, 'sine', 0.22, 990),
    raro: () => escala([700, 900, 1400], 0.2, 'triangle', 0.14, 0.08),
    canon: () => { soplo(0.9, 200, 0.7, 'lowpass'); tono(90, 0.9, 'sawtooth', 0.2, 500); },
    mineral: () => { tono(880, 0.12, 'square', 0.07); tono(1320, 0.18, 'triangle', 0.1, 0, 0.06); },
    raiz: () => { tono(160, 0.28, 'sawtooth', 0.14, 720); soplo(0.1, 1200, 0.2); },
    topo: () => escala([500, 750, 1000], 0.14, 'square', 0.09, 0.06),
    roba: () => tono(500, 0.12, 'square', 0.06, 200),
    guardian: () => { soplo(0.4, 300, 0.6, 'lowpass'); tono(220, 0.4, 'square', 0.14, 60); },
    habilidad: () => escala([392, 587, 880], 0.18, 'square', 0.1, 0.05),
    estrella: () => escala([784, 988, 1175, 1568], 0.25, 'triangle', 0.13, 0.08),
    fin: () => { tono(523, 0.2, 'triangle', 0.15); tono(880, 0.4, 'triangle', 0.15, 0, 0.14); },
    compra: () => { tono(600, 0.12, 'square', 0.1, 1200); tono(900, 0.2, 'triangle', 0.14, 1800, 0.08); vibra(30); },
    no: () => tono(170, 0.14, 'square', 0.08),
  };
  return {
    audio, tono, soplo, vibra,
    toca: (n) => SONIDOS[n]?.(),
    set mudo(v) { mudo = v; if (v) ac?.suspend(); else audio(); },
    get mudo() { return mudo; },
    pausa(si) { if (si) ac?.suspend(); else if (!mudo) ac?.resume(); },
    conecta(bus) {
      bus.on('sonido', (n) => SONIDOS[n]?.());
      bus.on('gema', (x, y, gorda, combo) => {
        const t = ahora(); if (t - tCrunch <= 0.045) return;
        const nota = 440 * 2 ** ((Math.min(combo, 24) % 25) / 12);
        tono(nota, 0.14, 'triangle', 0.13); tono(nota * 2, 0.09, 'sine', 0.06, 0, 0.03); tCrunch = t;
      });
      bus.on('crunch', (blanda) => { const t = ahora(); if (t - tCrunch <= 0.07) return; soplo(0.09, blanda ? 500 + Math.random() * 400 : 1500 + Math.random() * 1100, blanda ? 0.16 : 0.3); tCrunch = t; });
      bus.on('frenesi', () => { escala([523, 659, 784, 1047], 0.22, 'square', 0.1, 0.07); vibra([30, 40, 60]); });
      bus.on('estrato', () => escala([392, 523, 784], 0.35, 'triangle', 0.14, 0.1));
      bus.on('corazon', () => escala([523, 659, 784, 1047, 1319, 1568], 0.6, 'triangle', 0.15, 0.12));
      bus.on('explota', () => { soplo(0.45, 320, 0.6, 'lowpass'); tono(120, 0.35, 'sine', 0.35, 40); vibra(40); });
      bus.on('roca_choca', () => soplo(0.2, 900, 0.5));
      bus.on('roca_para', () => soplo(0.12, 250, 0.3, 'lowpass'));
      bus.on('vibra', vibra);
    },
  };
}
