// =====================================================================================
// LOVEY: an original rose-pink plush ally met in the Deep Works (Act II, stages 6-9).
//   Very tall (about 3.4 m), skinny and long-limbed, in shaggy rose fur, badly hurt - heart-shaped head, one
//   button eye, one stitched X, floppy ears, a sewn heart patch, a split seam spilling stuffing, bandages, and
//   her left arm torn off at the shoulder. She never speaks (her voice box is gone); she nods, pats and points.
//   Gentle with friends: Posie rides on her shoulder, she pats you when you stand by her, and she follows a
//   few steps behind. Fierce with anything that comes for you: she charges and swats cherubs to pieces,
//   knocks the seraph out of the air and slams the Epxirtype back (a long stun, then a cooldown).
//   Colour: rose #d77a90 - the rose felt material, dulled with grime.
// =====================================================================================
const LOVEY_TINT = [1.15, 1.0, 1.12];   // a touch of light on her own magenta fur material (MAT.furMagenta)
// Lovey is silent; the others speak for her
const LOVEY_MEET = [
  ['MARIGOLD', 'She is alive... she is ALIVE! Lovey! Lovey, it is us. It is only us. You are safe now.'],
  ['THIMBLE', 'Is she... is she having a TEA PARTY? Down here? With her arm hanging off?'],
  ['MARIGOLD', 'It is what she did in the playroom. When the little ones were frightened, Lovey poured the tea. She is trying to feel safe.'],
  ['MARIGOLD', 'She set a place for Hugsley. Oh, Lovey... his cup is still full.'],
  ['THIMBLE', 'Easy, big girl... easy. Look at you - shaking like a loose bolt. Party\'s over. Come on.'],
  ['MARIGOLD', 'Her arm... it is still spilling stuffing. It has only been a few hours since he did that to her. Let me up, Lovey. Like before.'],
  ['THIMBLE', 'There she goes. She\'s with us now, Bud - and anything that wants us goes through her first.'],
  ['MARIGOLD', 'We all saw what Oliver did to you, Lovey. And to Hugsley. We will find him. I promise.']
];
// where she is hiding when you reach the fabrication line: the last place you would look for a 3.4 m monster.
// In the far west corner, between the belts and the piston-hall wall, she has laid out a children's tea party -
// a little round table, a pink tea set, three tiny chairs - and sits on the floor at it, shaking, holding a cup
// in her one hand. A plush bear and a bunny are her guests; the third chair is set for Hugsley, his name on a
// strip of masking tape, a tuft of his blue fur on the seat, and his cup still full. The set stays after she joins you.
const LOVEY_HIDE = [-13.1, -196.6];
const TEA_PARTY = { x: -11.75, z: -196.5, r: 0.42, h: 0.48 };

