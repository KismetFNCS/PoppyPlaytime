// FOLEY: sounds that were recorded instead of made ======================================
// The clips are baked into the file (97_foley_data.js), a few takes of each, and opened a little at a time once there is
// an audio engine to open them with. Foley.play(name, t, out, {vol, rate, vary, at, dur, lp}) plays one: never the same
// take twice running, never at quite the same pitch. It says no (null) while a clip is not open yet, and then whatever
// asked falls back on the made-up sound it had before.
// =====================================================================================
const Foley = {
  bufs: Object.create(null), last: Object.create(null), started: false, open: 0, total: 0,
  load() {
    if (this.started || !Audio.ctx || typeof FOLEY_CLIPS === 'undefined') return; this.started = true;
    const Q = []; for (const k in FOLEY_CLIPS) { this.bufs[k] = []; FOLEY_CLIPS[k].forEach((b, i) => Q.push([k, i, b])); } this.total = Q.length;
    const next = () => {
      const q = Q.shift(); if (!q) return; let p;
      try { const bin = atob(q[2]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); p = Audio.ctx.decodeAudioData(a.buffer); } catch (e) { return setTimeout(next, 20); }
      p.then(b => { this.bufs[q[0]].push(b); this.open++; }, () => {}).then(() => setTimeout(next, 4));
    };
    for (let i = 0; i < 3; i++) next();
  },
  has(n) { this.load(); const b = this.bufs[n]; return !!(b && b.length); },
  play(n, t, out, o) {
    if (!this.has(n)) return null; o = o || {};
    const B = this.bufs[n], c = Audio.ctx; let i = Math.floor(Math.random() * B.length); if (B.length > 1 && i === this.last[n]) i = (i + 1) % B.length; this.last[n] = i;
    const s = c.createBufferSource(), g = c.createGain(), v = o.vary === undefined ? 0.05 : o.vary; s.buffer = B[i]; s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * v); g.gain.value = o.vol === undefined ? 1 : o.vol;
    let f = null; if (o.lp || o.hp) { f = c.createBiquadFilter(); f.type = o.lp ? 'lowpass' : 'highpass'; f.frequency.value = o.lp || o.hp; s.connect(f); f.connect(g); } else s.connect(g);
    g.connect(out || Audio.buses.sfx); const at = o.at || 0;
    if (o.dur) { g.gain.setValueAtTime(g.gain.value, t + Math.max(0, o.dur - 0.08)); g.gain.linearRampToValueAtTime(0.0001, t + o.dur); s.start(t, at, o.dur + 0.02); } else s.start(t, at);
    Audio.release(s, g, f); return s;
  },
  // while he is after you he laughs, off and on, wherever he is. And the building's alarm goes, and out of him come the sounds
  // he has stolen from it: bells, a train, a phone, a door, somebody he once caught
  laughT: 6, alarmT: 0, stealT: 3, bodyT: 4, was: false, q: V3.create(),
  tick(dt) {
    this.rooms(dt);
    const M = Monster, free = Game.isGameplay() && !(Cine.on && Cine.w > 0.5), after = M.active && !M.kill.on && (Game.chaseActive || LowerLab.rs >= 2 && LowerLab.rs <= 6 || Ending.st >= 12 && Ending.st <= 13 || Escape.st === 7 && Escape.ride && !Escape.ride.gone || M.state === MSTATE.LINE_OF_SIGHT_CHASE);
    // the weight of him: his body groaning under itself, a chain dragging, whether he is after you or only standing there
    if (M.active && M.visible && !M.kill.on && Game.isGameplay()) { this.bodyT -= dt; if (this.bodyT < 0) { this.bodyT = (after ? 4.5 : 7) + Math.random() * 5; if (!Dialogue.current) sfx(Math.random() < 0.7 ? 'protoBody' : 'protoChain', M.head); } }
    if (!after || !free) { this.laughT = Math.max(this.laughT, 3); this.stealT = Math.max(this.stealT, 1.5); if (!after) { this.was = false; this.alarmT = 0; } return; }
    const E = Player.cam.eye; this.alarmT -= dt;
    if (this.alarmT < 0) { V3.set(this.q, E[0] + 9, E[1] + 7, E[2] - 9); sfx('chaseAlarm', this.q, this.was ? 'klaxon' : 'warSiren'); this.alarmT = this.was ? 5.5 + Math.random() * 3 : 6.5; this.was = true; }
    if (!M.visible || Dialogue.current) return;
    this.stealT -= dt; if (this.stealT < 0) { this.stealT = 2.6 + Math.random() * 3.6; sfx('protoStolen', M.head); }
    this.laughT -= dt; if (this.laughT < 0) { this.laughT = 9 + Math.random() * 8; sfx('laugh', M.head, Math.random() < 0.3 ? 'long' : 0); }
  },
  // the rooms themselves: a bed that goes round for ever, a different one for every level, and now and then something far off
  ROOM: [['ambVent', 0.3, 0.9, ['drip', 'creak', 'groan']], ['ambWind', 0.34, 0.9, ['creak', 'groan', 'drip']], ['ambPlant', 0.3, 1, ['metalTap', 'groan', 'piston', 'chain']], ['ambVent', 0.34, 0.75, ['drip', 'groan', 'metalTap']], ['ambPlant', 0.34, 0.8, ['groan', 'farBoom', 'creak', 'chain']], ['ambWind', 0.34, 0.75, ['creak', 'groan', 'farBoom']]],
  bed: null, bedN: '', farT: 9, bedCtx: null,
  rooms(dt) {
    const c = Audio.ctx; if (!c || c.state !== 'running') return;
    const on = Game.isGameplay() && !(Ending.st >= 25), R = on ? this.ROOM[clamp(Game.stage | 0, 0, 5)] : null, want = R && this.has(R[0]) ? Game.stage + R[0] : '';
    if (want !== this.bedN || this.bedCtx !== c) {
      const o = this.bed; if (o && this.bedCtx === c) { o.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.6); o.s.stop(c.currentTime + 3); } this.bed = null; this.bedN = want; this.bedCtx = c;
      if (want) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.bufs[R[0]][0]; s.loop = true; s.playbackRate.value = R[2]; g.gain.value = 0.0001; g.gain.setTargetAtTime(R[1], c.currentTime, 1.2); s.connect(g); g.connect(Audio.buses.ambience); s.start(); this.bed = { s, g }; }
    }
    if (!R) return; this.farT -= dt; if (this.farT > 0) return; this.farT = 9 + Math.random() * 17; if (Dialogue.current || Cine.on) return;
    const n = R[3][Math.floor(Math.random() * R[3].length)], E = Player.cam.eye, a = Math.random() * 6.28, r = 8 + Math.random() * 7; V3.set(this.q, E[0] + Math.cos(a) * r, E[1] + 1 + Math.random() * 3, E[2] + Math.sin(a) * r);
    this.play(n, c.currentTime, Audio.dest(this.q, 'ambience', 4, 0.6), { vol: 0.5, rate: 0.8, vary: 0.12 });
  }
};
{
  const old = SFX.laugh;
  // his own laugh (kind: 'long' the one that goes on and on, 'short' the one that hits)
  SFX.laugh = (t, pos, kind) => { const out = pos ? Audio.dest(pos, 'scare', 7, 0.7) : Audio.buses.scare; return Foley.play(kind === 'long' ? 'laughLong' : kind === 'short' ? 'laughShort' : 'laugh', t, out, { vol: 0.95, vary: 0.02 }) || old(t); };
}
// what each sound of the game is played with. [clip, loudness, pitch, seconds in, options]; several go off together.
// ref/roll: how far it carries (as in Audio.dest); bus: where it goes when it isn't in the world
{
  const MAP = {
    land: [[['land', 0.75]], 1.5, 1.4], crawl: [[['rustle', 0.5, 0.85], ['stepHard', 0.16, 0.8, 0.05]], 1, 1.4],
    clamp: [[['clamp', 0.6]], 2, 0.9], dock: [[['dock', 0.6]]], retract: [[['gpBack', 0.6]], 2, 0.7], handFire: [[['gpFire', 0.8]], 2, 0.7], handHitFlesh: [[['thump', 0.6, 1.25], ['squelch', 0.3, 0.9]]],
    handSwap: [[['gpSwap', 0.9]]], leftSwap: [[['gpSwap', 0.85], ['steam', 0.12, 1.4, 0, { dur: 0.3 }]]],
    gearRatchet: [[['ratchet', 0.5, 1.15]]], maskOn: [[['rustle', 0.7, 1.1], ['zip', 0.3, 1.2, 0.16], ['click', 0.5, 0.9, 0.3]]], maskOff: [[['rustle', 0.7, 0.95]]], maskBreath: [[['maskBreath', 0.3]]], cough: [[['cough', 0.6]]], suitBreath: [[['maskBreath', 0.42, 0.9]]],
    thump: [[['thump', 0.9]], 4, 0.6], pin: [[['metalTap', 0.55, 1.9]], 4, 0.6], tether: [[['whoosh', 0.4, 1.1], ['retract', 0.25, 1.2, 0.03]], 2, 0.9], wrap: [[['rustle', 0.3, 1.5]]],
    relay: [[['relay', 0.6]], 3, 0.7], deny: [[['deny', 0.34]], 3, 0.7], power: [[['lever', 0.5], ['elecLoop', 0.5, 0.9, 0.25, { dur: 1.3 }], ['servo', 0.3, 0.8, 0.25]], 4, 0.6], snap: [[['shock', 0.55, 1.2], ['metalTap', 0.3, 1.4]], 3, 0.7],
    blast: [[['blast', 0.9]], 6, 0.4], trainHorn: [[['trainHorn', 0.75]], 9, 0.3], trainRush: [[['trainRush', 0.9]], 9, 0.3], piston: [[['piston', 0.8]], 5, 0.45], klaxon: [[['klaxon', 0.5]], 8, 0.3], grind: [[['grind', 0.45]], 4, 0.5], gearNotch: [[['ratchet', 0.3, 0.8, 0, { dur: 0.1 }]], 2.4, 0.42],
    legJoint: [[['springTick', 0.5, 0.95], ['servo', 0.16, 0.85, 0, { dur: 0.3 }]], 4, 0.6], protoBody: [[['bodyGroan', 0.85]], 9, 0.35], protoChain: [[['chainRat', 0.6]], 6, 0.5], creak: [[['creak', 0.45]], 3, 0.6], collapse: [[['collapse', 1]], 7, 0.35], overload: [[['elecLoop', 0.7, 1.2, 0, { dur: 1.8 }], ['shock', 0.6, 1, 0.5], ['shock', 0.6, 0.8, 0.85], ['blast', 0.6, 1.1, 1.15]], 8, 0.3],
    lever: [[['lever', 0.75]], 3, 0.7], doorStart: [[['doorSlide', 0.6]], 4, 0.6], doorLocked: [[['doorLocked', 0.7]], 4, 0.7], doorOpenWood: [[['doorWood', 0.7]], 4, 0.7], doorStop: [[['clamp', 0.5, 0.7], ['thump', 0.45, 0.9]], 4, 0.6], doorSlam: [[['doorSlam', 0.9]], 6, 0.5],
    steamBurst: [[['steam', 0.55]], 3, 0.7], cableArc: [[['shock', 0.35, 1.1, 0, { dur: 0.3 }]], 3, 0.6], shock: [[['shock', 0.7], ['elecLoop', 0.35, 1.3, 0, { dur: 0.5 }]], 4, 0.6], hurt: [[['hurt', 0.55], ['thump', 0.45, 1.2]]], click: [[['click', 0.5]], 2, 0.9], ventClick: [[['metalTap', 0.3, 0.9]], 3, 0.8], flashlight: [[['click', 0.7]]],
    ventBurst: [[['metalHit', 0.7], ['crash', 0.6, 1.1, 0.04]], 5, 0.5], ventEnter: [[['lockerOpen', 0.5, 0.8], ['rustle', 0.4, 0.8, 0.2]], 3, 0.7],
    monsterStep: [[['hugeStep', 0.6, 1.15]], 5, 0.55], protoStep: [[['bigSlam', 0.85], ['hugeStep', 0.55], ['springTick', 0.3, 0.9, 0.16]], 8, 0.42], protoTick: [[['ratchet', 0.35, 0.75, 0, { dur: 0.16 }]], 3, 0.6], protoClicks: [[['ratchet', 0.45, 0.7]], 3, 0.6], protoGrind: [[['grind', 0.45, 0.8], ['servo', 0.3, 0.6]], 5, 0.5], protoVent: [[['steam', 0.5, 0.85]], 4, 0.6], protoWindUp: [[['servo', 0.6, 0.65], ['ratchet', 0.4, 0.7, 0.15]], 5, 0.5], servoWhine: [[['servo', 0.34]], 3.5, 0.6],
    loveyGrowl: [[['growl', 0.6, 1.1]], 4, 0.6], loveySnarl: [[['snarl', 0.75, 1.1]], 5, 0.6], whisper: [[['whisper', 0.35]], 3, 0.7], staticBurst: [[['static', 0.34]], 3, 0.7], usherGlitch: [[['static', 0.26, 0.85]], 3, 0.7], tapeGlitch: [[['static', 0.14, 1.3, 0, { dur: 0.16 }]], 0, 0, 'voice'], wandererStatic: [[['static', 0.2, 1.1]], 2.5, 1],
    boneCrack: [[['bone', 0.85]], 3, 0.7], headSnap: [[['bone', 1, 0.8], ['ratchet', 0.5, 0.9, 0.02, { dur: 0.2 }], ['whoosh', 0.35, 0.8]], 4, 0.6], breathRattle: [[['breathRattle', 0.45]], 3, 0.7], screech: [[['screech', 0.75]], 6, 0.5], monsterHurt: [[['monsterHurt', 0.85]], 6, 0.5], monsterSniff: [[['breathRattle', 0.4, 1.2, 0, { dur: 0.9 }]], 3, 0.8],
    grab: [[['thump', 0.8, 0.9], ['rustle', 0.9, 0.9], ['whoosh', 0.6, 0.8]], 5, 0.5], stab: [[['stab', 1]], 5, 0.5], fleshTear: [[['flesh', 0.9]], 4, 0.8], crash: [[['crash', 0.9]], 8, 0.5], metalHit: [[['metalHit', 0.75]], 5, 0.5], metalCrush: [[['crush', 0.9]], 6, 0.5], metalTap: [[['metalTap', 0.5]], 4, 0.7],
    cableHum: [[['rollLoop', 0.18, 1.15, 0, { dur: 0.6 }]], 4, 0.6], cableStart: [[['lever', 0.5, 0.8], ['servo', 0.5, 0.6, 0.15]], 4, 0.6], cableBell: [[['cableBell', 0.6]], 6, 0.5], callBell: [[['callBell', 0.5]], 7, 0.45], supperBell: [[['callBell', 0.7, 0.5]], 8, 0.4], phoneRing: [[['phone', 0.5]], 5, 0.6], phonePickup: [[['button', 0.6], ['static', 0.06, 1, 0.1]], 2, 1],
    ceilingScrape: [[['crate', 0.5, 0.7]], 6, 0.6], seraphLand: [[['hugeStep', 0.9], ['metalHit', 0.3, 1, 0.04]], 6, 0.4], flameBurst: [[['fireBurst', 0.7]], 4, 0.6], iceBurst: [[['glassBreak', 0.45, 1.3], ['steam', 0.4, 1.4]], 4, 0.6], iceCreak: [[['glassCrack', 0.45, 0.7]], 3, 0.8],
    glassCrack: [[['glassCrack', 0.75]], 4, 0.6], glassShatter: [[['glassBreak', 0.9]], 5, 0.5], shatter: [[['glassBreak', 0.9]], 5, 0.5], glassScrape: [[['nails', 0.34]], 4, 0.6], nails: [[['nails', 0.4, 0.9]], 4, 0.6], crateScrape: [[['crate', 0.5]], 3, 0.7], bells: [[['bells', 0.4]], 4, 0.6],
    tapeInsert: [[['tapeIn', 0.7]], 0, 0, 'ui'], lockerOpen: [[['lockerOpen', 0.6]], 3, 0.8], lockerClose: [[['lockerClose', 0.7]], 3, 0.8], bossDown: [[['collapse', 0.9], ['hugeStep', 1, 0.8]], 8, 0.4], pickup: [[['pickup', 0.55]]], dollTick: [[['windUp', 0.5, 1, 0, { dur: 0.35 }]], 3, 0.8],
    gelSquelch: [[['squelch', 0.6]], 3, 0.8], gelPour: [[['pour', 0.6], ['squelch', 0.5, 0.7]], 3, 0.8], gelDrip: [[['drip', 0.5, 0.85]], 3, 0.8], gelSizzle: [[['steam', 0.4, 1.3]], 3, 0.8], fuseHum: [[['elecLoop', 0.35, 1, 0, { dur: 0.9 }]], 3, 0.7], capsuleHum: [[['elecLoop', 0.6, 0.7, 0, { dur: 1.6 }]], 5, 0.5], pipeGroan: [[['groan', 0.6]], 7, 0.4],
    clothRip: [[['rip', 0.7]], 3, 0.7], zip: [[['zip', 0.55]], 3, 0.8], cloth: [[['rustle', 0.6]], 3, 0.7], batSwing: [[['whoosh', 0.6, 0.85]], 3, 0.9], batRoll: [[['metalTap', 0.35, 0.8], ['metalTap', 0.2, 0.9, 0.16], ['metalTap', 0.12, 1, 0.27]], 4, 0.8], pawStep: [[['softStep', 0.16, 1.7]], 2.2, 1.1], bigStep: [[['softStep', 0.62, 1]], 5, 0.8],
    steamHiss: [[['steam', 0.4, 1.1]], 3, 0.7], spark: [[['shock', 0.35, 1.3, 0, { dur: 0.3 }]], 3, 0.7], unlock: [[['lockerOpen', 0.5, 1.2], ['click', 0.6, 0.8]], 3, 0.8],
    magBite: [[['clamp', 0.7, 0.75], ['elecLoop', 0.4, 0.8, 0, { dur: 0.5 }]], 4, 0.6], haul: [[['gpDrag', 0.75, 1, 0, { dur: 1.5 }], ['haul', 0.25]], 4, 0.6], cableDrag: [[['gpDrag', 0.8, 1, 0, { dur: 1.3 }]], 3, 0.6],
    // (squeezing through a crack, the pack going on, and a hand on the scanner)
    squeezeIn: [[['gpSqIn', 0.85]]], squeezeOn: [[['gpSq', 0.75]]], squeezeOut: [[['gpSqOut', 0.85]]], packOn: [[['gpEquip', 0.9]]], scanSweep: [[['gpScan', 0.7, 1, 0, { dur: 0.95 }]], 3, 0.6], drillFold: [[['clamp', 0.7, 0.8], ['servo', 0.5, 0.9]], 6, 0.5], drillCough: [[['drillCough', 0.8]], 7, 0.4], drillBite: [[['drillBite', 0.95]]],
    surgeonWheeze: [[['maskBreath', 0.5, 0.62]], 3, 0.9], surgeonStep: [[['softStep', 0.6, 0.9], ['crate', 0.22, 1.1, 0.14, { dur: 0.5 }]], 3, 1], surgeonShing: [[['grind', 0.2, 1.9, 0, { dur: 0.4 }], ['metalTap', 0.3, 2.2, 0.1]], 3, 0.8], surgeonLock: [[['clamp', 0.6], ['elecLoop', 0.3, 0.8, 0.03, { dur: 0.8 }]], 3, 0.8], surgeonBite: [[['bone', 0.9], ['squelch', 0.7, 0.9, 0.05], ['thump', 0.8, 0.9]], 3, 0.6], wandererShuffle: [[['rustle', 0.35, 0.8], ['softStep', 0.3, 1.1, 0.08]], 2.5, 1]
  };
  const go = (L, t, out, vary) => { let any = null; for (const [n, v, r, at, o] of L) any = Foley.play(n, t + (at || 0), out, Object.assign({ vol: v, rate: r || 1, vary: vary === undefined ? 0.06 : vary }, o)) || any; return any; };
  for (const k in MAP) {
    const [L, ref, roll, bus] = MAP[k], old = SFX[k];
    SFX[k] = (t, pos, e) => { for (const q of L) if (!Foley.has(q[0])) return old && old(t, pos, e); go(L, t, pos ? Audio.dest(pos, 'sfx', ref || 2, roll || 0.9) : Audio.buses[bus || 'sfx']); };
  }
  const wrap = (k, clip, f) => { const old = SFX[k]; SFX[k] = (t, pos, e) => (Foley.has(clip) ? f(t, pos, e) : old && old(t, pos, e)); };
  const STEP = s => (s === SURFACE.METAL ? 'stepMetal' : s === SURFACE.WOOD ? 'stepWood' : 'stepHard');
  wrap('footstep', 'stepHard', (t, pos, s) => { const o = pos ? Audio.dest(pos, 'sfx', 1, 1.6) : Audio.buses.sfx; Foley.play(STEP(s), t, o, { vol: 0.34, vary: 0.08 }); if (Math.random() < 0.35) Foley.play('rustle', t, o, { vol: 0.1, vary: 0.1 }); });
  wrap('handHit', 'metalHit', (t, pos, s) => { const o = Audio.dest(pos, 'sfx', 2, 1); if (s === SURFACE.METAL) Foley.play('metalTap', t, o, { vol: 0.75, rate: 0.9 }); Foley.play('thump', t, o, { vol: 0.5, rate: 1.35 }); });
  { const ok = SFX.scanner; SFX.scanner = (t, pos, e) => { Foley.play('gpScanEnd', t, pos ? Audio.dest(pos, 'sfx', 3, 0.7) : Audio.buses.sfx, { vol: 0.8 }); ok(t, pos, e); }; }
  wrap('heartbeat', 'heart', (t, pos, g) => Foley.play('heart', t, Audio.buses.sfx, { vol: 0.9 * (typeof g === 'number' ? g : 1), vary: 0.02 }));
  // he screams: right in your face, whoever's ears they are
  wrap('scream', 'scream', t => Foley.play('scream', t, Audio.buses.scare || Audio.buses.sfx, { vol: 1, vary: 0.03 }));
  wrap('trolley', 'rollLoop', (t, pos, k) => Foley.play('rollLoop', t, Audio.dest(pos, 'sfx', 5, 0.5), { vol: 0.5 * (k === undefined ? 1 : k), rate: 0.8 + 0.5 * (k || 0), at: Math.random() * 2.4, dur: 0.34 }));
  wrap('drillRun', 'drillRun', (t, pos) => { const o = Audio.dest(pos, 'sfx', 7, 0.35); for (let i = 0; i < 2; i++) Foley.play('drillRun', t + i * 2.3, o, { vol: 0.7, rate: 1 + i * 0.12, vary: 0 }); });
  // somebody screaming a line: a real scream just ahead of the words, not a buzz on top of them
  const WHO = { MARIGOLD: ['woman', 1.1], CHERUB: ['woman', 1.18], THIMBLE: ['man', 1.28], SPOOLWRIGHT: ['scream', 0.95], SERAPH: ['monsterHurt', 0.8] };
  SFX.voiceScream = (t, pos, s) => { const [n, r] = WHO[s && s.who] || ['man', 0.97]; Foley.play(n, t, Audio.buses.sfx, { vol: 0.34, rate: r, dur: 0.85, vary: 0.03 }); };
  // one of the game's own sounds coming out of him: recorded, and played back through his throat
  const STOLEN = [['klaxon', 0.8], ['fireBell', 0.8], ['trainHorn', 0.8], ['shipHorn', 0.9], ['phone', 0.85], ['callBell', 0.7], ['cableBell', 0.8], ['doorSlam', 0.9], ['handFire', 0.8], ['deny', 0.8], ['lever', 0.85], ['drillCough', 0.85], ['glassBreak', 0.8], ['steam', 0.8], ['windUp', 0.7], ['man', 0.9], ['hurt', 0.85], ['woman', 0.8], ['kid', 0.85], ['kid', 0.72], ['evil', 0.9], ['evil', 0.8], ['alarmB', 0.85], ['squeal', 0.85], ['squeal', 0.7], ['baby', 0.8], ['catCry', 0.8]];
  // his throat is a broken speaker: nothing low, nothing high, and driven until it tears; a breath of static before and after
  const radio = (t, pos) => { const c = Audio.ctx, w = c.createWaveShaper(), h = c.createBiquadFilter(), l = c.createBiquadFilter(), g = c.createGain(), q = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 255.5 - 1; q[i] = Math.tanh(5 * x); } w.curve = q; h.type = 'highpass'; h.frequency.value = 480; h.Q.value = 0.9; l.type = 'lowpass'; l.frequency.value = 3100; l.Q.value = 1.5; g.gain.value = 0.55; w.connect(h); h.connect(l); l.connect(g); g.connect(Audio.dest(pos, 'sfx', 7, 0.4)); return w; };
  SFX.protoStolen = (t, pos, n) => { const q = STOLEN.find(x => x[0] === n) || STOLEN[Math.floor(Math.random() * STOLEN.length)]; const o = radio(t, pos); Foley.play('static', t, o, { vol: 0.1, rate: 1.2, dur: 0.2 }); Foley.play(q[0], t + 0.1, o, { vol: 0.6, rate: q[1], vary: 0.06, dur: 2.6 }); Foley.play('static', t + 2.5, o, { vol: 0.07, rate: 1.1, dur: 0.16 }); };
  // the building's own alarm while he is after you, up in the roof somewhere
  SFX.chaseAlarm = (t, pos, n) => Foley.play(n || 'klaxon', t, Audio.dest(pos, 'sfx', 14, 0.28), { vol: n === 'warSiren' ? 0.7 : 0.4, vary: 0.01 });
}
