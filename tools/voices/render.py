"""Render every game line to an Ogg Opus clip in its character's voice, and write src/99_voice_data.js.

usage: venv/bin/python render.py lines.json <repo>/src/99_voice_data.js [--workers 2] [--only SPEAKER] [--limit N]
Clips are cached in cache/<config-hash>/<key>.ogg so re-runs only render new or changed lines.
"""
import base64, hashlib, json, os, re, subprocess, sys, tempfile, time
from concurrent.futures import ProcessPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 24000

# ---- characters: Kokoro voice blend, speaking speed, pitch (semitones), formant mode, effects chain ----
# formant 'shifted' moves the vocal tract with the pitch (small creature / doll / monster timbre);
# 'preserved' keeps the same person, just higher or lower.
TAPE = 'highpass=f=140,lowpass=f=6500,vibrato=f=0.7:d=0.012,acompressor=threshold=0.12:ratio=3:attack=5:release=120'
CAST = {
    # Mr. Morsel: a small, warm, scrappy little guy - a touch gruff, very loyal
    'THIMBLE': dict(v=[('am_puck', .65), ('am_michael', .35)], speed=1.0, semi=2.5, formant='shifted',
                    fx='equalizer=f=220:t=q:w=1:g=2,acompressor=threshold=0.15:ratio=2.5'),
    # Posie: a gentle old-fashioned doll, soft and brave
    'MARIGOLD': dict(v=[('af_heart', .6), ('bf_emma', .4)], speed=0.95, semi=1.5, formant='preserved',
                     fx='equalizer=f=3200:t=q:w=1.2:g=1.5,aecho=0.85:0.5:28:0.1'),
    # Harlan: an older, smooth, untrustworthy man on the PA / TV
    'USHER': dict(v=[('bm_george', .75), ('am_michael', .25)], speed=0.95, semi=-1.5, formant='preserved',
                  fx='highpass=f=260,lowpass=f=3900,asoftclip=type=tanh:param=1.4,acompressor=threshold=0.1:ratio=4,aecho=0.8:0.4:45:0.12'),
    # Starby: a tiny bright toy-star device on your wrist
    'PIP': dict(v=[('af_sky', .5), ('af_heart', .5)], speed=1.08, semi=6, formant='shifted',
                fx='acrusher=bits=11:mix=0.25:mode=log,chorus=0.6:0.8:30:0.3:0.25:2,highpass=f=220'),
    # the Epxirtype (the Prototype): no voice of its own. Every line is cut into pieces and each piece is said
    # by a different stolen voice (the master doc, section 10): the smooth corporate man it claimed, a frantic
    # researcher, a hoarse exhausted one, a flat child, now and then a clipped sample of Harlan; and its
    # pronouncements in unison - three of them at once, 10-40 ms apart, so you can hear that they are many
    'SPOOLWRIGHT': dict(stolen=True, speed=1.0, v=[('bm_fable', 1.0)], semi=0, formant='preserved',
                        fx='aecho=0.8:0.5:40|85:0.22|0.12,acompressor=threshold=0.12:ratio=3'),
    # Cherubin Clara: a sweet little doll voice through a toy voice box
    'CHERUB': dict(v=[('af_bella', .5), ('af_sky', .5)], speed=1.0, semi=4, formant='shifted',
                   fx='lowpass=f=7200,chorus=0.7:0.9:25:0.25:0.3:1.6,aecho=0.85:0.4:22:0.08'),
    # ... and the cold, clear, grown-up voice under the mask
    'CHERUB_COLD': dict(v=[('af_heart', .5), ('bf_emma', .5)], speed=0.86, semi=-1, formant='preserved',
                        fx='aecho=0.8:0.7:60|120:0.28|0.16,lowpass=f=7600'),
    # the PRESS HERE toy recordings: cheery and tinny
    'CUTOUT': dict(v=[('am_puck', 1.0)], speed=1.06, semi=4.5, formant='shifted',
                   fx='highpass=f=380,lowpass=f=5200,acompressor=threshold=0.1:ratio=4'),
    'CUTOUT_CLARA': dict(v=[('af_bella', .5), ('af_sky', .5)], speed=1.04, semi=5, formant='shifted',
                         fx='highpass=f=360,lowpass=f=5800,acompressor=threshold=0.1:ratio=4'),
    # old staff recordings on the phones
    'STAFF': dict(v=[('am_michael', .7), ('am_eric', .3)], speed=0.97, semi=0, formant='preserved',
                  fx='highpass=f=320,lowpass=f=3200,asoftclip=type=tanh:param=1.2'),
    'CHILD': dict(v=[('af_sky', .7), ('af_heart', .3)], speed=1.0, semi=4.5, formant='shifted',
                  fx='highpass=f=250,lowpass=f=4600'),
    # the pups: small, high, several of them at once
    'PUPS': dict(v=[('af_sky', .6), ('af_bella', .4)], speed=1.1, semi=7, formant='shifted',
                 fx='highpass=f=260,chorus=0.75:0.9:38|52|66:0.5|0.42|0.36:0.35|0.5|0.28:2|2.4|1.6'),
    # Scythe-Hound Samuel: deep, slow, raspy, ticking
    'SERAPH': dict(v=[('am_fenrir', .5), ('am_onyx', .5)], speed=0.8, semi=-6, formant='shifted',
                   fx='asoftclip=type=atan:param=2.2,acrusher=bits=12:mix=0.2:mode=log,aecho=0.8:0.6:55:0.25,lowpass=f=5200',
                   layer=dict(v=[('am_onyx', 1.0)], semi=-12, formant='shifted', gain=0.35, delay=0.0, fx='lowpass=f=900')),
    # the VHS tapes
    'VARGA': dict(v=[('bf_emma', .7), ('af_heart', .3)], speed=0.95, semi=-0.5, formant='preserved', fx=TAPE),
    'AUGUSTUS': dict(v=[('bm_fable', .5), ('bm_george', .5)], speed=0.93, semi=-1, formant='preserved',
                     fx='highpass=f=200,lowpass=f=5000,vibrato=f=0.9:d=0.015,acompressor=threshold=0.12:ratio=3'),
    'TAPE_HOST': dict(v=[('af_bella', .8), ('af_heart', .2)], speed=1.04, semi=1, formant='preserved', fx=TAPE),
    # Harlan in the room with you (the stretcher, the trauma ward): the same man, no speaker between you
    'HARLAN': dict(v=[('bm_george', .75), ('am_michael', .25)], speed=0.93, semi=-1.5, formant='preserved',
                   fx='equalizer=f=180:t=q:w=1:g=2,acompressor=threshold=0.12:ratio=3,aecho=0.85:0.3:24:0.08'),
    # Harlan over the old valve radio in the morgue: narrow, crackling, drifting
    'RADIO': dict(v=[('bm_george', .75), ('am_michael', .25)], speed=0.95, semi=-1.5, formant='preserved',
                  fx='highpass=f=420,lowpass=f=2800,acrusher=bits=9:mix=0.25:mode=log,vibrato=f=0.6:d=0.02,asoftclip=type=tanh:param=1.8,acompressor=threshold=0.1:ratio=4'),
    # Alden Prewitt: an old company man, thin, hoarse and frightened
    'PREWITT': dict(v=[('bm_fable', .55), ('am_puck', .45)], speed=1.02, semi=-0.6, formant='preserved',
                    fx='highpass=f=150,lowpass=f=6800,equalizer=f=2600:t=q:w=1.2:g=2.5,vibrato=f=5.2:d=0.035,acompressor=threshold=0.13:ratio=2.6'),
    # ... and with the sack on his head: the cloth takes the top off it and holds it close
    'PREWITT_SACK': dict(v=[('bm_fable', .55), ('am_puck', .45)], speed=1.02, semi=-0.6, formant='preserved',
                         fx='highpass=f=140,lowpass=f=1500:p=2,equalizer=f=420:t=q:w=1.1:g=4,vibrato=f=5.2:d=0.035,aecho=0.8:0.35:9:0.3,acompressor=threshold=0.12:ratio=3,volume=1.35'),
    # the Surgeon: a slow, wet whisper pushed through a ventilator mask - low, close, a hiss on every word
    'SURGEON': dict(v=[('am_onyx', .6), ('am_fenrir', .4)], speed=0.8, semi=-4, formant='shifted',
                    fx='highpass=f=120,lowpass=f=4200,tremolo=f=6:d=0.35,aecho=0.7:0.5:18:0.2,acompressor=threshold=0.12:ratio=3',
                    layer=dict(v=[('am_onyx', 1.0)], semi=-9, formant='shifted', gain=0.25, delay=0.03, fx='highpass=f=2500,lowpass=f=7000')),
    # Rich Loveitz: hurt, hoarse, flat - hardly ever says a word
    'RICH': dict(v=[('am_michael', .55), ('am_eric', .45)], speed=0.88, semi=-1, formant='preserved',
                 fx='highpass=f=90,lowpass=f=7000,acompressor=threshold=0.15:ratio=2.5'),
}
# the Prototype's voice bank (see SPOOLWRIGHT): who it took, and how each of them still talks
STOLEN = {
    'leith': dict(v=[('bm_fable', .6), ('bm_george', .4)], speed=0.97, semi=0, formant='preserved', fx='equalizer=f=200:t=q:w=1:g=1.5'),
    'researcher_f': dict(v=[('bf_emma', .6), ('af_heart', .4)], speed=1.14, semi=0, formant='preserved', fx='highpass=f=160'),
    'researcher_m': dict(v=[('am_onyx', .6), ('am_eric', .4)], speed=0.86, semi=-1, formant='preserved', fx='lowpass=f=6200'),
    'child': dict(v=[('af_sky', .8), ('af_bella', .2)], speed=0.92, semi=3.5, formant='shifted', fx='highpass=f=200'),
    'harlan': dict(v=[('bm_george', .75), ('am_michael', .25)], speed=0.95, semi=-1.5, formant='preserved',
                   fx='highpass=f=300,lowpass=f=3600,asoftclip=type=tanh:param=1.4'),
}
# lines that open with '(in Posie's voice)' are said in that cast member's own voice, untouched
MIMIC = {'posie': 'MARIGOLD', 'morsel': 'THIMBLE', 'giblet': 'THIMBLE', 'clara': 'CHERUB', 'harlan': 'USHER'}
STOLEN_CYCLE = ['leith', 'researcher_f', 'child', 'researcher_m', 'leith', 'child', 'researcher_f', 'harlan', 'researcher_m']


