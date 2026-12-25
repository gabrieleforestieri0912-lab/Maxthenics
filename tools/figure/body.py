"""Figura di Maxthenics: anatomia come campo di distanza (SDF), articolata con angoli.
Assi: Y su, Z avanti (fronte del corpo), X lato. s=+1 lato +X, s=-1 lato -X. Metri."""
import numpy as np

def R(axis, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a)
    return np.array({'x': [[1,0,0],[0,c,-s],[0,s,c]], 'y': [[c,0,s],[0,1,0],[-s,0,c]], 'z': [[c,-s,0],[s,c,0],[0,0,1]]}[axis])

DEFAULT = dict(pitch=0, yaw=0, roll=0, lum=0, tho=0, nk=0, hd=0, flex=0, abd=6, twist=0, elbow=0, palm=None, scapup=0, scapfwd=0,
               hand=None, pole=(0, -1, 0), hdir=None, hf=0, ha=3, hr=0, kn=0, an=0, wrist=0)

GRIP = np.array([0, -.078, .030])

def side(p, k, s):
    v = p.get(k + ('L' if s > 0 else 'R'))
    return p[k] if v is None else v

def norm(v): return v / (np.linalg.norm(v) + 1e-9)

def frame(d, f):
    """Rotazione con -Y lungo d e +Z il piu' vicino possibile a f."""
    y = -norm(d); z = norm(f - y * np.dot(f, y)); return np.stack([np.cross(y, z), y, z], 1)

def fk(pose):
    """Angoli -> {osso: (rotazione, origine)} nel mondo, bacino all'origine."""
    p = {**DEFAULT, **pose}; B = {}
    r = R('z', p['roll']) @ R('y', p['yaw']) @ R('x', p['pitch'])
    B['pelvis'] = (r, np.zeros(3))
    def child(name, parent, off, rot): 
        pr, po = B[parent]; B[name] = (rot, po + pr @ np.array(off, float))
    rl = r @ R('x', p['lum']); child('lumbar', 'pelvis', (0, .09, -.008), rl)
    rc = rl @ R('x', p['tho']); child('chest', 'lumbar', (0, .17, 0), rc)
    rn = rc @ R('x', p['nk']); child('neck', 'chest', (0, .285, -.022), rn)
    child('head', 'neck', (0, .09, .012), rn @ R('x', p['hd']))
    for s, n in ((1, 'L'), (-1, 'R')):
        g = lambda k: side(p, k, s)
        ru = rc @ R('z', s * g('abd')) @ R('x', -g('flex')) @ R('y', s * g('twist')); ju = (s * .187, .212 + g('scapup'), -.014 + g('scapfwd'))
        rf = ru @ R('x', -g('elbow')); palm = g('palm')
        f = rf[:, 2] if palm is None else np.array([palm[0] * s, palm[1], palm[2]], float)
        if g('hand') is not None:                                   # impugnatura data come scarto dalla spalla, nel mondo
            m = np.array([s, 1, 1]); hd = np.array(g('hdir')) * m if g('hdir') is not None else None; tgt = np.array(g('hand')) * m
            rh = frame(hd if hd is not None else norm(tgt), f); w = tgt - rh @ GRIP; L = min(np.linalg.norm(w), .5395); e = norm(w)
            x = (L * L + .285 ** 2 - .255 ** 2) / (2 * L); q = np.array(g('pole')) * m; q = norm(q - e * np.dot(q, e))
            k = e * x + q * np.sqrt(max(.285 ** 2 - x * x, 0)); fd = norm(e * L - k); front = fd - norm(k) * np.dot(fd, norm(k))
            ru = frame(k, front if np.linalg.norm(front) > .15 else ru[:, 2]); fwd = norm(k) - fd * np.dot(norm(k), fd)
            rf = frame(fd, -fwd if np.linalg.norm(fwd) > .15 else ru[:, 2])
        d = -rf[:, 1]; hdr = g('hdir'); rh = frame(d if hdr is None else np.array(hdr) * np.array([s, 1, 1]), f)
        child('uarm' + n, 'chest', ju, ru); mid = norm(rf[:, 2] + rh[:, 2] + 1e-3 * rf[:, 0])
        child('farm' + n, 'uarm' + n, (0, -.285, 0), frame(d, mid))
        child('hand' + n, 'farm' + n, (0, -.255, 0), rh @ R('x', -g('wrist')))
        rt = r @ R('z', s * g('ha')) @ R('x', -g('hf')) @ R('y', s * g('hr'))
        child('thigh' + n, 'pelvis', (s * .092, -.01, 0), rt)
        rs = rt @ R('x', g('kn')); child('shin' + n, 'thigh' + n, (0, -.43, 0), rs)
        child('foot' + n, 'shin' + n, (0, -.42, 0), rs @ R('x', g('an')))
    return B

