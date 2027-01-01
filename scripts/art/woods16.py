#!/usr/bin/env python3
"""Whispering Woods creatures and NPCs in the 16-bit style (docs/art/STYLE16.md).

Takes the first frame of each sheet in scripts/art/woods16_base/ (made with `pixel16.py convert --exact` from the 64px art),
places the eyes by hand, and builds the other frames in code.
  creatures: 6 frames, 0-1 idle (breathing), 2-5 walk (contact, passing, other contact, other passing)
  NPCs:      2 frames, idle only (they never walk)
Run: python3 scripts/art/woods16.py   (then pixel16.py check)
"""
import json, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'public', 'assets'); BASE = os.path.join(HERE, 'woods16_base')
K = '18101e'
X = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def load(name):
    """{(x, y): colour} of frame 0 without its outline"""
    im = Image.open(os.path.join(BASE, name + '.png')).convert('RGBA'); s = im.height
    return s, {(x, y): '%02x%02x%02x' % im.getpixel((x, y))[:3] for y in range(s) for x in range(s) if im.getpixel((x, y))[3] and im.getpixel((x, y))[:3] != X(K)[:3]}


def seg(px, a, b, w, cols):
    """a limb from a to b, w pixels wide: light on the left edge, darker on the right"""
    n = max(abs(b[1] - a[1]), abs(b[0] - a[0]), 1)
    for i in range(n + 1):
        x = round(a[0] + (b[0] - a[0]) * i / n); y = round(a[1] + (b[1] - a[1]) * i / n)
        for k in range(w): px[(x + k, y)] = cols[min(k, len(cols) - 1)]


def finish(px, s, eyes=()):
    f = Image.new('RGBA', (s, s)); px = {p: c for p, c in px.items() if 0 <= p[0] < s and 0 <= p[1] < s}
    for (x, y), c in px.items():
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in px and 0 <= q[0] < s and 0 <= q[1] < s: f.putpixel(q, X(K))
    for p, c in px.items(): f.putpixel(p, X(c))
    return f


def face(px, rows, x0, y0, col):
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c != '.': px[(x0 + i, y0 + j)] = col[c]


def shift(px, dy, upto):          # move everything above a row (breathing, or the lift of a passing step)
    low = {p: c for p, c in px.items() if p[1] >= upto}
    return {**low, **{(x, y + dy): c for (x, y), c in px.items() if y < upto}} if dy > 0 else {**{p: c for p, c in px.items()}, **{(x, y + dy): c for (x, y), c in px.items() if y < upto}}


# four-legged: hips (x, y) near-hind, far-hind, near-front, far-front; ground = last row of the paw
FOUR = {
    'wolf': dict(cut=25, ground=30, w=2, hips=[(9, 23), (12, 23), (19, 23), (23, 23)], near=('8ca3ba', '7285a4'), far=('4f587d', '414269'), paw=('e6efe5', 'cdd2d0'), fpaw=('9898a4', '79778c'), reach=4,
                 face=(24, 13, ['dd', 'Ek', '..'], dict(d='414269', E='f6bc40', k=K)), dots={(29, 16): K, (29, 17): '414269'}),
    'boar': dict(cut=25, ground=30, w=2, hips=[(7, 23), (10, 23), (18, 23), (21, 23)], near=('a8623b', '824a33'), far=('452827', '331e27'), paw=('59342c', '5c504f'), fpaw=('331e27', '331e27'), reach=3,
                 face=(23, 18, ['kE', '..'], dict(k=K, E='f9e6b3')), dots={}),
    'grimfang': dict(cut=35, ground=45, w=3, hips=[(12, 32), (18, 32), (28, 32), (34, 32)], near=('696f7d', '585c6c', '585c6c'), far=('373749', '282639', '282639'), paw=('a2abad', '7f868e', '7f868e'), fpaw=('47485b', '47485b', '373749'), reach=6,
                     face=None, dots={(28, 37): '85d97b', (28, 38): '85d97b'}),
}
# (near-hind, far-hind, near-front, far-front): how far each paw is from its hip, and whether it is in the air
STAND = [(0, 0), (1, 0), (0, 0), (1, 0)]
GAIT = [[(-1, 0), (1, 0), (1, 0), (-1, 0)], [(.3, 2), (0, 0), (0, 0), (.3, 2)], [(1, 0), (-1, 0), (-1, 0), (1, 0)], [(0, 0), (.3, 2), (.3, 2), (0, 0)]]