def stolen_pieces(say):
    """Cut a line where a voice could change: at its punctuation, and every few words inside long clauses."""
    out = []
    for part in re.split(r'(?<=[,.;:?!])\s+', say):
        w = part.split()
        while len(w) > 6:
            n = 4 if len(w) > 8 else 3
            out.append(' '.join(w[:n])); w = w[n:]
        if w:
            out.append(' '.join(w))
    # never a piece of one or two words on its own: it joins the one before
    merged = []
    for p in out:
        if merged and len(p.split()) < 3 and not re.search(r'[?!.]$', merged[-1]):
            merged[-1] += ' ' + p
        else:
            merged.append(p)
    return merged


LOUD = re.compile(r'^\((roar|bellow|shout|scream)', re.I)
WHISPER = re.compile(r'^\(whisper', re.I)


def norm(text):
    t = re.sub(r'\([^)]*\)', ' ', text).lower()
    return re.sub(r'[^a-z0-9]+', ' ', t).strip()


def fnv(s):
    h = 0x811c9dc5
    for ch in s:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xffffffff
    n, out = h, ''
    digits = '0123456789abcdefghijklmnopqrstuvwxyz'
    while True:
        n, r = divmod(n, 36)
        out = digits[r] + out
        if n == 0:
            return out


def key(speaker, text):
    return fnv(speaker + '|' + norm(text))


