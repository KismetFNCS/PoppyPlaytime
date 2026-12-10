// =====================================================================================
// THE SALVAGE HALL CRANE and the STAB SITE. The hall's old crane rail and hoist drum stay up in the roof (the
// basket that hung off it is long gone); and on the fabrication line, the stab site and the blood trail that
// leads to where Lovey hides.
// =====================================================================================
const HOIST = { x: -3.5, z: -14.5, beamY: 6.4 };
// the fabrication line: where Lovey was stabbed, and where she crawled off to (LOVEY_HIDE)
const STAB_SITE = [-6.0, -178.6];

const HandVaults = {
  levers: [], trail: [], said: {}, tmp: V3.create(), tmp2: V3.create(),

  // ---------- build (called from Level.build) ----------
  build() {
    const L = Level;
    // the crane rail across the back of the hall, the trolley, and the chain drum (decor)
    L.geom(1, -11.9, HOIST.beamY, HOIST.z - 0.16, 4.2, HOIST.beamY + 0.34, HOIST.z + 0.16, MAT.steel);
    L.geom(1, -11.9, HOIST.beamY - 0.04, HOIST.z - 0.22, 4.2, HOIST.beamY, HOIST.z + 0.22, MAT.hazard);
    L.geom(1, HOIST.x - 0.45, HOIST.beamY - 0.42, HOIST.z - 0.3, HOIST.x + 0.45, HOIST.beamY - 0.04, HOIST.z + 0.3, MAT.rustIron);
    L.builders[1].cylinder(HOIST.x, HOIST.z, HOIST.beamY - 0.66, HOIST.beamY - 0.42, 0.2, 10, MAT.steel);   // the chain drum
    L.light(7, STAB_SITE[0] + 0.5, 2.4, STAB_SITE[1], LIGHTING.emergencyColor, 1.8, 5.5, 3, 'cage', 0.4);   // a failing red lamp over the stab site
    // the blood trail on the fabrication line: from the stab site, west along the entrance strip, then south to
    // where she hides (never on the belts - they carried that part away)
    this.trail.length = 0;
    const pts = [[STAB_SITE[0], STAB_SITE[1]], [-11.8, -179.4], [-12.2, -185], [-12.6, -190], [LOVEY_HIDE[0] + 0.6, LOVEY_HIDE[1] + 0.4]];
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k], b = pts[k + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.55);
      for (let j = 0; j < n; j++) {
        const t = j / n, x = a[0] + (b[0] - a[0]) * t + (gameRng() - 0.5) * 0.3, z = a[1] + (b[1] - a[1]) * t + (gameRng() - 0.5) * 0.3;
        if (FAB_BELTS.some(B => z > B.z0 - 0.1 && z < B.z1 + 0.1)) continue;
        this.trail.push([x, z, 0.04 + gameRng() * 0.06, gameRng() * 3]);
      }
    }
  },

  // ---------- state ----------
  reset() { this.said = {}; },
  sync() { this.reset(); },
  isOpen() { return false; },
  // (paired levers elsewhere name their own mate)
  mate() { return null; },
  capHint() { GrabPack.showHint('SPRING-LOADED - clamp BOTH levers, one with each hand, and pull them down together'); },
  leverThrown() {},

  // ---------- per frame ----------
  update(dt) {
    if (!Game.isGameplay()) return;
    const st = Streaming.current, b = Player.body.pos;
    const say = (k, lines) => { if (this.said[k]) return; this.said[k] = true; for (const [w, t] of lines) Dialogue.say(w, t); };
    if (st === 7 && !Lovey.found && Math.hypot(b[0] - STAB_SITE[0], b[2] - STAB_SITE[1]) < 3.2) say('stab', [
      ['MARIGOLD', 'Right here. A few hours ago. We all stood and watched him put his blade through Lovey... and through Hugsley, when Hugsley tried to pull him off her.'],
      ['THIMBLE', '...The stuffing on the floor is still fresh. And it goes that way, into the dark.'],
      ['MARIGOLD', 'She could still be alive. Follow it - quietly. If she is hiding, she is frightened.']]);
  },
  // ---------- drawing ----------
  submit(vis) {
    if (vis[7] && !Lovey.found) this.drawStab(RenderQueue);
  },
  drawStab(R) {
    // the stab site: a dark stain, a torn tuft of Hugsley's blue fur and a snapped needle tip, then the drops
    const [x, z] = STAB_SITE, red = it => { if (it) { it.tint[0] = 1.1; it.tint[1] = 0.06; it.tint[2] = 0.08; } return it; };
    red(R.trs('cyl', MAT.gel, x, 0.006, z, 0.4, 0, 0, 0.75, 0.004, 0.5, false));
    red(R.trs('cyl', MAT.gel, x + 0.5, 0.007, z - 0.3, 0, 0, 0, 0.28, 0.004, 0.22, false));
    const fur = R.trs('sphereLow', MAT.furBlue, x - 0.6, 0.05, z + 0.25, 0.7, 0, 0, 0.22, 0.05, 0.12); if (fur) { fur.tint[0] = 0.7; fur.tint[1] = 0.9; fur.tint[2] = 1.4; }
    R.trs('sphereLow', MAT.furBlue, x - 0.45, 0.04, z + 0.4, 0, 0, 0, 0.1, 0.04, 0.08);
    V3.set(this.tmp, x + 0.2, 0.02, z + 0.5); V3.set(this.tmp2, x + 0.75, 0.03, z + 0.62); R.seg('cyl', MAT.steel, this.tmp, this.tmp2, 0.012);
    for (const [dx, dz, r, rot] of this.trail) red(R.trs('cyl', MAT.gel, dx, 0.005, dz, rot, 0, 0, r * 1.4, 0.003, r, false));
  }
};
