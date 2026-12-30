# Rigs Harlan's body (assets/models/wanderer.glb and its light copy) for the game's 'cloak' rig (50_models.js).
# The model comes as one welded skin with no skeleton: cloak, arms, legs and set all in one surface. This finds which
# points are cloak and which are machine (seeds along the limbs and on the pale cloth, grown over the surface), gives
# every point its two bones and weight, cuts the few triangles where the cloak is stuck to a hand or a leg, and lifts
# the front of the hood clear of the television's glass so a whole 4:3 picture fits it, and sinks the glass into the set.
# usage: python3 tools/models/rig_harlan.py <in.glb> <out.glb> [<rigged full model.glb>]   (needs numpy, Pillow)
# With a third file the bones are copied from that model's nearest point instead (the light copy).
# Bones: 0 pelvis 1 chest 2 set 3/4 +x thigh/shin 5/6 -x thigh/shin 7/8 +x arm/forearm 9/10 -x arm/forearm
#        11 cloak 12 the cloak's hem 13 +x foot 14 -x foot      (+x: his left once the game has turned him round)
import sys, io, json, struct, heapq
import numpy as np
from PIL import Image

def load(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]; c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0) or np.dtype(t).itemsize * c
        return np.ndarray((a['count'], c), dtype='<' + t, buffer=b, offset=o, strides=(st, np.dtype(t).itemsize)).copy()
    iv = j['bufferViews'][j['images'][0]['bufferView']]; o = iv.get('byteOffset', 0)
    p = j['meshes'][0]['primitives'][0]; at = p['attributes']
    return j, acc(at['POSITION']).astype(float), acc(at['NORMAL']), acc(at['TEXCOORD_0']), acc(p['indices']).astype(int).reshape(-1, 3), b[o:o + iv['byteLength']], (acc(at['_BONE']) if '_BONE' in at else None)

def save(p, j, P, N, UV, I, img, B):
    out, views, accs = b'', [], []
    def add(a, kind, comp, target, mm=False):
        nonlocal out
        while len(out) % 4: out += b'\0'
        r = a.tobytes(); views.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': len(r), 'target': target}); out += r
        q = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(a), 'type': kind}
        if mm: q['min'] = [float(x) for x in a.min(0)]; q['max'] = [float(x) for x in a.max(0)]
        accs.append(q); return len(accs) - 1
    at = {'POSITION': add(P.astype('<f4'), 'VEC3', 5126, 34962, True), 'NORMAL': add(N.astype('<f4'), 'VEC3', 5126, 34962), 'TEXCOORD_0': add(UV.astype('<f4'), 'VEC2', 5126, 34962), '_BONE': add(B.astype('u1'), 'VEC4', 5121, 34962)}
    ix = add(I.reshape(-1, 1).astype('<u2' if len(P) < 65536 else '<u4'), 'SCALAR', 5123 if len(P) < 65536 else 5125, 34963)
    while len(out) % 4: out += b'\0'
    views.append({'buffer': 0, 'byteOffset': len(out), 'byteLength': len(img)}); out += img
    while len(out) % 4: out += b'\0'
    j = json.loads(json.dumps(j)); j['images'][0]['bufferView'] = len(views) - 1
    pr = j['meshes'][0]['primitives'][0]; pr['attributes'] = at; pr['indices'] = ix
    j['bufferViews'], j['accessors'], j['buffers'] = views, accs, [{'byteLength': len(out)}]
    s = json.dumps(j, separators=(',', ':')).encode()
    while len(s) % 4: s += b' '
    open(p, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(s) + len(out)) + struct.pack('<I4s', len(s), b'JSON') + s + struct.pack('<I4s', len(out), b'BIN\0') + out)

sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# the game's own space: 2.1 m tall, standing on 0, facing -z (x and z turned round)
MN, MX = np.array([-0.436, -0.95197, -0.24039]), np.array([0.434193, 0.951216, 0.242959]); K = 2.1 / (MX[1] - MN[1]); C0 = (MN + MX) / 2
to = lambda P: np.stack([-(P[:, 0] - C0[0]) * K, (P[:, 1] - MN[1]) * K, -(P[:, 2] - C0[2]) * K], 1)
back = lambda V: np.stack([-V[:, 0] / K + C0[0], V[:, 1] / K + MN[1], -V[:, 2] / K + C0[2]], 1)