def spoken(text):
    """What is actually said: no stage directions; a final dash is a cut-off; inner dashes become pauses."""
    t = re.sub(r'\([^)]*\)', ' ', text)
    cut = bool(re.search(r'[—-]\s*$', t.strip()))
    t = re.sub(r'\s*—\s*$', '', t.strip())
    t = re.sub(r'\s—\s|—|\s-\s|--', ', ', t)
    t = re.sub(r'\s+', ' ', t).strip()
    return t, cut


def cfg_hash(speaker=None):
    c = CAST.get(speaker, CAST['THIMBLE']) if speaker else CAST
    extra = STOLEN if speaker and CAST.get(speaker, {}).get('stolen') else None
    return hashlib.sha1(json.dumps([c, extra], sort_keys=True).encode()).hexdigest()[:10]


# clips rendered before the cache went per speaker: still good for every speaker whose voice is unchanged since
LEGACY = ('4eac320ec9', {'SPOOLWRIGHT', 'HARLAN', 'RADIO', 'RICH'})


def rb(semi, formant):
    if abs(semi) < 0.05:
        return []
    return ['rubberband=pitch=%.5f:formant=%s:transients=smooth' % (2 ** (semi / 12.0), formant)]


def ffx(wav_in, wav_out, chain):
    chain = [c for c in chain if c]
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', wav_in]
    if chain:
        cmd += ['-af', ','.join(chain)]
    cmd += ['-ar', str(SR), '-ac', '1', wav_out]
    subprocess.run(cmd, check=True)


