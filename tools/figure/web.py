"""Figura per il sito: un glTF per scena (gzip), uno scheletro animato e una mesh pulita per ogni posa chiave.
Uso: blender -b --python tools/figure/web.py -- lever public/3d/lever.bin"""
import sys, os, json, struct, gzip; sys.path.insert(0, os.path.dirname(__file__))
import bpy, numpy as np, body, poses
track, out = sys.argv[sys.argv.index('--') + 1:][:2]
TRACKS = {'lever': ['hang', 'active', 'fl_tuck', 'fl_adv', 'fl_strad', 'fl_full'], 'press': ['lsit', 'pl_tuck', 'pl_strad', 'pl_full', 'hs']}
STEP = 14                                                   # campioni per tratto
def mix(a, b, t):
    a, b = {**body.DEFAULT, **a}, {**body.DEFAULT, **b}; return {k: (a[k] if a[k] is None else tuple(np.array(a[k]) * (1 - t) + np.array(b[k]) * t) if isinstance(a[k], tuple) else a[k] * (1 - t) + b[k] * t) for k in a}
KEYS = [poses.P[k] for k in TRACKS[track]]
names = list(body.fk(KEYS[0])); idx = {n: i for i, n in enumerate(names)}
PAR = {'lumbar': 'pelvis', 'chest': 'lumbar', 'neck': 'chest', 'head': 'neck'}
for n in 'LR': PAR |= {'uarm' + n: 'chest', 'farm' + n: 'uarm' + n, 'hand' + n: 'farm' + n, 'thigh' + n: 'pelvis', 'shin' + n: 'thigh' + n, 'foot' + n: 'shin' + n}

def light(F, f, tris):
    p, q = body.mesh(F, f); me = bpy.data.meshes.new('m'); me.from_pydata(p.tolist(), [], q.tolist()); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 3; s.factor = .5; t = o.modifiers.new('t', 'TRIANGULATE'); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / (len(q) * 2)
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); m.calc_loop_triangles()
    v = np.zeros(len(m.vertices) * 3); m.vertices.foreach_get('co', v); i = np.zeros(len(m.loop_triangles) * 3, int); m.loop_triangles.foreach_get('vertices', i); return v.reshape(-1, 3), i.reshape(-1, 3)
def sample(F, p, f):
    u = (p - f.lo) / f.v; i = np.clip(np.floor(u).astype(int), 0, f.n - 2); t = u - i; r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): r = r + F[i[:, 0] + a, i[:, 1] + b, i[:, 2] + c] * np.abs(1 - a - t[:, 0]) * np.abs(1 - b - t[:, 1]) * np.abs(1 - c - t[:, 2])
    return r
def normals(F, p, f):                                          # dal campo ad alta risoluzione: dettaglio anche con pochi vertici
    h = .004; n = np.stack([sample(F, p + e, f) - sample(F, p - e, f) for e in np.eye(3) * h], 1); return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
SEG = [('pelvis', (-.07, 0, 0), (.07, 0, 0), .10), ('pelvis', (0, -.02, -.01), (0, .06, 0), .11), ('lumbar', (-.05, .02, 0), (.05, .02, 0), .085), ('lumbar', (-.05, .10, 0), (.05, .10, 0), .085),
       ('chest', (-.08, .06, 0), (.08, .06, 0), .10), ('chest', (-.10, .16, 0), (.10, .16, 0), .095), ('chest', (-.10, .20, -.01), (.10, .20, -.01), .07), ('neck', (0, .0, 0), (0, .07, .005), .06), ('head', (0, .05, 0), (0, .11, 0), .08)]
for n in 'LR': SEG += [('uarm' + n, (0, -.04, 0), (0, -.27, 0), .045), ('farm' + n, (0, -.02, 0), (0, -.24, 0), .032), ('hand' + n, (0, -.03, 0), (0, -.10, .02), .035),
                      ('thigh' + n, (0, -.09, 0), (0, -.41, 0), .07), ('shin' + n, (0, -.02, 0), (0, -.40, 0), .042), ('foot' + n, (0, -.02, -.02), (0, -.05, .13), .03)]
def weights(p, rest, sig=.016):
    D = np.full((len(p), len(names)), 9.)
    for b, a0, b0, r in SEG:
        R, o = rest[b]; a = o + R @ np.array(a0); d = o + R @ np.array(b0) - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); D[:, idx[b]] = np.minimum(D[:, idx[b]], np.linalg.norm(p - a - t[:, None] * d, axis=1) - r)
    near = D.argmin(1); ok = np.eye(len(names), dtype=bool)  # solo ossa collegate: niente influenze tra mani, gambe opposte
    for c, a in PAR.items(): ok[idx[c], idx[a]] = ok[idx[a], idx[c]] = True
    W = np.exp(-(D - D.min(1, keepdims=True)) / sig) * ok[near]; o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); return o, w / w.sum(1, keepdims=True)
UNIT = 3                                                     # metri coperti da un intero a 16 bit
def quat(m):
    t = np.trace(m)
    if t > 0: s = 2 * np.sqrt(t + 1); return np.array([(m[2, 1] - m[1, 2]) / s, (m[0, 2] - m[2, 0]) / s, (m[1, 0] - m[0, 1]) / s, s / 4])
    i = int(np.argmax(np.diag(m))); j, k = (i + 1) % 3, (i + 2) % 3; s = 2 * np.sqrt(1 + m[i, i] - m[j, j] - m[k, k]); q = np.zeros(4); q[i] = s / 4; q[j] = (m[j, i] + m[i, j]) / s; q[k] = (m[k, i] + m[i, k]) / s; q[3] = (m[k, j] - m[j, k]) / s; return q
