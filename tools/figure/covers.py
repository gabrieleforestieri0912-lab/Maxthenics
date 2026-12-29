"""Copertine dei programmi. Uso: blender -b --python tools/figure/covers.py -- <cartella> [id,id,...] [scala]"""
import sys, os, math, heapq; sys.path.insert(0, os.path.dirname(__file__))
import bpy, numpy as np, body, poses
from mathutils import Matrix, Vector
arg = sys.argv[sys.argv.index('--') + 1:]; out = arg[0]; scale = float(arg[2]) if len(arg) > 2 else 1
CHALK, RED, INK, STONE = '#d8d2c6', '#b51a1a', '#3b3633', '#8b857d'
DISC = {CHALK: '#f7f3ea', RED: '#d6462f', INK: RED, STONE: CHALK}         # il disco dietro la figura, per fondale
# id: posa, attrezzo, fondale, pantaloncini, azimut, elevazione, focale, ritaglio
C = {
 101: ('active', 'bar', CHALK, RED, 205, 4, 70, 'upper'),   102: ('hollow', 'floor', CHALK, RED, 62, 10, 60, None),     103: ('pullup', 'bar', CHALK, RED, 32, -4, 60, 'upper'),
 201: ('fl_tuck', 'bar', RED, INK, 62, 2, 60, None),        202: ('fl_strad', 'bar', RED, INK, 38, 14, 55, None),       203: ('fl_full', 'bar', RED, INK, 72, -5, 60, None),
 301: ('lean', 'low', INK, RED, 58, 8, 60, None),           302: ('pl_strad', 'par', INK, RED, 34, 13, 50, None),       303: ('pl_full', 'par', INK, RED, 66, 1, 60, None),
 401: ('hs', 'par', STONE, RED, 28, -10, 34, None),         402: ('back', 'bar', STONE, RED, 58, 6, 60, None),          403: ('flag', 'pole', STONE, RED, 14, -4, 55, None),
 404: ('dragon', 'bench', STONE, RED, 68, 6, 60, None),     405: ('squat', 'stick', STONE, RED, 40, 5, 60, None),       406: ('dip', 'dipbars', STONE, RED, 38, -6, 55, 'upper'),
 407: ('cross', 'rings', STONE, RED, 18, -4, 60, 'upper'),
 1: ('hang', 'bar', INK, RED, 30, -6, 50, None),
}
SHORTS = {CHALK: RED, RED: CHALK, INK: CHALK, STONE: RED}         # sempre staccati dal disco e dal corpo
ids = [int(i) for i in arg[1].split(',')] if len(arg) > 1 and arg[1] else [i for i in C if i > 1]
lin = lambda h: [(lambda v: v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)]
V = lambda p: Vector((p[0], -p[2], p[1]))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    pf = bpy.context.preferences.addons['cycles'].preferences; pf.compute_device_type = 'OPTIX'; pf.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in pf.devices]
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'GPU'; s.cycles.samples = 40 if scale >= 1 else 24; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPTIX'
    s.render.resolution_x, s.render.resolution_y = int(1280 * scale), int(960 * scale); s.view_settings.view_transform = 'Standard'; s.render.image_settings.file_format = 'PNG'; return s
def mat(c, r=.8, metal=0, bump=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*(lin(c) if isinstance(c, str) else c), 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = metal
    if bump:                                                       # grana del gesso
        t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 220; t.inputs['Detail'].default_value = 6; u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .002
        g = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(g.outputs['Object'], t.inputs['Vector']); nt.links.new(t.outputs['Fac'], u.inputs['Height']); nt.links.new(u.outputs['Normal'], b.inputs['Normal'])
    return m
def chalk(p, q, hands, reach=.34):
    """Distanza dalla presa camminando sulla pelle: cosi' il gesso non salta sul busto quando la mano ci passa vicino."""
    near = [[] for _ in p]
    for f in q.tolist():
        for a, b in zip(f, f[1:] + f[:1]): near[a].append(b); near[b].append(a)
    d = np.full(len(p), reach); heap = []
    for h in hands: k = int(((p - h) ** 2).sum(1).argmin()); d[k] = 0; heap.append((0., k))
    while heap:
        e, a = heapq.heappop(heap)
        if e > d[a]: continue
        for b in near[a]:
            n = e + math.dist(p[a], p[b])
            if n < d[b]: d[b] = n; heapq.heappush(heap, (n, b))
    return d
def chalked():
    """Pelle scura con il gesso sulle mani, che sfuma sul polso."""
    m = mat('#2c2623', .5, 0, .12); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; b = nt.nodes['Principled BSDF']
    at = N('ShaderNodeAttribute'); at.attribute_name = 'chalk'; g = N('ShaderNodeNewGeometry')
    t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 38; t.inputs['Detail'].default_value = 8; L(g.outputs['Position'], t.inputs['Vector'])
    ad = N('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; L(t.outputs['Fac'], ad.inputs[0]); ad.inputs[1].default_value = .16; L(at.outputs['Fac'], ad.inputs[2])
    w = N('ShaderNodeMapRange'); w.interpolation_type = 'SMOOTHSTEP'; L(ad.outputs[0], w.inputs['Value']); w.inputs['From Min'].default_value = .24; w.inputs['From Max'].default_value = .34; w.inputs['To Min'].default_value = 1; w.inputs['To Max'].default_value = 0
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(w.outputs['Result'], mx.inputs['Factor']); mx.inputs[6].default_value = (*lin('#2c2623'), 1); mx.inputs[7].default_value = (*lin('#ece7dd'), 1); L(mx.outputs[2], b.inputs['Base Color'])
    ro = N('ShaderNodeMapRange'); L(w.outputs['Result'], ro.inputs['Value']); ro.inputs['To Min'].default_value = .5; ro.inputs['To Max'].default_value = .95; L(ro.outputs['Result'], b.inputs['Roughness'])
    return m
def obj(sc, me, m, smooth=True):
    me.materials.append(m); me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons)); o = bpy.data.objects.new('o', me); sc.collection.objects.link(o); return o