const Lovey = {
  active: false, pos: V3.create(), yaw: 0, walk: 0, phase: 0, sector: 6,
  mode: 'FOLLOW', target: null, cool: 0, swingT: 0, patT: 0, stillT: 0, lineCool: 0, met: false,
  head: V3.create(), shoulder: V3.create(), tmp: V3.create(), tmp2: V3.create(), m: M4.create(),

  // she is with you from the moment you find her (hiding on the fabrication line) to the very end
  found: false, shake: 0,
  reset() {
    if (Game.stage >= 7) this.found = true;
    this.active = this.found && Game.stage >= 6 && Game.stage <= 16;
    this.mode = 'FOLLOW'; this.target = null; this.cool = 4; this.hurtT = 0; this.stabCool = 0; this.swingT = 0; this.patT = 0; this.stillT = 0; this.lineCool = 0;
    if (!this.active) return;
    const b = Player.body.pos;
    // a few steps behind you and off to one side (never right on top of the camera), and never inside a wall
    const fx = -Math.sin(Player.yaw), fz = -Math.cos(Player.yaw);
    V3.set(this.pos, b[0] - fx * 3.6 - fz * 1.3, b[1], b[2] - fz * 3.6 + fx * 1.3); this.yaw = Player.yaw; this.vy = 0;
    if (Physics.pointInSolid(this.pos[0], this.pos[1] + 1, this.pos[2], LAYER.SOLID)) V3.set(this.pos, b[0] - fx * 2, b[1], b[2] - fz * 2);
    this.sector = Level.sectorAt(this.pos[0], this.pos[2]);
  },
  // arriving on the fabrication line: she is missing, somewhere on this floor
  meet() {
    this.reset();
    if (this.found) return;
    Dialogue.say('MARIGOLD', 'This is the line where it happened. A few hours ago. Lovey crawled away down here after he stabbed her - she has to be here somewhere.');
  },
  // you find her, curled up and trembling
  discover() {
    this.found = true; this.met = true; this.active = true;
    V3.set(this.pos, LOVEY_HIDE[0], 0, LOVEY_HIDE[1]); this.yaw = Math.PI / 2; this.mode = 'FOLLOW'; this.cool = 3;
    this.sector = Level.sectorAt(this.pos[0], this.pos[2]);
    sfx('cherubFlee', this.pos); Player.addTrauma(0.2);
    for (const [who, line] of LOVEY_MEET) Dialogue.say(who, line);
  },
  // before you find her: hiding, shaking, facing the wall
  updateHiding(dt) {
    this.shake += dt;
    if (Game.stage !== 6 || !Game.isGameplay()) return;
    const b = Player.body.pos;
    if (Math.hypot(b[0] - LOVEY_HIDE[0], b[2] - LOVEY_HIDE[1]) < 4.2) this.discover();
  },
  carrying() { return this.active && !(typeof Act3 !== 'undefined' && Act3.posieDown()); },
  // where Posie sits: on her shoulder
  seat(out) {
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), bob = Math.abs(Math.sin(this.phase)) * 0.04 * this.walk;
    // perched on her left shoulder (where the arm was torn off), beside the head
    const x = -0.34, z = 0.06;
    out[0] = this.pos[0] + x * c + z * s; out[1] = this.pos[1] + 2.83 + bob; out[2] = this.pos[2] - x * s + z * c;
    return out;
  },

  update(dt) {
    if (!this.found) { this.updateHiding(dt); return; }
    if (!this.active) return;
    // the Epxirtype fights back: if it reaches her it stabs her - she staggers, stuffing spills, then she gets
    // back up and keeps going (she never goes down for good)
    this.hurtT = Math.max(0, (this.hurtT || 0) - dt); this.stabCool = Math.max(0, (this.stabCool || 0) - dt);
    { const M = Monster;
      if (M.active && M.visible && !M.inVent && M.stunTimer <= 0 && this.stabCool <= 0 && Math.hypot(M.pos[0] - this.pos[0], M.pos[2] - this.pos[2]) < 2.6) {
        this.stabCool = 9; this.hurtT = 1.6; this.wounds = (this.wounds || 0) + 1; this.mode = 'FOLLOW'; this.target = null;
        V3.set(this.tmp, this.pos[0], 2.2, this.pos[2]);
        Particles.burst(this.tmp, 22, 'debris'); Particles.burst(this.tmp, 8, 'spark');
        sfx('handHitFlesh', this.tmp); sfx('screech', M.pos); M.armReach = 1;
        const dx = this.pos[0] - M.pos[0], dz = this.pos[2] - M.pos[2], d = Math.hypot(dx, dz) || 1;
        this.pos[0] += dx / d * 1.4; this.pos[2] += dz / d * 1.4;
        if (this.wounds === 1) Dialogue.say('MARIGOLD', 'Lovey! ...She is up. She is still up. Keep going!');
      }
    }
    if (this.hurtT > 0) { this.walk = damp(this.walk, 0, 6, dt); this.phase += dt * 2; return; }
    this.cool = Math.max(0, this.cool - dt); this.lineCool = Math.max(0, this.lineCool - dt); this.swingT = Math.max(0, this.swingT - dt);
    // now and then, even with nothing to fight, she opens that huge mouth on its own - a ragged snarl or a long
    // low growl - then shuts it again
    this.gapeT = Math.max(0, (this.gapeT || 0) - dt); this.gapeCool = (this.gapeCool === undefined ? 10 : this.gapeCool) - dt;
    if (this.gapeCool <= 0) { this.gapeCool = 12 + gameRng() * 16; this.gapeT = 1.2 + gameRng() * 1.4; sfx(gameRng() < 0.5 ? 'loveySnarl' : 'loveyGrowl', this.pos); }
    const b = Player.body.pos, P = this.pos;
    const dp = Math.hypot(b[0] - P[0], b[2] - P[2]);
    // look for something to fight: the Epxirtype near you first, then cherubs and the seraph
    if (this.mode === 'FOLLOW' && this.cool <= 0) {
      const M = Monster;
      if (M.active && M.visible && !M.inVent && Math.hypot(M.pos[0] - b[0], M.pos[2] - b[2]) < (Streaming.current === 17 ? 15 : 11)) { this.mode = 'CHARGE'; this.target = { kind: 'monster', pos: M.pos }; }
      else {
        for (const c of Enemies.cherubs) {
          if (c.dead || c.state === 'GONE' || !Streaming.visible[c.sector]) continue;
          if (Math.hypot(c.pos[0] - P[0], c.pos[2] - P[2]) < 10) { this.mode = 'CHARGE'; this.target = { kind: 'cherub', c, pos: c.pos }; break; }
        }
        const S = Enemies.seraph;
        if (this.mode === 'FOLLOW' && S.active && (S.state === 'CHASE' || S.state === 'DROP') && Math.hypot(S.pos[0] - P[0], S.pos[2] - P[2]) < 11) { this.mode = 'CHARGE'; this.target = { kind: 'seraph', pos: S.pos }; }
      }
      if (this.mode === 'CHARGE') { sfx('loveyGrowl', P); this.roam = null; }
    }
    let goal = null, speed = 0;
    if (this.mode === 'CHARGE') {
      const T = this.target;
      goal = T.pos;
      const d = Math.hypot(goal[0] - P[0], goal[2] - P[2]);
      if (d < (T.kind === 'monster' ? 2.2 : 1.3)) this.strike(T);
      else if (d > 20 || (T.kind === 'cherub' && (T.c.dead || T.c.state === 'GONE')) || (T.kind === 'a3cherub' && T.c.dead)) { this.mode = 'FOLLOW'; this.target = null; }
      speed = 6.5;
    } else {
      // her own mind: she does not trail at your heel. Close by she wanders off on her own and keeps watch
      // (often round a corner or out of sight); only once you have got well ahead does she come after you,
      // and if she has fallen right behind she catches up somewhere you are not looking
      this.roamCool = (this.roamCool === undefined ? 8 : this.roamCool) - dt;
      if ((dp > 26 && !this.seen()) || dp > 42 || this.fell) { const back = Companion.trailPoint(7, this.tmp2); V3.copy(P, back); this.vy = 0; this.fell = false; this.roam = null; return; }
      if (dp > 11) { this.roam = null; goal = Companion.trailPoint(6, this.tmp); speed = dp > 18 ? 5.0 : 3.0; }
      else if (this.roam) {
        if (Math.hypot(this.roam[0] - P[0], this.roam[2] - P[2]) > 0.6) { goal = this.roam; speed = 2.2; this.roamStuck = (this.roamStuck || 0) + dt; if (this.roamStuck > 9) this.roam = null; }
        else { this.roamWait -= dt; if (this.roamWait <= 0) this.roam = null; }
      } else if (this.roamCool <= 0 && Game.threat < 0.3) {
        this.roamCool = 14 + gameRng() * 16;
        for (let k = 0; k < 8; k++) {
          const a = gameRng() * Math.PI * 2, r = 4 + gameRng() * 6;
          const x = b[0] + Math.cos(a) * r, z = b[2] + Math.sin(a) * r;
          if (Level.sectorAt(x, z) !== Streaming.current) continue;
          V3.set(this.tmp, P[0], 1.2, P[2]); V3.set(this.tmp2, x, 1.2, z);
          if (!Physics.lineOfSight(this.tmp, this.tmp2, LAYER.SOLID)) continue;
          this.roam = V3.create(x, 0, z); this.roamWait = 6 + gameRng() * 10; this.roamStuck = 0; break;
        }
      }
    }
    if (goal) {
      const dx = goal[0] - P[0], dz = goal[2] - P[2], d = Math.hypot(dx, dz) || 1;
      const v = Math.min(speed, d * 2.4);
      CharPhys.move(this, P, dx / d * v * dt, dz / d * v * dt, 0.42, dt);
      this.yaw = this.yaw + wrapAngle(Math.atan2(-dx, -dz) - this.yaw) * Math.min(1, dt * 6);
      this.walk = damp(this.walk, clamp(v / 4, 0, 1), 6, dt);
    } else {
      // standing guard: she turns her whole body slowly toward you now and then, never just her head
      if (!this.roam && dp > 5) this.yaw = this.yaw + wrapAngle(Math.atan2(-(b[0] - P[0]), -(b[2] - P[2])) - this.yaw) * Math.min(1, dt * 0.6);
      this.walk = damp(this.walk, 0, 6, dt);
      CharPhys.move(this, P, 0, 0, 0.42, dt);
    }
    // walk into her and you push her (gently) out of the way; she won't go through walls doing it
    CharPhys.shove(this, P, 0.45, dt);
    this.phase += dt * (2 + this.walk * 5);
    this.sector = Level.sectorAt(P[0], P[2]);
    // gentle: stand still beside her for a few seconds and she gives you a soft pat
    const still = Math.hypot(Player.body.vel[0], Player.body.vel[2]) < 0.2 && dp < 2.8 && this.mode === 'FOLLOW';
    this.stillT = still ? this.stillT + dt : 0;
    this.patT = Math.max(0, this.patT - dt);
    if (this.stillT > 5 && this.patT <= 0 && Game.threat < 0.3) {
      this.patT = 30; this.stillT = 0;
      Player.addTrauma(0.05); sfx('footstep', P);
    }
  },
  seen() {
    V3.set(this.tmp2, this.pos[0] - Player.eyePos[0], 1.5, this.pos[2] - Player.eyePos[2]);
    return V3.dot(this.tmp2, Renderer.camFwd) / (Math.hypot(this.tmp2[0], this.tmp2[2]) || 1) > 0.35;
  },
  // a big two-armed swat
  strike(T) {
    const P = this.pos;
    this.swingT = 0.6; this.mode = 'FOLLOW'; this.target = null;
    V3.set(this.tmp, T.pos[0], 1.0, T.pos[2]);
    if (T.kind === 'monster') {
      Monster.stunTimer = Math.max(Monster.stunTimer, 3.5); Monster.flinchAmt = 1;
      Particles.burst(this.tmp, 20, 'spark'); sfx('boom'); Audio.boom();
      Player.addTrauma(0.35); this.cool = 22;
      // she pins it down for a long time - long enough for a train - and her blows count in the vault fight
      Monster.stunTimer = Math.max(Monster.stunTimer, 7);
      const V = DeepWorks.vault;
      if (V && V.active && V.mode === 'P1') { V.hp = Math.max(4, V.hp - 1); V.hitFlash = 1; sfx('monsterHurt', Monster.pos); }
      // in the Heart she tears into it: it goes down for a long time and her blows show on its health
      const H = Act3.heart;
      if (H && H.mode === 'FIGHT') {
        Monster.stunTimer = Math.max(Monster.stunTimer, 9); this.cool = 15;
        H.hp = Math.max(H.clamps >= 2 ? 1 : 2, H.hp - 1); sfx('monsterHurt', Monster.pos);
        Particles.burst(this.tmp, 30, 'debris');
        if (!H.loveyHit) { H.loveyHit = true; Dialogue.say('THIMBLE', 'Lovey knocked it flat! It\'s down - go for a clamp, NOW!'); }
      }
    } else if (T.kind === 'a3cherub') {
      Act3.breakCherub(T.c); this.cool = 1.6;
    } else if (T.kind === 'cherub') {
      T.c.dead = true; Particles.burst(this.tmp, 24, 'debris'); sfx('shatter', this.tmp);
      this.cool = 2;
    } else {
      Enemies.stunSeraph(3.5); sfx('handHit', this.tmp, SURFACE.METAL);
      this.cool = 8;
    }
  },

  submitHiding(vis) {
    if (Game.stage !== 6 || !Sculpt.ready('lv_body')) return;
    const sec = Level.sectorAt(LOVEY_HIDE[0], LOVEY_HIDE[1]); if (!vis[sec]) return;
    const R = RenderQueue, x = LOVEY_HIDE[0], z = LOVEY_HIDE[1], sh = Math.sin(this.shake * 31) * 0.012, Y = -Math.PI / 2;
    const tint = it => { if (it) { it.tint[0] = LOVEY_TINT[0]; it.tint[1] = LOVEY_TINT[1]; it.tint[2] = LOVEY_TINT[2]; } return it; };
    // sitting on the floor at the little table (far too big for any chair): her hips on the floor (the standing
    // legs are sunk out of sight and a seated pair drawn instead, stretched out under the table), hunched over,
    // head bowed and tilted, her one long arm reaching across to hold the teapot by its handle
    // (in compose, a positive pitch tips the top of a model backward, so a forward hunch is a negative pitch)
    const lean = 0.1, hipY = 0.25, by = hipY - 1.62;
    tint(R.trs('lv_body', MAT.furMagenta, x + sh, by, z, Y, -lean, sh * 3, 1, 1, 1));
    tint(R.trs('lv_head', MAT.furMagenta, x + 2.94 * lean + sh, by + 2.92, z + 0.02, Y, -0.42, -0.24 + sh * 4, 1.5, 1.5, 1.5));
    const hx = x + 1.62 * lean;
    for (const side of [-1, 1]) {
      const zz = z + side * 0.14;
      V3.set(this.tmp, hx, hipY, zz); V3.set(this.tmp2, hx + 0.72, hipY + 0.12, zz + side * 0.05);
      tint(R.seg('cyl', MAT.furMagenta, this.tmp, this.tmp2, 0.1));
      tint(R.trs('sphere', MAT.furMagenta, this.tmp2[0], this.tmp2[1], this.tmp2[2], 0, 0, 0, 0.1, 0.1, 0.1));
      V3.set(this.tmp, hx + 1.32, 0.13, zz + side * 0.08);
      tint(R.seg('cyl', MAT.furMagenta, this.tmp2, this.tmp, 0.083));
      // big flat yellow felt feet (like her hand) standing up on their heels, toes to the ceiling
      const f = R.trs('sphere', MAT.paint, hx + 1.38, 0.2, zz + side * 0.08, 0, 0, 0, 0.06, 0.19, 0.095);
      if (f) { f.tint[0] = 1.0; f.tint[1] = 0.95; f.tint[2] = 0.8; }
    }
    const sx = x + 2.74 * lean + sh, sy = by + 2.74, sz = z + 0.38, ap = 1.0 + Math.sin(this.shake * 23) * 0.012, ay = Y + 0.29;
    if (Sculpt.ready('lv_arm')) tint(R.trs('lv_arm', MAT.furMagenta, sx, sy, sz, ay, ap, -0.05, 1, 0.7, 1));
    if (Sculpt.ready('lv_hand')) { const h = R.trs('lv_hand', MAT.paint, sx, sy, sz, ay, ap, -0.05, 1, 0.7, 1); if (h) { h.tint[0] = 1.0; h.tint[1] = 0.95; h.tint[2] = 0.8; } }
  },
  // the tea party itself (drawn from the fabrication line on, before and after she joins you)
  submitTeaParty(vis) {
    if (Game.stage < 6 || Game.stage > 9) return;
    const T = TEA_PARTY, sec = Level.sectorAt(T.x, T.z); if (!vis[sec]) return;
    const R = RenderQueue, tc = (it, r, g, b) => { if (it) { it.tint[0] = r; it.tint[1] = g; it.tint[2] = b; } return it; };
    const pink = [1.05, 0.62, 0.72], cream = [1.0, 0.92, 0.84];
    // the table: a round pink top on one fat leg, a lace cloth over it
    tc(R.trs('cyl', MAT.paint, T.x, T.h - 0.04, T.z, 0, 0, 0, T.r, 0.04, T.r), ...pink);
    tc(R.trs('cyl', MAT.clothCream, T.x, T.h, T.z, 0, 0, 0, T.r + 0.05, 0.008, T.r + 0.05), ...cream);
    for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2; tc(R.trs('sphereLow', MAT.clothCream, T.x + Math.cos(a) * (T.r + 0.05), T.h - 0.022, T.z + Math.sin(a) * (T.r + 0.05), 0, 0, 0, 0.024, 0.026, 0.024, false), 0.85, 0.78, 0.7); }
    tc(R.trs('cyl', MAT.paint, T.x, 0, T.z, 0, 0, 0, 0.055, T.h - 0.04, 0.055), ...pink);
    tc(R.trs('cyl', MAT.paint, T.x, 0, T.z, 0, 0, 0, 0.2, 0.03, 0.2), ...pink);
    // the teapot in the middle: pink with white dots of glaze, a spout, a lid and a loop handle
    const ty = T.h + 0.008;
    tc(R.trs('sphere', MAT.porcelain, T.x, ty + 0.085, T.z, 0, 0, 0, 0.1, 0.085, 0.1), 1.05, 0.7, 0.78);
    tc(R.trs('sphere', MAT.porcelain, T.x, ty + 0.17, T.z, 0, 0, 0, 0.05, 0.02, 0.05), 1.05, 0.7, 0.78);
    tc(R.trs('sphere', MAT.porcelain, T.x, ty + 0.195, T.z, 0, 0, 0, 0.016, 0.016, 0.016), 1.0, 0.95, 0.9);
    tc(R.trs('cone', MAT.porcelain, T.x + 0.08, ty + 0.06, T.z, 0, 0, -0.9, 0.025, 0.12, 0.025), 1.05, 0.7, 0.78);
    tc(R.trs('torus', MAT.porcelain, T.x - 0.1, ty + 0.1, T.z, 0, Math.PI / 2, 0, 0.045, 0.045, 0.045), 1.05, 0.7, 0.78);
    // the places: Lovey's own (west, by her), the bear (north), the bunny (east), Hugsley (south)
    const places = [[0, 1, 'bear'], [1, 0, 'bunny'], [0, -1, 'hugsley'], [-1, 0, 'lovey']];
    for (const [dx, dz, who] of places) {
      const px = T.x + dx * 0.3, pz = T.z + dz * 0.3;
      tc(R.trs('cyl', MAT.porcelain, px, ty, pz, 0, 0, 0, 0.065, 0.006, 0.065), ...cream);
      {
        tc(R.trs('cyl', MAT.porcelain, px, ty + 0.006, pz, 0, 0, 0, 0.034, 0.045, 0.034), 1.05, 0.7, 0.78);
        tc(R.trs('torus', MAT.porcelain, px + 0.04, ty + 0.03, pz, 0, Math.PI / 2, 0, 0.016, 0.016, 0.016), 1.05, 0.7, 0.78);
        // tea in the cup: Hugsley's is full to the brim; the guests' are half drunk (pretend)
        tc(R.trs('cyl', MAT.paint, px, ty + (who === 'hugsley' ? 0.048 : 0.03), pz, 0, 0, 0, 0.03, 0.003, 0.03), 0.42, 0.24, 0.12);
      }
      if (who === 'lovey') continue;
      // a child's chair pulled up to the table, facing in
      const cx = T.x + dx * 0.78, cz = T.z + dz * 0.78, cyw = Math.atan2(dx, dz);
      const ca = Math.cos(cyw), sa = Math.sin(cyw);
      const at = (lx, lz) => [cx + lx * ca + lz * sa, cz - lx * sa + lz * ca];
      tc(R.trs('box', MAT.wood, cx, 0.28, cz, cyw, 0, 0, 0.34, 0.04, 0.34), 1.0, 0.78, 0.82);
      for (const [lx, lz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) { const [qx, qz] = at(lx, lz); tc(R.trs('box', MAT.wood, qx, 0.13, qz, cyw, 0, 0, 0.035, 0.26, 0.035), 0.95, 0.72, 0.76); }
      { const [qx, qz] = at(0, 0.16); tc(R.trs('box', MAT.wood, qx, 0.52, qz, cyw, 0, 0, 0.34, 0.26, 0.035), 1.0, 0.78, 0.82); }
      if (who === 'bear') {
        // a worn plush bear, slumped, one button eye hanging by a thread
        tc(R.trs('sphere', MAT.furTan, cx, 0.43, cz, cyw, 0, 0, 0.13, 0.14, 0.11), 1.0, 0.9, 0.8);
        tc(R.trs('sphere', MAT.furTan, cx, 0.64, cz - dz * 0.02, cyw, 0.15, 0.1, 0.105, 0.1, 0.1), 1.0, 0.9, 0.8);
        for (const e of [-1, 1]) { const [qx, qz] = at(e * 0.075, 0.0); tc(R.trs('sphere', MAT.furTan, qx, 0.73, qz, cyw, 0, 0, 0.04, 0.04, 0.025), 1.0, 0.9, 0.8); }
        { const [qx, qz] = at(0, -0.095); tc(R.trs('sphere', MAT.furTan, qx, 0.61, qz, cyw, 0, 0, 0.045, 0.035, 0.03), 1.1, 1.0, 0.9); }
        { const [qx, qz] = at(-0.04, -0.09); tc(R.trs('sphere', MAT.rubber, qx, 0.67, qz, 0, 0, 0, 0.014, 0.014, 0.01), 0.2, 0.2, 0.2); }
        { const [qx, qz] = at(0.045, -0.1); tc(R.trs('sphere', MAT.rubber, qx, 0.6, qz, 0, 0, 0, 0.014, 0.014, 0.01), 0.2, 0.2, 0.2); }
        for (const e of [-1, 1]) { const [qx, qz] = at(e * 0.13, -0.05); tc(R.trs('sphere', MAT.furTan, qx, 0.44, qz, cyw, 0.4, e * 0.3, 0.045, 0.09, 0.045), 1.0, 0.9, 0.8); }
      } else if (who === 'bunny') {
        // a grubby white bunny with long ears, one folded over
        tc(R.trs('sphere', MAT.furLight, cx, 0.42, cz, cyw, 0, 0, 0.11, 0.13, 0.1), 0.95, 0.92, 0.9);
        tc(R.trs('sphere', MAT.furLight, cx, 0.6, cz, cyw, 0, 0, 0.09, 0.085, 0.085), 0.95, 0.92, 0.9);
        { const [qx, qz] = at(-0.04, 0.01); tc(R.trs('sphere', MAT.furLight, qx, 0.75, qz, cyw, 0, -0.15, 0.03, 0.11, 0.022), 0.95, 0.9, 0.88); }
        { const [qx, qz] = at(0.06, 0.02); tc(R.trs('sphere', MAT.furLight, qx, 0.7, qz, cyw, 0, 1.2, 0.03, 0.1, 0.022), 0.95, 0.9, 0.88); }
        for (const e of [-1, 1]) { const [qx, qz] = at(e * 0.035, -0.08); tc(R.trs('sphere', MAT.rubber, qx, 0.62, qz, 0, 0, 0, 0.012, 0.012, 0.01), 0.15, 0.12, 0.12); }
        { const [qx, qz] = at(0, -0.085); tc(R.trs('sphere', MAT.furLight, qx, 0.585, qz, 0, 0, 0, 0.014, 0.01, 0.01), 1.2, 0.6, 0.7); }
      } else {
        // Hugsley's place: the chair is empty but for a tuft of his blue fur; his name is on the backrest
        { const [qx, qz] = at(0.03, 0.02); tc(R.trs('sphereLow', MAT.furBlue, qx, 0.315, qz, cyw + 0.6, 0, 0, 0.07, 0.03, 0.05), 1, 1, 1); }
        { const [qx, qz] = at(-0.05, -0.05); tc(R.trs('sphereLow', MAT.furBlue, qx, 0.31, qz, cyw - 0.4, 0, 0, 0.04, 0.02, 0.03), 1, 1, 1); }
        if (Gear.hugsleyCard) {
          const [qx, qz] = at(0, 0.14);
          V3.set(this.tmp, qx, 0.55, qz);
          V3.set(this.tmp2, ca, 0, -sa); const N = V3.set(this.head, sa, 0, ca);
          V3.set(this.shoulder, 0, 1, 0);
          basisMatrix(this.m, this.tmp, this.tmp2, this.shoulder, N, 0.26, 0.06, 1);
          AssetQueue.push(Gear.hugsleyCard, this.m, false);
        }
      }
    }
    // her own chair: squashed flat under her when she tried to sit on it
    const bx = LOVEY_HIDE[0] - 0.1, bz = LOVEY_HIDE[1] - 0.75;
    tc(R.trs('box', MAT.wood, bx, 0.03, bz, 0.5, 0, 0.1, 0.34, 0.04, 0.34), 1.0, 0.78, 0.82);
    tc(R.trs('box', MAT.wood, bx + 0.18, 0.03, bz - 0.2, 1.3, 0, 0, 0.34, 0.035, 0.26), 1.0, 0.78, 0.82);
    for (const [lx, lz, a] of [[0.25, 0.1, 0.3], [-0.2, 0.25, 1.9], [0.05, -0.35, 2.6]]) tc(R.trs('box', MAT.wood, bx + lx, 0.02, bz + lz, a, Math.PI / 2, 0, 0.035, 0.26, 0.035), 0.95, 0.72, 0.76);
  },
  submit(vis) {
    this.submitTeaParty(vis);
    if (!this.found) { this.submitHiding(vis); return; }
    if (!this.active || !vis[this.sector] || !Sculpt.ready('lv_body')) return;
    const R = RenderQueue, P = this.pos, yaw = this.yaw, sw = Math.sin(this.phase), walk = this.walk;
    const tint = it => { if (it) { it.tint[0] = LOVEY_TINT[0]; it.tint[1] = LOVEY_TINT[1]; it.tint[2] = LOVEY_TINT[2]; } return it; };
    const lean = walk * 0.06 + (this.swingT > 0 ? 0.2 : 0) - (this.hurtT > 0 ? Math.sin(Math.min(1, this.hurtT / 1.6) * Math.PI) * 0.45 : 0);
    // she limps: every other step dips lower and the hurt leg drags
    const bob = (Math.abs(sw) * 0.06 - (sw < 0 ? Math.abs(sw) * 0.07 : 0)) * walk;
    tint(R.trs('lv_body', MAT.furMagenta, P[0], P[1] + bob, P[2], yaw, lean, (sw * 0.035 + (sw < 0 ? 0.04 : 0)) * walk, 1, 1, 1));
    // local point helper: (x right, y up, z back) -> world
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const pt = (o, x, y, z) => { o[0] = P[0] + x * c + z * s; o[1] = P[1] + y + bob; o[2] = P[2] - x * s + z * c; return o; };
    // her head, stooped a little forward
    pt(this.head, 0, 2.94 - lean * 0.25, -lean * 0.7);
    // her head always faces straight ahead with her body (she never looks around), a toothy grin; when she goes
    // for something the lips pull back off her fangs
    const angry = this.mode === 'CHARGE' || this.swingT > 0 || this.gapeT > 0 || (Monster.active && Monster.visible && Math.hypot(Monster.pos[0] - P[0], Monster.pos[2] - P[2]) < 9);
    const hm = angry && Sculpt.ready('lv_head_snarl') ? 'lv_head_snarl' : 'lv_head';
    tint(R.trs(hm, MAT.furMagenta, this.head[0], this.head[1], this.head[2], yaw, 0.18 + lean * 0.4 + (angry ? -0.08 : 0), 0, 1.5, 1.5, 1.5));
    // her one long arm swings as she walks and comes up high for a swat
    if (Sculpt.ready('lv_arm')) {
      pt(this.shoulder, 0.38, 2.74, 0);
      const swing = this.swingT > 0 ? -2.5 * Math.sin(this.swingT / 0.6 * Math.PI) : sw * 0.3 * walk;
      tint(R.trs('lv_arm', MAT.furMagenta, this.shoulder[0], this.shoulder[1], this.shoulder[2], yaw, swing, -0.08, 1, 1, 1));
      // her yellow plush hand with a worn black patch on the palm
      if (Sculpt.ready('lv_hand')) { const h = R.trs('lv_hand', MAT.paint, this.shoulder[0], this.shoulder[1], this.shoulder[2], yaw, swing, -0.08, 1, 1, 1); if (h) { h.tint[0] = 1.0; h.tint[1] = 0.95; h.tint[2] = 0.8; } }
    }
  }
};
