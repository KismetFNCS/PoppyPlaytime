// THE TITLE SONG is the player's own recording, "It's Playwright" (assets/music/its_playwright.mp3, baked into
// 48_playwright_data.js by tools/ost/bake_song.mjs); MenuTheme below plays it. The piece written out in this file is only
// what plays if that recording cannot be decoded.
// "It's Playwright" - the written-out title theme of Posie Playwright, Chapter 6: "A Better Place".
// 83 bpm, 4/4, C# minor. A detuned upright piano arpeggio (the hook), a distant alto sax counter-melody,
// low analog synth plucks, a faint choir pad, all played back off a worn 78 through a gramophone horn:
// tape saturation, wow and flutter, vinyl crackle. Instrumental, built entirely in WebAudio. (No tape dropouts:
// on a phone or a Chromebook they sounded like the game's audio cutting out.)
// schedulePlaywright(ctx) schedules the whole piece into an OfflineAudioContext and returns its length in seconds.
// LENGTH_PLAYWRIGHT is the buffer length to allocate; tapeStopPlaywright(buffer, t) adds the turntable stop.
const PW = { BPM: 83, BARS: 40, START: 1.8 };
PW.BEAT = 60 / PW.BPM; PW.BAR = PW.BEAT * 4;
const LENGTH_PLAYWRIGHT = PW.START + PW.BARS * PW.BAR + 5.5;