def skin(sc, p, q, m, it=3, dust=None):
    me = bpy.data.meshes.new('a'); me.from_pydata(np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1).tolist(), [], q.tolist()); o = obj(sc, me, m)
    if dust is not None: me.attributes.new('chalk', 'FLOAT', 'POINT').data.foreach_set('value', dust)
    s = o.modifiers.new('s', 'SMOOTH'); s.iterations = it; s.factor = .5
def tube(sc, a, b, r, m):
    a, b = V(a), V(b); bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=(b - a).length, location=(a + b) / 2, vertices=48, rotation=(b - a).to_track_quat('Z', 'Y').to_euler())
    o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth_by_angle(); w = o.modifiers.new('b', 'BEVEL'); w.width = r * .25; w.segments = 3
def box(sc, c, d, m, bev=.015):
    bpy.ops.mesh.primitive_cube_add(size=1, location=V(c)); o = bpy.context.object; o.scale = (d[0], d[2], d[1]); bpy.ops.object.transform_apply(location=False, rotation=False); o.data.materials.append(m); w = o.modifiers.new('b', 'BEVEL'); w.width = bev; w.segments = 4; bpy.ops.object.shade_smooth_by_angle()
for i in ids:
    pose, prop, bg, sh, az, el, lens, crop = C[i]; sc = reset(); P = dict(poses.P[pose])
    if pose == 'lean':                                             # mani su maniglie basse, punte a terra: trova l'inclinazione
        lo, hi = 50., 90.
        for _ in range(20):
            P['pitch'] = (lo + hi) / 2; P['flex'] = 62 - (80 - P['pitch']); t = body.fk(P); r, o = t['footL']; toe = (o + r @ np.array([0, -.066, .14]))[1]
            if toe > body.grip_point(t, 'L')[1] - .075: hi = P['pitch']
            else: lo = P['pitch']
    Bn = body.fk(P); T, G, f = body.build(Bn, .0052 if scale >= 1 else .007)
    p, q = body.mesh(T, f); p2, q2 = body.mesh(G, f); it = 3 if scale >= 1 else 2
    gl, gr = body.grip_point(Bn, 'L'), body.grip_point(Bn, 'R'); g = (gl + gr) / 2
    skin(sc, p, q, chalked(), it, chalk(p, q, (gl, gr))); skin(sc, p2, q2, mat(SHORTS[bg], .75), it)
    low = p[:, 1].min(); steel = mat('#2a2826' if bg != INK else '#8f8a83', .38, .9); floor = low - .55
    if prop == 'bar': tube(sc, g - [8, 0, 0], g + [8, 0, 0], .0155, steel)
    if prop == 'stick': tube(sc, g - [.95, 0, 0], g + [.95, 0, 0], .0145, mat('#c79a5e', .55)); floor = low
    if prop == 'floor': floor = low
    if prop == 'dipbars': [tube(sc, h - [0, 0, 1.1], h + [0, 0, .75], .019, steel) for h in (gl, gr)]
    if prop in ('par', 'low'):
        top = {'par': .30 if pose != 'hs' else .13, 'low': .075}[prop]; floor = g[1] - top
        for h in (gl, gr):
            tube(sc, h - [0, 0, .20], h + [0, 0, .20], .0165, steel)
            for z in (-.16, .16): tube(sc, h + [0, 0, z], [h[0], floor, h[2] + z], .013, steel); tube(sc, [h[0] - .09, floor + .012, h[2] + z], [h[0] + .09, floor + .012, h[2] + z], .013, steel)
    if prop == 'rings':
        for h in (gl, gr):                                         # l'anello poggia sotto il palmo, la cinghia sale verso il centro
            sx = np.sign(h[0]); lean = math.radians(11) * -sx; up = np.array([math.sin(lean), math.cos(lean), 0]); c = h + up * .118
            bpy.ops.mesh.primitive_torus_add(major_radius=.118, minor_radius=.0155, major_segments=96, minor_segments=24, location=V(c), rotation=(0, math.pi / 2 + lean, 0))
            o = bpy.context.object; o.data.materials.append(mat('#c79a5e', .55)); bpy.ops.object.shade_smooth()
            a, b = h + up * .225, h + up * 3.2; bpy.ops.mesh.primitive_cube_add(size=1, location=V((a + b) / 2), rotation=(0, lean, 0))
            o = bpy.context.object; o.scale = (.006, .034, 2.975); o.data.materials.append(mat('#1d1b1a', .8))
    if prop == 'pole': floor = low - .75; tube(sc, [g[0], floor, g[2]], [g[0], g[1] + 3, g[2]], .021, steel)
    if prop == 'bench':
        o = Bn['chest'][1]; m = (abs(p[:, 2] - (o[2] - .16)) < .06); top = p[m][:, 1].min(); z0, z1 = o[2] + .10, g[2] - .02; floor = top - .46
        box(sc, (0, top - .035, (z0 + z1) / 2), (.30, .075, abs(z1 - z0)), mat('#1d1b1a', .5)); [tube(sc, (x, top - .07, z), (x, floor, z), .018, steel) for x in (-.11, .11) for z in (z0 - .06, z1 + .06)]
    # fondale continuo
    a = math.radians(az); e = math.radians(el); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    prof = [(-7, 0)] + [(2.2 + 1.2 * math.sin(t), 1.2 - 1.2 * math.cos(t)) for t in np.linspace(0, math.pi / 2, 16)] + [(3.4, 9)]
    bk = Vector((-math.sin(a), math.cos(a), 0)); sd = Vector((bk.y, -bk.x, 0)); vs = []
    for u, z in prof: vs += [tuple(bk * u + sd * w + Vector((0, 0, floor + z))) for w in (-9, 9)]
    me = bpy.data.meshes.new('c'); me.from_pydata(vs, [], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(len(prof) - 1)]); obj(sc, me, mat(bg, .95))
    # camera: inquadra i vertici
    pts = p if crop is None else p[p[:, 1] > Bn['pelvis'][1][1] - .16]; pts = np.stack([pts[:, 0], -pts[:, 2], pts[:, 1]], 1)
    cd = bpy.data.cameras.new('c'); cd.lens = lens; cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
    rot = d.to_track_quat('Z', 'Y').to_matrix(); M = np.array(rot); loc = pts @ M; tx = 36 / 2 / lens; ty = tx * .75; m = .84; c = loc.mean(0); D = 4.
    for _ in range(30):
        w = D - (loc[:, 2] - c[2]); X = (loc[:, 0] - c[0]) / w / tx; Y = (loc[:, 1] - c[1]) / w / ty
        c[0] += (X.max() + X.min()) / 2 * D * tx; c[1] += (Y.max() + Y.min()) / 2 * D * ty; D *= max((X.max() - X.min()) / 2, (Y.max() - Y.min()) / 2) / m
    cam.matrix_world = Matrix.Translation(Vector(M @ (c + [0, 0, D]))) @ rot.to_4x4()
    # disco dietro la figura, sempre rivolto alla camera
    em = bpy.data.materials.new('d'); em.use_nodes = True; nt = em.node_tree; e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin(DISC[bg]), 1); e.inputs[1].default_value = 1; nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    back = 1.9; bpy.ops.mesh.primitive_circle_add(vertices=256, radius=.36 * (D + back) * 2 * ty, fill_type='NGON', location=Vector(M @ c) - rot @ Vector((0, 0, back)), rotation=rot.to_euler()); bpy.context.object.data.materials.append(em)
    # luci: chiave dura di lato, riempimento tenue, controluce
    tgt = Vector(M @ c); wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (1, .97, .93, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .17 if bg != INK else .09
    right = rot @ Vector((1, 0, 0)); up = Vector((0, 0, 1))
    for off, en, sz in ((d * 1.6 - right * 2.4 + up * 3.0, 165, .7), (d * 1.2 + right * 3.2 + up * .6, 9, 2.5), (-d * 1.7 + right * 1.6 + up * 2.0, 130, 1.0), (-d * 1.2 - right * 2.4 + up * 1.2, 70, 1.0)):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = en * (.5 if prop == 'floor' else 1); l.size = sz; lo = bpy.data.objects.new('l', l); sc.collection.objects.link(lo); lo.location = tgt + off; lo.rotation_euler = (-off).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = f'{out}/{i}.png'; bpy.ops.render.render(write_still=True); print('OK', i, flush=True)
