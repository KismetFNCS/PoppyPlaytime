// =====================================================================================
// WALL PHONES: old rotary phones on the factory walls. Walk near one and it rings; press [E] to answer.
// Each line has one call on it - an old answering-machine tape, a child, Harlan Smithers, Samuel, or the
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
    ['STAFF', '(an old answering-machine tape) ...this is Dale, freight line. If anyone gets this: the trains run empty now. They still stop at every platform.'],
    ['STAFF', 'I rode the last one down. The doors opened on a floor that isn\'t on any map.'],
    ['STAFF', 'Drawings on the walls. Kids\' drawings. Hundreds of them. All of the same tall— (the tape chews and stops)'],
    ['THIMBLE', 'Dale. He shared his sandwiches with the toys. Even the scary ones...']
  ],
  records: [
    ['USHER', '(the line clicks) Records. Good. You can read. That already puts you ahead of most of my staff.'],
    ['USHER', 'Everything that happened down here is in those cabinets, Mr. Loveitz. In triplicate. Your initials are on the second copy.'],
    ['USHER', 'Don\'t bother burning them. I have it all on tape. Enjoy the office. It was yours, once.'],
    ['THIMBLE', 'Rich? He called you Rich. ...Bud, what does he mean, yours?']
  ],
  child: [
    ['CHILD', '(a child, right up against the mouthpiece) Hello? Is this the toy line? My friend is stuck in the walls.'],
    ['CHILD', 'He keeps knocking. Three knocks, then two. That means hurry.'],
    ['CHILD', 'The nice man said we could go home after one more test. That was a really long ti— (a click; the dial tone)'],
    ['THIMBLE', '(quietly) That tape is older than Starby. ...Older than me.']
  ],
  cherub: [
    ['SERAPH', '(deep and raspy, very close) ...tick... tick... You picked up. Nobody picks up anymore.'],
    ['SERAPH', 'I can hear you breathing. Down the line, and through the wall. Both at once.'],
    ['THIMBLE', 'Put it down. Bud, put it DOWN and walk the other way. Quietly—'],
    ['SERAPH', '(a raspy chuckle) Hang up if you like. I\'ll still be on the line.']
  ],
  mimic: [
    ['SPOOLWRIGHT', '(in Posie\'s voice) Rich? Rich, it\'s me. I\'m hurt. I\'m in the foundry. Please, please come quick—'],
    ['SPOOLWRIGHT', '(the voice slips and deepens) ...She sounds like that when she\'s frightened. I listened very carefully.'],
    ['THIMBLE', 'That wasn\'t her. That was HIM. He can copy anyone he\'s ever heard.'],
    ['MARIGOLD', '(very quietly) He did my voice when we were little, to get me into trouble with Mother. It was funny, then.']
  ],
  safety: [
    ['STAFF', '(a recorded safety message) Attention, Fabrication Line staff. The end stampers do not stop for limbs.'],
    ['STAFF', 'Do not reach into the belt for a toy. The toy is not worth it. If a toy reaches back, report it to your floor supervisor.'],
    ['STAFF', '(a different voice, scratched over the tape) Your floor supervisor IS a toy now.'],
    ['THIMBLE', 'Ha. Ha ha. ...Who taped over the safety message?']
  ],
  lovey: [
    ['STAFF', '(a muffled recording from the infirmary) Subject: Lovey. Voice box removed for "compliance". She will follow anyone who is kind to her.'],
    ['STAFF', 'Do not be kind to her.'],
    ['MARIGOLD', 'They took her voice so she could never tell. She tells me anyway. With her hands.'],
    ['THIMBLE', 'Well, we\'re kind to her. Every day. Take THAT, infirmary.']
  ],
  sorting: [
    ['USHER', 'Sorting. We sort everything here, Mr. Loveitz. Toys. Children. Staff.'],
    ['USHER', 'Supervisor Oliver sorted himself into Experiment 6-06. He volunteered. He said he wanted to see the children again.'],
    ['USHER', 'And you signed his transfer. Don\'t you remember? You always had such neat handwriting.'],
    ['MARIGOLD', '(quietly) Rich... what is he talking ab—'],
    ['THIMBLE', 'He\'s LYING! That\'s all he does, he lies and he plays tapes!']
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
        // a call is a scene: it cuts off whatever chatter was going; Posie only answers back if she is with you
        Dialogue.clear();
        const here = typeof ClaraTalk === 'undefined' || ClaraTalk.posieHere();
        for (const [sp, line] of PHONE_CALLS[p.call]) if (sp !== 'MARIGOLD' || here) Dialogue.say(sp, line);
      }
    }
  },
  submit(vis) {
    const R = RenderQueue, t = Game.time;
    for (const p of this.list) {
      if (!vis[p.sector]) continue;
      const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw), q = p.pos;
      const ringing = !p.answered && p.ringT > 2.0, shake = ringing ? Math.sin(t * 60) * 0.004 : 0;
      // the sculpted wall telephone (oxblood Bakelite, brass bells, chrome dial) and its handset: on the switch
      // hook, rattling while it rings; hanging down on its cord once answered
      const red = it => { if (it) { it.tint[0] = 0.32; it.tint[1] = 0.05; it.tint[2] = 0.045; } };
      if (Sculpt.ready('phone_body')) red(R.trs('phone_body', MAT.paintMetal, q[0] + fx * 0.052 + shake * 0.3, q[1], q[2] + fz * 0.052, p.yaw, 0, 0, 1.15, 1.15, 1.15));
      const hx = q[0] + rx * 0.158 + fx * 0.05, hy = q[1] + 0.03 - p.lift * 0.75, hz = q[2] + rz * 0.158 + fz * 0.05;
      if (Sculpt.ready('phone_handset')) red(R.trs('phone_handset', MAT.paintMetal, hx + shake, hy + (ringing ? Math.abs(shake) * 2 : 0), hz, p.yaw, 0, p.lift * 0.3, 1.15, 1.15, 1.15));
      V3.set(_ph.a, q[0] + rx * 0.058 + fx * 0.06, q[1] - 0.158, q[2] + rz * 0.058 + fz * 0.06); V3.set(_ph.b, hx, hy - 0.14, hz);
      for (let k = 0; k < 6; k++) {
        V3.lerp(_ph.c, _ph.a, _ph.b, k / 6); V3.lerp(_ph.d, _ph.a, _ph.b, (k + 1) / 6);
        const sag = Math.sin((k + 0.5) / 6 * Math.PI) * 0.12; _ph.c[1] -= sag; _ph.d[1] -= Math.sin((k + 1.5) / 6 * Math.PI) * 0.12;
        R.seg('cylLow', MAT.rubber, _ph.c, _ph.d, 0.008, false);
      }
    }
  }
};
const _ph = { a: V3.create(), b: V3.create(), c: V3.create(), d: V3.create() };
