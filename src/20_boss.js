// =====================================================================================
// BOSS: the Core Reactor fight (Phases I and II of the ending). Not built yet (that is the ending pass): it keeps
// the shape the rest of the game reads (active, mode, phase, hp) so the music, the companion, the admin panel and
// the hands can already ask "is the fight on?". Nothing arms it yet, so it is never active.
//   Phase I   the stair climb up the reactor scaffolding, the floor blowing out behind you; he seizes you, the
//             negation formula loads into the blue hand's three tubes (LeftHand.formula = 3) and you inject him
//             three times: the face, the chest, then the joint you choose
//   Phase II  he locks up, comes back, and throws you through the glass dome into Sunnyside Home
// =====================================================================================
const BOSS_PHASES = ['CLIMB', 'INJECT'];

const Boss = {
  active: false, mode: 'IDLE', phase: 0, hp: 3, maxHp: 3, t: 0,

  reset() { this.active = false; this.mode = 'IDLE'; this.phase = 0; this.hp = this.maxHp; this.t = 0; },
  // start the fight after a short beat (Stage D)
  arm(delay) { this.reset(); this.t = -(delay || 0); },
  update(dt) { if (this.active) this.t += dt; },
  // a hand that strikes him during the fight: nothing here takes a shock yet
  tryShock() { return false; },
  breaker() {},
  defeat() { this.active = false; this.mode = 'DEFEATED'; },
  submit() {}
};
