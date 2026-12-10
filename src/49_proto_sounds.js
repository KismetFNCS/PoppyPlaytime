// THE PROTOTYPE'S VOICE BOX. He has spent years in the walls listening to the factory, and in a fight he plays
// its own sounds back out of his body, warped through his throat: a klaxon just before he pounces, the PA chime
// just before he reaches to grab, the machine start-up horn before a train is sent down the line or the reactor
// surges. A phase change sets off the whole factory alarm (siren, fire bell, shift whistle) and floods the room red.
// Between attacks he mimics what he has heard: a GrabPack shot, a toy jingle, Starby's beeps. The angrier he
// gets, the lower and slower it all plays. When he stalks and can't see you, he hums "It's Playwright" to himself.
// everything he plays back while he talks or hunts: the factory's own alarms and bells, its phones and trains,
// a GrabPack shot, Starby's beeps, a toy's giggle, Harlan's PA chime and his screen glitch
const PROTO_SPAM = ['protoKlaxon', 'protoChime', 'protoStartup', 'protoWhistle', 'protoFakeShot', 'protoJingle', 'protoStarby',
  'phoneRing', 'trainHorn', 'cableBell', 'staticBurst', 'usherGlitch', 'cherubGiggle', 'watchTick', 'doorSlam', 'klaxon'];
