'use strict';
// =====================================================================================
// POSIE PLAYWRIGHT - CHAPTER 6: "A BETTER PLACE"
// Fan-made survival-horror engine slice. Original setting, characters and names:
//   Posie Playwright, Sector 06; Experiment 6-06 "The Spoolwright";
//   the LIFELINE (dual extendable gauntlets, TEAL left / ROSE right).
// Every mesh, texture, sound and UI element below is generated in code at runtime.
// =====================================================================================
//
// ============================================================
// LIGHTING CONTRACT
// ============================================================
// KEY LIGHT (player-carried flashlight spot, the only shadow-casting light)
//   Direction: camera forward, mounted at chest height: 0.30 m below / 0.12 m ahead of the eye (clear of both gauntlets)
//     Source: [ASSUMED] genre convention for first-person horror (hand-held lamp, shadows slide with view).
//   Color: #ffe2b8
//     Source: [ASSUMED] incandescent warm white, contrasts the cool fluorescent fill seen in 1.jpg.
//   Intensity: 24 (irradiance at 1 m, inverse-square), range 26 m, cone outer 27 deg / inner 18 deg
//     Source: [ASSUMED] tuned so a 25%-albedo wall at 6 m reads near mid-gray after ACES.
// FILL LIGHTS (fluorescent tubes, point lights, unshadowed) - shifted to industrial teal: #8fcfc8
//   Color (original): #a9bcd8
//     Source: [ESTIMATED] hue of the far corridor light in 1.jpg, sampled #5c687a at (82%, 30%), normalized up to a lamp emission.
// EMERGENCY LIGHTS (rotating/pulsing red point lights) - shifted to deep rose: #ff3468
//   Color (original): #ff3b2e
//     Source: [ESTIMATED] saturated red family of 3.jpg (#630302 dominant cluster 13%) brightened to emission.
// HAZARD / NEON LIGHTS
//   Color: #ffb030
//     Source: [ASSUMED] sodium-amber hazard strip, matches the amber eye family of 1.jpg.
// AMBIENT (hemisphere)
//   Sky color: #1d0e13   Ground color: #0c1114   Intensity 6.0 (linear multiplier)
//     Source: [SAMPLED] 1.jpg floor (45%, 90%) = #1d090e cluster #1d0e13 (11.6%); left wall (5%, 40%) = #0c1114.
// SHADOWS
//   Type: 1 shadow map (spot), hardware PCF (sampler2DShadow) + 3x3 taps; contact shadows from SSAO.
//     Source: [ASSUMED] the reference shows soft, crushed shadows with no hard sun.
// FOG / VOID
//   Color: #06090e   density 0.045 /m, height falloff 0.18 /m
//     Source: [SAMPLED] 1.jpg 8-color quantize cluster #06090e (9.3% coverage), the color distant geometry dissolves into.
// CRIMSON HAZE (in-scatter tint of red lights in fog)
//   Color: #723942
//     Source: [SAMPLED] 1.jpg (70%, 15%) median 7px patch.
// POST
//   ACES filmic (Hill fit), exposure 1.0, bloom threshold 1.0, vignette 0.42, VHS 0.35, CA base 0.0015.
//     Source: [ESTIMATED] 1.jpg has strong vignette at frame edges and mild bloom around the amber eye.
// ============================================================
// MATERIAL & TEXTURE CONTRACT
// ============================================================
// MATERIAL 0: concrete (weathered, fractured)
//   Base #8a8680, roughness 0.92, metal 0.0, tile 0.25 repeats/m
//     Source: [ASSUMED] industrial poured concrete; reference walls are near-black so the base is lit down by fog.
//   Recipe: large soft fbm blotches, fine grain, voronoi crack network darkened on edges, water staining downward.
// MATERIAL 1: rusted sheet iron
//   Base #6b4a3a, roughness 0.62, metal 0.55, tile 0.5 repeats/m
//     Source: [ESTIMATED] 1.jpg leg metal (90%, 62%) #1b1116 is a red-brown dark iron in shadow.
//   Recipe: brushed streaks, panel seams every 1/4 texture, rivet rows, rust fbm mask (orange-brown, high rough).
// MATERIAL 2: hazard neon strip (emissive)
//   Base #e0b020 / #151515, emissive #ffb030 strength 0.9, tile 1.0
//     Source: [ASSUMED] chevron hazard banding common to the genre.
// MATERIAL 3: floor tile / grating
//   Base #4a4c50, roughness 0.55, metal 0.6, tile 0.5
//     Source: [ESTIMATED] 1.jpg floor reads as dark metal grating under red light.
// MATERIAL 4: porcelain (Spoolwright mask)
//   Base #e6ddd0, roughness 0.25, metal 0.0, tile 2.0
//     Source: [ESTIMATED] cracked doll porcelain of 4.jpg (lit face read by eye; sampled points were in shadow).
// MATERIAL 5: violet fur / canvas stitch
//   Base #5b2a8c, roughness 0.95, metal 0.0, tile 3.0
//     Source: [ESTIMATED] 1.jpg fur (72%, 40%) sampled #431b42, lifted to a lit albedo.
// MATERIAL 6: blue fur
//   Base #0c77d9, roughness 0.95, metal 0.0, tile 3.0
//     Source: [SAMPLED] 5.jpg (53%, 72%) median 9px patch.
// MATERIAL 7: dark machine steel
//   Base #3a3438, roughness 0.38, metal 0.85, tile 1.0
//     Source: [SAMPLED] 5.jpg (60%, 12%) #6b5b5e, darkened 45% to albedo.
// MATERIAL 8: LIFELINE teal gauntlet   Base #2fb8b0, rough 0.4, metal 0.3
//     Source: [ASSUMED] original tool identity (not the source game's palette).
// MATERIAL 9: LIFELINE rose gauntlet  Base #f4a3a8, rough 0.42, metal 0.2
//     Source: [ASSUMED] user-requested very light red / almost pink right hand.
// MATERIAL 10: power cable (rubber, live glow #4fe3ff)
//   Base #1a1a1c, rough 0.7, emissive #4fe3ff when energized
//     Source: [ASSUMED] cyan current reads against the red/amber palette.
// MATERIAL 11: wood crate   Base #6e5238, rough 0.85
//     Source: [ASSUMED] toy-shipping crates.
// MATERIAL 12: painted toy-factory wall (faded mustard / teal bands)
//   Base #b39a4a, rough 0.8, tile 0.25
//     Source: [ESTIMATED] faded factory paint family of 2.jpg (yellow facade) pushed dark for the labs.
// MATERIAL 13: relay peg / node (copper + lamp)   Base #b87333, rough 0.35, metal 0.9
//     Source: [ASSUMED] copper electrical hardware.
// MATERIAL 14: amber lens / eye (emissive)  Base #edcd41, emissive strength 6
//     Source: [SAMPLED] 1.jpg eye glow (60%, 37%) median 7px patch = #edcd41.
// MATERIAL 15: black rubber / gaskets  Base #151515, rough 0.9 (non-emissive materials use emissive #000000)
//     Source: [ASSUMED].
// MATERIAL 16: light fur / doll hair (ash-blonde ringlets, plush)  Base #b9aa86, rough 0.9, tile 3.0
//     Source: [ASSUMED] original doll palette (deliberately not the reference doll's red hair).
// MATERIAL 17: woven canvas (hoods, robes, dresses)  Base #2a2622, rough 0.95, tile 2.0
//     Source: [ESTIMATED] 7.jpg robe reads near-black with grey fold highlights.
// MATERIAL 18: screen glass (CRT faces, LED panels)  Base #050608, rough 0.12, metal 0.0
//     Source: [ESTIMATED] 7.jpg / 8.jpg glossy black screens.
// MATERIAL 19: scorched plush  Base #6a4632, rough 0.97, tile 3.0
// DARK GRIME PASS (supersedes the bases above): porcelain #c9b99a (aged ivory), violet fur #3a2150 (dark plum),
//   blue fur #1d3a6b (deep navy), steel #2b2729 (oily gunmetal), light fur #8f8266 (dingy cream),
//   canvas #211d1a (rotting black), scorched plush #4a2e1f.
//   Source: [ASSUMED] user asked for darker, scarier characters; hues kept, value and saturation dropped ~40%.
// MATERIAL 20: matted dark hair  Base #1e1916, rough 0.8, tile 4.0
//   Source: [ASSUMED] Marigold's new raven hair (deliberately not the reference doll's red).
// MATERIAL 21: wine cloth (doll dress)  Base #4a2433, rough 0.92, tile 2.5
//   Source: [ASSUMED] dusty wine dress replacing mustard.
// MATERIAL 22: raw crimson lining (the Usher, turned inside out)  Base #7a1a1c, rough 0.7, tile 2.5
//   Source: [ASSUMED] user asked for a scrapped, inside-out Usher with red showing.
// MISTER THIMBLE PALETTE (user-specified): fur (material 19) re-based to auburn/chestnut #5c321e with a matted-fur
//   recipe; crimson stains reuse the lining #7a1a1c; soil streaks reuse rubber #151515.
// MATERIAL 23: slate/charcoal canvas vest  Base #3d4247, rough 0.9, tile 2.0
//   Source: [ASSUMED] user-specified faded slate grey / charcoal vest.
//     Source: [ESTIMATED] 9.webp burnt fur, mid brown with char-black patches.
//     Source: [ASSUMED].
// ============================================================
// SCALE & COMPOSITION CONTRACT
// ============================================================
// CANONICAL UNIT: 1 unit = 1 m.   Source: [ASSUMED] realistic first-person scale.
// CALIBRATION LANDMARK: doorway 2.6 m wide x 3.2 m tall industrial shutter.
//   Source: [ASSUMED] freight shutter in a toy factory; player is 1.75 m tall.
// PLAYER: height 1.75 m, radius 0.32 m, eye 1.62 m.   Source: [ASSUMED] adult first-person body.
// SPOOLWRIGHT: body 2.6 m tall standing, leg span 4.2 m.   Source: [ESTIMATED] 1.jpg creature fills ~70% of
//   frame height at ~3.5 m camera distance with ~95 deg FOV.
// CAMERA: FOV default 90 deg (user range 90-100), near 0.05, far 120.  Source: [ASSUMED] brief requires 90-100.
// MENU HERO SHOT: creature right of center (x ~ 64%), camera low, head at ~33% from top.
//   Source: [ESTIMATED] 1.jpg creature mask center (62%, 18%), body center (72%, 50%).
// LEVEL EXTENTS: x [-14, 14], z [-98, 10], ceilings 5.0-7.5 m.   Source: [ASSUMED] original layout.
// ============================================================
// UI CONTRACT
// ============================================================
// ELEMENT: the chapter 6 page (MAIN_MENU), to the player's own picture of it, 1324 x 736 (the picture itself is
//   assets/ui/chapter6.webp with its words taken off; the words here are live and stand where they stood)
//   menuChapter left 8.8%, center y 9.6%, bold sans, color #ffffff
//   menuTitle left 8.8%, center y 16.1%, weight 800, color #560862
//   Source: [SAMPLED] 363.webp: purple letters (85,7,97), underline at row 150, x 116-566.
// ELEMENT: btnContinue..btnQuit (MAIN_MENU)  left 11.5%, first center y 57.5%, 6.44% apart, tape letters #c4c4c6
//   Source: [SAMPLED] 363.webp: rows 423, 470, 517, 565, 612, 660 of 736.
// (the title page's picture is the element #facade; the panels below open over it, darkened)
// Panel letters and buttons (settings, credits, pause): title #f2f2f2, text #e0e0e0, rule #9aa4b5; button #2c2c2b,
//   hover #4a4a48, pressed #5c5c5a, letters #e6e6e6.   Source: [ASSUMED] one quiet grey set for every panel.
// ELEMENT: clean gameplay screen - no crosshair, no objective text, no cassette icon, no hand chips (the
//   objective lives on the pause screen). Kept hidden in the DOM: crosshair #d8dde6 / hot #4fe3ff, hand chips
//   teal #2fb8b0 / rose #f4a3a8.
// ELEMENT: FPS counter (GAMEPLAY) top-right corner, white monospace, toggled in GRAPHICS.
//   Source: [ASSUMED].
// ELEMENT: failure title "SIGNAL LOST" (FAILURE_STATE) center 50%, 42%, color #ff3b2e, chroma #ff0044 / #00e5ff.
//   Source: [ASSUMED] VHS dropout card.
// ELEMENT: masking-tape labels on world VHS tapes and the Hugsley place card: beige paper #cdb27a / #d9c08a,
//   torn darker edge #c4a76e, black marker text. Source: [ASSUMED].
// Panels: fill #0b0c10 at 0.82 alpha, border #bdbdbd; dim text #8b919c; focus ring #4fe3ff.
//   Report background #050608, report text #d8dde6, fidelity grid line #ff00ff (25% alpha).
//   Source: [ASSUMED] dark terminal styling consistent with the menu.
// ============================================================
// FEEL TARGETS
// ============================================================
// walk speed 3.6 m/s               Source: [ASSUMED] first-person horror walk (slower than FPS default 6.5).
// sprint speed 6.2 m/s             Source: [ESTIMATED] chase pacing in genre speedruns: sprint just beats the chaser.
// crouch speed 1.7 m/s             Source: [ASSUMED].
// accel time 0.14 s, decel 0.09 s  Source: [ASSUMED] slightly heavier than FPS defaults (0.08/0.06).
// jump apex 0.9 m, time to apex 0.32 s, fall multiplier 1.6, coyote 0.1 s, buffer 0.12 s  Source: [ASSUMED].
// hand launch speed 42 m/s, hand gravity 3.5 m/s^2, max reach 24 m, retract 55 m/s  Source: [ESTIMATED] hand
//   reaches a 20 m wall in about half a second in genre footage.
// cable max length 42 m, 28 Verlet nodes per cable, 8 constraint iterations  Source: [ASSUMED].
// head bob: walk 1.9 Hz / 0.035 m, sprint 2.7 Hz / 0.065 m + 2.2 deg lean, breathing 0.25 Hz / 0.006 m.
//   Source: [ESTIMATED] footstep cadence ~1.9 steps/s walking in genre footage.
// chase shake trauma 0.55 sustained, jumpscare lock 0.9 s, fail card 2.4 s.  Source: [ESTIMATED] jumpscare
//   cuts in genre footage last under one second before the fade.
// Spoolwright speeds: patrol 2.2, stalk 3.1, chase 5.9 m/s, catch radius 1.15 m.  Source: [ASSUMED].
// ============================================================
// REFERENCE ANCHORS (7)
// ============================================================
// ANCHOR 1: void/fog color rendered at a sky-only pixel equals #06090e.   Target 0 channel diff  Tol 6/255
//   Verify: harness samplePixel in an empty test view (ANCHORS[0].measure).
// ANCHOR 2: FOV applied to the projection equals settings FOV (90 deg).  Target 90  Tol 0.5
//   Verify: harness reads the projection matrix (ANCHORS[1].measure).
// ANCHOR 3: menu first button center y as % of viewport.  Target 63.7  Tol 3
//   Verify: harness DOM rect (ANCHORS[2].measure).
// ANCHOR 4: menu title center y as % of viewport.  Target 19.1  Tol 3
//   Verify: harness DOM rect (ANCHORS[3].measure).
// ANCHOR 5: player eye height above floor (m).  Target 1.62  Tol 0.05
//   Verify: harness reads camera position after settling (ANCHORS[4].measure).
// ANCHOR 6: GPU ambient sky uniform equals contract #1d0e13 (linear, max channel diff).  Target 0  Tol 0.002
//   Verify: harness getUniform (ANCHORS[5].measure).
// ANCHOR 7: menu hero shot - creature mask on screen x%.  Target 62  Tol 10
//   Verify: harness projects the head position with the menu camera (ANCHORS[6].measure); final look PENDING menu-1920.png.
// ============================================================