function schedulePlaywright(ctx) {
  const sr = ctx.sampleRate, mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  let seed = 1105; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const hash = n => { let h = (n * 2654435761) >>> 0; h ^= h >>> 13; return (h % 1000) / 1000; };
  const T = (bar, beat) => PW.START + bar * PW.BAR + (beat || 0) * PW.BEAT;
  const END = T(PW.BARS);

  // ---------- master: mix -> tape saturation -> wow & flutter -> gramophone horn EQ -> squashed compressor ----------
  const mix = ctx.createGain(); mix.gain.value = 0.9;
  const sat = ctx.createWaveShaper(); sat.oversample = '4x';
  { const c = new Float32Array(2048); for (let i = 0; i < c.length; i++) { const x = i / 1023.5 - 1; c[i] = Math.tanh(2.4 * x + 0.12 * x * x) / Math.tanh(2.4); } sat.curve = c; }
  const wow = ctx.createDelay(0.2); wow.delayTime.value = 0.04;
  const lfo = (f, depth, type) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.value = depth; o.connect(g); o.start(0); o.stop(LENGTH_PLAYWRIGHT); return g; };
  lfo(0.43, 0.0032).connect(wow.delayTime);             // wow: a slow warble, about +-18 cents
  lfo(0.555, 0.0011).connect(wow.delayTime);            // the record turning at 33 1/3, a little off-centre
  lfo(7.3, 0.00011).connect(wow.delayTime);             // flutter
  { // slow random tape drift
    const n = Math.ceil(LENGTH_PLAYWRIGHT * 50), b = ctx.createBuffer(1, Math.ceil(LENGTH_PLAYWRIGHT * sr), sr), d = b.getChannelData(0);
    let v = 0, tv = 0; const pts = []; for (let i = 0; i <= n; i++) { if (i % 60 === 0) tv = rnd() * 2 - 1; v += (tv - v) * 0.04; pts.push(v); }
    for (let i = 0; i < d.length; i++) { const p = i / sr * 50, k = p | 0, f = p - k; d[i] = pts[k] + (pts[Math.min(k + 1, n)] - pts[k]) * f; }
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = 0.0016; s.connect(g); g.connect(wow.delayTime); s.start(0);
  }
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.Q.value = 0.8;
  const lp1 = ctx.createBiquadFilter(); lp1.type = 'lowpass'; lp1.Q.value = 0.9;
  const lp2 = ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.Q.value = 0.6;
  const horn = ctx.createBiquadFilter(); horn.type = 'peaking'; horn.frequency.value = 1350; horn.Q.value = 1.1; horn.gain.value = 5;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -22; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = 0.01; comp.release.value = 0.25;
  const out = ctx.createGain(); out.gain.value = 1.0;
  mix.connect(sat); sat.connect(wow); wow.connect(hp); hp.connect(lp1); lp1.connect(lp2); lp2.connect(horn); horn.connect(comp); comp.connect(out); const fin = ctx.createGain(); fin.gain.value = 0.62; out.connect(fin); fin.connect(ctx.destination);
  // the horn: a narrow 1920s gramophone for the intro and outro, opening up when the band comes in
  const gram = (t, h, l, dur) => { for (const [p, v] of [[hp.frequency, h], [lp1.frequency, l], [lp2.frequency, l * 1.4]]) { p.setTargetAtTime(v, t, dur / 3); } };
  for (const [p, v] of [[hp.frequency, 380], [lp1.frequency, 2600], [lp2.frequency, 3600]]) p.setValueAtTime(v, 0);
  gram(T(4) - 0.6, 75, 6200, 2.2);
  gram(T(20), 110, 4200, 3);         // the bridge closes in
  gram(T(28) - 0.4, 70, 6600, 1.5);
  gram(T(36), 420, 2300, 2.5);       // and the record shrinks back into the horn
  // (the random draws the old tape dropouts took, kept so the rest of the seeded score stays the same)
  for (let k = 0; k < 9; k++) { rnd(); rnd(); rnd(); }

  // ---------- room: a long dark hall, plus a dotted-eighth tape echo ----------
  const verb = ctx.createConvolver(); {
    const len = Math.floor(sr * 4.2), ir = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lpv = 0; for (let i = 0; i < len; i++) { const k = i / len; lpv += ((rnd() * 2 - 1) - lpv) * (0.55 - 0.45 * k); d[i] = lpv * Math.pow(1 - k, 2.2) * Math.min(1, i / (sr * 0.03)); } }
    verb.buffer = ir;
  }
  const verbIn = ctx.createGain(); verbIn.gain.value = 0.9; const verbOut = ctx.createGain(); verbOut.gain.value = 0.55;
  const verbLP = ctx.createBiquadFilter(); verbLP.type = 'lowpass'; verbLP.frequency.value = 3000;
  const pre = ctx.createDelay(0.2); pre.delayTime.value = 0.045;
  verbIn.connect(pre); pre.connect(verb); verb.connect(verbLP); verbLP.connect(verbOut); verbOut.connect(mix);
  const echoIn = ctx.createGain(), echo = ctx.createDelay(1.5), efb = ctx.createGain(), elp = ctx.createBiquadFilter(), eout = ctx.createGain();
  echo.delayTime.value = PW.BEAT * 0.75; efb.gain.value = 0.38; elp.type = 'lowpass'; elp.frequency.value = 1800; eout.gain.value = 0.5;
  echoIn.connect(echo); echo.connect(elp); elp.connect(efb); efb.connect(echo); elp.connect(eout); eout.connect(mix); eout.connect(verbIn);

  const chan = (gain, pan, wet) => { const g = ctx.createGain(), p = ctx.createStereoPanner(); g.gain.value = gain; p.pan.value = pan; g.connect(p); p.connect(mix); if (wet) { const s = ctx.createGain(); s.gain.value = wet; g.connect(s); s.connect(verbIn); } return g; };
  const pianoBus = chan(0.9, -0.12, 0.45), saxBus = chan(0.32, 0.38, 1.1), pluckBus = chan(0.75, 0.05, 0.25), choirBus = chan(0.5, 0, 1.3), lowBus = chan(0.8, 0, 0.1);
  const pluckEcho = ctx.createGain(); pluckEcho.gain.value = 0.6; pluckBus.connect(pluckEcho); pluckEcho.connect(echoIn);

  // ---------- harmony ----------
  // C#m(add9)  Amaj7  F#m  G#7(b9)  C#m/B  D (the Neapolitan)  E
  const ARP = {
    Cm:  [49, 56, 63, 64, 68, 64, 63, 56],
    A:   [45, 52, 56, 61, 68, 61, 56, 52],
    Fm:  [42, 49, 56, 57, 64, 61, 57, 56],
    G7:  [44, 51, 57, 60, 66, 63, 60, 57],
    CmB: [47, 56, 61, 64, 68, 64, 61, 56],
    D:   [38, 50, 57, 62, 66, 62, 57, 54],
    E:   [40, 52, 56, 59, 64, 59, 56, 52],
  };
  const CHOIR = { Cm: [68, 73, 76], A: [69, 73, 76], Fm: [69, 73, 78], G7: [72, 75, 78], CmB: [68, 71, 76], D: [69, 74, 78], E: [68, 71, 76] };
  const ROOT = { Cm: 37, A: 33, Fm: 42, G7: 44, CmB: 35, D: 38, E: 40 };
  const PROG_A = ['Cm', 'A', 'Fm', 'G7', 'Cm', 'CmB', 'A', 'G7'];
  const PROG_C = ['A', 'A', 'D', 'D', 'Fm', 'E', 'G7', 'G7'];
  const chordAt = bar => bar < 4 ? PROG_A[bar] : bar < 20 ? PROG_A[(bar - 4) % 8] : bar < 28 ? PROG_C[bar - 20] : bar < 36 ? PROG_A[(bar - 28) % 8] : ['Cm', 'A', 'G7', 'Cm'][bar - 36];

  // ---------- the old upright: two (or three) strings per key, each tuned a little apart ----------
  const pianoWave = (() => { const n = 16, re = new Float32Array(n), im = new Float32Array(n); const A = [0, 1, 0.62, 0.38, 0.3, 0.17, 0.12, 0.1, 0.06, 0.05, 0.035, 0.03, 0.02, 0.015, 0.01, 0.008]; for (let i = 1; i < n; i++) im[i] = A[i]; return ctx.createPeriodicWave(re, im); })();
  function piano(t, m, vel, ring) {
    const f = mtof(m), bright = 1 + (m - 50) / 40, dur = ring || 3.2;
    const g = ctx.createGain(), lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass'; lpf.Q.value = 0.4;
    lpf.frequency.setValueAtTime(Math.min(9000, f * 9 * vel * bright + 600), t); lpf.frequency.exponentialRampToValueAtTime(Math.max(260, f * 1.6), t + 1.4);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16 * vel, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.07 * vel, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const off = (hash(m) - 0.5) * 22;                       // this key's strings went out of tune years ago
    const strings = m > 55 ? [-1, 1, 0.4] : [-1, 1];
    for (const s of strings) {
      const o = ctx.createOscillator(); o.setPeriodicWave(pianoWave); o.frequency.value = f;
      o.detune.setValueAtTime(off + s * (6 + hash(m + 7) * 7), t); o.detune.linearRampToValueAtTime(off + s * 4 - 6, t + dur);
      o.connect(lpf); o.start(t); o.stop(t + dur + 0.05);
    }
    { // the hammer: a short felt knock
      const b = ctx.createBufferSource(), bg = ctx.createGain(), bf = ctx.createBiquadFilter();
      b.buffer = knock; bf.type = 'bandpass'; bf.frequency.value = Math.min(4000, f * 3); bf.Q.value = 1.2;
      bg.gain.value = 0.05 * vel; b.connect(bf); bf.connect(bg); bg.connect(pianoBus); b.start(t);
    }
    lpf.connect(g); g.connect(pianoBus);
  }
  const knock = ctx.createBuffer(1, Math.floor(sr * 0.03), sr); { const d = knock.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / d.length, 4); }

  // the hook: an eighth-note arpeggio, pushed and pulled like a tired player. Every fourth bar breathes.
  for (let bar = 0; bar < PW.BARS - 1; bar++) {
    const ch = chordAt(bar), pat = ARP[ch], half = bar >= 20 && bar < 28;
    const outro = bar >= 36, lastBreath = bar % 4 === 3;
    for (let s = 0; s < 8; s++) {
      if (half && s % 2 === 1) continue;                     // the bridge: half as many notes, each left to ring
      if (lastBreath && !half && s >= 6) continue;
      const swing = (s % 2 ? 0.06 : 0) + (rnd() - 0.5) * 0.035, drag = outro ? (bar - 36) * 0.025 * s : 0;
      const vel = (s === 0 ? 0.95 : s === 4 ? 0.8 : 0.58 + rnd() * 0.12) * (bar < 4 ? 0.85 : 1) * (outro ? 1 - (bar - 36) * 0.12 : 1);
      piano(T(bar, s * 0.5 + swing + drag), pat[s], vel, half ? 4.5 : lastBreath && s === 5 ? 5 : 3.2);
    }
  }
  // the last chord, rolled slowly from the bottom, left to ring out
  ARP.Cm.slice(0, 5).concat([73]).forEach((m, k) => piano(T(PW.BARS - 1, k * 0.16), m, 0.8 - k * 0.05, 7));

  // ---------- the alto sax: far down the hall, scooped, with a slow vibrato ----------
  const saxWave = (() => { const n = 14, re = new Float32Array(n), im = new Float32Array(n); const A = [0, 1, 0.75, 0.55, 0.5, 0.33, 0.26, 0.2, 0.13, 0.1, 0.07, 0.05, 0.035, 0.02]; for (let i = 1; i < n; i++) im[i] = A[i] * (i % 2 ? 1 : 0.85); return ctx.createPeriodicWave(re, im); })();
  function sax(t, m, dur, vel) {
    const f = mtof(m), o = ctx.createOscillator(), g = ctx.createGain(), lpf = ctx.createBiquadFilter(), f1 = ctx.createBiquadFilter();
    o.setPeriodicWave(saxWave); o.frequency.value = f;
    o.detune.setValueAtTime(-45, t); o.detune.linearRampToValueAtTime(0, t + 0.09);       // the scoop into each note
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 4.8 + rnd() * 0.6;
    vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(0, t + Math.min(0.45, dur * 0.4)); vg.gain.linearRampToValueAtTime(16, t + dur);
    vib.connect(vg); vg.connect(o.detune); vib.start(t); vib.stop(t + dur + 0.4);
    lpf.type = 'lowpass'; lpf.Q.value = 1.4;
    lpf.frequency.setValueAtTime(700, t); lpf.frequency.linearRampToValueAtTime(1500 + 900 * vel, t + Math.min(0.6, dur * 0.5)); lpf.frequency.linearRampToValueAtTime(900, t + dur + 0.3);
    f1.type = 'peaking'; f1.frequency.value = 1200; f1.Q.value = 2; f1.gain.value = 6;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22 * vel, t + 0.12); g.gain.setValueAtTime(0.22 * vel, t + Math.max(0.13, dur - 0.05)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
    o.connect(lpf); lpf.connect(f1); f1.connect(g); g.connect(saxBus); o.start(t); o.stop(t + dur + 0.4);
    // breath
    const b = ctx.createBufferSource(), bf = ctx.createBiquadFilter(), bg = ctx.createGain();
    b.buffer = breath; bf.type = 'bandpass'; bf.frequency.value = 1900; bf.Q.value = 0.8;
    bg.gain.setValueAtTime(0.0001, t); bg.gain.linearRampToValueAtTime(0.05 * vel, t + 0.06); bg.gain.exponentialRampToValueAtTime(0.008 * vel, t + 0.3); bg.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.2);
    b.connect(bf); bf.connect(bg); bg.connect(saxBus); b.start(t); b.stop(t + dur + 0.3);
  }
  const breath = ctx.createBuffer(1, sr * 8, sr); { const d = breath.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  // [bar in phrase, beat, midi, beats]
  const SAX_B = [[0, 2, 64, 1], [0, 3, 68, 1], [1, 0, 73, 2.5], [1, 2.5, 71, 0.5], [1, 3, 69, 1], [2, 0, 68, 3], [2, 3, 66, 1],
    [3, 0, 72, 1.5], [3, 1.5, 75, 0.5], [3, 2, 72, 1], [3, 3, 69, 1], [4, 0, 68, 4], [5, 2, 76, 1], [5, 3, 75, 1],
    [6, 0, 73, 2], [6, 2, 71, 1], [6, 3, 69, 1], [7, 0, 68, 3]];
  const SAX_C = [[0, 0, 76, 4], [1, 0, 73, 2], [1, 2, 76, 2], [2, 0, 78, 5], [3, 1, 74, 1], [3, 2, 73, 2], [4, 0, 73, 3], [4, 3, 69, 1],
    [5, 0, 71, 4], [6, 0, 72, 2], [6, 2, 75, 2], [7, 0, 80, 3.5]];
  const SAX_B2 = [[0, 2, 68, 1], [0, 3, 73, 1], [1, 0, 76, 2.5], [1, 2.5, 75, 0.5], [1, 3, 73, 1], [2, 0, 80, 3], [2, 3, 78, 1],
    [3, 0, 76, 1], [3, 1, 75, 1], [3, 2, 72, 1], [3, 3, 69, 1], [4, 0, 68, 4], [5, 2, 64, 1], [5, 3, 66, 1],
    [6, 0, 68, 2], [6, 2, 69, 1], [6, 3, 71, 1], [7, 0, 72, 2], [7, 2, 68, 2]];
  for (const [b, beat, m, d] of SAX_B) sax(T(12 + b, beat), m, d * PW.BEAT, 0.8);
  for (const [b, beat, m, d] of SAX_C) sax(T(20 + b, beat), m, d * PW.BEAT, 0.95);
  for (const [b, beat, m, d] of SAX_B2) sax(T(28 + b, beat), m, d * PW.BEAT, 0.9);
  sax(T(37, 0), 68, 3 * PW.BEAT, 0.5); sax(T(38, 0), 64, 4 * PW.BEAT, 0.4);   // a last, fading echo of the line

  // ---------- low analog synth plucks: resonant, eerie, echoing off the walls ----------
  function pluck(t, m, vel) {
    const f = mtof(m), o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lpf = ctx.createBiquadFilter();
    o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = f; o2.frequency.value = f / 2; o1.detune.value = -7; o2.detune.value = 5;
    lpf.type = 'lowpass'; lpf.Q.value = 9; lpf.frequency.setValueAtTime(1400 * vel + 200, t); lpf.frequency.exponentialRampToValueAtTime(110, t + 0.32);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12 * vel, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    const sg = ctx.createGain(); sg.gain.value = 0.5; o2.connect(sg); sg.connect(lpf); o1.connect(lpf); lpf.connect(g); g.connect(pluckBus);
    o1.start(t); o2.start(t); o1.stop(t + 1); o2.stop(t + 1);
  }
  for (let bar = 4; bar < 36; bar++) {
    if (bar >= 20 && bar < 24) continue;                     // they drop out as the bridge opens
    const r = ROOT[chordAt(bar)];
    pluck(T(bar, 0), r + 12, 0.9); pluck(T(bar, 1.5), r + 12, 0.55); pluck(T(bar, 2.5), r + 19, 0.6);
    if (bar % 2) pluck(T(bar, 3.5), r + 24, 0.4);
  }

  // ---------- the choir: faint, wordless, somewhere above ----------
  function choir(t, m, dur, vel) {
    const f = mtof(m), g = ctx.createGain(), fa = ctx.createBiquadFilter(), fb = ctx.createBiquadFilter(), mixv = ctx.createGain();
    fa.type = 'bandpass'; fa.frequency.value = 520; fa.Q.value = 4; fb.type = 'bandpass'; fb.frequency.value = 900; fb.Q.value = 5;   // a soft "oo-ah"
    for (const d of [-9, 0, 8]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d;
      const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = 4.2 + rnd(); vg.gain.value = 9; v.connect(vg); vg.connect(o.detune);
      o.connect(fa); o.connect(fb); o.start(t); o.stop(t + dur + 2.6); v.start(t); v.stop(t + dur + 2.6);
    }
    fa.connect(mixv); fb.connect(mixv); mixv.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07 * vel, t + 1.6); g.gain.setValueAtTime(0.07 * vel, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 2.4);
    g.connect(choirBus);
  }
  for (let bar = 12; bar < 36; bar += 1) {
    const ch = chordAt(bar); if (bar > 12 && ch === chordAt(bar - 1)) continue;
    let len = 1; while (bar + len < 36 && chordAt(bar + len) === ch) len++;
    const vel = bar >= 20 && bar < 28 ? 1.15 : 0.8;
    for (const m of CHOIR[ch]) choir(T(bar), m, len * PW.BAR - 0.6, vel);
  }

  // ---------- underneath: a sub drone on C#, a far-off boom at the bridge, risers into each section ----------
  { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = mtof(25); o.type = 'sine';
    g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(0.12, T(4)); g.gain.setValueAtTime(0.12, T(34)); g.gain.linearRampToValueAtTime(0.0001, T(38));
    o.connect(g); g.connect(lowBus); o.start(0); o.stop(END); }
  for (const bar of [20, 24, 28]) {
    const t = T(bar), o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.2);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    o.connect(g); g.connect(lowBus); const s = ctx.createGain(); s.gain.value = 0.6; g.connect(s); s.connect(verbIn); o.start(t); o.stop(t + 2.6);
  }
  for (const bar of [12, 20, 28]) {
    const t = T(bar) - PW.BAR, b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    b.buffer = breath; f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2400, t + PW.BAR);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + PW.BAR - 0.05); g.gain.linearRampToValueAtTime(0.0001, t + PW.BAR + 0.08);
    b.connect(f); f.connect(g); g.connect(verbIn); b.start(t); b.stop(t + PW.BAR + 0.1);
  }

  // ---------- the record: needle drop, surface hiss, crackle and pops (on the disc, so it goes through the horn too) ----------
  { const len = Math.ceil(LENGTH_PLAYWRIGHT * sr), b = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let h = 0, click = 0, cd = 0;
      for (let i = 0; i < len; i++) {
        const t = i / sr, rot = 0.6 + 0.4 * Math.pow(Math.abs(Math.sin(Math.PI * t / 1.8)), 6);   // a scratch on every turn
        h += ((rnd() * 2 - 1) - h) * 0.35;
        if (rnd() < 38 / sr) { click = (rnd() * 2 - 1) * Math.pow(rnd(), 2.5) * 0.5; cd = 0.75 + rnd() * 0.2; }
        if (rnd() < 0.6 / sr) { click = (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.4); cd = 0.93; }
        d[i] = h * 0.018 * rot + click; click *= cd;
      }
    }
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = b; f.type = 'highpass'; f.frequency.value = 700;
    g.gain.setValueAtTime(0.0001, 0); g.gain.linearRampToValueAtTime(0.9, 0.25); g.gain.setValueAtTime(0.9, PW.START + 0.2); g.gain.linearRampToValueAtTime(0.6, T(4));
    g.gain.setValueAtTime(0.6, T(36)); g.gain.linearRampToValueAtTime(0.85, T(38));
    s.connect(f); f.connect(g); g.connect(sat); s.start(0);
    // the needle landing in the groove
    const t = 0.35, o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.5, t + 0.005); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(og); og.connect(sat); o.start(t); o.stop(t + 0.35);
  }
  return END + 4;
}