def grip_point(B, n): r, o = B['hand' + n]; return o + r @ GRIP
def move(B, d): return {k: (r, o + d) for k, (r, o) in B.items()}

# ── Primitive ────────────────────────────────────────────────────────────────
class Field:
    def __init__(self, B, vox, pad=.07):
        pts = np.array([o for _, o in B.values()]); ex = []
        for n in 'LR':
            for b, l in (('hand', (0, -.13, 0)), ('foot', (0, -.02, .22)), ('foot', (0, -.02, -.08))): r, o = B[b + n]; ex.append(o + r @ np.array(l))
        r, o = B['head']; ex += [o + r @ np.array(v) for v in ((0, .22, 0), (0, .1, .13), (0, .1, -.12))]
        pts = np.vstack([pts, ex]); self.lo = pts.min(0) - pad - .09; hi = pts.max(0) + pad + .09
        self.n = np.ceil((hi - self.lo) / vox).astype(int); self.v = vox; self.B = B
        self.ax = [(self.lo[i] + np.arange(self.n[i]) * vox).astype(np.float32) for i in range(3)]
    def new(self): return np.full(self.n, .12, np.float32)
    def sub(self, lo, hi):
        a = np.clip(((lo - self.lo) / self.v).astype(int), 0, self.n); b = np.clip(((hi - self.lo) / self.v).astype(int) + 2, 0, self.n)
        sl = tuple(slice(a[i], b[i]) for i in range(3))
        return sl, [self.ax[0][sl[0]][:, None, None], self.ax[1][sl[1]][None, :, None], self.ax[2][sl[2]][None, None, :]]
    def w(self, bone, l): r, o = self.B[bone]; return o + r @ np.array(l, float)
    def cone(self, F, b1, p1, r1, b2, p2, r2, k=.02, sub=False):
        a, b = self.w(b1, p1).astype(np.float32), self.w(b2, p2).astype(np.float32); m = max(r1, r2) + .06
        sl, (X, Y, Z) = self.sub(np.minimum(a, b) - m, np.maximum(a, b) + m); d = b - a; L = np.float32(d @ d + 1e-9)
        t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / L, 0, 1)
        q = np.sqrt((X - a[0] - t * d[0]) ** 2 + (Y - a[1] - t * d[1]) ** 2 + (Z - a[2] - t * d[2]) ** 2) - (r1 + (r2 - r1) * t)
        self.put(F, sl, q, k, sub)
    def ell(self, F, bone, c, rad, k=.02, rot=None, sub=False):
        r, o = self.B[bone]; c = o + r @ np.array(c, float)
        if rot is not None: r = r @ rot
        m = max(rad) + .06; sl, (X, Y, Z) = self.sub(c - m, c + m); X, Y, Z = X - float(c[0]), Y - float(c[1]), Z - float(c[2])
        r = r.astype(np.float32); l = [r[0, i] * X + r[1, i] * Y + r[2, i] * Z for i in range(3)]
        k0 = np.sqrt(sum((l[i] / rad[i]) ** 2 for i in range(3))); k1 = np.sqrt(sum((l[i] / rad[i] ** 2) ** 2 for i in range(3))) + 1e-6
        self.put(F, sl, k0 * (k0 - 1) / k1, k, sub)
    def put(self, F, sl, q, k, sub):
        F[sl] = -smin(-F[sl], q, k) if sub else smin(F[sl], q, k)
    def near(self, p, r0, r1):
        X, Y, Z = (self.ax[0][:, None, None], self.ax[1][None, :, None], self.ax[2][None, None, :])
        p = np.float32(p); d = np.sqrt((X - p[0]) ** 2 + (Y - p[1]) ** 2 + (Z - p[2]) ** 2); return np.clip(1 - (d - r0) / r1, 0, 1)
    def join(self, A, B, soft, p, r0, r1):
        """Unione netta ovunque, morbida solo intorno all'articolazione p."""
        p = np.float32(p); sl, (X, Y, Z) = self.sub(p - r0 - r1, p + r0 + r1); d = np.sqrt((X - p[0]) ** 2 + (Y - p[1]) ** 2 + (Z - p[2]) ** 2)
        k = .0015 + soft * np.clip(1 - (d - r0) / r1, 0, 1); q = smin(A[sl], B[sl], k); A = np.minimum(A, B); A[sl] = q; return A
    def coord(self, bone, i):
        r, o = self.B[bone]; r, o = np.float32(r), np.float32(o); X, Y, Z = (self.ax[0][:, None, None], self.ax[1][None, :, None], self.ax[2][None, None, :])
        return r[0, i] * (X - o[0]) + r[1, i] * (Y - o[1]) + r[2, i] * (Z - o[2])