def beast(name):
    s, px = load(name); o = FOUR[name]; body = {p: c for p, c in px.items() if p[1] < o['cut']}
    if o['face']: face(body, o['face'][2], o['face'][0], o['face'][1], o['face'][3])
    w, g = o['w'], o['ground']; fr = []

    def pose(steps, dy, walking):
        q = {}
        for leg in (1, 3, 0, 2):    # far legs first, near legs over them
            hx, hy = o['hips'][leg]; f, air = steps[leg]; near = leg in (0, 2); hind = leg < 2
            fx = round(hx + f * (o['reach'] if walking else 1)); fy = g - (air if s == 32 else air * 2); ky = (hy + fy) // 2
            kx = round((hx + fx) / 2) + ((-1 if hind else 1) if not air else (1 if hind else 2)) * (1 if walking or hind else 0)
            c, p = (o['near'], o['paw']) if near else (o['far'], o['fpaw'])
            seg(q, (hx, hy + dy), (kx, ky), w + (1 if near and hind else 0), c); seg(q, (kx, ky), (fx, fy - 1), w, p); seg(q, (fx, fy), (fx, fy), w + 1, p)
            if near and name == 'grimfang' and not hind: q[(kx + 1, ky)] = '85d97b'; q[(kx + 1, ky + 1)] = '85d97b'
        q.update({(x, y + dy): c for (x, y), c in body.items()})
        for p, c in o['dots'].items():
            if p[1] < o['cut']: q[(p[0], p[1] + dy)] = c
        return finish(q, s)
    fr = [pose(STAND, 0, False), pose(STAND, 1, False)] + [pose(st, -1 if i % 2 else 0, True) for i, st in enumerate(GAIT)]
    return fr


# two-legged: cut = first row of the walking legs; near leg light, far leg dark
TWO = {
    'slagborn': dict(cut=22, hips=(8, 13), near=('5b5554', '464348', '464348'), far=('35313c', '272333', '272333'), boot=('5b423d', '725f50'), fboot=('443237', '443237'), reach=5, face=(14, 7, ['EE.e', 'Yr.Y'], dict(E='e97f33', e='b26c43', Y='ffc92a', r='5b423d'))),
    'surveyor': dict(cut=23, hips=(9, 13), near=('546e87', '43536d', '43536d'), far=('2e3752', '242237', '242237'), boot=('5b4e4a', '8b7863'), fboot=('412e35', '412e35'), reach=5, face=(11, 7, ['SSsSs', 'SskSk', '.SssS'], dict(s='ffcd90', S='e79661', k=K))),
}


def person(name):
    s, px = load(name); o = TWO[name]; face(px, o['face'][2], o['face'][0], o['face'][1], o['face'][3])
    body = {p: c for p, c in px.items() if p[1] < o['cut'] and (name != 'slagborn' or p[1] < 20 or p[0] > 5)}
    fr = [finish(px, s), finish(shift(px, 1, o['cut']), s)]; g = 30
    for i, (n, f) in enumerate([((1, 0), (-1, 0)), ((0, 0), (.2, 2)), ((-1, 0), (1, 0)), ((.2, 2), (0, 0))]):
        dy = -1 if i % 2 else 0; q = {}
        for (st, air), hx, c, b in ((f, o['hips'][1], o['far'], o['fboot']), (n, o['hips'][0], o['near'], o['boot'])):
            mid = sum(o['hips']) // 2; hx = round((hx + mid) / 2); fx = round(mid + st * o['reach']); fy = g - air; ky = (o['cut'] + fy) // 2; kx = round((hx + fx) / 2) + 1
            seg(q, (hx - 1, o['cut'] - 2), (kx, ky), 4, c); seg(q, (kx, ky), (fx, fy - 3), 3, c); seg(q, (fx, fy - 2), (fx, fy - 1), 3, b); seg(q, (fx, fy), (fx, fy), 4, b)
        q.update({(x, y + dy): c for (x, y), c in body.items()}); fr.append(finish(q, s))
    return fr


