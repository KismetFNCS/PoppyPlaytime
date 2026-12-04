# It's Playwright: the original soundtrack of Posie Playwright, Chapter 6: "A Better Place"

The soundtrack is called **It's Playwright**, after its main theme.

All 15 tracks are synthesized: no samples and no recordings. Track 1 is a new composition. Tracks 2–15 are recorded
straight from the game's own music engine. Total length is 18:54.

Render the whole soundtrack again with `node tools/ost/render_ost.cjs <outDir>`. You need a built `index.html`,
ffmpeg and Playwright's Chromium. It writes:
- 15 tagged MP3s;
- an `.m3u` playlist;
- one continuous "Full Soundtrack" MP3.

| # | Track | Length | Scene |
|---|---|---|---|
| 1 | **It's Playwright** | 2:00 | Main title. The old gramophone in the abandoned lobby plays the factory its own theme. |
| 2 | Freight at Dusk | 1:12 | Station Yard. Rich steps off the last freight car into the abandoned yard. |
| 3 | Faded Threads | 1:20 | Intake Lift and Salvage Hall. The first walk into Posie Playwright. |
| 4 | Tick-Tock Gallery | 1:10 | Pressure Gallery. The watch-tick halls of glass and steam. |
| 5 | The Looming Rhythm | 0:56 | Hand puzzles. Plays whenever a live tether is out and a circuit needs finishing. |
| 6 | Spool and Anvil | 1:12 | Spool Foundry. The furnaces and the anvil presses. |
| 7 | Unspooled | 0:52 | The chases. The Spool Foundry chase, and every time something is right behind you. |
| 8 | Pins and Needles | 1:18 | Boss: The Loom. The Spoolwright closes in, and the carousel tune bends out of tune the nearer he gets. |
| 9 | Over the Tracks | 1:04 | The cable car. A quiet music-box waltz high over the yard. |
| 10 | Below the Belts | 1:10 | Fabrication Line. Down among the conveyor belts and presses. |
| 11 | The Guts | 1:18 | Drainage Catacombs. Drips, a deep drone, and a choir far down the pipes. |
| 12 | Sorting Song | 1:10 | Sorting Hub. The clockwork sorting machines that never stopped. |
| 13 | Core Hymn | 1:10 | Boss: Core Vault. The hymn of the reactor core. |
| 14 | The Heart Beats | 1:16 | Final Boss: The Heart. Everyone helps bring the Prototype down. |
| 15 | Shattered Porcelain | 1:24 | Escape and "A Better Place". Posie is free, and the violin plays her out. |

## It's Playwright

The main title theme: 83 BPM, 4/4, C# minor, instrumental. The source is `tools/ost/its_playwright.js`.

**Instruments**
- **Hook:** a detuned old upright piano plays a slow eighth-note arpeggio. Each key has two or three strings that
  have drifted out of tune, and you can hear a felt hammer knock. The timing is loose and swung, and every fourth
  bar takes a breath.
- **Counter-melody:** a distant alto saxophone. It scoops into each note, its vibrato swells slowly, and it sits in a
  heavy hall reverb.
- **Texture:**
  - low, resonant analog synth plucks with a dotted-eighth tape echo;
  - a faint, wordless choir pad;
  - a sub drone on C#;
  - far-off booms at the bridge.
- **Record and tape:**
  - It opens with a needle drop.
  - Vinyl hiss, crackle and pops, with a scratch on every turn of the record.
  - Tape saturation, wow and flutter, slow tape drift and dropouts.
  - A 1920s gramophone horn EQ and a squashed, claustrophobic compressor.

**Harmony**
- Main progression: C#m(add9) – Amaj7 – F#m – G#7(b9) – C#m – C#m/B – Amaj7 – G#7.
- Bridge: A – D (the Neapolitan) – F#m – E – G#7.

**Form** (one section to a line)
1. Intro (4 bars): the record and the piano alone, squeezed through the gramophone horn.
2. A (8 bars): the horn opens up, and the plucks and the drone come in.
3. B (8 bars): the saxophone and the choir enter.
4. Bridge (8 bars): half-time piano, a high saxophone line, the booms.
5. B′ (8 bars): the saxophone line climbs higher.
6. Outro (4 bars): the piano drags and fades back into the horn, and a last chord is rolled. The turntable then
   loses power and the whole record sags to a stop.
