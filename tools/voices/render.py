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
    # the Epxirtype: huge, wrong, a mouth full of stolen voices (a child-like layer whispers under him)
    'SPOOLWRIGHT': dict(v=[('am_onyx', .6), ('am_fenrir', .4)], speed=0.86, semi=-5, formant='shifted',
                        fx='asoftclip=type=atan:param=1.6,aecho=0.8:0.7:70|140:0.3|0.18,lowpass=f=6000',
                        layer=dict(v=[('af_sky', .5), ('af_heart', .5)], semi=-1, formant='preserved', gain=0.28, delay=0.045,
                                   fx='highpass=f=400,aecho=0.8:0.6:90:0.3')),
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
    # Scythe-Hound Samuel: deep, slow, raspy, ticking
    'SERAPH': dict(v=[('am_fenrir', .5), ('am_onyx', .5)], speed=0.8, semi=-6, formant='shifted',
                   fx='asoftclip=type=atan:param=2.2,acrusher=bits=12:mix=0.2:mode=log,aecho=0.8:0.6:55:0.25,lowpass=f=5200',
                   layer=dict(v=[('am_onyx', 1.0)], semi=-12, formant='shifted', gain=0.35, delay=0.0, fx='lowpass=f=900')),
    # the VHS tapes
    'VARGA': dict(v=[('bf_emma', .7), ('af_heart', .3)], speed=0.95, semi=-0.5, formant='preserved', fx=TAPE),
    'AUGUSTUS': dict(v=[('bm_fable', .5), ('bm_george', .5)], speed=0.93, semi=-1, formant='preserved',
                     fx='highpass=f=200,lowpass=f=5000,vibrato=f=0.9:d=0.015,acompressor=threshold=0.12:ratio=3'),
    'TAPE_HOST': dict(v=[('af_bella', .8), ('af_heart', .2)], speed=1.04, semi=1, formant='preserved', fx=TAPE),
}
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


def cfg_hash():
    return hashlib.sha1(json.dumps(CAST, sort_keys=True).encode()).hexdigest()[:10]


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
    speed = C['speed'] * (1.06 if loud else 1.0) * (0.92 if whisper else 1.0)
    with tempfile.TemporaryDirectory() as td:
        a = K.synth(say, C['v'], speed)
        # trim the model's leading/trailing silence
        nz = np.nonzero(np.abs(a) > 0.004)[0]
        if len(nz):
            a = a[max(0, nz[0] - int(SR * 0.03)): nz[-1] + int(SR * (0.02 if cut else 0.12))]
        if cut:   # an abrupt stop: a 25 ms fade so it doesn't click
            n = int(SR * 0.025); a[-n:] *= np.linspace(1, 0, n)
        if trail:   # trailing off: the last 35% fades down and softens
            n = int(len(a) * 0.35); a[-n:] *= np.linspace(1, 0.35, n)
        raw = os.path.join(td, 'raw.wav'); sf.write(raw, a, SR)
        main = os.path.join(td, 'main.wav')
        chain = rb(C['semi'], C['formant']) + [C.get('fx', '')]
        if whisper:
            chain += ['highpass=f=500', 'volume=0.7']
        if loud:
            chain += ['asoftclip=type=tanh:param=1.8']
        ffx(raw, main, chain)
        m, _ = sf.read(main, dtype='float32')
        if 'layer' in C:
            L = C['layer']
            b = K.synth(say, L['v'], speed)
            if len(nz):
                nzb = np.nonzero(np.abs(b) > 0.004)[0]
                if len(nzb):
                    b = b[max(0, nzb[0] - int(SR * 0.03)):]
            rawb = os.path.join(td, 'rawb.wav'); sf.write(rawb, b, SR)
            lay = os.path.join(td, 'lay.wav')
            ffx(rawb, lay, rb(L['semi'], L['formant']) + [L.get('fx', '')])
            l, _ = sf.read(lay, dtype='float32')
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
    cdir = os.path.join(HERE, 'cache', cfg_hash()); os.makedirs(cdir, exist_ok=True)
    seen, jobs, keys = set(), [], {}
    for L in lines:
        s, t = L['s'], L['t']
        if only and s != only:
            continue
        k = key(s, t)
        if k in seen:
            continue
        seen.add(k)
        out = os.path.join(cdir, k + '.ogg')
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