const ProtoSounds = {
  last: {}, mimicT: 14, humT: 25, grabCd: 0, alarmT: 0, alarmK: 0, pulseT: 0, tmp: V3.create(),
  // the opening phrase of the theme's sax line, [beat, midi, beats], hummed two octaves down
  HUM: [[0, 64, 1], [1, 68, 1], [2, 73, 2.5], [4.5, 71, 0.5], [5, 69, 1], [6, 68, 3], [9, 66, 1], [10, 72, 1.5], [11.5, 75, 0.5], [12, 72, 1], [13, 69, 1], [14, 68, 4]],
  // the hook arpeggio, an octave and a half up on a music box
  JINGLE: [73, 80, 87, 88, 92, 88, 87, 80],

  reset() { this.last = {}; this.mimicT = 14; this.humT = 25; this.grabCd = 0; this.alarmT = 0; this.talkLine = null; this.talkT = null; },

  // 0 calm .. 1 enraged, from whichever fight is running
  rage() {
    const H = Act3.heart, V = DeepWorks.vault;
    if (Boss.active) return Boss.phase / Math.max(1, BOSS_PHASES.length - 1);
    if (V && V.active) return V.mode === 'P2' || V.mode === 'CONTAIN' ? 0.75 : 0.35;
    if (H && (H.mode === 'SWARM' || H.mode === 'TAKEDOWN')) return 1;
    if (H && H.mode === 'FIGHT') return Math.min(0.8, 0.3 + H.clamps * 0.17);
    return 0;
  },
  fighting() {
    const H = Act3.heart, V = DeepWorks.vault;
    return (Boss.active && Boss.mode !== 'DEFEATED' && Boss.mode !== 'IDLE') || (V && V.active && (V.mode === 'P1' || V.mode === 'P2')) ||
      (H && (H.mode === 'FIGHT' || H.mode === 'SWARM'));
  },
  // call fn(now, before) when a watched value changes (not on the first sighting)
  edge(key, v, fn) { const p = this.last[key]; if (p === v) return; this.last[key] = v; if (p !== undefined) fn(v, p); },
  play(name, extra) { sfx(name, Monster.pos, extra === undefined ? 1 - 0.25 * this.rage() : extra); },

  alarm() {
    const k = 1 - 0.25 * this.rage();
    sfx('protoAlarm', null, k); sfx('protoKlaxon', Monster.pos, k * 0.8);
    this.alarmT = 3.6; this.pulseT = 0; Player.addTrauma(0.35);
  },

  update(dt) {
    const M = Monster;
    // the alarm's red: rotating beacon pulses around the player and a red wash on the screen
    if (this.alarmT > 0) {
      this.alarmT -= dt; this.pulseT -= dt;
      if (this.pulseT <= 0) {
        this.pulseT = 0.42;
        const a = this.alarmT * 4.2, p = Player.body.pos;
        Lights.pulse(V3.set(this.tmp, p[0] + Math.cos(a) * 5, 3.2, p[2] + Math.sin(a) * 5), 1.0, 0.04, 0.02, 11, 5.5, 0.4, 0);
      }
      const P = Renderer.post; P.redWave = Math.max(P.redWave, 0.22 * (0.5 + 0.5 * Math.sin(this.alarmT * 9)));
    }
    // while he TALKS, the factory leaks out of him between the stolen voices: an alarm, a phone, a train horn, the
    // cable-car bell, a toy giggle, the PA chime... two or three of them over every line, from wherever he is
    const dc = Dialogue.current;
    if (dc && dc.speaker === 'SPOOLWRIGHT' && dc !== this.talkLine) {
      this.talkLine = dc; this.talkT = []; const n = 2 + (gameRng() * 2 | 0), dur = 1.4 + dc.text.length * 0.05;
      for (let i = 0; i < n; i++) this.talkT.push(0.25 + (i + gameRng() * 0.8) * dur / n);
      this.talkAt = 0;
    }
    if (this.talkT && this.talkT.length) {
      this.talkAt += dt;
      if (this.talkAt >= this.talkT[0]) {
        this.talkT.shift();
        const pick = PROTO_SPAM[Math.floor(gameRng() * PROTO_SPAM.length) % PROTO_SPAM.length];
        sfx(pick, M.active ? M.pos : null, pick.indexOf('proto') === 0 ? 1 - 0.25 * this.rage() : undefined);
      }
      if (!dc || dc.speaker !== 'SPOOLWRIGHT') this.talkT.length = 0;
    }
    if (!M.active || !Game.isGameplay()) return;
    this.grabCd -= dt;

    // ---- telegraphs, read off each fight's own state ----
    if (Boss.active) this.edge('boss', Boss.mode, (m, p) => {
      if (m === 'WINDUP') this.play('protoKlaxon');                         // the pounce
      else if (m === 'RETREAT') this.alarm();                               // a new phase
      else if (m === 'FIGHT' && p !== 'LEAP') this.play('protoStartup');    // dropping in from the vents
    });
    const V = DeepWorks.vault;
    if (V && V.active) {
      this.edge('vault', V.mode, (m) => { if (m === 'P1') this.play('protoChime'); else if (m === 'P2') this.alarm(); });
      this.edge('trains', DeepWorks.trains.length > 0, (on) => { if (on) this.play('protoStartup'); });
    }
    const H = Act3.heart;
    if (H && H.mode !== 'WAIT') {
      this.edge('heart', H.mode, (m) => { if (m === 'FIGHT') this.play('protoChime'); else if (m === 'SWARM') this.alarm(); });
      this.edge('surge', !!H.warned, (w) => { if (w) this.play('protoStartup'); });
    }

    const fight = this.fighting(), d = V3.distXZ(M.pos, Player.body.pos);
    // the grab: as he closes in, the PA chime plays out of his chest
    if (fight && M.visible && !M.inVent && M.seesPlayer && M.stunTimer <= 0 && d < 3.4 && d > 1.2 && this.grabCd <= 0 && M.state === MSTATE.LINE_OF_SIGHT_CHASE) {
      this.play('protoChime'); this.grabCd = 6.5;
    }
    // mimicry between attacks (rarer, and quieter things, when he is only stalking)
    this.mimicT -= dt;
    if (this.mimicT <= 0) {
      // (often: he can't help it - the walls taught him every sound in the place)
      this.mimicT = fight ? 6 + gameRng() * 6 : 16 + gameRng() * 14;
      if (d < 34 && M.state !== MSTATE.DORMANT) {
        const pool = fight ? PROTO_SPAM : ['protoStarby', 'protoFakeShot', 'protoJingle', 'phoneRing', 'cableBell', 'protoKlaxon', 'staticBurst', 'cherubGiggle'];
        const pick = pool[Math.floor(gameRng() * pool.length) % pool.length];
        if (pick.indexOf('proto') === 0) this.play(pick); else sfx(pick, M.pos);
        // sometimes two at once, one on top of the other, like a radio between stations
        if (gameRng() < 0.3) { const p2 = PROTO_SPAM[Math.floor(gameRng() * PROTO_SPAM.length) % PROTO_SPAM.length]; if (p2.indexOf('proto') === 0) this.play(p2); else sfx(p2, M.pos); }
      }
    }
    // the hum: only when he is wandering and has lost you
    const wandering = M.state === MSTATE.STALK_LOCAL || M.state === MSTATE.SEARCH || M.state === MSTATE.VENT_PATROL || M.state === MSTATE.RETURN_TO_VENT;
    if (!fight && wandering && !M.seesPlayer) {
      this.humT -= dt;
      if (this.humT <= 0) {
        this.humT = 45 + gameRng() * 45;
        if (d < 36) sfx('protoHum', M.pos, { k: 1, vent: M.inVent });
      }
    } else if (M.seesPlayer) this.humT = Math.max(this.humT, 12);
  }
};