S, D = 'f9cb98', 'cf8656'
NPC = {
    'tessa': (16, 8, ['.ssss', 'sksks', 'sksks', 'DsssD'], dict(s=S, k=K, D=D, d=D)),
    'ilse': (16, 6, ['Dss.', 'sksk', 'sssD', '.DD.'], dict(s=S, k=K, D=D)),
    'hollis': (16, 7, ['sksk', 'DsDs'], dict(s=S, k=K, D=D)),
}


def npc(name):
    s, px = load(name); x, y, rows, col = NPC[name]; face(px, rows, x, y, col)
    for p, c in list(px.items()):       # the converter's own face colours join the two skin shades
        if c in ('ffecab', 'ffeaad', 'ffce9b', 'ffb27f', 'f29e64') and y - 1 <= p[1] <= y + 4 and p[0] >= 16: px[p] = S
    return [finish(px, s), finish(shift(px, 1, 22), s)]


def recolour(frames, table):
    out = []
    for f in frames:
        f = f.copy()
        for y in range(f.height):
            for x in range(f.width):
                p = f.getpixel((x, y)); c = '%02x%02x%02x' % p[:3]
                if p[3] and c in table: f.putpixel((x, y), X(table[c]))
        out.append(f)
    return out


# Fallow-touched: sickly dark hide, green light in the eyes and veins. Bramble: ash-grey hide, thorn-green ridge
FALLOW = {'8ca3ba': '5f6b62', '8094b0': '56625a', '7285a4': '4a554f', '607197': '3f4946', '4f587d': '323a3b', '414269': '262c30', 'e6efe5': '9aa890', 'cdd2d0': '838f7e', 'afb8bf': '77836f', 'fffad1': 'a6d85a', 'dfcaac': '7fa84a', 'b1a8a2': '6a7566', '9898a4': '565f58', '79778c': '3f4946', 'f6bc40': 'c8ff6a'}
BRAMBLE = {'a8623b': '6f6a62', 'c37745': '8b857a', '824a33': '58534e', '59342c': '4c6a34', '6e3f30': '4a4642', '331e27': '23202a', '452827': '35402a', '975738': '645f58', '7d5641': '7d9a44', 'bea783': 'd8ceb0', '5c504f': '454047'}


def limit(frames, most=16):          # too many colours: fold the rarest into its nearest neighbour
    while True:
        n = {}
        for f in frames:
            for k, c in f.getcolors(): n[c] = n.get(c, 0) + (k if c[3] else 0)
        n = {c: k for c, k in n.items() if c[3]}
        if len(n) <= most: return frames
        keep = {X(K), X(S), X(D)}; a = min((c for c in n if c not in keep), key=lambda c: n[c])
        b = min((c for c in n if c != a and c != X(K)), key=lambda c: sum((c[i] - a[i]) ** 2 for i in range(3)))
        frames = recolour(frames, {'%02x%02x%02x' % a[:3]: '%02x%02x%02x' % b[:3]})


def strip(frames, path):
    frames = limit(frames)
    s = frames[0].height; im = Image.new('RGBA', (s * len(frames), s))
    for i, f in enumerate(frames): im.paste(f, (i * s, 0))
    im.save(os.path.join(OUT, path)); return path


if __name__ == '__main__':
    made = []; wolf, boar = beast('wolf'), beast('boar')
    made += [strip(wolf, 'sprites/wolf.png'), strip(boar, 'sprites/boar.png'), strip(beast('grimfang'), 'sprites/grimfang.png')]
    made += [strip(recolour(wolf, FALLOW), 'sprites/variants/wolf_fallow.png'), strip(recolour(boar, BRAMBLE), 'sprites/variants/boar_ash.png')]
    made += [strip(person(n), f'sprites/{n}.png') for n in TWO] + [strip(npc(n), f'npcs/{n}.png') for n in NPC]
    reg = os.path.join(ROOT, 'src', 'data', 'art16.json'); r = json.load(open(reg))
    for m in made: r.setdefault(m, {})
    json.dump(dict(sorted(r.items())), open(reg, 'w', newline='\n'), indent=1); print('wrote', ', '.join(made))
