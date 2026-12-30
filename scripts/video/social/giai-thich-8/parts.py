"""Phần dựng phụ cho model.py: trọng số tay trên da (loang theo lưới + làm mượt), cơ ngực đối xứng sạch."""
import bpy, bmesh, math
import numpy as np
import rig
from mathutils import Vector
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree

def attr(o, name, val, kind="FLOAT"):
    a = o.data.attributes.new(name, kind, "POINT")
    a.data.foreach_set("vector" if kind == "FLOAT_VECTOR" else "value", np.asarray(val, np.float32).ravel())

def coords(o):
    a = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", a)
    return a.reshape(-1, 3).astype(float)

def arm_weights(skin):
    """Tay = phần lưới nối liền từ đầu ngón lên, nằm ngoài thân; rồi làm mượt quanh vai, nách."""
    co = coords(skin); n = len(co)
    e = np.empty(len(skin.data.edges) * 2, np.int32); skin.data.edges.foreach_get("vertices", e); i, j = e[0::2], e[1::2]
    x, z = np.abs(co[:, 0]), co[:, 2]
    def flood(seed, ok):
        a = seed
        while True:
            new = a.copy(); new[j[a[i]]] = True; new[i[a[j]]] = True; new &= ok
            if new.sum() == a.sum(): return a
            a = new
    # dưới z 1.10 tay tách hẳn thân: loang từ bàn tay (chặn chỗ chạm đùi)
    low = (z < 1.10) & (x > np.interp(z, [.6, .86, .95], [.215, .205, .0]))
    seed = low & (z < .75) & (x > .27)
    seed = flood(seed, low) | flood(low & (z < .75) & (co[:, 0] < -.27), low)
    # phía trên: phần ngoài đường ranh giữa bắp tay và sườn
    edge = np.interp(z, [1.10, 1.18, 1.24, 1.30, 1.345], [.160, .158, .165, .178, .200])
    high = (z >= 1.10) & (z < 1.345) & (x > edge)
    arm = flood(seed, seed | high)
    w = arm.astype(float)
    deg = np.maximum(np.bincount(i, minlength=n) + np.bincount(j, minlength=n), 1)
    free = (z > 1.09) & (z < 1.44) & (x > .10)
    for _ in range(600):
        avg = (np.bincount(i, w[j], n) + np.bincount(j, w[i], n)) / deg
        w[free] = avg[free]
    print("tay", int(arm.sum()), "đỉnh")
    return w

def spread(skin, w, objs):
    """Lưới khác lấy trọng số của đỉnh da gần nhất."""
    co = coords(skin); tree = KDTree(len(co))
    for k, p in enumerate(co): tree.insert(p, k)
    tree.balance()
    for o in objs:
        attr(o, "armw", [w[tree.find(p)[1]] for p in coords(o)])

