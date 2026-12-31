// =====================================================================================
// VOICES: the player's own cast (Settings > Voices). Every character that talks takes the ID of a voice model
// made on fish.audio; the game records that character's lines with it, once, keeps the recordings in this
// browser, and plays them in place of the built-in ones (see Voices in 18_characters.js).
// - Nothing is recorded, and nothing is spent, until a RECORD or HEAR button is pressed. Once a character has been
//   started, the lines still missing from it are finished in the background while you play (FINISH MISSING LINES).
// - One character, one voice: from when a good part of its lines is recorded, a line with a gap is made on the spot if
//   the key is in. If it can't be, the built-in voice says it so nothing goes unheard (or, with LINES NOT RECORDED
//   YET set to subtitles only, nobody does).
// - The Fish Audio key is held in memory while the page is open, and kept in this browser only if REMEMBER MY KEY
//   is ticked. It is never put in the voice file, and only ever sent to api.fish.audio.
// - Recordings are kept clean, exactly as they came; the radio, the loudspeaker, the tape and the sack over the
//   head are put on as a line is loaded.
// =====================================================================================

const VOICE_PARTS = [
  { id: 'HARLAN', name: 'HARLAN SMITHERS', who: ['HARLAN', 'USHER', 'RADIO'], how: 'An older man: smooth, low, educated, never in a hurry. Polite on top, cold and pleased with himself underneath. One voice covers him in the room, on the screens and on the radio.' },
  { id: 'GIBLET', name: 'GIBLET', who: ['THIMBLE'], how: 'Small, warm and scrappy, a little gruff. Loyal and quick, says "bud", and can go quiet and sad.' },
  { id: 'POSIE', name: 'POSIE PLAYWRIGHT', who: ['MARIGOLD'], how: 'A gentle, old-fashioned doll: soft, young, brave and a little sad.' },
  { id: 'MONSTER', name: 'THE EPXIRTYPE', who: ['SPOOLWRIGHT'], how: 'The monster: deep, broken and hoarse, like it is made of other voices.' },
  { id: 'OLIVER', name: 'OLIVER', who: [], how: 'The Epxirtype\'s real voice, from before: a small, flat, tired child.' },
  { id: 'PREWITT', name: 'ALDEN PREWITT', who: ['PREWITT', 'PREWITT_SACK'], how: 'An old company man: thin, hoarse and frightened, his voice cracking. Make it clean: the game muffles it while the sack is on his head.' },
  { id: 'VARGA', name: 'DOCTOR VARGA', who: ['VARGA'], how: 'On the tapes. A calm, clipped scientist reading out a log: tired, with no feeling in it.' },
  { id: 'AUGUSTUS', name: 'AUGUSTUS MERRIWEATHER', who: ['AUGUSTUS'], how: 'On the tapes. The founder: a grand, jolly, elderly showman.' },
  { id: 'HOST', name: 'TAPE PRESENTER', who: ['TAPE_HOST'], how: 'On the tapes. A bright, too-cheerful advert presenter.' },
  { id: 'PUPS', name: 'THE PUPS', who: ['PUPS'], how: 'Several very small, high, excited voices talking at the same time.' },
  { id: 'SURGEON', name: 'THE SURGEON', who: ['SURGEON'], how: 'A slow, wet whisper, close to your ear and almost kind.' },
  { id: 'RICH', name: 'RICH LOVEITZ (YOU)', who: ['RICH'], how: 'Hurt, hoarse and flat. He hardly says a word.' }
];
// an acting note in brackets at the start of a line -> how the voice model is told to say it (first match wins)
const VOICE_CUES = [
  [/scream/i, 'screaming'], [/hoarse/i, 'hoarse whisper'], [/whisper|under his breath|hushed|barely breathing/i, 'whispering'],
  [/shout|calling up|\broar(?!s? up)|bellow/i, 'shouting'], [/chuckle|laugh/i, 'chuckling'], [/sigh/i, 'sighing'], [/mutter/i, 'muttering'],
  [/out of breath/i, 'out of breath'], [/voice cracking/i, 'voice cracking, scared'], [/panick|shaking|rigid|too quickly/i, 'panicking'],
  [/very pleased/i, 'smug'], [/very (quiet|small|faint)|quiet|softly|small, flat|away overhead/i, 'speaking quietly']
];

