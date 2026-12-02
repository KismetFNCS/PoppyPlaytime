// =====================================================================================
// WALL PHONES: old rotary phones on the factory walls. Walk near one and it rings; press [E] to answer.
// Each line has one call on it - an old answering-machine tape, a child, Harlan Smithers, Chuckles, or the
// Epxirtype doing somebody else's voice - and your friends react afterwards.
// =====================================================================================
// sector, x, y, z, yaw (the way the phone faces, out of the wall), call
const PHONES = [
  [6, -13.93, 1.5, -147.5, -Math.PI / 2, 'dale'],
  [6, 9.13, 1.5, -141.7, -Math.PI / 2, 'records'],
  [1, 11.93, 1.5, -20.5, Math.PI / 2, 'child'],
  [2, -9.93, 1.5, -30.5, -Math.PI / 2, 'cherub'],
  [3, 5.93, 1.5, -60.0, Math.PI / 2, 'mimic'],
  [7, 13.93, 1.5, -208.0, Math.PI / 2, 'safety'],
  [8, -13.93, 1.5, -240.0, -Math.PI / 2, 'lovey'],
  [9, 13.93, 1.5, -259.0, Math.PI / 2, 'sorting']
];
const PHONE_CALLS = {
  dale: [
    ['STAFF', '(an old answering-machine tape) ...this is Dale, on the freight line. If anyone gets this - the trains run empty now, and they still stop at every platform.'],
    ['STAFF', 'I rode the last one down. The doors opened on a floor that is not on any map.'],
    ['STAFF', 'There were drawings on the walls. Children\'s drawings. Hundreds of them. All of the same tall thing.'],
    ['STAFF', 'If you find my lunchbox by the signal box, tell my wife I didn\'t leave her. I just... went down.'],
    ['THIMBLE', 'Dale. I remember Dale. He used to share his sandwiches with the toys. Even the scary ones.']
  ],
  records: [
    ['USHER', '(the line clicks) Records. Good. You can read. That already puts you ahead of most of my staff.'],
    ['USHER', 'Everything that happened down here is in those cabinets, Mr. Loveitz. In triplicate. With your initials on the second copy.'],
    ['USHER', 'Do not bother burning them. I have it all on tape as well.'],
    ['USHER', 'Enjoy the office. It was yours, once.'],
    ['THIMBLE', 'Rich? He called you Rich. ...Bud, what does he mean, "yours"?']
  ],
  child: [
    ['CHILD', '(a child, right up against the mouthpiece) Hello? Is this the toy line? My friend is stuck in the walls.'],
    ['CHILD', 'He keeps knocking. Three knocks, then two. That means hurry.'],
    ['CHILD', 'The nice man said we could go home after one more test. That was a really long time ago.'],
    ['CHILD', '(whispering) If you see the tall one, don\'t look at its face. It likes it when you look.'],
    ['PIP', 'That recording is older than I am. ...I don\'t like it. I don\'t like it at all.']
  ],
  cherub: [
    ['CHERUB', '(deep and raspy, very close) ...tick... tock... You picked up. Nobody picks up anymore.'],
    ['CHERUB', '(slow) I can hear you breathing down the line. And through the wall. Both at once.'],
    ['CHERUB', '(a raspy chuckle) Hang up if you like. I will still be on the line.'],
    ['THIMBLE', 'Put it DOWN, Bud. Put the phone down and walk the other way. Quietly.']
  ],
  mimic: [
    ['SPOOLWRIGHT', '(in Posie\'s voice) Rich? Rich, it\'s me. I\'m hurt. I\'m in the foundry. Please come quickly.'],
    ['SPOOLWRIGHT', '(the voice slips and deepens) ...She sounds like that when she is frightened. I listened very carefully.'],
    ['SPOOLWRIGHT', '(in Mr. Morsel\'s voice) Bud? Don\'t go in there, Bud! (then its own) ...Too late.'],
    ['THIMBLE', 'That wasn\'t them. That was HIM. He can copy anyone he has ever heard.'],
    ['MARIGOLD', '(very quietly) He used to do my voice when we were little, to get me into trouble with Mother. It was funny, then.']
  ],
  safety: [
    ['STAFF', '(a recorded safety message) Attention, Fabrication Line staff. The end stampers do not stop for limbs.'],
    ['STAFF', 'Do not reach into the belt to retrieve a toy. The toy is not worth it. The toy is never worth it.'],
    ['STAFF', 'If a toy reaches back, report it to your floor supervisor at once.'],
    ['STAFF', '(a different voice, scratched over the tape) Your floor supervisor IS a toy now.'],
    ['THIMBLE', 'Ha. Ha ha. ...That\'s not funny. Who taped over the safety message?']
  ],
  lovey: [
    ['STAFF', '(a muffled recording from the infirmary) Subject: Lovey. Voice box removed for "compliance". She will follow anyone who is kind to her.'],
    ['STAFF', 'Do not be kind to her.'],
    ['MARIGOLD', 'They took her voice so she could never tell anyone. She tells me anyway. With her hands.'],
    ['THIMBLE', 'Well, we\'re kind to her. Every single day. Take THAT, infirmary.']
  ],
  sorting: [
    ['USHER', 'Sorting. We sort everything here, Mr. Loveitz. Toys. Children. Staff.'],
    ['USHER', 'Supervisor Oliver sorted himself into Experiment 6-06. Did you know he volunteered? He said he wanted to see the children again.'],
    ['USHER', 'And you signed his transfer, too. Do you not remember? You always had such neat handwriting.'],
    ['MARIGOLD', '(quietly) Rich... what is he talking about?'],
    ['THIMBLE', 'He\'s lying! He lies! That\'s all he does - he lies and he plays tapes!']
  ]
};
const Phones = {
  list: [], target: null,
  build() {
    this.list.length = 0;
    for (const [sector, x, y, z, yaw, call] of PHONES) this.list.push({ sector, pos: V3.create(x, y, z), yaw, call, answered: false, ringT: 0, lift: 0 });
  },
  reset() { for (const p of this.list) { p.answered = false; p.ringT = 0; p.lift = 0; } this.target = null; },
  update(use, dt) {
    this.target = null;
    if (!Game.isGameplay()) return;
    const eye = Player.eyePos;
    for (const p of this.list) {
      p.lift = damp(p.lift, p.answered ? 1 : 0, 5, dt);
      if (p.answered || p.sector !== Streaming.current) continue;
      const d = V3.dist(p.pos, eye);
      if (d < 10) { p.ringT -= dt; if (p.ringT <= 0) { p.ringT = 2.6; sfx('phoneRing', p.pos); } }
      if (d > 2.3) continue;
      V3.sub(_ph.a, p.pos, eye); V3.normalize(_ph.a, _ph.a);
      if (V3.dot(_ph.a, Renderer.camFwd) < 0.55) continue;
      this.target = p;
      if (use) {
        p.answered = true; sfx('phonePickup', p.pos);
        if (p.call === 'records') Game.revealName('phone');
        for (const [sp, line] of PHONE_CALLS[p.call]) Dialogue.say(sp, line);
      }
    }
  },
  submit(vis) {
    const R = RenderQueue, t = Game.time;
    for (const p of this.list) {
      if (!vis[p.sector]) continue;
      const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw), q = p.pos;
      const ringing = !p.answered && p.ringT > 2.0, shake = ringing ? Math.sin(t * 60) * 0.004 : 0;
      // the wall box, its rotary dial and the bell on top
      R.trs('box', MAT.lining, q[0] + fx * 0.06, q[1], q[2] + fz * 0.06, p.yaw, 0, 0, 0.22, 0.34, 0.12);
      R.trs('cyl', MAT.porcelain, q[0] + fx * 0.12, q[1] - 0.04, q[2] + fz * 0.12, p.yaw, Math.PI / 2, 0, 0.06, 0.012, 0.06);
      R.trs('cyl', MAT.rubber, q[0] + fx * 0.125, q[1] - 0.04, q[2] + fz * 0.125, p.yaw, Math.PI / 2, 0, 0.022, 0.012, 0.022);
      R.trs('sphereLow', MAT.copper, q[0] + fx * 0.07 + shake, q[1] + 0.2, q[2] + fz * 0.07, 0, 0, 0, 0.05, 0.04, 0.05);
      // the receiver: on its hook, rattling while it rings; hanging down on its cord once answered
      const hx = q[0] + rx * 0.14 + fx * 0.1, hy = q[1] + 0.06 - p.lift * 0.75, hz = q[2] + rz * 0.14 + fz * 0.1;
      R.trs('box', MAT.rubber, hx + shake, hy, hz, p.yaw, 0, p.lift * 0.3, 0.06, 0.24, 0.07);
      V3.set(_ph.a, q[0] + rx * 0.08 + fx * 0.08, q[1] - 0.12, q[2] + rz * 0.08 + fz * 0.08); V3.set(_ph.b, hx, hy - 0.1, hz);
      for (let k = 0; k < 6; k++) {
        V3.lerp(_ph.c, _ph.a, _ph.b, k / 6); V3.lerp(_ph.d, _ph.a, _ph.b, (k + 1) / 6);
        const sag = Math.sin((k + 0.5) / 6 * Math.PI) * 0.12; _ph.c[1] -= sag; _ph.d[1] -= Math.sin((k + 1.5) / 6 * Math.PI) * 0.12;
        R.seg('cylLow', MAT.rubber, _ph.c, _ph.d, 0.008, false);
      }
    }
  }
};
const _ph = { a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create() };