def seg_dist(P, A, B):
    A, B = np.array(A), np.array(B); u = B - A; t = np.clip(((P - A) @ u) / (u @ u), 0, 1); return np.linalg.norm(P - A - t[:, None] * u, axis=1)
def poly(P, pts, sd):
    q = [(p[0] * sd, p[1], p[2]) for p in pts]; return np.min([seg_dist(P, q[i], q[i + 1]) for i in range(len(q) - 1)], 0)
ARM = [(.32, 1.46, .07), (.365, 1.06, .045), (.385, .70, 0), (.40, .33, -.02)]
LEG = [(.15, 1.08, .02), (.23, .66, -.07), (.21, .38, .135), (.245, .16, .10), (.26, .05, -.05), (.33, .03, -.19)]

def bones(V, UV, I, img):
    T = np.asarray(Image.open(io.BytesIO(img)).convert('RGB')).astype(float)
    C = T[np.clip((UV[:, 1] * T.shape[0]).astype(int), 0, T.shape[0] - 1), np.clip((UV[:, 0] * T.shape[1]).astype(int), 0, T.shape[1] - 1)]
    key, W = {}, np.empty(len(V), int)
    for i, v in enumerate(np.round(V * 2e4).astype(int)): W[i] = key.setdefault(tuple(v), len(key))
    n = len(key); P = np.zeros((n, 3)); P[W] = V; cnt = np.bincount(W, minlength=n)
    L = np.stack([np.bincount(W, C[:, k], n) / cnt for k in range(3)], 1) @ [.3, .59, .11]
    F = W[I]; E = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]
    for _ in range(2):
        s, c = np.zeros(n), np.zeros(n)
        for a, b in ((0, 1), (1, 0)): np.add.at(s, E[:, a], L[E[:, b]]); np.add.at(c, E[:, a], 1)
        L = .5 * L + .5 * s / np.maximum(c, 1)
    da, dg = np.minimum(poly(P, ARM, 1), poly(P, ARM, -1)), np.minimum(poly(P, LEG, 1), poly(P, LEG, -1)); ax, y, z = abs(P[:, 0]), P[:, 1], P[:, 2]
    lab = np.full(n, -1)   # 0 arm 1 leg 2 trunk 3 cloak 4 set
    lab[(da < .045) & (L < 72) & (ax > .29)] = 0; lab[(dg < .05) & (L < 72) & (ax < .29)] = 1; lab[y < .27] = 1
    lab[(ax < .2) & (y > .86) & (y < 1.42) & (L < 70) & (z < .12) & (dg > .05)] = 2
    lab[(L > 92) & (y < 1.68) & (y > .3) & (z > .13)] = 3; lab[(L > 100) & (y > 1.3) & (y < 1.68)] = 3; lab[y > 1.77] = 4
    nb = [[] for _ in range(n)]
    for a, b in E: w = np.linalg.norm(P[a] - P[b]) * (1 + abs(L[a] - L[b]) * .35) + 1e-6; nb[a].append((b, w)); nb[b].append((a, w))
    D = np.where(lab >= 0, 0, 1e9); h = [(0, i) for i in range(n) if lab[i] >= 0]; heapq.heapify(h)
    while h:
        q, u = heapq.heappop(h)
        if q > D[u]: continue
        for v, w in nb[u]:
            if q + w < D[v]: D[v] = q + w; lab[v] = lab[u]; heapq.heappush(h, (q + w, v))
    # (the thighs are plates bolted to the trunk's frame: anything of the trunk out at the side below the waist)
    lab[(lab == 2) & (y < 1.165) & (ax > .098)] = 1
    b0, b1, w = np.zeros(n), np.zeros(n), np.zeros(n); neg = (P[:, 0] < 0).astype(int)
    def put(m, a, b, k): b0[m] = np.broadcast_to(a, n)[m]; b1[m] = np.broadcast_to(b, n)[m]; w[m] = np.broadcast_to(k, n)[m]
    put(lab == 2, 0, 1, sm(1.16, 1.32, y)); put(lab == 4, 1, 2, sm(1.68, 1.75, y))
    c = lab == 3
    put(c, 1, 2, sm(1.66, 1.78, y)); hang = c & (y < 1.42) & ((z > .02) | (y < 1.1)); put(hang, 1, 11, sm(1.42, 1.12, y)); put(hang & (y < .86), 11, 12, sm(.86, .52, y))
    put(lab == 0, 7 + neg * 2, 8 + neg * 2, sm(1.105, 1.055, y))
    g = lab == 1; put(g, 3 + neg * 2, 4 + neg * 2, sm(.71, .66, y)); put(g & (y < .4), 4 + neg * 2, 13 + neg, sm(.2, .15, y))
    B = np.stack([b0, b1, np.round(w * 255), lab], 1)
    # the triangles where one part is stuck to another that moves apart from it
    f = lab[F]; fy = y[F].mean(1); has = lambda k: (f == k).any(1)
    cut = (has(3) & has(1)) | (has(3) & has(0) & (fy < 1.36)) | (has(0) & (has(1) | has(2))) | (has(3) & has(2) & (fy < 1.2))
    print('parts', np.bincount(lab), 'cut', int(cut.sum()), 'of', len(I))
    return B[W], ~cut

