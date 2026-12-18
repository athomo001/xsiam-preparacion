// Autor: Athan Espinoza — XSIAM Analyst Lab (https://github.com/athomo001/xsiam-preparacion)
/**
 * Sonido de fondo para concentrarse (ruido rosa, marrón o blanco) y campanita de atención.
 * Se genera en el navegador: sin archivos ni internet.
 */
window.FocusSound = (function () {
  'use strict';
  let ctx = null, gain = null, src = null, type = 'off', volume = 0.3, on = false;
  const buffers = {};

  function context() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!ctx && AC) { ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // Muestras de ruido en bucle: el final se funde con el principio para que no se oiga el corte
  function samples(kind, rate, seconds = 12) {
    const n = rate * seconds, fade = rate, raw = new Float32Array(n + fade);
    let a = 0, b = 0, c = 0, brown = 0;
    for (let i = 0; i < raw.length; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'pink') { a = 0.99765 * a + w * 0.099046; b = 0.963 * b + w * 0.2965164; c = 0.57 * c + w * 1.0526913; raw[i] = a + b + c + w * 0.1848; } // filtro de Paul Kellet
      else if (kind === 'brown') { brown = 0.998 * brown + w * 0.02; raw[i] = brown; }
      else raw[i] = w;
    }
    const out = raw.slice(0, n);
    for (let i = 0; i < fade; i++) { const t = i / fade; out[i] = raw[i] * Math.sqrt(t) + raw[n + i] * Math.sqrt(1 - t); }
    // Mismo volumen medio para los tres
    const rms = Math.sqrt(out.reduce((s, x) => s + x * x, 0) / n);
    for (let i = 0; i < n; i++) out[i] = Math.max(-1, Math.min(1, out[i] * 0.16 / rms));
    return out;
  }

  function apply() {
    const want = on && type !== 'off';
    if (!want && !src) return;
    if (!context()) return;
    if (want && (!src || src.kind !== type)) {
      if (src) src.stop();
      if (!buffers[type]) { const d = samples(type, ctx.sampleRate); buffers[type] = ctx.createBuffer(1, d.length, ctx.sampleRate); buffers[type].copyToChannel(d, 0); }
      src = ctx.createBufferSource();
      src.kind = type; src.buffer = buffers[type]; src.loop = true;
      src.connect(gain); src.start();
    }
    gain.gain.setTargetAtTime(want ? volume * volume : 0, ctx.currentTime, 0.4); // entra y sale suave
  }

  return {
    samples,
    set(kind, vol) { type = kind; volume = vol; apply(); },
    play(value) { if (on !== value) { on = value; apply(); } },
    playing: () => on && type !== 'off',
    bell() {
      if (!context()) return;
      [660, 880].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.18;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 1);
      });
    },
    unlock: context, // los navegadores solo permiten sonido después de un clic
  };
})();