def local(B):
    r = {}
    for n in names:
        R, o = B[n]
        if n in PAR: Rp, op = B[PAR[n]]; r[n] = (quat(Rp.T @ R), Rp.T @ (o - op))
        else: r[n] = (quat(R), o)
    return r
blob, views, accs = bytearray(), [], []
def acc(a, comp, typ, target=None, normd=False, mm=False):
    while len(blob) % 4: blob.append(0)
    v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes};
    if target: v['target'] = target
    blob.extend(a.tobytes()); views.append(v); d = {'bufferView': len(views) - 1, 'componentType': comp, 'count': len(a), 'type': typ}
    if normd: d['normalized'] = True
    if mm: d['min'] = np.atleast_2d(a).reshape(len(a), -1).min(0).tolist(); d['max'] = np.atleast_2d(a).reshape(len(a), -1).max(0).tolist()
    accs.append(d); return len(accs) - 1
grip = lambda B: (body.grip_point(B, 'L') + body.grip_point(B, 'R')) / 2                                                       # le mani restano sull'attrezzo
meshes, skins, tot = [], [], 0
for key in KEYS:
    B = body.fk(key); B = body.move(B, -grip(B)); F, C, f = body.build(B, .0055, True); p, t = light(F, f, 12500)
    p = p - np.clip(sample(F, p, f), -.003, .003)[:, None] * normals(F, p, f); o, w = weights(p, B); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1)
    P4 = np.zeros((len(p), 4), '<i2'); P4[:, :3] = np.round(p / UNIT * 32767); n4 = np.zeros((len(p), 4), np.int8); n4[:, :3] = np.round(normals(F, p, f) * 127)          # posizioni in unita' da 3 m, 0,1 mm di passo
    a = {'POSITION': acc(P4, 5122, 'VEC3', 34962, True)}; views[-1]['byteStride'] = 8; accs[-1] |= {'min': P4[:, :3].min(0).tolist(), 'max': P4[:, :3].max(0).tolist()}
    a['NORMAL'] = acc(n4, 5120, 'VEC3', 34962, True); views[-1]['byteStride'] = 4
    a['JOINTS_0'] = acc(o.astype(np.uint8), 5121, 'VEC4', 34962); a['WEIGHTS_0'] = acc(w8.astype(np.uint8), 5121, 'VEC4', 34962, True); a['_CLOTH'] = acc(sample(C, p, f).astype('<f4'), 5126, 'SCALAR', 34962)
    ib = []
    for n in names: R, c = B[n]; M = np.eye(4); M[:3, :3] = R.T * UNIT; M[:3, 3] = -R.T @ c; ib.append(M.T.reshape(-1))
    skins.append({'joints': list(range(len(names))), 'inverseBindMatrices': acc(np.array(ib, '<f4'), 5126, 'MAT4'), 'skeleton': 0})
    meshes.append({'primitives': [{'attributes': a, 'indices': acc(t.astype('<u2').reshape(-1), 5123, 'SCALAR', 34963), 'material': 0}]}); tot += len(p); print('POSA', len(p), 'errore max mm', round(float(np.abs(sample(F, p, f)).max() * 1000), 2), flush=True)
L = local(body.fk(KEYS[0])); anims = []
fr = []
for a, b in zip(KEYS, KEYS[1:]): fr += [mix(a, b, i / STEP) for i in range(STEP)]
fr.append({**body.DEFAULT, **KEYS[-1]}); fs = []
for q in fr: B = body.fk(q); fs.append(local(body.move(B, -grip(B))))
tm = acc(np.arange(len(fs), dtype='<f4') / STEP, 5126, 'SCALAR', mm=True); sm, ch = [], []
for n in names:
    Q = np.array([x[n][0] for x in fs])
    for i in range(1, len(Q)):
        if Q[i] @ Q[i - 1] < 0: Q[i] = -Q[i]
    for path, arr, ty in (('rotation', Q, 'VEC4'), ('translation', np.array([x[n][1] for x in fs]), 'VEC3')):
        if path == 'translation' and n not in ('pelvis', 'uarmL', 'uarmR'): continue
        sm.append({'input': tm, 'output': acc(arr.astype('<f4'), 5126, ty), 'interpolation': 'LINEAR'}); ch.append({'sampler': len(sm) - 1, 'target': {'node': idx[n], 'path': path}})
anims.append({'name': track, 'samplers': sm, 'channels': ch})
nodes = [{'name': n, 'rotation': L[n][0].tolist(), 'translation': L[n][1].tolist(), 'children': [idx[c] for c in names if PAR.get(c) == n]} for n in names]
for x in nodes: x['children'] or x.pop('children')
nodes += [{'name': f'pose{i}', 'mesh': i, 'skin': i} for i in range(len(KEYS))]
while len(blob) % 4: blob.append(0)
J = {'asset': {'version': '2.0', 'generator': 'Maxthenics tools/figure'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scene': 0, 'scenes': [{'nodes': [0, *range(len(names), len(nodes))]}], 'nodes': nodes,
     'meshes': meshes, 'skins': skins, 'materials': [{'name': n, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .85}} for n in ('chalk',)],
     'animations': anims, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
data = gzip.compress(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob, 9, mtime=0)
with open(out, 'wb') as h: h.write(data)
print('OK', tot, 'vertici', os.path.getsize(out) // 1024, 'KB')