def lids(bm, eyes):
    """Thay vùng mắt (hốc hở, mặt lộn) bằng mí khép: một mặt cong lồi nhẹ nối quanh viền."""
    tree = BVHTree.FromBMesh(bm); out = []
    AX, AZ, N, M = .0215, .0135, 64, 14
    for c in eyes:
        cx, cy, cz = c
        rim = []
        for k in range(N):
            a = k / N * 6.2832; x, z = cx + AX * math.cos(a), cz + AZ * math.sin(a)
            hit = tree.ray_cast(Vector((x, -.5, z)), Vector((0, 1, 0)))[0]
            rim.append(hit.y if hit and hit.y < -.12 else cy)
        for _ in range(12): rim = [(rim[k - 1] + 2 * rim[k] + rim[(k + 1) % N]) / 4 for k in range(N)]
        out.append((cx, cz, rim, sum(rim) / N - .0032))
    kill = [f for f in bm.faces for cx, cz, rim, mid in out
            if ((f.calc_center_median().x - cx) / AX) ** 2 + ((f.calc_center_median().z - cz) / AZ) ** 2 < 1.0
            and f.calc_center_median().y < max(rim) + .022]
    bmesh.ops.delete(bm, geom=list(set(kill)), context="FACES")
    for cx, cz, rim, mid in out:
        rings = []
        for j in range(M):
            r = 1.03 - 1.03 * j / M; q = min(1.0, r)
            ring = []
            for k in range(N):
                a = k / N * 6.2832
                y = mid + (rim[k] - mid) * q * q
                ring.append(bm.verts.new((cx + AX * r * math.cos(a), y, cz + AZ * r * math.sin(a))))
            rings.append(ring)
        top = bm.verts.new((cx, mid, cz))
        for a_, b_ in zip(rings, rings[1:]):
            for k in range(N): bm.faces.new((a_[k], a_[(k + 1) % N], b_[(k + 1) % N], b_[k]))
        for k in range(N): bm.faces.new((rings[-1][k], rings[-1][(k + 1) % N], top))
    bm.normal_update()
    for f in bm.faces:                                   # mặt mí luôn quay ra trước
        m = f.calc_center_median()
        if any(((m.x - cx) / AX) ** 2 + ((m.z - cz) / AZ) ** 2 < 1.05 and m.y < max(rim) + .004 for cx, cz, rim, _ in out):
            if f.normal.y > 0: f.normal_flip()
    return [[cx, mid, cz] for cx, cz, rim, mid in out]

def smooth_pose(o, rounds=50):
    """Độ dời tư thế được làm mượt trên lưới quanh vai, nách: không còn gai, màng kéo."""
    co = coords(o); n = len(co)
    w = np.empty(n, np.float32); o.data.attributes["armw"].data.foreach_get("value", w)
    d = rig.pose(co, 1.0, w)[0] - co
    e = np.empty(len(o.data.edges) * 2, np.int32); o.data.edges.foreach_get("vertices", e); i, j = e[0::2], e[1::2]
    deg = np.maximum(np.bincount(i, minlength=n) + np.bincount(j, minlength=n), 1)
    free = (co[:, 2] > 1.17) & (co[:, 2] < 1.42) & (np.abs(co[:, 0]) > .07)
    for _ in range(rounds):
        for k in range(3):
            avg = (np.bincount(i, d[j, k], n) + np.bincount(j, d[i, k], n)) / deg
            d[free, k] = avg[free]
    pos = co + d
    calm = (co[:, 2] > 1.09) & (co[:, 2] < 1.36) & (np.abs(co[:, 0]) > .125)      # hết nhăn chỗ nách
    for _ in range(90):
        for k in range(3):
            avg = (np.bincount(i, pos[j, k], n) + np.bincount(j, pos[i, k], n)) / deg
            pos[calm, k] = .3 * pos[calm, k] + .7 * avg[calm]
    attr(o, "dpose", pos - co, "FLOAT_VECTOR")

def weld(o, voxel=.0022):
    """Dựng lại lưới da thành một mặt liền (voxel): hết khe, hết viền nắp mí; rồi làm mượt nhẹ quanh mắt."""
    m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = voxel
    s = o.modifiers.new("s", "SMOOTH"); s.iterations = 6; s.factor = .5
    d = o.modifiers.new("d", "DECIMATE"); d.ratio = .42
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    old = o.data; o.modifiers.clear(); o.data = me; bpy.data.meshes.remove(old)
    bm = bmesh.new(); bm.from_mesh(me)                        # bỏ vỏ trong / mảnh rời: giữ khối lớn nhất
    seen, comps = set(), []
    for v in bm.verts:
        if v in seen: continue
        stack, comp = [v], [v]; seen.add(v)
        while stack:
            for e in stack.pop().link_edges:
                for b in e.verts:
                    if b not in seen: seen.add(b); stack.append(b); comp.append(b)
        comps.append(comp)
    comps.sort(key=len, reverse=True)
    print("da liền: khối", [len(c) for c in comps[:4]])
    bmesh.ops.delete(bm, geom=[v for c in comps[1:] for v in c], context="VERTS")
    bm.to_mesh(me); bm.free()