def hood(V):
    # the hood's front edge (x, height), and the line it is lifted to
    ex = np.array([-.18, -.173, -.107, -.06, -.013, .033, .087, .133, .167, .183]); ey = np.array([1.933, 1.933, 1.932, 1.94, 1.945, 1.947, 1.965, 1.987, 2.008, 2.017])
    x, y, z = V.T; e = np.interp(x, ex, ey); g = 1.998 + 0 * e; lo, hi = 1.80, 2.085
    up = np.where(y < e, lo + (y - lo) * (g - lo) / (e - lo), g + (y - e) * (hi - g) / (hi - e))
    k = sm(-.085, -.12, z) * sm(.215, .175, abs(x)) * ((y > lo) & (y < hi)); V = V.copy(); V[:, 1] = y + (up - y) * k; return V

def glass(V, I):
    # the television's own glass: the smooth sheet inside the bezel (grown from its middle over the triangles that face
    # forward). It bulged out past the bezel; it is sunk 12 mm into the set with only a slight curve, so the picture the
    # game lays on it (MODEL_DEFS.wanderer.screen) sits IN the television
    n = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; c = V[I].mean(1)
    key = {}; W = np.array([key.setdefault(tuple(v), len(key)) for v in np.round(V * 2e4).astype(int)]); F = W[I]; nb = {}
    for k, t in enumerate(F):
        for a in t: nb.setdefault(a, []).append(k)
    ok = (abs(n[:, 2]) > .93) & (c[:, 2] > -.17) & (c[:, 2] < -.11) & (c[:, 1] > 1.76) & (c[:, 1] < 2.03) & (abs(c[:, 0]) < .15)
    st = [k for k in np.where(ok)[0] if abs(c[k, 0]) < .05 and abs(c[k, 1] - 1.89) < .05 and c[k, 2] < -.14]; seen = set(st)
    while st:
        for a in F[st.pop()]:
            for q in nb[a]:
                if ok[q] and q not in seen: seen.add(q); st.append(q)
    m = np.isin(W, np.unique(F[sorted(seen)])); x0, x1, y0 = V[m, 0].min(), V[m, 0].max(), V[m, 1].min(); V = V.copy()
    u, v = (V[m, 0] - (x0 + x1) / 2) / ((x1 - x0) / 2), np.clip((V[m, 1] - 1.898) / .107, -1, 1)
    V[m, 2] = -.1185 - .0075 * (1 - u * u) * (1 - v * v); print('glass', len(seen), 'triangles, x %.3f..%.3f from y %.3f' % (x0, x1, y0)); return V

j, P, N, UV, I, img, _ = load(sys.argv[1]); V = to(P)
if len(sys.argv) > 3:
    _, Q, _, _, _, _, QB = load(sys.argv[3]); R = to(Q); B = np.zeros((len(V), 4)); V2 = hood(V)
    for i in range(0, len(V), 400): B[i:i + 400] = QB[np.argmin(((V2[i:i + 400, None] - R[None]) ** 2).sum(2), 1)]
    f = B[:, 3][I]; fy = V[I][:, :, 1].mean(1); has = lambda k: (f == k).any(1)
    keep = ~((has(3) & has(1)) | (has(3) & has(0) & (fy < 1.36)) | (has(0) & (has(1) | has(2))) | (has(3) & has(2) & (fy < 1.2)))
else: B, keep = bones(V, UV, I, img)
save(sys.argv[2], j, back(glass(hood(V), I)), N, UV, I[keep], img, B); print('wrote', sys.argv[2], len(V), 'points', int(keep.sum()), 'triangles')
