// Renders the soundtrack to MP3: "It's Playwright" (tools/ost/its_playwright.js) plus every in-game cue,
// recorded straight from the game's own music engine (src/11_audio.js) in an OfflineAudioContext.
// usage: node tools/ost/render_ost.cjs [outDir]      (needs index.html built, ffmpeg, Playwright's Chromium)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.resolve(process.argv[2] || path.join(ROOT, 'ost_out'));
fs.mkdirSync(OUT, { recursive: true });
const ALBUM = "It's Playwright (Original Soundtrack of Posie Playwright, Chapter 6: A Better Place)";
// [file, title, scene, how to render, seconds]
const TRACKS = [
  ['01', "It's Playwright", 'Main Title - the old gramophone in the abandoned lobby, playing the factory its own theme', 'playwright'],
  ['02', 'Freight at Dusk', 'Station Yard - Rich steps off the last freight car into the abandoned yard', { theme: 'yard' }, 72],
  ['03', 'Faded Threads', 'Intake Lift and Salvage Hall - the first walk into Posie Playwright', { theme: 'factory' }, 80],
  ['04', 'Tick-Tock Gallery', 'Pressure Gallery - the watch-tick halls of glass and steam', { theme: 'gallery' }, 70],
  ['05', 'The Looming Rhythm', 'Hand puzzles - whenever a live tether is out and a circuit needs finishing', 'puzzle', 56],
  ['06', 'Spool and Anvil', 'Spool Foundry - the furnaces and the anvil presses', { theme: 'foundry' }, 72],
  ['07', 'Unspooled', 'The chases - the Spool Foundry chase and every time something is right behind you', 'chase', 52],
  ['08', 'Pins and Needles', 'Boss: The Loom - the Spoolwright closes in and the carousel tune bends out of tune', 'boss', 78],
  ['09', 'Over the Tracks', 'The cable car - a quiet music-box waltz high over the yard', { theme: 'ride' }, 64],
  ['10', 'Below the Belts', 'Fabrication Line - down among the conveyor belts and presses', { theme: 'works' }, 70],
  ['11', 'The Guts', 'Drainage Catacombs - drips, a deep drone and a choir far down the pipes', { theme: 'catacombs' }, 78],
  ['12', 'Sorting Song', 'Sorting Hub - the clockwork sorting machines that never stopped', { theme: 'hub' }, 70],
  ['13', 'Core Hymn', 'Boss: Core Vault - the hymn of the reactor core', { theme: 'vault' }, 70],
  ['14', 'The Heart Beats', 'Final Boss: The Heart - everyone helps bring the Prototype down', { theme: 'heart' }, 76],
  ['15', 'Shattered Porcelain', 'Escape and "A Better Place" - Posie is free, and the violin plays her out', 'end', 84],
];

