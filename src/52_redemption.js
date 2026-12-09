// ============================================================================================================
// CLARA AND SAMUEL TURN. In the escape, Cherubin Clara and Scythe-Hound Samuel - both made out of Sunbeam
// House children - hear the children in the walls and turn on the factory. They never become your friends;
// they do it for the children. Clara slows the core from the inside (ten more seconds on the clock), and
// Samuel, once, comes down out of the dark and pins Harlan's body when it gets close to you. As the factory
// goes, they stay behind to make sure it burns.
// ============================================================================================================
const Redemption = {
  t: 0, said: false, pinned: false, tmp: V3.create(),
  reset() { this.t = 0; this.said = false; this.pinned = false; },
  update(dt) {
    const E = typeof Act3 !== 'undefined' ? Act3.escape : null;
    if (Game.stage < 11) { if (this.t) this.reset(); return; }
    if (!E) return;
    this.t += dt;
    if (!this.said && this.t > 6) {
      this.said = true;
      E.t += 10;
      sfx('musicBox', Player.body.pos); sfx('watchTick', Player.body.pos);
      Dialogue.say('CHERUB_COLD', '(from a vent above you, the mask gone, her voice clear and grown-up) Rich. We can hear them. All of the Sunbeam House children, in the walls. They want it gone.');
      Dialogue.say('SERAPH', '(a deep rumble, and for once the ticking is steady) Sunbeam... House... remembers. We burn it... for them.');
      Dialogue.say('THIMBLE', 'Clara? Samuel? You\'re... helping us?');
      Dialogue.say('CHERUB_COLD', 'Not you. Them. I have slowed the core - ten more seconds. Do not waste them, sweetie. Samuel will deal with the tall one.');
      GrabPack.showHint('CLARA SLOWED THE CORE: +10 s');
    }
    // Samuel comes down on Harlan's body, once, when it gets close to you
    const HB = typeof HarlanBody !== 'undefined' ? HarlanBody : null;
    if (this.said && !this.pinned && HB && HB.C && HB.phase === 'HUNT' && HB.grace <= 0 && HB.grabT <= 0 && V3.dist(HB.C.pos, Player.body.pos) < 7.5) {
      this.pinned = true;
      HB.stun = 8; HB.sub = 'STUN';
      const p = HB.C.pos;
      V3.set(this.tmp, p[0], 1.8, p[2]);
      sfx('seraphLand', this.tmp); Audio.boom(); Player.addTrauma(0.6);
      Particles.burst(this.tmp, 40, 'debris'); Particles.burst(this.tmp, 24, 'spark');
      Lights.pulse(this.tmp, 1, 0.45, 0.3, 9, 6, 0.6, 1);
      Dialogue.clear();
      Dialogue.say('SERAPH', '(his scythe legs slam down round the television, pinning it to the floor) ...not... THIS... one.');
      Dialogue.say('USHER', '(the screen hissing under the blades) Samuel - get OFF me - I MADE you -');
      Dialogue.say('SERAPH', 'You... made... ALL of us. Go, little worker. GO.');
      GrabPack.showHint('SAMUEL IS HOLDING HARLAN - RUN');
    }
  }
};
