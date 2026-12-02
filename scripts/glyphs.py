# Builds the TARAS letterforms from centre-line strokes, buffered to a
# 24-unit stroke and clipped to cap height. Outputs JSON with, per letter:
# outline (filled shape), path (CNC toolpath: outline offset by the tool
# radius), skeleton (centre lines for the blueprint).
import json
from shapely.geometry import LineString, box, Polygon, MultiPolygon
from shapely.ops import unary_union

W = 12          # half stroke
TOOL = 6        # tool radius
CAP = 200

def bez(p0, p1, p2, p3, n=24):
    pts = []
    for i in range(n + 1):
        t = i / n
        a = (1 - t) ** 3; b = 3 * (1 - t) ** 2 * t; c = 3 * (1 - t) * t * t; d = t ** 3
        pts.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return pts

def chain(start, segs):
    pts = [start]
    for s in segs:
        if len(s) == 2: pts.append(s)
        else: pts += bez(pts[-1], *s)[1:]
    return pts

S = chain((128, 40), [((120, 20), (98, 12), (70, 12)), ((38, 12), (14, 28), (14, 56)), ((14, 88), (44, 96), (70, 102)),
                      ((100, 108), (128, 120), (128, 150)), ((128, 180), (102, 188), (70, 188)), ((40, 188), (18, 178), (8, 158))])
R_BOWL = chain((12, 12), [(78, 12), ((138, 12), (138, 112), (78, 112)), (12, 112)])

LETTERS = [
    ('T', 0, [[(0, 12), (150, 12)], [(75, 12), (75, 220)]]),
    ('A', 186, [[(-14, 232), (85, -10), (184, 232)], [(30, 140), (140, 140)]]),
    ('R', 400, [[(12, 220), (12, -10)], R_BOWL, [(70, 112), (142, 222)]]),
    ('A', 572, [[(-14, 232), (85, -10), (184, 232)], [(30, 140), (140, 140)]]),
    ('S', 784, [S]),
]
SKEL = {  # centre lines as drawn (unclipped look) for the blueprint
    'T': [[(0, 12), (150, 12)], [(75, 12), (75, 200)]],
    'A': [[(4, 200), (85, 8), (166, 200)], [(30, 140), (140, 140)]],
    'R': [[(12, 200), (12, 12)], R_BOWL, [(70, 112), (134, 200)]],
    'S': [S],
}

def d_of(geom, dx):
    polys = [geom] if isinstance(geom, Polygon) else list(geom.geoms)
    out = []
    for p in polys:
        for ring in [p.exterior] + list(p.interiors):
            c = list(ring.coords)[:-1]
            out.append('M' + ' L'.join(f'{x + dx:.1f} {y:.1f}' for x, y in c) + ' Z')
    return ' '.join(out)

res = []
for ch, dx, strokes in LETTERS:
    shapes = [LineString(s).buffer(W, cap_style=2, join_style=2, mitre_limit=5) for s in strokes]
    g = unary_union(shapes).intersection(box(-60, 0, 1100, CAP))
    g = g.simplify(0.15)
    tp = g.buffer(TOOL, join_style=1).simplify(0.2)
    skel = ' '.join('M' + ' L'.join(f'{x + dx:.1f} {y:.1f}' for x, y in s) for s in SKEL[ch])
    minx, miny, maxx, maxy = g.bounds
    res.append({'ch': ch, 'outline': d_of(g, dx), 'path': d_of(tp, dx), 'skel': skel, 'x0': round(minx + dx, 1), 'x1': round(maxx + dx, 1)})
print(json.dumps(res))
