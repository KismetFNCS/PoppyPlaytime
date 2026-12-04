// =====================================================================================
// BANTER: one line when you first walk into an area - something worth knowing about it, said once. That is all:
// there is no idle chatter while you explore and nobody answers it. The line is idle priority (Dialogue.chat):
// it never queues behind anything, never plays during a chase, a scare, a boss, a scene or a tape, and any scene
// line cuts it off. Each area lists alternatives in order; the first one whose speaker is with you is said
// (Posie only once she is actually with you, Morsel only while he is).
// =====================================================================================
const BANTER = {
  0: { enter: [['THIMBLE', 'The Intake. Scanners still work - blue hand on the blue one, red on the red.']] },
  2: { enter: [['THIMBLE', 'The Pressure Gallery. If you hear ticking up in the rafters, Bud... that\'s Samuel\'s legs. Walk the other way.']] },
  3: { enter: [['THIMBLE', 'The Spool Foundry. Don\'t run unless he\'s already seen you. Running is how he finds you.']] },
  4: { enter: [['THIMBLE', 'The freight lift. Cables are holding. Probably...']] },
  5: { enter: [['THIMBLE', 'The Loom. Those power nodes on the walls are the only weapon we\'ve got. Latch, then strike.']] },
  6: { enter: [['THIMBLE', 'The station yard. Last place any of us saw daylight...']] },
  7: { enter: [['THIMBLE', 'The Fabrication Line. Stay off the belts, unless you fancy being a toy.']] },
  8: { enter: [['MARIGOLD', 'The drainage catacombs. Everything this factory wanted to forget ran down here.'], ['THIMBLE', 'Watch the gel. It\'s pink, it\'s slick, and it is NOT strawberry.']] },
  9: { enter: [['THIMBLE', 'The Sorting Hub. When the intercom calls a colour, those containers move. Whether you\'re in the way or not.']] },
  10: { enter: [['SPOOLWRIGHT', '(from the cradle) There they are. My old co-workers. Did you miss the smell of the line?']] },
  17: { enter: [['MARIGOLD', 'The Heart. Everything in this factory runs off that core. Him too.'], ['THIMBLE', 'The Heart. Everything down here runs off that core... him too.']] }
};
const Banter = {
  seen: {}, enterT: -1, pendingSector: -1,
  reset() { this.seen = {}; this.enterT = -1; this.pendingSector = -1; },
  calm() { return Game.isGameplay() && state !== STATE.CHASE_SEQUENCE && !Game.chaseActive && Game.threat < 0.3 && !Boss.active && !Player.hidden && Dialogue.canChat() && !(typeof DeepWorks !== 'undefined' && DeepWorks.broadcastLocked()); },
  // a line can be said if its speaker is here: Posie only once she is with you, Morsel only while he is
  castHere(lines) {
    for (const [sp] of lines) {
      if (sp === 'MARIGOLD' && !(typeof ClaraTalk !== 'undefined' && ClaraTalk.posieHere())) return false;
      if (sp === 'THIMBLE' && Cast.plush && Cast.plush.hidden) return false;
    }
    return true;
  },
  update(dt) {
    const sec = Streaming.current, B = BANTER[sec];
    if (!B || !Game.isGameplay() || this.seen[sec]) return;
    // a new area: one line a few seconds after you walk in (retried until it can be said, given up after 40 s)
    if (this.pendingSector !== sec) { this.pendingSector = sec; this.enterT = 5; }
    this.enterT -= dt;
    if (this.enterT <= 0 && this.calm()) {
      const line = B.enter.find(l => this.castHere([l]));
      if (!line || Dialogue.chat([line])) this.seen[sec] = true;
    }
    if (this.enterT < -40) this.seen[sec] = true;
  }
};