// The turntable loses power on the last chord: everything sags in pitch and slows to a stop.
function tapeStopPlaywright(buf, from, len) {
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const d = buf.getChannelData(ch), src = d.slice(), sr = buf.sampleRate, i0 = Math.floor(from * sr), n = Math.floor(len * sr);
    let p = i0;
    for (let i = i0; i < d.length; i++) {
      const k = (i - i0) / n, rate = k < 1 ? Math.pow(1 - k, 1.6) : 0;
      if (rate <= 0) { d[i] = 0; continue; }
      const j = p | 0, f = p - j; d[i] = (src[j] + ((src[j + 1] || 0) - src[j]) * f) * Math.min(1, rate * 3);
      p += rate;
    }
  }
}


// ---------- the title-screen player: "It's Playwright" on the menus ----------
// The whole record is rendered once, off the main thread (an OfflineAudioContext at 22.05 kHz: the gramophone
// horn tops out well below that), then loops through the music bus while any menu page is open: the needle
// drops, the song plays, the turntable winds down, and the record starts again. Leaving the menu fades it out.
//   MenuTheme.keep()  call every frame a menu page is showing.
const MenuTheme = {
  INTRO: 20, buf: null, intro: null, rendering: 0, failed: false, src: null, gain: null, wantUntil: 0, timer: 0, loopEnd: 0, t0: 0, fromIntro: false,
  get on() { return !!this.src; },
  // render [0, len) seconds of the record; the same seeded score, so the short and long renders match sample for sample
  render(len, done) {
    this.rendering++;
    try {
      const sr = 22050, off = new OfflineAudioContext(2, Math.ceil(len * sr), sr);
      schedulePlaywright(off);
      off.startRendering().then(b => { this.rendering--; done(b); }, () => { this.rendering--; this.failed = true; });
    } catch (e) { this.rendering--; this.failed = true; }
  },
  prepare() {
    if (this.rendering || this.failed || typeof OfflineAudioContext === 'undefined') return;
    // the title song itself (the player's own recording): decoded at its own 44.1 kHz, or at 32 on a weak device
    if (!this.buf && typeof PLAYWRIGHT_MP3 !== 'undefined' && !this.noMp3) {
      this.rendering++;
      try {
        const bin = atob(PLAYWRIGHT_MP3), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        new OfflineAudioContext(2, 1, Audio.lowPower ? 32000 : 44100).decodeAudioData(bytes.buffer).then(
          b => { this.rendering--; this.buf = b; this.song = true; this.trim(b); this.handOver(); },
          () => { this.rendering--; this.noMp3 = true; });
      } catch (e) { this.rendering--; this.noMp3 = true; }
      return;
    }
    // first a short opening, so the needle drops within a second or two, then the whole record in the background
    if (!this.intro) this.render(this.INTRO, b => { this.intro = b; this.prepare(); });
    else if (!this.buf) this.render(LENGTH_PLAYWRIGHT, b => {
      const stopAt = PW.START + (PW.BARS - 1) * PW.BAR + 2.6;
      tapeStopPlaywright(b, stopAt, 2.4);
      this.buf = b; this.loopEnd = stopAt + 2.9; this.handOver();
    });
  },
  // where the song really starts and ends: the silence before its first note and after its last is left out of the loop
  trim(b) {
    const d = b.getChannelData(0), sr = b.sampleRate, st = Math.floor(sr * 0.02), loud = i => { let m = 0; for (let k = i; k < i + st && k < d.length; k += 4) m = Math.max(m, Math.abs(d[k])); return m > 0.004; };
    let a = 0, z = d.length - st; while (a < z && !loud(a)) a += st; while (z > a && !loud(z)) z -= st;
    this.loopStart = Math.max(0, a / sr - 0.06); this.loopEnd = Math.min(b.duration, z / sr + 0.35);
  },
  source(buf, when, offset, loop) {
    const ctx = Audio.ctx, s = ctx.createBufferSource();
    s.buffer = buf; if (loop) { s.loop = true; s.loopStart = this.loopStart || 0; s.loopEnd = this.loopEnd; }
    s.connect(this.gain); s.start(when, offset || 0);
    return s;
  },
  // the full record arrived while the opening is playing: carry on from the same sample in the full render
  handOver() {
    if (!this.src || !this.fromIntro || !Audio.ctx) return;
    const t = Audio.ctx.currentTime + 0.08, at = t - this.t0;
    if (at > this.INTRO - 0.05) return;            // the opening already ran out; keep() restarts from the top
    this.src.stop(t); this.src = this.source(this.buf, t, at, true); this.fromIntro = false;
  },
  keep() {
    const A = typeof Audio !== 'undefined' ? Audio : null;
    if (!A || !A.ctx || A.ctx.state !== 'running' || typeof OfflineAudioContext === 'undefined' || A.ctx instanceof OfflineAudioContext) return;
    this.prepare();
    // (a long frame on a slow machine - a shader compiling, a level streaming in - must not read as "left the menu":
    // the record would fade out and start again from the top)
    this.wantUntil = A.ctx.currentTime + 1.5;
    if (!this.timer) this.timer = setInterval(() => this.watch(), 200);
    const t = A.ctx.currentTime;
    if (this.src && this.fromIntro && t - this.t0 > this.INTRO) { this.src = null; if (this.gain) this.gain.disconnect(); this.gain = null; }
    if (!this.src && (this.buf || this.intro)) {
      const g = this.gain = A.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(this.song ? 1.75 : 1.1, t + 0.25); g.connect(A.buses.music);
      this.t0 = t; this.fromIntro = !this.buf;
      this.src = this.buf ? this.source(this.buf, t, this.loopStart || 0, true) : this.source(this.intro, t, 0, false);
    }
  },
  // fade out once nobody is asking for it (you left the menu)
  watch() {
    const A = Audio;
    if (!A.ctx || !this.src || A.ctx.currentTime < this.wantUntil || (typeof state !== 'undefined' && state === STATE.BOOT_LOADING)) return;
    const t = A.ctx.currentTime, s = this.src, g = this.gain;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    s.stop(t + 1.3); this.src = null; this.gain = null;
  }
};
if (typeof module !== 'undefined') module.exports = { PW, LENGTH_PLAYWRIGHT, schedulePlaywright, tapeStopPlaywright };