def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25

WAIST, HEM = .078, -.205                                   # bordo dei pantaloncini: quota nel bacino e lungo la coscia
def build(B, vox, single=False):
    """Ritorna (campo pelle, campo pantaloncini, Field). Con single la stoffa e' gia' nella pelle, sfumata a zero sui bordi, e il secondo campo e' la distanza dall'orlo."""
    f = Field(B, vox); T = f.new(); E, C = f.ell, f.cone
    # bacino e tronco
    P = f.new()
    E(P, 'pelvis', (0, .015, -.004), (.142, .098, .092), .03)
    for s, n in ((1, 'L'), (-1, 'R')):
        E(P, 'pelvis', (s * .072, -.035, -.052), (.078, .088, .074), .03)
    T = P.copy()
    E(T, 'lumbar', (0, .045, .002), (.126, .140, .086), .05)
    E(T, 'chest', (0, .085, -.004), (.156, .178, .106), .05)
    E(T, 'chest', (0, .19, -.012), (.150, .075, .080), .04)
    for s, n in ((1, 'L'), (-1, 'R')):
        E(T, 'chest', (s * .072, .150, .066), (.084, .062, .038), .030, R('z', -s * 12) @ R('x', -12))         # gran pettorale
        C(T, 'chest', (s * .085, .158, .066), .036, 'uarm' + n, (-s * .004, -.075, .022), .024, .03)
        C(T, 'lumbar', (s * .070, .02, -.052), .036, 'chest', (s * .124, .090, -.046), .050, .05)               # dorsale
        C(T, 'chest', (s * .030, .222, .044), .026, 'chest', (s * .150, .222, .008), .036, .055)                # clavicola
        C(T, 'chest', (s * .126, .090, -.044), .050, 'uarm' + n, (-s * .010, -.080, -.020), .028, .045)
        E(T, 'chest', (s * .078, .155, -.074), (.066, .088, .036), .03, R('z', s * 14))                          # scapola
        C(T, 'neck', (s * .022, .045, -.026), .032, 'chest', (s * .135, .235, -.022), .028, .035)               # trapezio
        C(T, 'pelvis', (s * .028, .06, -.070), .026, 'chest', (s * .032, .10, -.082), .026, .02)                # erettori
        E(T, 'lumbar', (s * .098, .035, .016), (.034, .095, .052), .03, R('z', -s * 6))                          # obliqui
        for j, y in enumerate((-.055, .010, .075, .135)):
            E(T, 'lumbar', (s * .032, y, .070 + (.003 if j in (1, 2) else 0)), (.034, .036, .021), .016)
    C(T, 'lumbar', (0, -.02, -.098), .007, 'chest', (0, .20, -.112), .008, .030, sub=True)                       # solco spinale
    C(T, 'chest', (0, .10, .112), .004, 'chest', (0, .19, .098), .004, .022, sub=True)                           # sterno
    # testa e collo
    H = f.new()
    C(H, 'chest', (0, .26, -.022), .064, 'head', (0, .02, -.004), .056, .02)
    E(H, 'head', (0, .112, -.010), (.074, .084, .094), .02)
    E(H, 'head', (0, .072, .026), (.062, .074, .066), .03)
    E(H, 'head', (0, .024, .046), (.040, .032, .036), .04)
    E(H, 'head', (0, .066, .066), (.034, .050, .032), .04)                                                       # viso liscio, da manichino
    for s in (1, -1):
        E(H, 'head', (s * .073, .070, -.006), (.010, .027, .017), .008); C(H, 'head', (s * .052, .05, -.03), .014, 'chest', (s * .014, .245, .045), .012, .02)
    T = smin(T, H, .03)
    legs = []
    for s, n in ((1, 'L'), (-1, 'R')):
        U = f.new(); u = 'uarm' + n
        E(U, u, (s * .008, -.022, .000), (.060, .082, .062), .03)                                                # deltoide
        E(U, u, (s * .014, -.050, -.018), (.044, .070, .044), .02); E(U, u, (s * .008, -.050, .026), (.040, .068, .036), .02)
        C(U, u, (0, -.03, 0), .045, u, (0, -.27, 0), .037, .02)
        E(U, u, (0, -.165, .026), (.036, .100, .034), .028)                                                     # bicipite
        E(U, u, (s * .014, -.140, -.026), (.033, .100, .032), .026); E(U, u, (-s * .014, -.165, -.022), (.030, .095, .030), .026)
        A = f.new(); a = 'farm' + n
        C(A, a, (0, -.005, 0), .037, a, (0, -.245, 0), .0255, .02)
        E(A, a, (s * .016, -.062, .008), (.034, .115, .035), .03); E(A, a, (-s * .014, -.085, .004), (.033, .110, .033), .03)
        W = f.new(); h = 'hand' + n
        E(W, h, (0, -.046, -.004), (.040, .046, .020), .02)
        for j in range(4):
            x = -.030 + j * .020; q = .0105 - abs(j - 1.3) * .0006
            C(W, h, (x, -.080, -.012), q, h, (x, -.110, .012), q, .006); C(W, h, (x, -.110, .012), q, h, (x, -.104, .044), q * .95, .006)
            C(W, h, (x, -.104, .044), q * .95, h, (x, -.076, .056), q * .85, .006)
        C(W, h, (-s * .034, -.030, .006), .0135, h, (-s * .030, -.052, .040), .012, .010)                         # pollice
        C(W, h, (-s * .030, -.052, .040), .012, h, (-s * .004, -.082, .058), .0095, .008)
        A = smin(A, W, .016)
        U = f.join(U, A, .022, B[a][1], .035, .07)
        T = f.join(T, U, .050, B[u][1], .07, .12)
        L = f.new(); t = 'thigh' + n
        C(L, t, (0, -.02, 0), .084, t, (0, -.41, .002), .050, .03)
        E(L, t, (s * .022, -.185, .036), (.056, .160, .046), .025); E(L, t, (-s * .014, -.200, .038), (.046, .150, .042), .02)
        E(L, t, (-s * .034, -.345, .024), (.029, .062, .031), .026); E(L, t, (s * .032, -.320, .022), (.027, .070, .031), .028)
        E(L, t, (s * .018, -.225, -.036), (.042, .150, .040), .02); E(L, t, (-s * .026, -.215, -.034), (.040, .150, .040), .02)
        legs.append(L.copy())
        S = f.new(); q = 'shin' + n
        E(S, q, (0, -.002, .024), (.034, .038, .030), .02)
        C(S, q, (0, -.01, 0), .049, q, (0, -.40, -.006), .031, .02)
        E(S, q, (-s * .018, -.140, -.024), (.038, .130, .042), .035); E(S, q, (s * .020, -.125, -.022), (.037, .120, .040), .035)
        C(S, q, (0, -.05, .030), .016, q, (0, -.36, .014), .014, .02)
        O = f.new(); o = 'foot' + n
        E(O, o, (0, -.022, -.030), (.027, .030, .030), .03); C(O, o, (0, -.004, .002), .034, o, (0, -.044, .100), .022, .03)
        E(O, o, (0, -.050, .115), (.042, .016, .040), .025); C(O, o, (-s * .010, -.050, .05), .018, o, (-s * .018, -.052, .160), .0125, .02)
        C(O, o, (s * .020, -.052, .06), .015, o, (s * .024, -.054, .138), .010, .02)
        S = smin(S, O, .034)
        L = f.join(L, S, .022, B[q][1], .045, .08)
        T = f.join(T, L, .036, B[t][1], .07, .12)
    if single:
        ease = lambda x: (lambda c: c * c * (3 - 2 * c))(np.clip(x, 0, 1)); G = P - .013 * ease((WAIST - f.coord('pelvis', 1)) / .035)
        for i, n in enumerate('LR'): G = smin(G, legs[i] - .015 * ease((f.coord('thigh' + n, 1) - HEM) / .05), .04)
        C = np.minimum(WAIST - f.coord('pelvis', 1), .028 - P)   # metri dal bordo della stoffa, positivo dentro: continuo ovunque, quindi l'orlo resta netto anche nelle pieghe
        for i, n in enumerate('LR'): C = np.maximum(C, np.minimum(f.coord('thigh' + n, 1) - HEM, .028 - legs[i]))
        return smin(T, G, .006), C, f
    # pantaloncini: bacino + cosce gonfiati, tagliati in vita e a meta' coscia
    G = P.copy()
    cut = f.new() + 1
    for i, (s, n) in enumerate(((1, 'L'), (-1, 'R'))):
        y = f.coord('thigh' + n, 1); hem = np.clip(-y / .2, 0, 1)
        cut = smin(cut, np.maximum(legs[i] - .010 - .010 * hem, -y - .205), .02)
    G = smin(np.maximum(P - .012, f.coord('pelvis', 1) - .078), cut, .03)
    waist = np.maximum(T - .010, np.abs(f.coord('pelvis', 1) - .066) - .017)                                      # elastico
    r, o = B['pelvis']; waist = np.maximum(waist, .5 - f.near(o + r @ np.array([0, .066, 0]), .10, .14))
    return T, np.minimum(G, waist), f

def mesh(F, f):
    import openvdb as vdb
    g = vdb.FloatGrid(.12); g.copyFromArray(F.astype(np.float32)); g.transform = vdb.createLinearTransform(f.v)
    p, q = g.convertToQuads(0.0); return p + f.lo, q[:, ::-1]
