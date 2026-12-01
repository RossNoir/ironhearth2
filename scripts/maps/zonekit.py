"""zonekit: author an open zone as shapes, rasterize it to a tile grid, write src/zones/<id>.json (v0.22).

A zone script builds a Zone, paints ground with shapes (later shapes win), adds object lists, then calls save().
Coordinates are in tiles (floats are fine). The grid is one character per tile; `legend` maps each character to
{tile, color, solid, road, water, edge, tint}. The game reads the JSON through src/zone.js.
"""
import json, math, os, random

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))


def catmull(pts, step=0.25):
    """Sample a smooth curve through pts (catmull-rom), roughly every `step` tiles."""
    if len(pts) < 2:
        return list(pts)
    out = []
    P = [pts[0]] + list(pts) + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        seg = math.hypot(p2[0] - p1[0], p2[1] - p1[1])
        n = max(1, int(seg / step))
        for k in range(n):
            t = k / n; t2, t3 = t * t, t * t * t
            x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            out.append((x, y))
    out.append(pts[-1])
    return out


class Zone:
    def __init__(self, zid, cols, rows, fill, legend):
        self.id, self.cols, self.rows = zid, cols, rows
        self.legend = legend
        self.g = [[fill] * cols for _ in range(rows)]
        self.obj = {}

    # ---- painting ----
    def set(self, x, y, ch, only=None):
        if 0 <= x < self.cols and 0 <= y < self.rows and (only is None or self.g[y][x] in only):
            self.g[y][x] = ch

    def rect(self, x1, y1, x2, y2, ch, only=None):
        for y in range(max(0, int(math.floor(y1))), min(self.rows, int(math.ceil(y2)))):
            for x in range(max(0, int(math.floor(x1))), min(self.cols, int(math.ceil(x2)))):
                self.set(x, y, ch, only)

    def blob(self, cx, cy, rx, ry, ch, seed=0, wob=0.18, only=None):
        for y in range(max(0, int(cy - ry * 1.4)), min(self.rows, int(cy + ry * 1.4) + 1)):
            for x in range(max(0, int(cx - rx * 1.4)), min(self.cols, int(cx + rx * 1.4) + 1)):
                dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                a = math.atan2(dy, dx)
                k = 1 + wob * (0.6 * math.sin(a * 3 + seed) + 0.4 * math.cos(a * 5 + seed * 2))
                if dx * dx + dy * dy <= k * k:
                    self.set(x, y, ch, only)

    def path(self, pts, width, ch, smooth=True, only=None, jitter=0.0, seed=0):
        """A road/river: every tile whose centre is within width/2 of the (smoothed) line."""
        R = random.Random(seed)
        line = catmull(pts) if smooth else pts
        r = width / 2
        for i, (px, py) in enumerate(line):
            rr = r + (R.uniform(-jitter, jitter) if jitter else 0)
            for y in range(int(py - rr - 1), int(py + rr + 2)):
                for x in range(int(px - rr - 1), int(px + rr + 2)):
                    if (x + 0.5 - px) ** 2 + (y + 0.5 - py) ** 2 <= rr * rr:
                        self.set(x, y, ch, only)
        return line

    def poly(self, pts, ch, only=None):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        for y in range(max(0, int(min(ys))), min(self.rows, int(max(ys)) + 1)):
            for x in range(max(0, int(min(xs))), min(self.cols, int(max(xs)) + 1)):
                if _inside(x + 0.5, y + 0.5, pts):
                    self.set(x, y, ch, only)

    def speckle(self, x1, y1, x2, y2, ch, density, seed=0, only=None):
        R = random.Random(seed)
        for y in range(int(y1), int(y2)):
            for x in range(int(x1), int(x2)):
                if R.random() < density:
                    self.set(x, y, ch, only)

    def at(self, x, y):
        return self.g[int(y)][int(x)]

    # ---- objects ----
    def add(self, kind, item):
        self.obj.setdefault(kind, []).append(item)

    def put(self, kind, key, value):
        self.obj.setdefault(kind, {})[key] = value

    # ---- output ----
    def save(self, preview=True):
        out = {'id': self.id, 'cols': self.cols, 'rows': self.rows, 'legend': self.legend,
               'grid': [''.join(r) for r in self.g], **self.obj}
        path = os.path.join(ROOT, 'src', 'zones', self.id + '.json')
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, 'w') as f:
            json.dump(out, f, separators=(',', ':'))
        if preview:
            self.preview(os.path.join(HERE, 'previews', self.id + '.png'))
        return path

    def preview(self, path, px=4):
        from PIL import Image, ImageDraw
        im = Image.new('RGB', (self.cols * px, self.rows * px))
        d = ImageDraw.Draw(im)
        for y in range(self.rows):
            for x in range(self.cols):
                col = self.legend[self.g[y][x]].get('color', '#ff00ff')
                d.rectangle([x * px, y * px, x * px + px - 1, y * px + px - 1], fill=col)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        im.save(path)


def _inside(x, y, pts):
    c = False; j = len(pts) - 1
    for i in range(len(pts)):
        xi, yi = pts[i]; xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi:
            c = not c
        j = i
    return c
