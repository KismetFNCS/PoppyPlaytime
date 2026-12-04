"""Intelligibility check: transcribe rendered clips with Whisper and score word error rate per character.
usage: venv/bin/python asr_check.py lines.json [SPEAKER ...]"""
import json, os, re, subprocess, sys, warnings
warnings.filterwarnings('ignore')
import numpy as np
import render as R

HERE = os.path.dirname(os.path.abspath(__file__))
from transformers import pipeline
asr = pipeline('automatic-speech-recognition', model=os.path.join(HERE, 'asr'), device='cpu')


def words(s):
    return re.sub(r'[^a-z0-9 ]+', ' ', s.lower()).split()


def wer(ref, hyp):
    r, h = words(ref), words(hyp)
    d = np.zeros((len(r) + 1, len(h) + 1), dtype=int)
    d[:, 0] = range(len(r) + 1); d[0, :] = range(len(h) + 1)
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            d[i, j] = min(d[i - 1, j] + 1, d[i, j - 1] + 1, d[i - 1, j - 1] + (r[i - 1] != h[j - 1]))
    return d[len(r), len(h)] / max(1, len(r))


lines = json.load(open(sys.argv[1]))
only = set(sys.argv[2:])
cdir = os.path.join(HERE, 'cache', R.cfg_hash())
per = {}
for L in lines:
    if only and L['s'] not in only:
        continue
    p = os.path.join(cdir, R.key(L['s'], L['t']) + '.ogg')
    if not os.path.exists(p):
        continue
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
    a = np.frombuffer(pcm, dtype=np.float32)
    hyp = asr({'raw': a, 'sampling_rate': 16000})['text']
    ref, _ = R.spoken(L['t'])
    w = wer(ref, hyp)
    per.setdefault(L['s'], []).append(w)
    print('%-12s WER %.2f | %s\n%14s| %s' % (L['s'], w, ref[:90], '', hyp.strip()[:90]))
print()
for s, v in sorted(per.items()):
    print('%-12s mean WER %.2f over %d' % (s, sum(v) / len(v), len(v)))