def voiced(K, say, V, speed_mul, td, tag, cut=False, trail=False, extra=()):
    """One voice saying `say`: Kokoro, trimmed, then its own pitch / formant / effects. A float array at SR."""
    import numpy as np, soundfile as sf
    a = K.synth(say, V['v'], V['speed'] * speed_mul)
    nz = np.nonzero(np.abs(a) > 0.004)[0]
    if len(nz):
        a = a[max(0, nz[0] - int(SR * 0.03)): nz[-1] + int(SR * (0.02 if cut else 0.12))]
    if cut:   # an abrupt stop: a 25 ms fade so it doesn't click
        n = int(SR * 0.025); a[-n:] *= np.linspace(1, 0, n)
    if trail:   # trailing off: the last 35% fades down and softens
        n = int(len(a) * 0.35); a[-n:] *= np.linspace(1, 0.35, n)
    raw = os.path.join(td, tag + '_raw.wav'); out = os.path.join(td, tag + '.wav')
    sf.write(raw, a, SR)
    ffx(raw, out, rb(V['semi'], V['formant']) + [V.get('fx', '')] + list(extra))
    m, _ = sf.read(out, dtype='float32')
    return m


def stolen_line(K, say, text, speed_mul, td, cut, trail):
    """The Prototype: each piece of the line in a different stolen voice, its pronouncements in unison."""
    import numpy as np
    pieces = stolen_pieces(say)
    unison = bool(re.match(r'^\((in unison|all of them|every voice)', text, re.I))
    start = int(fnv(norm(text)), 36) % len(STOLEN_CYCLE)
    out, last = [], None
    for i, p in enumerate(pieces):
        final = i == len(pieces) - 1
        chorus = unison or (final and len(pieces) >= 3 and p.endswith('.'))
        if chorus:
            parts = [(voiced(K, p, STOLEN[n], speed_mul, td, 'c%d%s' % (i, n), cut and final, trail and final), d)
                     for n, d in (('leith', 0.0), ('researcher_m', 0.012), ('child', 0.027), ('researcher_f', 0.038))]
            n = max(len(x) + int(SR * d) for x, d in parts)
            seg = np.zeros(n, dtype=np.float32)
            for x, d in parts:
                o = int(SR * d); seg[o:o + len(x)] += x * 0.42
        else:
            name = STOLEN_CYCLE[(start + i) % len(STOLEN_CYCLE)]
            if name == last:
                name = STOLEN_CYCLE[(start + i + 1) % len(STOLEN_CYCLE)]
            last = name
            seg = voiced(K, p, STOLEN[name], speed_mul, td, 'p%d' % i, cut and final, trail and final)
        # a switch mid-sentence is seamless (a short crossfade); at a full stop or comma, a breath of a gap
        if out:
            gap = int(SR * (0.09 if re.search(r'[,.;:?!]$', pieces[i - 1]) else 0.0))
            if gap:
                out.append(np.zeros(gap, dtype=np.float32))
            else:
                x = int(SR * 0.015); prev = out[-1]
                if len(prev) > x and len(seg) > x:
                    prev[-x:] = prev[-x:] * np.linspace(1, 0, x) + seg[:x] * np.linspace(0, 1, x); seg = seg[x:]
        out.append(seg)
    return np.concatenate(out) if out else np.zeros(1, dtype=np.float32)