const WAV_HELPER = `window.__wav = function (buf, dur) {
  const sr = buf.sampleRate, n = Math.min(buf.length, Math.floor((dur || buf.duration) * sr)), ch = [buf.getChannelData(0), buf.getChannelData(1)];
  const bytes = new Uint8Array(44 + n * 4), dv = new DataView(bytes.buffer);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) bytes[o + i] = s.charCodeAt(i); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
  dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 4, true);
  for (let i = 0, o = 44; i < n; i++) for (let c = 0; c < 2; c++, o += 2) dv.setInt16(o, Math.max(-1, Math.min(1, ch[c][i])) * 32767, true);
  let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
};`;

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const wavs = {};
  // 1. It's Playwright
  {
    const page = await browser.newPage();
    await page.addScriptTag({ content: fs.readFileSync(path.join(ROOT, 'src', '47_playwright.js'), 'utf8') + '\n' + WAV_HELPER });
    wavs['01'] = await page.evaluate(async () => {
      const ctx = new OfflineAudioContext(2, Math.ceil(LENGTH_PLAYWRIGHT * 44100), 44100);
      schedulePlaywright(ctx);
      const buf = await ctx.startRendering();
      const stopAt = PW.START + (PW.BARS - 1) * PW.BAR + 2.6;
      tapeStopPlaywright(buf, stopAt, 2.4);
      return window.__wav(buf, stopAt + 2.9);
    });
    await page.close();
    console.log("rendered It's Playwright");
  }
  // 2. the in-game cues, from the game's engine
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('pageerror', e.message));
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await page.waitForFunction('window.__TEST__ && window.__TEST__.ready === true', null, { timeout: 180000 });
  await page.addScriptTag({ content: WAV_HELPER });
  for (const [id, title, , how, dur] of TRACKS) {
    if (how === 'playwright') continue;
    wavs[id] = await page.evaluate(async ({ how, dur }) => {
      const sr = 44100, off = new OfflineAudioContext(2, sr * dur, sr), RealAC = window.AudioContext;
      window.AudioContext = function () { return off; };
      Audio.ctx = null; Audio.init(); window.AudioContext = RealAC;
      const set = (p, v) => { p.cancelScheduledValues(0); p.setValueAtTime(v, 0); };
      for (const b of ['sfx', 'ambience', 'ui', 'voice', 'scare']) set(Audio.buses[b].gain, 0);
      set(Audio.buses.music.gain, 0.8); set(Audio.master.gain, 1);
      const gate = Audio.gate, theme = Audio.areaTheme, dist = V3.dist, mAct = Monster.active, pBody = Player.body;
      Audio.gate = () => true;
      const step = 60 / 168 / 2, n = Math.floor((dur - 5) / step);
      try {
        for (let idx = 0; idx < n; idx++) {
          const t = 0.05 + idx * step, i = idx % 16, bar = (idx / 16) | 0;
          Audio.beatIdx = idx;
          if (how.theme) { Audio.areaTheme = () => how.theme; Audio.themeStep(t, i, bar, 1); }
          else if (how === 'puzzle') Audio.puzzleStep(t, i, bar, 1);
          else if (how === 'end') Audio.endStep(t, i, bar, 1);
          else if (how === 'chase') {
            if (i % 4 === 0) Audio.kick(t, 0.9);
            if (i === 4 || i === 12) Audio.metalHit(t, 0.45, 1);
            if (i % 2 === 1) Audio.hat(t, 0.12);
            if (i === 0 || i === 7 || i === 10) Audio.stab(t, 0.18, [55, 58.27, 82.4][idx % 3]);
          } else if (how === 'boss') {
            // the Spoolwright stalks in and backs off: the carousel tune bends with his distance
            const d = 8 + 7 * Math.cos(2 * Math.PI * t / 36);
            try { Monster.active = true; if (!Player.body) Player.body = { pos: [0, 0, 0], vel: [0, 0, 0] }; V3.dist = () => d; Audio.bossStep(t, i, bar, 1); }
            finally { V3.dist = dist; Monster.active = mAct; Player.body = pBody; }
          }
        }
      } finally { Audio.gate = gate; Audio.areaTheme = theme; }
      // keep the running game (its menu drone, emitters and score) out of the recording
      const quiet = {}; for (const k of ['init', 'updateDrone', 'updateChase', 'updateEmitters', 'updateListener']) { quiet[k] = Audio[k]; Audio[k] = () => {}; }
      let buf; try { buf = await off.startRendering(); } finally { Object.assign(Audio, quiet); }
      Audio.ctx = null;
      return window.__wav(buf);
    }, { how, dur });
    console.log('rendered', title);
  }
  await browser.close();

  // 3. master each track (loudness-matched, faded), tag it, and build the playlist + one continuous OST file
  const tmp = path.join(OUT, '.wav'); fs.mkdirSync(tmp, { recursive: true });
  const list = [], m3u = ['#EXTM3U', '#PLAYLIST:' + ALBUM];
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', '1.5', '-c:a', 'pcm_s16le', path.join(tmp, 'gap.wav')]);
  for (const [id, title, scene, how] of TRACKS) {
    const raw = path.join(tmp, id + '_raw.wav'); fs.writeFileSync(raw, Buffer.from(wavs[id], 'base64'));
    const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]).toString());
    const fades = how === 'playwright' ? 'afade=t=in:d=0.05' : `afade=t=in:d=1.2,afade=t=out:st=${(dur - 6).toFixed(2)}:d=5.5`;
    const norm = path.join(tmp, id + '.wav');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `${fades},loudnorm=I=-15:TP=-1.2:LRA=12`, '-ar', '44100', '-c:a', 'pcm_s16le', norm]);
    const file = `${id} - ${title.replace(/'/g, '’')}.mp3`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', norm, '-c:a', 'libmp3lame', '-q:a', '3', '-id3v2_version', '3',
      '-metadata', 'title=' + title, '-metadata', 'artist=Posie Playwright', '-metadata', 'album=' + ALBUM, '-metadata', 'album_artist=Posie Playwright',
      '-metadata', `track=${parseInt(id)}/${TRACKS.length}`, '-metadata', 'genre=Soundtrack', '-metadata', 'date=2026', '-metadata', 'comment=' + scene, path.join(OUT, file)]);
    m3u.push(`#EXTINF:${Math.round(dur)},Posie Playwright - ${title}`, file);
    list.push(`file '${norm}'`, `file '${path.join(tmp, 'gap.wav')}'`);
    console.log('mastered', file);
  }
  fs.writeFileSync(path.join(OUT, 'It’s Playwright OST.m3u'), m3u.join('\n') + '\n');
  fs.writeFileSync(path.join(tmp, 'concat.txt'), list.join('\n') + '\n');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'concat.txt'), '-c:a', 'libmp3lame', '-q:a', '4',
    '-metadata', 'title=' + ALBUM.replace(' (', ' - Full Soundtrack ('), '-metadata', 'artist=Posie Playwright', '-metadata', 'album=' + ALBUM, path.join(OUT, 'It’s Playwright OST - Full Soundtrack.mp3')]);
  // the title-screen copy baked into the game (src/48_playwright_data.js)
  const menuMp3 = path.join(tmp, 'menu.mp3');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tmp, '01_raw.wav'), '-ar', '22050', '-ac', '2', '-c:a', 'libmp3lame', '-b:a', '48k', menuMp3]);
  fs.writeFileSync(path.join(ROOT, 'src', '48_playwright_data.js'), "// \"It's Playwright\", pre-rendered from src/47_playwright.js (MP3, 22.05 kHz, 48 kbps) so the title music starts at once.\n// Made by tools/ost/render_ost.cjs. If a browser cannot decode it, MenuTheme renders the record itself.\nconst PLAYWRIGHT_MP3 = '" + fs.readFileSync(menuMp3).toString('base64') + "';\n");
  console.log('done', OUT);
})().catch(e => { console.error(e); process.exit(1); });