function hexToRgb(h) {
  const n = parseInt(h.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function hexToLinear(h, scale) {
  // a light colour can also be given as a linear [r, g, b] array
  if (typeof h !== 'string') { const s = scale === undefined ? 1 : scale; return new Float32Array([h[0] * s, h[1] * s, h[2] * s]); }
  const c = hexToRgb(h);
  const s = scale === undefined ? 1 : scale;
  return new Float32Array([Math.pow(c[0] / 255, 2.2) * s, Math.pow(c[1] / 255, 2.2) * s, Math.pow(c[2] / 255, 2.2) * s]);
}

const LIGHTING = {
  flashColor: '#ffe2b8', flashIntensity: 26.0, flashRange: 26.0, flashOuterDeg: 27.0, flashInnerDeg: 8.0,
  flashOffset: [-0.24, -0.3, 0.3],
  fillColor: '#8fcfc8',
  emergencyColor: '#ff3468',
  hazardColor: '#ffb030',
  ambientSky: '#1d0e13', ambientGround: '#0c1114', ambientIntensity: 6.0,
  fogColor: '#06090e', fogDensity: 0.045, fogHeightFalloff: 0.18,
  hazeColor: '#723942',
  exposure: 1.0, bloomThreshold: 1.0, bloomStrength: 0.32, vignette: 0.42, vhs: 0.35, caBase: 0.0015,
  // keyDir is the flashlight direction in world space, refreshed every frame; exposed for the harness.
  keyDir: [0, 0, -1]
};

// Material table: index -> parameters. Order must match texture array layers in 04_textures.js.
const MATERIALS = [
  { name: 'concrete', base: '#8a8680', rough: 0.92, metal: 0.0, tile: 0.25, emis: '#000000', emisStr: 0 },
  { name: 'rustIron', base: '#6b4a3a', rough: 0.62, metal: 0.55, tile: 0.5, emis: '#000000', emisStr: 0 },
  { name: 'hazard', base: '#e0b020', rough: 0.5, metal: 0.1, tile: 1.0, emis: '#ffb030', emisStr: 0.9 },
  { name: 'grating', base: '#4a4c50', rough: 0.55, metal: 0.6, tile: 0.5, emis: '#000000', emisStr: 0 },
  { name: 'porcelain', base: '#c9b99a', rough: 0.35, metal: 0.0, tile: 2.0, emis: '#000000', emisStr: 0 },
  { name: 'furViolet', base: '#3a2150', rough: 0.95, metal: 0.0, tile: 3.0, emis: '#000000', emisStr: 0 },
  { name: 'furBlue', base: '#1d3a6b', rough: 0.95, metal: 0.0, tile: 3.0, emis: '#000000', emisStr: 0 },
  { name: 'steel', base: '#2b2729', rough: 0.45, metal: 0.8, tile: 1.0, emis: '#000000', emisStr: 0 },
  { name: 'handTeal', base: '#2fb8b0', rough: 0.78, metal: 0.12, tile: 2.0, emis: '#000000', emisStr: 0 },
  { name: 'handRose', base: '#f4a3a8', rough: 0.8, metal: 0.1, tile: 2.0, emis: '#000000', emisStr: 0 },
  { name: 'cable', base: '#1a1a1c', rough: 0.7, metal: 0.0, tile: 4.0, emis: '#4fe3ff', emisStr: 0 },
  { name: 'wood', base: '#6e5238', rough: 0.85, metal: 0.0, tile: 0.6, emis: '#000000', emisStr: 0 },
  { name: 'paint', base: '#b39a4a', rough: 0.8, metal: 0.0, tile: 0.25, emis: '#000000', emisStr: 0 },
  { name: 'copper', base: '#b87333', rough: 0.35, metal: 0.9, tile: 1.0, emis: '#000000', emisStr: 0 },
  { name: 'lens', base: '#edcd41', rough: 0.2, metal: 0.0, tile: 1.0, emis: '#edcd41', emisStr: 6.0 },
  { name: 'rubber', base: '#151515', rough: 0.9, metal: 0.0, tile: 1.0, emis: '#000000', emisStr: 0 },
  { name: 'furLight', base: '#8f8266', rough: 0.9, metal: 0.0, tile: 3.0, emis: '#000000', emisStr: 0 },
  { name: 'canvas', base: '#211d1a', rough: 0.95, metal: 0.0, tile: 2.0, emis: '#000000', emisStr: 0 },
  { name: 'screen', base: '#050608', rough: 0.12, metal: 0.0, tile: 1.0, emis: '#000000', emisStr: 0 },
  { name: 'burnt', base: '#5c321e', rough: 0.95, metal: 0.0, tile: 3.0, emis: '#000000', emisStr: 0 },
  { name: 'hairDark', base: '#1e1916', rough: 0.8, metal: 0.0, tile: 4.0, emis: '#000000', emisStr: 0 },
  { name: 'clothWine', base: '#4a2433', rough: 0.92, metal: 0.0, tile: 2.5, emis: '#000000', emisStr: 0 },
  { name: 'lining', base: '#7a1a1c', rough: 0.7, metal: 0.0, tile: 2.5, emis: '#000000', emisStr: 0 },
  { name: 'vest', base: '#3d4247', rough: 0.9, metal: 0.0, tile: 2.0, emis: '#000000', emisStr: 0 },
  // MATERIAL 24: weathered teal jester cloth #2c5f6e   MATERIAL 25: Posie Gel, wet glossy rose-orange #a83a52
  { name: 'clothTeal', base: '#2c5f6e', rough: 0.9, metal: 0.0, tile: 2.5, emis: '#000000', emisStr: 0 },
  { name: 'gel', base: '#a83a52', rough: 0.08, metal: 0.0, tile: 1.2, emis: '#000000', emisStr: 0 },
  // MATERIAL 26: Morsel's worn orange-brown plush fur #a2582c   MATERIAL 27: his faded green striped vest #45603a
  // MATERIAL 28: Lovey's shaggy lavender-rose fur #c0629e (so her red lips, white eye rims and bandages keep
  //   their own colours instead of being tinted)
  { name: 'furTan', base: '#a2582c', rough: 0.95, metal: 0.0, tile: 3.0, emis: '#000000', emisStr: 0 },
  { name: 'clothGreen', base: '#45603a', rough: 0.92, metal: 0.0, tile: 2.5, emis: '#000000', emisStr: 0 },
  { name: 'furMagenta', base: '#c0629e', rough: 0.96, metal: 0.0, tile: 3.0, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] two neutral, near-white bases that are tinted per use: paintMetal (#e8e4de, enamel-painted
  // steel for the GrabPack hands and launchers) and plastic (#f4f1ea, glossy moulded plastic for Starby and toys)
  { name: 'paintMetal', base: '#e8e4de', rough: 0.42, metal: 0.3, tile: 2.0, emis: '#000000', emisStr: 0 },
  { name: 'plastic', base: '#f4f1ea', rough: 0.55, metal: 0.0, tile: 1.5, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] Posie's new cloth and hair: clothCream (#d6ccb8, an old cream cotton for her dress and
  // stripes) and hairRed (#7a2416, a dark auburn-red doll's hair)
  { name: 'clothCream', base: '#d6ccb8', rough: 0.88, metal: 0.0, tile: 3.0, emis: '#000000', emisStr: 0 },
  { name: 'hairRed', base: '#7a2416', rough: 0.6, metal: 0.0, tile: 4.0, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] rubberBlue (#2a4a9a, a worn royal-blue moulded rubber for the gas mask's snout, valve
  // and filter caps)
  { name: 'rubberBlue', base: '#2a4a9a', rough: 0.5, metal: 0.0, tile: 2.0, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] rock (#5e554b, the damp grey-brown cave rock of the chasm under the station yard and the
  // stone shelf A Better Place stands on)
  { name: 'rock', base: '#5e554b', rough: 0.96, metal: 0.0, tile: 0.18, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] rubberRed (#8a2a20, a worn brick-red moulded rubber for the gas mask's hood - smooth,
  // where hairRed carries a fur texture)
  { name: 'rubberRed', base: '#8a2a20', rough: 0.55, metal: 0.0, tile: 2.0, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] the toy-block paints of A Better Place's houses, faded and chipped: toyYellow (#c9a23a,
  // mustard), toyBlue (#3b5f9e, a dusty royal blue), toyPurple (#6a4a8c), toyRed (#a8423a, a brick red) and
  // toyMint (#5f9e8a, an old mint green)
  { name: 'toyYellow', base: '#c9a23a', rough: 0.72, metal: 0.0, tile: 0.5, emis: '#000000', emisStr: 0 },
  { name: 'toyBlue', base: '#3b5f9e', rough: 0.72, metal: 0.0, tile: 0.5, emis: '#000000', emisStr: 0 },
  { name: 'toyPurple', base: '#6a4a8c', rough: 0.72, metal: 0.0, tile: 0.5, emis: '#000000', emisStr: 0 },
  { name: 'toyRed', base: '#a8423a', rough: 0.72, metal: 0.0, tile: 0.5, emis: '#000000', emisStr: 0 },
  { name: 'toyMint', base: '#5f9e8a', rough: 0.72, metal: 0.0, tile: 0.5, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] coreGlow (#7fe8d0, the pale sea-green light of the Core Reactor's bands and the hatch ring on
  // its top platform; it glows)
  { name: 'coreGlow', base: '#7fe8d0', rough: 0.25, metal: 0.0, tile: 1.0, emis: '#7fe8d0', emisStr: 2.5 },
  // Source: [ASSUMED] the Ward's hospital surfaces and furniture: wardTile (#9fb3a5, pale celadon glazed wall tiles
  // about 15 cm square, grimy grout), lino (#b5ae9c, worn cream and green-grey chequered linoleum), chrome
  // (#c2c6ca, worn chrome and stainless steel for the frames, poles and trays), enamel (#c9c0a6, chipped cream
  // enamel paint on the beds, lockers and lamps) and vinyl (#4e6e66, cracked dark green vinyl padding)
  { name: 'wardTile', base: '#9fb3a5', rough: 0.3, metal: 0.0, tile: 1.1, emis: '#000000', emisStr: 0 },
  { name: 'lino', base: '#b5ae9c', rough: 0.55, metal: 0.0, tile: 1.6, emis: '#000000', emisStr: 0 },
  { name: 'chrome', base: '#c2c6ca', rough: 0.3, metal: 0.8, tile: 1.5, emis: '#000000', emisStr: 0 },
  { name: 'enamel', base: '#c9c0a6', rough: 0.5, metal: 0.15, tile: 1.5, emis: '#000000', emisStr: 0 },
  { name: 'vinyl', base: '#4e6e66', rough: 0.55, metal: 0.0, tile: 2.0, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] the system control hall, from the player's four pictures: panelWhite (#bccbd6, the pale blue-white
  // enamel of the cabinets and of the lower half of every stack), panelOlive (#4c5a26, the olive green above it) and
  // slab (#6a6e72, a big power-floated concrete floor, stained and scuffed but smooth) and panelYellow (#bd8a22, the
  // sheet-steel yellow of the container and the dead doors); glove (#e6e4e0, the hands' matte moulded shell, painted
  // by each hand's own colour)
  { name: 'panelWhite', base: '#bccbd6', rough: 0.55, metal: 0.1, tile: 0.4, emis: '#000000', emisStr: 0 },
  { name: 'panelOlive', base: '#4c5a26', rough: 0.65, metal: 0.05, tile: 0.4, emis: '#000000', emisStr: 0 },
  { name: 'slab', base: '#6a6e72', rough: 0.62, metal: 0.0, tile: 0.22, emis: '#000000', emisStr: 0 },
  { name: 'panelYellow', base: '#bd8a22', rough: 0.6, metal: 0.05, tile: 0.4, emis: '#000000', emisStr: 0 },
  { name: 'glove', base: '#e6e4e0', rough: 0.66, metal: 0.0, tile: 3.0, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] what the levels are walled and stocked with: brick (#9c6a52, sooty factory brick with old cream
  // paint still on it in places), corrug (#8a9296, rusting corrugated sheet), plaster (#c6bfa8, painted plaster,
  // damp and peeling), tileWhite (#ccd4d2, the Lower Lab's white wall tiles) and card (#ad875c, cardboard cartons)
  { name: 'brick', base: '#9c6a52', rough: 0.88, metal: 0.0, tile: 0.5, emis: '#000000', emisStr: 0 },
  { name: 'corrug', base: '#8a9296', rough: 0.55, metal: 0.35, tile: 0.5, emis: '#000000', emisStr: 0 },
  { name: 'plaster', base: '#c6bfa8', rough: 0.86, metal: 0.0, tile: 0.35, emis: '#000000', emisStr: 0 },
  { name: 'tileWhite', base: '#ccd4d2', rough: 0.28, metal: 0.0, tile: 0.9, emis: '#000000', emisStr: 0 },
  { name: 'card', base: '#ad875c', rough: 0.92, metal: 0.0, tile: 1.1, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] the Prototype's mask after the fire: scorched (#e6e4e2, white porcelain with brown dirt and black
  // charcoal rubbed into it, the white looking through). One repeat covers the whole face.
  { name: 'scorched', base: '#e6e4e2', rough: 0.78, metal: 0.0, tile: 1.13, emis: '#000000', emisStr: 0, paint: 2 },
  // Source: [ASSUMED] Posie's own four, painted for the shape they go on (paint: one picture over the whole thing, its
  // middle at the middle of the part): dollSkin (#dcd0c8, her pale stained porcelain face), dollHair (#b4220e, fine red
  // strands; dollRoot, #2c0a09, the same near black where it is parted), dollCloth (#22344d, the heavy blue-grey cloth of the cloak) and dollDress
  // (#cfc3b2, the old pleated skirt, gone black round the hem)
  { name: 'dollSkin', base: '#dcd0c8', rough: 0.34, metal: 0.0, tile: 2.0, emis: '#000000', emisStr: 0, paint: 1 },
  { name: 'dollHair', base: '#b4220e', rough: 0.55, metal: 0.0, tile: 1.1, emis: '#000000', emisStr: 0, paint: 1 },
  { name: 'dollCloth', base: '#22344d', rough: 0.95, metal: 0.0, tile: 1.6, emis: '#000000', emisStr: 0 },
  { name: 'dollDress', base: '#cfc3b2', rough: 0.92, metal: 0.0, tile: 2.2, emis: '#000000', emisStr: 0, paint: 1 },
  { name: 'dollRoot', base: '#2c0a09', rough: 0.92, metal: 0.0, tile: 1.1, emis: '#000000', emisStr: 0, paint: 1 },
  // Source: [ASSUMED] the Prototype's own five: jesterBlue (#c4bdb4 under it, the cracked blue paint of his coat), spiderIron
  // (#c4bdb4, rust-red primer, bare black iron and grease on his machine legs), oldRag (#6a5240, brown cloth and
  // leather worn to a shine), oldRed (#6e1d17, the same gone from red) and oldBone (#b2946c, his ribs)
  { name: 'jesterBlue', base: '#c4bdb4', rough: 0.62, metal: 0.0, tile: 1.7, emis: '#000000', emisStr: 0 },
  { name: 'spiderIron', base: '#c4bdb4', rough: 0.5, metal: 0.35, tile: 1.5, emis: '#000000', emisStr: 0 },
  { name: 'oldRag', base: '#6a5240', rough: 0.9, metal: 0.0, tile: 1.9, emis: '#000000', emisStr: 0 },
  { name: 'oldRed', base: '#6e1d17', rough: 0.82, metal: 0.0, tile: 1.9, emis: '#000000', emisStr: 0 },
  { name: 'oldBone', base: '#b2946c', rough: 0.6, metal: 0.0, tile: 1.6, emis: '#000000', emisStr: 0 },
  // Source: [ASSUMED] his second fitting, off five views of him: machIron (#d8d4cc, the charcoal iron of his legs and
  // chassis), the three cloths of his suit, one pattern dyed three ways: ragBlue (#4c82a8), ragGold (#a8853c) and ragWine
  // (#86343a); paleBone (#b4a688, his ribs and forearms), oldBrass (#66552e, his spine), redPlate (#d8d4cc under its own burnt red
  // paint, the guards on his flanks) and furLilac (#7a6b92, the hide over his back); lipGloss (#9c1b16): the wet red of Lovey's and Hugsley's lips, lipMid (#6a2a22) and lipChar (#4a3f3a) the same lip where hers is
  // burnt; charSkin (#f0a8b4): her burnt hide, its own colours painted in (less the tint of her coat, which goes over it too); strapTan (#64432f): the sacking round her; furTeal (#2c5f6e): Hugsley's coat, the same
  // long soft fur as Lovey's
  { name: 'machIron', base: '#d8d4cc', rough: 0.52, metal: 0.45, tile: 1.6, emis: '#000000', emisStr: 0 },
  { name: 'ragBlue', base: '#4c82a8', rough: 0.88, metal: 0.0, tile: 1.9, emis: '#000000', emisStr: 0 },
  { name: 'ragGold', base: '#a8853c', rough: 0.88, metal: 0.0, tile: 1.9, emis: '#000000', emisStr: 0 },
  { name: 'ragWine', base: '#86343a', rough: 0.88, metal: 0.0, tile: 1.9, emis: '#000000', emisStr: 0 },
  { name: 'paleBone', base: '#b4a688', rough: 0.55, metal: 0.0, tile: 1.6, emis: '#000000', emisStr: 0 },
  { name: 'oldBrass', base: '#66552e', rough: 0.5, metal: 0.55, tile: 1.4, emis: '#000000', emisStr: 0 },
  { name: 'redPlate', base: '#d8d4cc', rough: 0.6, metal: 0.25, tile: 1.5, emis: '#000000', emisStr: 0 },
  { name: 'furLilac', base: '#7a6b92', rough: 0.95, metal: 0.0, tile: 1.6, emis: '#000000', emisStr: 0 },
  { name: 'furTeal', base: '#2c5f6e', rough: 0.96, metal: 0.0, tile: 3.0, emis: '#000000', emisStr: 0 },
  { name: 'lipGloss', base: '#9c1b16', rough: 0.24, metal: 0.0, tile: 1.5, emis: '#000000', emisStr: 0 },
  { name: 'lipMid', base: '#6a2a22', rough: 0.27, metal: 0.0, tile: 1.5, emis: '#000000', emisStr: 0 },
  { name: 'lipChar', base: '#4a3f3a', rough: 0.34, metal: 0.0, tile: 1.5, emis: '#000000', emisStr: 0 },
  { name: 'charSkin', base: '#f0a8b4', rough: 0.98, metal: 0.0, tile: 2.2, emis: '#000000', emisStr: 0 },
  { name: 'strapTan', base: '#64432f', rough: 0.9, metal: 0.0, tile: 2.0, emis: '#000000', emisStr: 0 }
];
const MAT = Object.create(null);
for (let i = 0; i < MATERIALS.length; i++) MAT[MATERIALS[i].name] = i;

const SCALE = {
  unit: 1, playerHeight: 1.75, playerRadius: 0.32, eyeHeight: 1.62, crouchEye: 1.05, crouchHeight: 1.15,
  near: 0.05, far: 120, fovDefault: 90, fovMin: 60, fovMax: 120,
  doorWidth: 2.6, doorHeight: 3.2,
  monsterHeight: 2.6, monsterLegSpan: 4.2,
  levelMin: [-14, -1, -98], levelMax: [14, 9, 10],
  menuHeroScreenX: 62
};

const PALETTE = {
  void: '#06090e', titleText: '#f2f2f2', ruleColor: '#9aa4b5', descText: '#e0e0e0',
  btnFill: '#2c2c2b', btnHover: '#4a4a48', btnActive: '#5c5c5a', btnBorder: '#bdbdbd', btnText: '#e6e6e6',
  hudText: '#d8dde6', accent: '#4fe3ff', handL: '#2fb8b0', handR: '#f4a3a8', danger: '#ff3b2e',
  chromaA: '#ff0044', chromaB: '#00e5ff', panelFill: '#0b0c10', dimText: '#8b919c', focusRing: '#4fe3ff',
  reportBg: '#050608', reportText: '#d8dde6', gridLine: '#ff00ff', live: '#4fe3ff',
  // scannerBlue #2a8cff: a blue hand scanner's lamp while it reads a hand (red scanners use receptacleIdle).
  relayIdle: '#ffb030', relayLinked: '#5cff9a', sourceGlow: '#4fe3ff', receptacleIdle: '#ff3b2e', scannerBlue: '#2a8cff'
};
// Source: [ASSUMED] relay linked green #5cff9a reads distinct from the amber idle state (never color alone: idle pegs also pulse).

const UI_CONTRACT = [
  { name: 'menuChapter', selector: '#menuChapter', state: 'MAIN_MENU', cxPct: 12.9, cyPct: 9.6, hPct: 3.1, color: '#ffffff', tolPct: 3, leftAligned: true, leftPct: 8.8 },
  { name: 'menuTitle', selector: '#menuTitle', state: 'MAIN_MENU', cxPct: 25.8, cyPct: 16.1, hPct: 9.3, color: '#560862', tolPct: 3, leftAligned: true, leftPct: 8.7 },
  { name: 'btnContinue', selector: '#btnContinue', state: 'MAIN_MENU', cxPct: 20.8, cyPct: 57.5, hPct: 6.4, color: '#c4c4c6', tolPct: 3 },
  { name: 'btnNew', selector: '#btnNew', state: 'MAIN_MENU', cxPct: 20.8, cyPct: 63.9, hPct: 6.4, color: '#c4c4c6', tolPct: 3 },
  { name: 'btnSettings', selector: '#btnSettings', state: 'MAIN_MENU', cxPct: 20.8, cyPct: 76.8, hPct: 6.4, color: '#c4c4c6', tolPct: 3 },
];

const FEEL = {
  walkSpeed: 3.6, sprintSpeed: 6.2, crouchSpeed: 1.7, accelTime: 0.14, decelTime: 0.09,
  jumpApex: 0.9, timeToApex: 0.32, fallMult: 1.6, coyote: 0.1, jumpBuffer: 0.12, stepHeight: 0.38,
  airControl: 0.35,
  handSpeed: 42, handGravity: 3.5, handReach: 24, handRetract: 55, handCooldown: 0.18,
  cableMax: 42, cableNodes: 28, cableIters: 14, cableSag: 1.004,
  bobWalkHz: 1.9, bobWalkAmp: 0.05, bobSprintHz: 2.7, bobSprintAmp: 0.085, sprintLeanDeg: 2.2,
  breathHz: 0.25, breathAmp: 0.011, chaseTrauma: 0.55, jumpscareLock: 3.6, failCard: 4.2,
  monsterPatrol: 2.6, monsterStalk: 3.7, monsterChase: 6.3, monsterCatch: 1.3,
  bumpFriction: 0.55, fixedStep: 1 / 120
};
// Derived jump physics: v0 = 2h/t, g = v0/t  -> v0 = 5.625 m/s, g = 17.58 m/s^2. Source: [ASSUMED] targets above.
FEEL.jumpVelocity = 2 * FEEL.jumpApex / FEEL.timeToApex;
FEEL.gravity = FEEL.jumpVelocity / FEEL.timeToApex;

const QUALITY = {
  // MOBILE: phones and tablets - well under half the pixels, no AO, no light shafts, few lights
  MOBILE: { scale: 0.42, ssao: 0, aoSamples: 0, volSteps: 0, shadow: 512, bloomPasses: 1, maxLights: 12, pcf: 1 },
  LOW: { scale: 0.55, ssao: 0, aoSamples: 0, volSteps: 0, shadow: 512, bloomPasses: 1, maxLights: 24, pcf: 1 },
  MEDIUM: { scale: 0.75, ssao: 1, aoSamples: 6, volSteps: 8, shadow: 1024, bloomPasses: 1, maxLights: 48, pcf: 1 },
  HIGH: { scale: 1.0, ssao: 1, aoSamples: 10, volSteps: 14, shadow: 1024, bloomPasses: 2, maxLights: 96, pcf: 2 },
  EPIC: { scale: 1.0, ssao: 1, aoSamples: 16, volSteps: 24, shadow: 2048, bloomPasses: 3, maxLights: 256, pcf: 3 }
};
const QUALITY_ORDER = ['MOBILE', 'LOW', 'MEDIUM', 'HIGH', 'EPIC'];

const SETTINGS_DEFAULT = {
  // factory defaults (first boot): fullscreen, native resolution, 60 FPS with VSync, FOV 90, everything EPIC,
  // full volume, gamma 2.2 (brightness 1.0), camera shake on
  // CONTROLS
  sensX: 1.0, sensY: 1.0, invertY: false, crouchToggle: false, sprintToggle: false,
  buttonIcons: 'TYPE A', padLayout: 'DEFAULT', vibration: 0.7,
  // DISPLAY
  windowMode: 'FULLSCREEN', resolution: 'NATIVE', fpsLimit: '60', vsync: true, fov: 90, brightness: 1.0,
  // GRAPHICS
  quality: 'EPIC', resScale: 100, antiAliasing: 'FXAA', textureQuality: 'EPIC', shadowQuality: 'EPIC', vfxQuality: 'EPIC',
  postProcessing: 'EPIC', viewDistance: 'EPIC', fpsCounter: true, vhs: 1.0, flashlightShadows: true, preset: 'CUSTOM', dynRes: true,
  // AUDIO
  master: 1.0, music: 1.0, sfx: 1.0, dialogue: 1.0, voices: true,
  // VOICES (the player's own recorded cast, see 65_voicelab.js)
  myVoices: true, fishModel: 's3-pro-free', lineGaps: 'builtin', voiceFill: true,
  // INTERFACE
  language: 'ENGLISH', subtitles: true, subtitleSize: 'MEDIUM', subtitleBg: 0.6,
  filmGrain: 0.5, motionBlur: 0.0, vignette: true, cameraShake: true, reduceMotion: false
};
// Rebindable actions: id, label, default key code. Bindings remap a pressed key onto the default code the
// game logic listens for.
const KEY_ACTIONS = [
  ['forward', 'MOVE FORWARD', 'KeyW'], ['back', 'MOVE BACK', 'KeyS'], ['left', 'STRAFE LEFT', 'KeyA'], ['right', 'STRAFE RIGHT', 'KeyD'],
  ['jump', 'JUMP', 'Space'], ['sprint', 'SPRINT', 'ShiftLeft'], ['crouch', 'CROUCH', 'KeyC'], ['use', 'INTERACT', 'KeyE'],
  ['fireL', 'FIRE LEFT HAND', 'KeyQ'], ['fireR', 'FIRE RIGHT HAND', 'KeyR'], ['flash', 'FLASHLIGHT', 'KeyF'],
  ['wheel', 'HAND WHEEL', 'Tab'], ['swapR', 'SWAP RIGHT HAND', 'KeyX'], ['swapL', 'SWAP LEFT HAND', 'KeyZ'], ['mask', 'GAS MASK', 'KeyG']
];

// ANCHORS: measure functions resolve lazily against engine objects defined later in the file.
const ANCHORS = [
  { id: 1, desc: 'void/fog pixel equals #06090e (max channel diff)', target: 0, tol: 6, heavy: true, measure: () => anchorFogDiff() },
  { id: 2, desc: 'projection FOV equals settings FOV (deg)', target: 90, tol: 0.5, measure: () => anchorFov() },
  { id: 3, desc: 'menu first button center y (%)', target: 57.5, tol: 3, measure: () => anchorDomCy('#btnContinue') },
  { id: 4, desc: 'menu title center y (%)', target: 16.1, tol: 3, measure: () => anchorDomCy('#menuTitle') },
  { id: 5, desc: 'player eye height (m)', target: 1.62, tol: 0.05, measure: () => anchorEyeHeight() },
  { id: 6, desc: 'GPU ambient sky uniform vs contract (linear diff)', target: 0, tol: 0.002, measure: () => anchorAmbientDiff() },
  { id: 7, desc: 'menu last button center y (%)', target: 89.7, tol: 3, measure: () => anchorDomCy('#btnQuit') }
];