def render_one(job):
    import numpy as np, soundfile as sf
    import tts_core as K
    speaker, text, out_ogg = job['s'], job['t'], job['out']
    C = CAST.get(speaker, CAST['THIMBLE'])
    say, cut = spoken(text)
    if not re.search(r'[a-z0-9]', say, re.I):
        return None
    loud, whisper = bool(LOUD.match(text)), bool(WHISPER.match(text))
    trail = bool(re.search(r'\.\.\.\s*$', say))
    sm = (1.06 if loud else 1.0) * (0.92 if whisper else 1.0)
    extra = (['highpass=f=500', 'volume=0.7'] if whisper else []) + (['asoftclip=type=tanh:param=1.8'] if loud else [])
    with tempfile.TemporaryDirectory() as td:
        mimic = re.match(r"^\(in (\w+)'s voice", text, re.I) if C.get('stolen') else None
        if mimic and MIMIC.get(mimic.group(1).lower()):
            # a perfect copy of someone you know, with none of its own echo on it - that is the point
            m = voiced(K, say, CAST[MIMIC[mimic.group(1).lower()]], sm, td, 'mim', cut, trail, extra)
        elif C.get('stolen') and re.match(r'^\([^)]*\bown voice', text, re.I):
            # the one time it uses the voice it was built with: slow, small, no one else in it
            m = voiced(K, say, C, sm * 0.9, td, 'own', cut, trail, extra + ['volume=0.8'])
        elif C.get('stolen'):
            m = stolen_line(K, say, text, sm, td, cut, trail)
            raw = os.path.join(td, 'st.wav'); sf.write(raw, m, SR)
            main = os.path.join(td, 'main.wav'); ffx(raw, main, [C.get('fx', '')] + extra)
            m, _ = sf.read(main, dtype='float32')
        else:
            m = voiced(K, say, C, sm, td, 'main', cut, trail, extra)
        if 'layer' in C:
            L = C['layer']
            l = voiced(K, say, dict(L, speed=C['speed']), sm, td, 'lay')
            d = int(SR * L.get('delay', 0))
            n = max(len(m), len(l) + d)
            mix = np.zeros(n, dtype=np.float32)
            mix[:len(m)] += m
            mix[d:d + len(l)] += l * L['gain']
            m = mix
        pk = np.max(np.abs(m)) or 1.0
        m = m / pk * 0.89
        fin = os.path.join(td, 'fin.wav'); sf.write(fin, m, SR)
        # loudness: everyone around -19 LUFS; Samuel quieter unless roaring; whispers quieter
        target = -19 - (4 if (speaker == 'SERAPH' and not loud) else 0) - (5 if whisper else 0) + (2 if loud else 0)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', fin, '-af',
                        'loudnorm=I=%d:TP=-1.5:LRA=11,aresample=24000' % target,
                        '-c:a', 'libopus', '-b:a', os.environ.get('VOICE_KBPS', '18') + 'k', '-vbr', 'on',
                        '-application', 'voip', '-frame_duration', '40', '-ac', '1', out_ogg], check=True)
    return out_ogg


def worker_init():
    os.environ.setdefault('TTS_THREADS', '2')
    sys.path.insert(0, HERE)


def main():
    lines = json.load(open(sys.argv[1]))
    dest = sys.argv[2]
    workers = int(sys.argv[sys.argv.index('--workers') + 1]) if '--workers' in sys.argv else 2
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    limit = int(sys.argv[sys.argv.index('--limit') + 1]) if '--limit' in sys.argv else None
    seen, jobs, keys = set(), [], {}
    for L in lines:
        s, t = L['s'], L['t']
        if only and s != only:
            continue
        k = key(s, t)
        if k in seen:
            continue
        seen.add(k)
        cdir = os.path.join(HERE, 'cache', 'v2', s if s in CAST else 'THIMBLE', cfg_hash(s)); os.makedirs(cdir, exist_ok=True)
        out = os.path.join(cdir, k + '.ogg')
        old = os.path.join(HERE, 'cache', LEGACY[0], k + '.ogg')
        if not os.path.exists(out) and s not in LEGACY[1] and os.path.exists(old):
            import shutil; shutil.copyfile(old, out)
        keys[k] = out
        if not os.path.exists(out):
            jobs.append({'s': s, 't': t, 'out': out})
    if limit:
        jobs = jobs[:limit]
    print('lines', len(seen), 'to render', len(jobs), flush=True)
    t0 = time.time()
    done = 0
    if jobs:
        with ProcessPoolExecutor(max_workers=workers, initializer=worker_init) as ex:
            for r in ex.map(render_one, jobs, chunksize=4):
                done += 1
                if done % 25 == 0:
                    print('rendered', done, '/', len(jobs), round(time.time() - t0), 's', flush=True)
    clips, total = {}, 0
    for k, p in sorted(keys.items()):
        if os.path.exists(p):
            b = open(p, 'rb').read(); total += len(b)
            clips[k] = base64.b64encode(b).decode()
    with open(dest, 'w') as f:
        f.write('// GENERATED by the voice renderer - do not edit by hand.\n')
        f.write('// Character voice clips (Ogg Opus, base64), keyed by voiceKey(speaker, text) - see 18_characters.js.\n')
        f.write('// Voices: Kokoro-82M (Apache-2.0, onnx-community/Kokoro-82M-v1.0-ONNX), shaped per character.\n')
        f.write('const VOICE_CLIPS = {\n')
        for k, b in clips.items():
            f.write('"%s":"%s",\n' % (k, b))
        f.write('};\n')
    print('clips', len(clips), 'bytes', total, 'b64', sum(len(v) for v in clips.values()), 'time', round(time.time() - t0), 's')


if __name__ == '__main__':
    main()
