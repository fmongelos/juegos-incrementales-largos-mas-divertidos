// Sonido y música sintetizados, y vibración. Arranca tras el primer toque.
// Música: bucle de 4 compases por mundo (bajo, acorde suave, melodía pentatónica y percusión).
const TEMAS = {
  casa:    { bpm: 84,  tono: 220,    esc: [0, 2, 4, 7, 9],  acordes: [0, -3, 5, 7],  voz: 'triangle', bajo: 'sine', golpe: 0 },
  huerto:  { bpm: 104, tono: 261.6,  esc: [0, 2, 4, 7, 9],  acordes: [0, 5, -3, 7],  voz: 'triangle', bajo: 'triangle', golpe: 1 },
  cristal: { bpm: 92,  tono: 293.7,  esc: [0, 2, 3, 7, 10], acordes: [0, -2, -4, 3], voz: 'sine',     bajo: 'sine', golpe: 0 },
  panal:   { bpm: 116, tono: 246.9,  esc: [0, 3, 5, 7, 10], acordes: [0, 5, 3, 7],   voz: 'square',   bajo: 'triangle', golpe: 2 },
  mar:     { bpm: 76,  tono: 196,    esc: [0, 2, 4, 6, 9],  acordes: [0, 2, -3, -5], voz: 'sine',     bajo: 'sine', golpe: 0 },
  fragua:  { bpm: 126, tono: 164.8,  esc: [0, 1, 5, 7, 8],  acordes: [0, 1, -2, 0],  voz: 'sawtooth', bajo: 'square', golpe: 2 },
  reloj:   { bpm: 120, tono: 220,    esc: [0, 3, 5, 7, 8],  acordes: [0, 3, -4, -2], voz: 'square',   bajo: 'triangle', golpe: 1 },
  luna:    { bpm: 68,  tono: 233,    esc: [0, 4, 7, 11, 14], acordes: [0, -5, 4, -1], voz: 'sine',    bajo: 'sine', golpe: 0 },
  bostezo: { bpm: 72,  tono: 146.8,  esc: [0, 1, 3, 7, 8],  acordes: [0, -1, -5, 1], voz: 'triangle', bajo: 'sine', golpe: 0 },
};
// melodía fija (grados de la escala; -1 = silencio), 2 compases en corcheas
const FRASE = [0, -1, 2, 3, -1, 4, 3, -1, 2, -1, 0, 1, -1, 2, -1, -1];
// segunda frase: la música no se repite cada cuatro compases
const FRASE2 = [4, -1, 3, 2, -1, 0, -1, 1, 2, -1, 4, 3, -1, -1, 0, -1];
export function creaSonido() {
  let ac = null, salida = null, musica = null, ruido = null, tCrunch = 0, mudo = false, sinVibrar = false, tGema = 0, limite = null;
  let tema = 'casa', reloj = null, sig = 0, paso = 0;
  const vol = { efectos: 0.8, musica: 0.6 };
  const ahora = () => performance.now() / 1000;
  function audio() {
    if (ac || mudo) { if (ac?.state === 'suspended' && !mudo) ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A();
    // un limitador a la salida: muchas notas a la vez no saturan
    limite = ac.createDynamicsCompressor(); limite.threshold.value = -14; limite.ratio.value = 12; limite.connect(ac.destination);
    salida = ac.createGain(); salida.gain.value = 0.6 * vol.efectos; salida.connect(limite);
    musica = ac.createGain(); musica.gain.value = 0.5 * vol.musica; musica.connect(limite);
    reloj = setInterval(compas, 120);
    ruido = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
    const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function nota(f, t, dur, tipo, v) {
    const o = ac.createOscillator(), a = ac.createGain();
    o.type = tipo; o.frequency.value = f;
    a.gain.setValueAtTime(0.001, t); a.gain.linearRampToValueAtTime(v, t + 0.02); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(a).connect(musica); o.start(t); o.stop(t + dur + 0.02);
  }
  function compas() {
    if (!ac || mudo || vol.musica <= 0 || ac.state !== 'running') return;
    const T = TEMAS[tema] || TEMAS.huerto, corchea = 30 / T.bpm;
    if (sig < ac.currentTime) sig = ac.currentTime + 0.05;
    while (sig < ac.currentTime + 0.35) {
      const i = paso % 32, raiz = T.acordes[(i / 8) | 0], f = (semis) => T.tono * 2 ** (semis / 12);
      if (i % 4 === 0) nota(f(raiz - 24), sig, corchea * 3, T.bajo, T.bajo === 'square' ? 0.05 : 0.16);
      if (i % 8 === 0) for (const g of [0, 7, T.esc[1] === 3 || T.esc[1] === 1 ? 15 : 16]) nota(f(raiz - 12 + g), sig, corchea * 7.5, 'sine', 0.035);
      const n = (paso % 64 < 32 ? FRASE : FRASE2)[(i + (i >= 16 ? 2 : 0)) % 16];
      if (n >= 0 && !(i >= 24 && i % 2)) nota(f(raiz + T.esc[n % T.esc.length]), sig, corchea * 1.6, T.voz, T.voz === 'sine' || T.voz === 'triangle' ? 0.085 : 0.03);
      if (T.golpe && (i % 4 === 2 || (T.golpe === 2 && i % 2))) nota(f(36), sig, 0.035, 'square', 0.012);
      paso++; sig += corchea;
    }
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
  const vibra = (p) => { try { if (!mudo && !sinVibrar && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); } catch { /* sin vibración */ } };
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
    cofre: () => { soplo(0.25, 500, 0.4, 'lowpass'); escala([392, 494, 587, 784, 988], 0.3, 'triangle', 0.13, 0.11); },
    clic: () => tono(900, 0.04, 'triangle', 0.08),
    tic: () => tono(1500, 0.03, 'square', 0.05),
    premio: () => { escala([659, 830, 988, 1319], 0.4, 'triangle', 0.15, 0.09); vibra([20, 40, 60]); },
    abre: () => tono(440, 0.12, 'sine', 0.1, 660),
    compra: () => { tono(600, 0.12, 'square', 0.1, 1200); tono(900, 0.2, 'triangle', 0.14, 1800, 0.08); vibra(30); },
    no: () => tono(170, 0.14, 'square', 0.08),
    golpe: () => { soplo(0.18, 700, 0.55, 'lowpass'); tono(200, 0.22, 'sawtooth', 0.22, 60); },
    poca: () => { tono(660, 0.14, 'square', 0.1); tono(440, 0.2, 'square', 0.1, 0, 0.16); },
    huevo: () => escala([520, 780, 1040], 0.16, 'sine', 0.18, 0.07),
    mutacion: () => { tono(200, 0.5, 'triangle', 0.14, 900); escala([523, 659, 880], 0.3, 'sine', 0.12, 0.09); },
    jefeCae: () => { soplo(0.8, 240, 0.7, 'lowpass'); tono(300, 0.7, 'sawtooth', 0.16, 40); escala([392, 523, 659, 784], 0.45, 'triangle', 0.16, 0.14); },
  };
  return {
    audio, tono, soplo, vibra,
    toca: (n) => SONIDOS[n]?.(),
    set sinVibrar(v) { sinVibrar = v; },
    set mudo(v) { mudo = v; if (v) ac?.suspend(); else audio(); },
    get mudo() { return mudo; },
    musica(id) { if (id !== tema) { tema = TEMAS[id] ? id : 'huerto'; paso = 0; } },
    volumen(efectos, deMusica) {
      vol.efectos = efectos; vol.musica = deMusica;
      if (ac) { salida.gain.value = 0.6 * efectos; musica.gain.value = 0.5 * deMusica; }
    },
    pausa(si) { if (si) ac?.suspend(); else if (!mudo) ac?.resume(); },
    conecta(bus) {
      bus.on('sonido', (n) => SONIDOS[n]?.());
      bus.on('gema', (x, y, gorda, combo) => {
        const t = ahora(); if (t - tGema <= 0.075) return; tGema = t;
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
      bus.on('golpe', () => SONIDOS.golpe());
      bus.on('huevo', () => SONIDOS.huevo());
      bus.on('mutacion', () => SONIDOS.mutacion());
      bus.on('guardian_cae', () => { SONIDOS.jefeCae(); vibra([60, 40, 120]); });
    },
  };
}