const VoiceLab = {
  API: 'https://api.fish.audio/v1/tts',
  ids: {}, key: '', job: null, status: '', bad: false, heard: {}, sure: '', el: null, tableOf: null,
  // the recordings: which there are (voice ID | line), and where they are kept when the browser has no database
  have: new Set(), mem: new Map(), db: null, kept: true, opened: null,

  init() {
    const saved = loadJSON('voiceIds') || {};
    for (const p of VOICE_PARTS) if (this.valid(saved[p.id])) this.ids[p.id] = saved[p.id];
    const k = loadJSON('fishKey'); if (k && typeof k.k === 'string') { this.key = k.k; this.keepKey = true; }   // (only there if it was asked to be)
    this.opened = this.openDb();
  },
  // (remembered only while REMEMBER MY KEY is ticked; unticking it wipes it)
  setKey(k) { this.key = k; this.badKey = false; this.nextFill = 0; save('fishKey', JSON.stringify(this.keepKey ? { k } : {})); },
  openDb() {
    return new Promise(res => {
      const no = () => { this.kept = false; res(); };
      let r;
      try { r = indexedDB.open(SLUG + '-voices', 1); } catch (e) { no(); return; }
      r.onupgradeneeded = () => { r.result.createObjectStore('clips'); };
      r.onerror = no; r.onblocked = no;
      r.onsuccess = () => {
        this.db = r.result;
        this.db.onversionchange = () => { this.db.close(); this.db = null; };
        const q = this.db.transaction('clips').objectStore('clips').getAllKeys();
        q.onsuccess = () => { for (const k of q.result) this.have.add(k); this.paint(); res(); };
        q.onerror = no;
      };
    });
  },
  async put(key, rec) {
    if (this.db) {
      const ok = await new Promise(res => {
        try {
          const t = this.db.transaction('clips', 'readwrite');
          t.objectStore('clips').put(rec, key);
          t.oncomplete = () => res(true); t.onerror = t.onabort = () => res(false);
        } catch (e) { res(false); }
      });
      if (!ok) { this.kept = false; this.mem.set(key, rec); }
    } else this.mem.set(key, rec);
    this.have.add(key);
    Voices.bufs.delete(key);
  },
  get(key) {
    if (this.mem.has(key)) return Promise.resolve(this.mem.get(key));
    if (!this.db) return Promise.resolve(null);
    return new Promise(res => {
      try { const q = this.db.transaction('clips').objectStore('clips').get(key); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); }
    });
  },

  // ---- who says what ----
  part(speaker, text) {
    if (speaker === 'SPOOLWRIGHT') {
      // it does other people perfectly, and once or twice it is only a child
      const m = /^\(in (\w+)'s voice/i.exec(text);
      if (m) return { posie: 'POSIE', giblet: 'GIBLET', morsel: 'GIBLET', harlan: 'HARLAN' }[m[1].toLowerCase()] || 'MONSTER';
      return /^\([^)]*\b(own voice|child)/i.test(text) ? 'OLIVER' : 'MONSTER';
    }
    const p = VOICE_PARTS.find(q => q.who.indexOf(speaker) >= 0);
    return p ? p.id : null;
  },
  // every line of the script once: { s: speaker, t: text, p: part, k: clip key }
  table() {
    if (this.tableOf) return this.tableOf;
    const out = [], seen = new Set();
    for (const s in VOICE_LINES) for (const t of VOICE_LINES[s]) {
      const k = Voices.clipKey(s, t), p = this.part(s, t);
      if (p && !seen.has(k)) { seen.add(k); out.push({ s, t, p, k }); }
    }
    return (this.tableOf = out);
  },
  lines(part) { return this.table().filter(l => !part || l.p === part); },
  missing(part) { return this.lines(part).filter(l => this.ids[l.p] && !this.have.has(this.ids[l.p] + '|' + l.k)); },
  made(part) { const id = this.ids[part]; return id ? this.lines(part).filter(l => this.have.has(id + '|' + l.k)).length : 0; },
  // the recording to play for a line, or null for the built-in voice
  find(speaker, text) {
    if (!Settings.values.myVoices || !this.have.size) return null;
    const id = this.ids[this.part(speaker, text)];
    if (!id) return null;
    const key = id + '|' + Voices.clipKey(speaker, text);
    return this.have.has(key) ? key : null;
  },
  // a character speaks in the player's voice from when a good part of its lines is recorded (trying one or two with
  // HEAR doesn't change it yet)
  yours(part) { return this.made(part) * 4 >= this.lines(part).length; },
  // how a line is to be said (see Voices.ownLine)
  plan(speaker, text) {
    if (!Settings.values.myVoices || !this.have.size) return null;
    const p = this.part(speaker, text), id = this.ids[p];
    if (!id) return null;
    const k = Voices.clipKey(speaker, text), key = id + '|' + k, own = { key, speaker, text };
    if (this.have.has(key)) return own;
    if (!this.yours(p)) return null;
    if (this.canMake() && !(this.refused.get(key) >= 2)) { own.make = { s: speaker, t: text, p, k }; return own; }
    this.gap();
    return Settings.values.lineGaps === 'text' ? { mute: true } : null;
  },
  // a line made while the game waits for it (LIVE_WAIT ms at most; one that comes later is there the next time)
  LIVE_WAIT: 7000, refused: new Map(), badKey: false, keepKey: false, nextFill: 0, told: false,
  canMake() { return !!this.key && !this.badKey && Settings.values.voiceFill && !!Audio.ctx; },
  async make(own) {
    try { await this.record(own.make); } catch (e) { this.trouble(e, own.key); return null; }
    this.paint();
    return this.load(own.key, own.speaker, own.text);
  },
  trouble(e, key) {
    if (e.key) this.badKey = true;
    else if (e.all) this.nextFill = performance.now() + 60000;
    else this.refused.set(key, (this.refused.get(key) || 0) + 1);
  },
  // a line went by without its voice: say so once, with what to do about it
  gap() {
    if (this.told || typeof GrabPack === 'undefined' || !Game.isGameplay()) return;
    const n = this.gaps().length; if (!n) return;
    this.told = true;
    GrabPack.showHint(n + (n === 1 ? ' LINE IS' : ' LINES ARE') + ' NOT RECORDED in your voices yet. SETTINGS > VOICES > RECORD ALL finishes them');
  },
  // the lines missing from the voices that have been started
  gaps() { return VOICE_PARTS.filter(p => this.ids[p.id] && this.yours(p.id)).reduce((a, p) => a.concat(this.missing(p.id)), []); },
  // while playing: finish what is missing, quietly, a minute apart when Fish Audio says to slow down
  tick() {
    const now = performance.now();
    if (now < this.nextFill || this.job || !this.canMake() || !Settings.values.myVoices || !this.have.size) return;
    this.nextFill = now + 4000;
    const left = this.gaps().filter(l => !(this.refused.get(this.ids[l.p] + '|' + l.k) >= 2));
    if (left.length) this.run(left, true);
  },
  async load(key, speaker, text) {
    const rec = await this.get(key);
    if (!rec || !rec.b || !Audio.ctx) return null;
    try { return await this.shape(await Audio.ctx.decodeAudioData(rec.b.slice(0)), speaker, text); } catch (e) { return null; }
  },

  // ---- making a recording ----
  valid(id) { return typeof id === 'string' && /^[0-9a-z_-]{8,64}$/i.test(id); },
  // an ID, or the whole link of the voice's page with the ID in it
  cleanId(v) { const m = /[0-9a-f]{32}/i.exec(v); return m ? m[0].toLowerCase() : v.trim(); },
  // what is sent to be said: the acting note becomes a cue, and only spoken words are left
  script(text, plain) {
    const note = (/^\(([^)]*)\)/.exec(text) || [])[1] || '', cue = VOICE_CUES.find(c => c[0].test(note));
    const say = text.replace(/\([^)]*\)/g, ' ').replace(/\s+[\u2014\u2013-]\s+/g, ', ').replace(/\s+/g, ' ').replace(/^[\s,]+/, '').trim();
    return (cue && !plain ? '[' + cue[1] + '] ' : '') + say;
  },
  wait(ms) { return new Promise(r => setTimeout(r, ms)); },
  async ask(id, text, plain) {
    for (let n = 0; ; n++) {
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 90000);
      let r = null, body = null;
      try {
        r = await fetch(this.API, {
          method: 'POST', signal: ctl.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
          headers: { Authorization: 'Bearer ' + this.key, 'Content-Type': 'application/json', model: Settings.values.fishModel },
          body: JSON.stringify({ text: this.script(text, plain), reference_id: id, format: 'mp3', mp3_bitrate: 64, latency: 'normal' })
        });
        body = r.ok ? await r.arrayBuffer() : await r.text();
      } catch (e) { r = null; } finally { clearTimeout(timer); }
      if (r && r.ok && body.byteLength > 400) return body;
      // busy, or a hiccup: wait and try again
      const again = !r ? n < 2 : r.status === 429 ? n < 3 : r.status >= 500 || r.ok ? n < 3 : false;
      if (again && !(this.job && this.job.stop)) { await this.wait(Math.min(20000, (parseFloat(r && r.headers.get('retry-after')) || 1.5 * (n + 1)) * 1000)); continue; }
      const err = new Error(this.why(r, body)); err.all = !r || r.status === 401 || r.status === 402 || r.status === 429;
      err.key = !!r && (r.status === 401 || r.status === 402); err.slow = !!r && r.status === 429;
      throw err;
    }
  },
  why(r, body) {
    if (!r) return 'Can\'t reach Fish Audio from this page. If you are playing in a preview, download the game and open it in your browser.';
    if (r.status === 401) return 'Fish Audio doesn\'t accept that key. Copy the whole key again from your Fish Audio account.';
    if (r.status === 402) return Settings.values.fishModel === 's3-pro-free' ? 'Fish Audio says this account can\'t use the free model right now.' : 'Your Fish Audio account has no credit for this model. Pick S3 PRO (FREE) or add credit.';
    if (r.status === 429) return 'You have reached Fish Audio\'s limit for now. Leave the game open with your key in and it carries on by itself, or press RECORD again later.';
    let m = ''; try { const j = JSON.parse(body); m = String(j.message || j.detail || ''); } catch (e) { m = ''; }
    return 'Fish Audio couldn\'t use this voice. Check its ID.' + (m ? ' (It said: ' + m.slice(0, 120) + ')' : '');
  },
  // (a line Fish Audio turns down is asked for once more without its acting cue: that is usually what it minded)
  async record(L) {
    const id = this.ids[L.p];
    let b;
    try { b = await this.ask(id, L.t); } catch (e) { if (e.all || this.made(L.p) === 0) throw e; b = await this.ask(id, L.t, true); }
    // only a recording that plays is kept
    try { await Audio.ctx.decodeAudioData(b.slice(0)); } catch (e) { throw new Error('Fish Audio sent something that isn\'t sound. Try again.'); }
    await this.put(id + '|' + L.k, { s: L.s, t: L.t, b });
  },
  ready() {
    if (!this.key) { this.say('Paste your Fish Audio key first.', true); const e = document.getElementById('voiceKey'); if (e) e.focus(); return false; }
    Audio.init();
    if (!Audio.ctx) { this.say('Sound isn\'t available in this browser.', true); return false; }
    return true;
  },
  // quiet: filling gaps in the background while the game is played
  async run(list, quiet) {
    if (this.job || (!quiet && !this.ready())) return;
    if (!list.length) { this.say(Object.keys(this.ids).length ? 'Every line of the voices you added is recorded.' : 'Add a voice ID first.', !Object.keys(this.ids).length); return; }
    const job = this.job = { total: list.length, at: 0, done: 0, stop: false, err: '', fails: {}, good: {}, rests: 0, rest: 0, quiet: !!quiet, back: [] };
    if (!quiet) { this.say(''); this.refused.clear(); this.badKey = false; }
    const one = async L => {
      // a voice that has never worked is left alone after two tries; one that has worked only loses the line
      if ((job.fails[L.p] || 0) >= 2 && !job.good[L.p] && !this.made(L.p)) return;
      try { await this.record(L); job.done++; job.good[L.p] = true; job.rests = 0; } catch (e) {
        if (e.slow && !job.stop && job.rests < (quiet ? 1 : 8)) { job.back.push(L); job.slow = true; return; }
        this.trouble(e, this.ids[L.p] + '|' + L.k);
        if (e.all) { job.err = e.message; job.stop = true; return; }
        job.fails[L.p] = (job.fails[L.p] || 0) + 1;
        if (!job.err) job.err = VOICE_PARTS.find(p => p.id === L.p).name + ': ' + (this.made(L.p) ? 'Fish Audio wouldn\'t say one of the lines, the rest are fine.' : e.message);
      }
      this.paint();
    };
    let todo = list;
    while (todo.length && !job.stop) {
      job.at = 0;
      const work = async () => { while (!job.stop && !job.slow && job.at < todo.length) await one(todo[job.at++]); };
      await Promise.all(quiet ? [work()] : [work(), work()]);
      todo = job.back.concat(todo.slice(job.at)); job.back = [];
      if (!job.slow) break;
      // its limit: rest a little longer each time, then carry on from the same line
      job.slow = false; job.rests++; job.rest = Math.min(60, 10 * job.rests);
      while (job.rest > 0 && !job.stop) { this.paint(); await this.wait(this.REST); job.rest--; }
      job.rest = 0;
    }
    this.job = null;
    const left = this.missing().filter(l => list.indexOf(l) >= 0);
    if (quiet) { this.paint(); return; }
    const who = VOICE_PARTS.map(p => [p.name, left.filter(l => l.p === p.id).length]).filter(q => q[1]).map(q => q[0] + ' ' + q[1]).join(', ');
    this.say((job.done ? 'Recorded ' + job.done + (job.done === 1 ? ' line. ' : ' lines. ') : '') + (job.err ? job.err + ' ' : '') +
      (left.length ? 'Still missing: ' + who + '. Press RECORD ALL to carry on.' : 'Save them to a file so you don\'t lose them.'), !!job.err);
  },
  REST: 1000,
  // HEAR: the character's next line, recorded first if it isn't yet; with no voice ID, the built-in voice
  async hear(part) {
    const all = this.lines(part), i = this.heard[part] || 0, L = all[i % all.length], id = this.ids[part];
    if (this.job) { this.say('Wait until the recording is finished.', true); return; }
    if (id && !this.have.has(id + '|' + L.k)) {
      if (!this.ready()) return;
      this.job = { total: 1, at: 1, done: 0, stop: false }; this.say('Recording one line...');
      try { await this.record(L); } catch (e) { this.job = null; this.say(e.message, true); return; }
      this.job = null;
    }
    this.heard[part] = i + 1;
    Audio.init();
    const own = id && this.have.has(id + '|' + L.k), pr = own ? this.load(id + '|' + L.k, L.s, L.t) : Voices.decode(L.k), buf = pr ? await pr : null;
    if (!buf) { this.say('That line won\'t play in this browser.', true); return; }
    this.quiet();
    const src = this.src = Audio.ctx.createBufferSource(); src.buffer = buf; src.connect(Audio.buses.voice); src.start();
    this.say((own ? '' : 'Built-in voice: ') + '\u201c' + L.t.replace(/\([^)]*\)\s*/g, '') + '\u201d');
  },
  quiet() { if (this.src) { try { this.src.stop(); } catch (e) { /* already over */ } this.src = null; } },

  // ---- the effects that come from where a character is, put on a clean recording ----
  async shape(raw, speaker, text) {
    const sr = raw.sampleRate, ch = raw.getChannelData(0);
    let a = 0, b = ch.length - 1, pk = 0;
    for (let i = 0; i < ch.length; i++) { const v = Math.abs(ch[i]); if (v > pk) pk = v; }
    if (pk < 1e-4) return raw;
    // no silence at the start: the voice has to come in on its moment
    while (a < b && Math.abs(ch[a]) < pk * 0.015) a++;
    while (b > a && Math.abs(ch[b]) < pk * 0.015) b--;
    a = Math.max(0, a - Math.floor(sr * 0.04)); b = Math.min(ch.length, b + Math.floor(sr * 0.12));
    const oc = new OfflineAudioContext(1, b - a + Math.floor(sr * 0.12), sr), src = oc.createBufferSource();
    const dry = oc.createBuffer(1, b - a, sr); dry.copyToChannel(ch.subarray(a, b), 0); src.buffer = dry;
    let end = src;
    const to = node => { end.connect(node); end = node; };
    const cut = (type, f, q, g) => { const n = oc.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q || 0.707; n.gain.value = g || 0; to(n); };
    const drive = k => { const n = oc.createWaveShaper(), c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = Math.tanh((i / 512 - 1) * k) / Math.tanh(k); n.curve = c; to(n); };
    // a stretched tape or a drifting station: the pitch wanders a hair
    const wow = (hz, ms) => { const d = oc.createDelay(0.1), l = oc.createOscillator(), g = oc.createGain(); d.delayTime.value = 0.012; l.frequency.value = hz; g.gain.value = ms / 1000; l.connect(g); g.connect(d.delayTime); l.start(); to(d); };
    const echo = (ms, amt) => { const m = oc.createGain(), d = oc.createDelay(0.5), g = oc.createGain(); d.delayTime.value = ms / 1000; g.gain.value = amt; end.connect(m); end.connect(d); d.connect(g); g.connect(m); end = m; };
    if (speaker === 'USHER') { cut('highpass', 260); cut('lowpass', 3900); drive(1.6 / pk); echo(45, 0.14); }
    else if (speaker === 'RADIO') { cut('highpass', 420); cut('lowpass', 2800); drive(2.6 / pk); wow(0.6, 0.35); cut('lowpass', 3400); }
    else if (speaker === 'HARLAN') { cut('peaking', 180, 1, 2); echo(24, 0.08); }
    else if (speaker === 'PREWITT_SACK') { cut('highpass', 140); cut('lowpass', 1500); cut('lowpass', 1500); cut('peaking', 420, 1.1, 4); echo(9, 0.3); }
    else if (speaker === 'VARGA' || speaker === 'TAPE_HOST') { cut('highpass', 140); cut('lowpass', 6500); wow(0.7, 0.22); }
    else if (speaker === 'AUGUSTUS') { cut('highpass', 200); cut('lowpass', 5000); wow(0.9, 0.28); }
    else if (speaker === 'SURGEON') { cut('highpass', 120); cut('lowpass', 4200); echo(18, 0.2); }
    else if (speaker === 'SPOOLWRIGHT' && !/^\(in \w+'s voice/i.test(text)) { echo(40, 0.24); echo(85, 0.13); }
    end.connect(oc.destination); src.start();
    const out = await oc.startRendering();
    return this.level(out, /^\([^)]*whisper/i.test(text) ? 0.6 : LOUD_LINE.test(text) ? 1.2 : 1);
  },
  // everyone at the same loudness as the built-in recordings (measured over the speech, not over its pauses)
  LEVEL: 0.12,
  loudness(d, sr) {
    const w = Math.floor(sr * 0.05), p = [];
    for (let i = 0; i + w <= d.length; i += w) { let s = 0; for (let j = i; j < i + w; j++) s += d[j] * d[j]; p.push(s / w); }
    const top = Math.max.apply(null, p.length ? p : [0]), on = p.filter(x => x > top * 0.01);
    return on.length ? Math.sqrt(on.reduce((x, y) => x + y, 0) / on.length) : 0;
  },
  level(buf, mul) {
    const d = buf.getChannelData(0), r = this.loudness(d, buf.sampleRate);
    if (r < 1e-5) return buf;
    const g = this.LEVEL * mul / r;
    // peaks are rounded off, never clipped
    for (let i = 0; i < d.length; i++) { const v = d[i] * g, m = Math.abs(v); d[i] = m < 0.6 ? v : Math.sign(v) * (0.6 + 0.32 * Math.tanh((m - 0.6) / 0.32)); }
    return buf;
  },

  // ---- a file with the voices in it: to keep, to move to another device, or to have built into the game ----
  b64(buf) { const u = new Uint8Array(buf), out = []; for (let i = 0; i < u.length; i += 32768) out.push(String.fromCharCode.apply(null, u.subarray(i, i + 32768))); return btoa(out.join('')); },
  async saveFile() {
    const parts = ['{"posieVoices":1,"ids":' + JSON.stringify(this.ids) + ',"clips":['];
    let n = 0;
    for (const L of this.lines()) {
      const id = this.ids[L.p], rec = id ? await this.get(id + '|' + L.k) : null;
      if (rec) parts.push((n++ ? ',\n' : '\n') + JSON.stringify({ s: L.s, t: L.t, id, b: this.b64(rec.b) }));
    }
    if (!n) { this.say('Nothing is recorded yet.', true); return; }
    parts.push('\n]}');
    const url = URL.createObjectURL(new Blob(parts, { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = 'posie_voices.json'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    this.say('Saved ' + n + ' lines to posie_voices.json. Your key is not in it.');
  },
  async loadFile(f) {
    let j = null, n = 0;
    try { j = JSON.parse(await f.text()); } catch (e) { j = null; }
    if (!j || j.posieVoices !== 1 || !Array.isArray(j.clips)) { this.say('That isn\'t a voice file from this game.', true); return; }
    for (const p of VOICE_PARTS) if (j.ids && this.valid(j.ids[p.id])) this.ids[p.id] = j.ids[p.id];
    this.saveIds();
    for (const c of j.clips.slice(0, 5000)) {
      if (!c || typeof c.s !== 'string' || typeof c.t !== 'string' || !this.valid(c.id) || typeof c.b !== 'string' || c.b.length > 6e6) continue;
      try {
        const bin = atob(c.b), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i);
        await this.put(c.id + '|' + Voices.clipKey(c.s, c.t), { s: c.s, t: c.t, b: u.buffer }); n++;
      } catch (e) { /* a broken entry: the built-in voice stays for that line */ }
    }
    const left = this.gaps().length;
    this.build(); this.say('Loaded ' + n + ' recorded lines.' + (left ? ' ' + left + ' newer lines are not in that file yet: press RECORD ALL to add them.' : ''));
  },
  saveIds() { save('voiceIds', JSON.stringify(this.ids)); },

  // ---- the page ----
  say(t, bad) { this.status = t; this.bad = !!bad; this.paint(); },
  tell(p) { const t = document.getElementById('settingsDescT'), d = document.getElementById('settingsDescD'); if (t) { t.textContent = p.name; d.textContent = p.how; } },
  build() {
    const root = document.getElementById('voiceRows');
    if (!root) return;
    root.textContent = ''; this.el = null;
    const here = Settings.tab === 'VOICES';
    root.style.display = here ? '' : 'none';
    if (!here) { this.quiet(); return; }
    const mk = (tag, cls, txt, to) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; (to || root).appendChild(e); return e; };
    const field = (id, type, value, label, to) => {
      const e = mk('input', 'vfield', '', to); e.type = type; e.id = id; e.value = value; e.setAttribute('aria-label', label);
      e.autocomplete = 'off'; e.spellcheck = false; e.setAttribute('autocapitalize', 'off'); e.setAttribute('autocorrect', 'off'); return e;
    };
    const button = (txt, act, to) => { const b = mk('button', 'sbtn', txt, to); b.type = 'button'; b.addEventListener('click', () => { sfx('uiClick'); act(); }); return b; };
    mk('div', 'ssub', '1. YOUR FISH AUDIO KEY');
    mk('p', 'vhelp', 'It records your lines, and any that are missing while you play. It only ever goes to Fish Audio.');
    const key = field('voiceKey', 'password', this.key, 'Fish Audio key');
    key.addEventListener('input', () => this.setKey(key.value.trim().replace(/^bearer\s+/i, '')));
    const keep = mk('label', 'vkeep'), tick = mk('input', '', '', keep); tick.type = 'checkbox'; tick.id = 'voiceKeep'; tick.checked = this.keepKey;
    mk('span', '', 'REMEMBER MY KEY on this device (not on a computer other people use)', keep);
    tick.addEventListener('change', () => { this.keepKey = tick.checked; this.setKey(this.key); });
    mk('div', 'ssub', '2. YOUR VOICES');
    mk('p', 'vhelp', 'Paste each voice\'s ID, or the link of its page on fish.audio. Leave one empty to keep the built-in voice.');
    const E = this.el = { rows: {} };
    for (const p of VOICE_PARTS) {
      const r = mk('div', 'vrow'), top = mk('label', 'vname', p.name, r); top.htmlFor = 'voice_' + p.id;
      const count = mk('span', '', '', top), f = field('voice_' + p.id, 'text', this.ids[p.id] || '', 'Voice ID for ' + p.name, r);
      const hear = button('HEAR', () => this.hear(p.id), r);
      const rec = button('RECORD', () => {
        const left = this.missing(p.id);
        if (left.length || this.job) { this.run(left); return; }
        // all there already: doing them again needs a second press
        if (this.sure !== p.id) { this.sure = p.id; this.say('This replaces all ' + this.lines(p.id).length + ' recordings of ' + p.name + '. Press SURE? to do it.'); return; }
        this.sure = ''; this.run(this.lines(p.id));
      }, r);
      f.addEventListener('input', () => {
        const v = this.cleanId(f.value);
        if (this.valid(v)) { this.ids[p.id] = v; if (v !== f.value) f.value = v; } else delete this.ids[p.id];
        this.saveIds(); this.sure = ''; this.heard[p.id] = 0; this.paint();
      });
      f.addEventListener('focus', () => this.tell(p)); r.addEventListener('mouseenter', () => this.tell(p));
      E.rows[p.id] = { count, f, rec, hear };
    }
    mk('div', 'ssub', '3. RECORD');
    const bar = mk('div', 'vbar');
    E.all = button('', () => { if (this.job) { this.job.stop = true; this.paint(); } else this.run(this.missing()); }, bar);
    E.save = button('SAVE VOICES TO A FILE', () => this.saveFile(), bar);
    button('LOAD A VOICE FILE', () => pick.click(), bar);
    const pick = mk('input', '', '', bar); pick.type = 'file'; pick.accept = '.json,application/json'; pick.style.display = 'none'; pick.id = 'voiceFile';
    pick.addEventListener('change', () => { if (pick.files[0]) this.loadFile(pick.files[0]); pick.value = ''; });
    // (what is going on stays in view at the foot of the page, wherever it is scrolled to)
    E.status = mk('p', 'vhelp vstatus'); E.status.setAttribute('role', 'status');
    this.paint();
  },
  // the counts, buttons and the message, without rebuilding the fields being typed in
  paint() {
    const E = this.el, J = this.job;
    if (!E) return;
    for (const p of VOICE_PARTS) {
      const r = E.rows[p.id], n = this.lines(p.id).length, m = this.made(p.id), id = this.ids[p.id];
      r.count.textContent = id ? m + ' OF ' + n + ' RECORDED' : n + (n === 1 ? ' LINE' : ' LINES');
      r.count.className = id && m === n ? 'ok' : id && m ? 'part' : '';
      r.f.classList.toggle('bad', !id && !!r.f.value.trim());
      r.rec.textContent = this.sure === p.id ? 'SURE?' : id && m === n ? 'AGAIN' : 'RECORD';
      r.rec.disabled = !id || !!J;
      r.hear.disabled = !!J;
    }
    const left = this.missing().length;
    E.all.textContent = J ? (J.stop ? 'STOPPING...' : 'STOP') : left ? (left === 1 ? 'RECORD THE LAST LINE' : 'RECORD ALL ' + left + ' LINES') : 'RECORD ALL LINES';
    E.save.disabled = !!J;
    const lost = !this.kept && this.mem.size && !J ? ' This browser won\'t keep them once you close the page, so save them to a file.' : '';
    E.status.textContent = J && J.total > 1 ? 'Recorded ' + J.done + ' of ' + J.total + '. ' + (J.rest ? 'Fish Audio asked us to slow down: carrying on in ' + J.rest + ' s.' : 'You can close Settings and keep playing.') : (this.status || (left ? left + ' lines to record.' : 'Add a voice, then press HEAR to try it.')) + lost;
    E.status.classList.toggle('bad', this.bad && !J);
  }
};
VoiceLab.init();