// ---------- the sounds. extra = pitch factor k (1 normal, about 0.75 enraged) ----------
// His body as a speaker: a resonant throat, a little grit and a slow warble, at his position.
function protoThroat(t, pos, dur, k) {
  const A = Audio, ctx = A.ctx, out = A.dest(pos, 'sfx', 6, 0.42);
  const bp = ctx.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = 650 * k; bp.Q.value = 2.2; bp.gain.value = 9;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600 * k; lp.Q.value = 1.6;
  const sh = ctx.createWaveShaper(); { const c = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 255.5 - 1; c[i] = Math.tanh(3 * x); } sh.curve = c; }
  const g = ctx.createGain(); g.gain.value = 0.6;
  sh.connect(bp); bp.connect(lp); lp.connect(g); g.connect(out);
  return sh;
}
// a warble on an oscillator's pitch: slow and wide, like a stretched tape
function protoWarble(t, o, dur, cents) {
  const v = Audio.ctx.createOscillator(), vg = Audio.ctx.createGain();
  v.frequency.value = 3.1 + Math.random() * 2; vg.gain.value = cents; v.connect(vg); vg.connect(o.detune); v.start(t); v.stop(t + dur + 0.1);
}
function protoK(e) { return typeof e === 'number' ? e : 1; }

Object.assign(SFX, {
  // the shift-change klaxon, two honks, sagging at the end of each
  protoKlaxon(t, pos, e) {
    const k = protoK(e), th = protoThroat(t, pos, 1.2, k);
    for (let i = 0; i < 2; i++) {
      const t0 = t + i * 0.46 * (2 - k);
      for (const f of [415, 494]) { const o = Audio.tone(t0, 'square', f * k, f * k * 0.86, 0.4 * (2 - k), 0.11, th, 0.015); protoWarble(t0, o, 0.5, 35); }
    }
    Audio.tone(t, 'sawtooth', 70 * k, 48 * k, 1.1, 0.22, Audio.dest(pos, 'sfx', 6, 0.5), 0.05);   // his chest groaning under it
  },
  // the three-note PA chime, slowing and sliding flat like a dying tape
  protoChime(t, pos, e) {
    const k = protoK(e), th = protoThroat(t, pos, 2, k);
    [784, 659, 523].forEach((f, i) => {
      const t0 = t + i * 0.32 * (2 - k), o = Audio.tone(t0, 'sine', f * k, f * k * (i === 2 ? 0.82 : 0.97), 0.9, 0.14, th, 0.004);
      Audio.tone(t0, 'sine', f * k * 2.76, f * k * 2.7, 0.4, 0.03, th, 0.002);
      protoWarble(t0, o, 0.9, 20 + i * 15);
    });
    Audio.noise(t, 0.12, 0.05, 3200, 'bandpass', th, 1.5);            // the speaker crackling on
  },
  // a machine starting up: motor whine climbing, then the start horn
  protoStartup(t, pos, e) {
    const k = protoK(e), th = protoThroat(t, pos, 2.2, k);
    Audio.tone(t, 'sawtooth', 45 * k, 160 * k, 1.1, 0.16, th, 0.25);
    Audio.tone(t, 'square', 90 * k, 330 * k, 1.1, 0.05, th, 0.3);
    Audio.noise(t, 1.0, 0.07, 900 * k, 'bandpass', th, 2);
    const o = Audio.tone(t + 1.05, 'sawtooth', 233 * k, 220 * k, 0.75, 0.15, th, 0.03); protoWarble(t + 1.05, o, 0.8, 30);
    Audio.tone(t + 1.05, 'sawtooth', 294 * k, 277 * k, 0.75, 0.1, th, 0.03);
  },
  // the whole factory alarm, not positional: siren whoops, the fire bell and the shift whistle together
  protoAlarm(t, pos, e) {
    const k = protoK(e), out = Audio.buses.sfx;
    for (let i = 0; i < 4; i++) { const t0 = t + i * 0.85; Audio.tone(t0, 'sawtooth', 380 * k, 880 * k, 0.8, 0.16, out, 0.05); Audio.tone(t0, 'square', 190 * k, 440 * k, 0.8, 0.05, out, 0.05); }
    for (let i = 0; i < 34; i++) Audio.ring(t + i * 0.06, [2350 * k, 3720 * k, 5300 * k], 0.09, 0.08, out);       // the fire bell's clapper
    Audio.noise(t + 0.4, 2.4, 0.14, 1150 * k, 'bandpass', out, 6);                                              // steam through the whistle
    for (const f of [1100, 1390, 1650]) Audio.tone(t + 0.4, 'sine', f * k * 0.97, f * k, 2.4, 0.06, out, 0.3);
  },
  protoWhistle(t, pos, e) {
    const k = protoK(e), th = protoThroat(t, pos, 1.6, k);
    Audio.noise(t, 1.3, 0.1, 1150 * k, 'bandpass', th, 6);
    for (const f of [1100, 1390]) { const o = Audio.tone(t, 'sine', f * k * 0.94, f * k * 0.8, 1.4, 0.05, th, 0.2); protoWarble(t, o, 1.4, 40); }
  },
  // a GrabPack hand firing: the pneumatic thunk, cable whirring out, the clank - done with his mouth
  protoFakeShot(t, pos, e) {
    const k = protoK(e), th = protoThroat(t, pos, 1, k);
    Audio.noise(t, 0.09, 0.4, 900 * k, 'lowpass', th);
    Audio.tone(t, 'sawtooth', 320 * k, 120 * k, 0.45, 0.08, th, 0.01);
    Audio.noise(t + 0.02, 0.4, 0.06, 2600 * k, 'bandpass', th, 3);
    Audio.ring(t + 0.46, [700 * k, 1640 * k], 0.3, 0.12, th);
    Audio.tone(t + 0.5, 'sine', 110 * k, 60 * k, 0.5, 0.08, th, 0.08);          // and a wet click of the jaw after
  },
  // the theme's hook on a detuned music box that winds down
  protoJingle(t, pos, e) {
    const k = protoK(e), th = protoThroat(t, pos, 3, k), mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    let tt = t;
    ProtoSounds.JINGLE.forEach((m, i) => {
      const f = mtof(m) * k * (1 - i * 0.012) * (0.985 + Math.random() * 0.03);
      Audio.tone(tt, 'sine', f, f * 0.998, 0.7, 0.08, th, 0.002); Audio.tone(tt, 'sine', f * 3.01, f * 3, 0.25, 0.02, th, 0.002);
      tt += 0.19 * (2 - k) * (1 + i * 0.07);
    });
  },
  // Starby's happy beeps, low and slowing, stuck in his throat
  protoStarby(t, pos, e) {
    const k = protoK(e), th = protoThroat(t, pos, 1, k);
    for (let i = 0; i < 4; i++) Audio.tone(t + i * 0.09 * (1 + i * 0.25), 'square', (900 + i * 260) * k * (1 - i * 0.08), (1150 + i * 300) * k * (1 - i * 0.12), 0.06 + i * 0.02, 0.08, th);
    Audio.tone(t + 0.55, 'square', 520 * k, 180 * k, 0.4, 0.06, th);
  },
  // He hums. A deep closed-mouth "mm" with a slight nasal ring, sliding between notes, vibrato on the long ones.
  // Sometimes he stops partway; sometimes the last note goes wrong.
  protoHum(t, pos, e) {
    const opt = typeof e === 'object' && e ? e : { k: protoK(e) }, k = opt.k || 1, ctx = Audio.ctx;
    const out = Audio.dest(pos, 'sfx', 4, 0.55), beat = 60 / 83 * 1.18 / k, mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    const all = ProtoSounds.HUM, n = Math.random() < 0.35 ? 6 : all.length, wrong = Math.random() < 0.3;
    const end = t + (all[n - 1][0] + all[n - 1][2]) * beat + 0.4;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'triangle'; o2.detune.value = -8;
    const f1 = ctx.createBiquadFilter(); f1.type = 'lowpass'; f1.frequency.value = opt.vent ? 300 : 420; f1.Q.value = 1.2;     // the closed mouth
    const f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 250; f2.Q.value = 1.5; f2.gain.value = 8;  // chest murmur
    const nas = ctx.createBiquadFilter(); nas.type = 'bandpass'; nas.frequency.value = 2200; nas.Q.value = 6;                  // nasal ring
    const ng = ctx.createGain(); ng.gain.value = opt.vent ? 0.05 : 0.22;
    o.connect(f1); o2.connect(f1); f1.connect(f2); f2.connect(g); o.connect(nas); nas.connect(ng); ng.connect(g); g.connect(out);
    g.gain.setValueAtTime(0.0001, t);
    for (let i = 0; i < n; i++) {
      const [b, m, len] = all[i], t0 = t + b * beat, d = len * beat;
      let f = mtof(m - 24) * k; if (wrong && i === n - 1) f *= 0.94;
      for (const osc of [o, o2]) { if (i === 0) osc.frequency.setValueAtTime(f, t0); else osc.frequency.setTargetAtTime(f, t0 - 0.02, 0.045); }
      const v = opt.vent ? 0.09 : 0.16;
      g.gain.setTargetAtTime(v, t0, 0.05);                              // "mm"
      g.gain.setTargetAtTime(v * 0.72, t0 + Math.min(0.25, d * 0.4), 0.2);
      if (i < n - 1) g.gain.setTargetAtTime(v * 0.35, t0 + d - 0.07, 0.03);   // the little dip between notes
    }
    g.gain.setTargetAtTime(0.0001, end - 0.4, 0.12);
    const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 4.6; vg.gain.value = 18;
    vib.connect(vg); vg.connect(o.detune); vg.connect(o2.detune);
    Audio.noise(t, end - t, 0.006, 600, 'lowpass', out);               // breath through his nose
    for (const osc of [o, o2, vib]) { osc.start(t); osc.stop(end + 0.2); }
  }
});
Object.assign(SFX_MIN_INTERVAL, { protoKlaxon: 1.2, protoChime: 1.5, protoStartup: 1.5, protoAlarm: 3, protoHum: 8, protoJingle: 3, protoStarby: 1, protoFakeShot: 1, protoWhistle: 1.5 });
