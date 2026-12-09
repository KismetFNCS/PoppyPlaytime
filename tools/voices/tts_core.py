"""Kokoro-82M (ONNX) line renderer: text -> 24 kHz float32 waveform.

Model: onnx-community/Kokoro-82M-v1.0-ONNX (Apache-2.0). G2P: misaki (+ espeak-ng fallback for unknown words).
"""
import json, os, re, warnings
import numpy as np

warnings.filterwarnings('ignore')
HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = os.path.join(HERE, 'model')
SR = 24000

_sess = None
_vocab = None
_g2p = None
_voices = {}


def _load():
    global _sess, _vocab, _g2p
    if _sess is not None:
        return
    import onnxruntime as ort
    try:   # the espeak-ng library bundled with espeakng-loader (no system install needed)
        import espeakng_loader
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
    except ImportError:
        pass
    from misaki import en, espeak
    so = ort.SessionOptions()
    so.intra_op_num_threads = int(os.environ.get('TTS_THREADS', '4'))
    so.inter_op_num_threads = 1
    _sess = ort.InferenceSession(os.path.join(MODEL, 'onnx', 'model.onnx'), so, providers=['CPUExecutionProvider'])
    tok = json.load(open(os.path.join(MODEL, 'tokenizer.json')))
    _vocab = tok['model']['vocab']
    _g2p = en.G2P(trf=False, british=False, fallback=espeak.EspeakFallback(british=False))


def voice(name):
    if name not in _voices:
        _voices[name] = np.fromfile(os.path.join(MODEL, 'voices', name + '.bin'), dtype=np.float32).reshape(-1, 1, 256)
    return _voices[name]


def phonemes(text):
    _load()
    ps, _ = _g2p(text)
    return ps.replace('❓', '')


def synth_ps(ps, voice_mix, speed=1.0):
    """voice_mix: name or [(name, weight), ...]"""
    _load()
    ids = [_vocab[c] for c in ps if c in _vocab]
    ids = ids[:508]
    if isinstance(voice_mix, str):
        voice_mix = [(voice_mix, 1.0)]
    tot = sum(w for _, w in voice_mix)
    style = sum(voice(n)[len(ids)] * (w / tot) for n, w in voice_mix)
    out = _sess.run(None, {
        'input_ids': np.array([[0] + ids + [0]], dtype=np.int64),
        'style': np.asarray(style, dtype=np.float32).reshape(1, 256),
        'speed': np.array([speed], dtype=np.float32),
    })[0]
    return np.asarray(out, dtype=np.float32).reshape(-1)


def synth(text, voice_mix, speed=1.0):
    """Long lines are split at sentence ends so each chunk stays under the model's token limit."""
    ps = phonemes(text)
    chunks, cur = [], ''
    for part in re.split(r'(?<=[.!?…])\s+', ps):
        if len(cur) + len(part) + 1 > 400 and cur:
            chunks.append(cur)
            cur = part
        else:
            cur = (cur + ' ' + part).strip()
    if cur:
        chunks.append(cur)
    pieces = []
    for c in chunks:
        a = synth_ps(c, voice_mix, speed)
        pieces.append(a)
        pieces.append(np.zeros(int(SR * 0.12), dtype=np.float32))
    if not pieces:
        return np.zeros(1, dtype=np.float32)
    return np.concatenate(pieces[:-1])
