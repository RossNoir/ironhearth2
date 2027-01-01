#!/usr/bin/env python3
"""16-bit art kit for Project Ironhearth. Read docs/art/STYLE16.md first. Needs: pip install pillow numpy

  convert   big or 64px art -> real 32px pixel art (one colour per pixel, nothing blended)
      python3 scripts/art/pixel16.py convert drawing.png out.png --height 27
      python3 scripts/art/pixel16.py convert strip.png out.png --frames 10 --height 27
      python3 scripts/art/pixel16.py convert old64sheet.png out.png --frames 10 --exact
  ground    big seamless ground picture -> 64x64 tile picture covering 4x4 tiles
      python3 scripts/art/pixel16.py ground grass_big.png public/assets/tiles/grass.png --tint 0.9,1,0.9
  check     test finished sheets against the style guide (no file given = every registered sheet)
      python3 scripts/art/pixel16.py check public/assets/sprites/vanguard.png
  preview   enlarged picture + moving GIF, to look at before calling anything done
      python3 scripts/art/pixel16.py preview public/assets/sprites/vanguard.png /tmp/look
  colours   list a sheet's colours, for register and for editing by hand
  register  tell the game a sheet is 16-bit art (and which colours the character creator may change)
      python3 scripts/art/pixel16.py register public/assets/sprites/vanguard.png --skin f9cb98,cf8656 --hair a86232,643620 --cloth 3546a8
"""
import argparse, json, os, sys
from collections import Counter
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ASSETS = os.path.join(ROOT, 'public', 'assets')
REG = os.path.join(ROOT, 'src', 'data', 'art16.json')
OUT = (24, 16, 30)          # the outline colour, on every sheet
SIZES = (32, 40, 48)        # normal, rare, boss
MAX_COLOURS = 16            # the outline counts as one
N4 = ((0, 1), (0, -1), (1, 0), (-1, 0))


def lab(c):
    c = np.asarray(c, float) / 255
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    x = c @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.9505, 1, 1.089])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def nearest(L, C):
    return np.concatenate([((p[:, None] - C[None]) ** 2).sum(2).argmin(1) for p in np.array_split(L, max(1, len(L) // 20000))])


def palette(px, k, seed=3):
    """k colours that suit this art; each is a real colour from it, not a mix"""
    r = np.random.default_rng(seed)
    s = px if len(px) <= 12000 else px[r.choice(len(px), 12000, replace=False)]
    L = lab(s); C = [L[r.integers(len(L))]]
    for _ in range(k - 1):
        d = np.min([((L - c) ** 2).sum(1) for c in C], 0)
        if d.sum() <= 0: break
        C.append(L[r.choice(len(L), p=d / d.sum())])
    C = np.array(C)
    for _ in range(30):
        a = nearest(L, C)
        C = np.array([L[a == i].mean(0) if (a == i).any() else C[i] for i in range(len(C))])
    a = nearest(L, C)
    return np.array([np.median(s[a == i], 0) for i in range(len(C)) if (a == i).any()])


def cut_background(a):
    """flat background -> transparent (only if the picture has no transparency yet)"""
    if (a[..., 3] < 128).mean() > .02: return a
    h, w = a.shape[:2]; bg = np.median(np.concatenate([a[0, :, :3], a[-1, :, :3], a[:, 0, :3], a[:, -1, :3]]), 0)
    d = np.sqrt(((lab(a[..., :3]) - lab(bg)) ** 2).sum(-1))
    if bg.max() - bg.min() > 150:       # a loud background (magenta): cut it everywhere, gaps between arm and body included, then its blurred rim
        seen = d < 30
        for _ in range(max(2, min(h, w) // 200)): seen = seen | (edge_of(seen) & (d < 75))
    else:
        near = d < 14; seen = np.zeros((h, w), bool); st = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
        while st:
            y, x = st.pop()
            if y < 0 or x < 0 or y >= h or x >= w or seen[y, x] or not near[y, x]: continue
            seen[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    a = a.copy(); a[seen, 3] = 0
    return a


def place(f, size, height, scale):
    """sampling window (left, top, step) that puts the figure's feet on the second-last row, centred"""
    ys, xs = np.where(f[..., 3] > 127)
    if not len(ys): return 0, 0, f.shape[0] / size
    step = scale or (ys.max() + 1 - ys.min()) / height
    low = xs[ys >= ys.max() - (ys.max() - ys.min()) * .25]      # centre on the feet, so weapons don't push the body aside
    return (low.min() + low.max() + 1) / 2 - step * size / 2, ys.max() + 1 - step * (size - 1), step


def convert(a, frames, size, height, colours, exact, sat, con, light):
    a = cut_background(a); H, W = a.shape[:2]; fw = W // frames
    op = a[..., 3] > 127; rgb = a[..., :3].astype(float); px = rgb[op]
    if not len(px): sys.exit('nothing but background in this picture')
    g = px.mean(1, keepdims=True); px = np.clip((g + (px - g) * sat - 105) * con + 116 + light, 0, 255)
    pal = np.rint(palette(px, colours - 1)); PL = lab(pal); idx = np.full((H, W), -1); idx[op] = nearest(lab(px), PL)
    out = np.zeros((size, size * frames, 4), np.uint8); scale = None; mid = np.median(PL[:, 0])
    for n in range(frames):
        F = idx[:, n * fw:(n + 1) * fw]
        if exact: x0, y0, step = 0, 0, H / size
        else:
            x0, y0, step = place(a[:, n * fw:(n + 1) * fw], size, height, scale); scale = scale or step    # frame 0 sets the scale for all
        o = np.full((size, size), -1)
        def block(x, y, grow=0.0):
            t, b = int(round(y0 + (y - grow) * step)), int(round(y0 + (y + 1 + grow) * step)); l, r = int(round(x0 + (x - grow) * step)), int(round(x0 + (x + 1 + grow) * step))
            return F[max(0, t):max(0, b), max(0, l):max(0, r)].ravel(), max(1, (b - t) * (r - l))
        for y in range(size):
            for x in range(size):
                b, area = block(x, y); s = b[b >= 0]
                if len(s) < area * .5 or not len(s): continue
                c = Counter(s.tolist()).most_common(); t = [i for i, k in c if k >= c[0][1] * .999]
                if len(t) > 1:      # a tie: keep the colour of the bigger shape around it
                    nb = Counter(block(x, y, .5)[0].tolist()); t.sort(key=lambda i: -(nb[i] + abs(PL[i][0] - mid) * .05))
                o[y, x] = t[0]
        for _ in range(3):          # single stray pixels join the most similar neighbour, unless they really stand out
            q = o.copy()
            for y in range(size):
                for x in range(size):
                    i = o[y, x]
                    if i < 0: continue
                    nb = [o[y + dy, x + dx] for dy, dx in N4 if 0 <= y + dy < size and 0 <= x + dx < size]; nb = [j for j in nb if j >= 0]
                    if i in nb or not nb: continue
                    j = min(set(nb), key=lambda j: ((PL[i] - PL[j]) ** 2).sum() - nb.count(j) * 60)
                    if ((PL[i] - PL[j]) ** 2).sum() ** .5 < 26: q[y, x] = j
            o = q
        m = o >= 0; fr = np.zeros((size, size, 4), np.uint8); fr[m, :3] = pal[o[m]]; fr[m, 3] = 255
        out[:, n * size:(n + 1) * size] = outline(fr)
    return Image.fromarray(out)


def ground(im, colours, tint, flat):
    """big seamless ground picture -> 64x64 (4x4 tiles). flat < 1 calms the contrast; tint multiplies r,g,b"""
    im = im.convert('RGB').resize((64, 64), Image.BOX); a = np.array(im).astype(float); m = a.mean((0, 1)); a = ((m + (a - m) * flat) * tint).clip(0, 255)
    px = a.reshape(-1, 3); pal = np.rint(palette(px, colours)); return Image.fromarray(pal[nearest(lab(px), lab(pal))].reshape(64, 64, 3).astype(np.uint8))


def edge_of(m):
    e = np.zeros_like(m); e[1:] |= m[:-1]; e[:-1] |= m[1:]; e[:, 1:] |= m[:, :-1]; e[:, :-1] |= m[:, 1:]
    return e & ~m


def outline(fr):
    m = fr[..., 3] > 0; fr = fr.copy(); fr[edge_of(m)] = OUT + (255,)
    return fr


def frames_of(a): return max(1, round(a.shape[1] / a.shape[0]))


def check(path, reg):
    a = np.array(Image.open(path).convert('RGBA')); H, W = a.shape[:2]; n = frames_of(a); bad, warn = [], []
    if H not in SIZES: bad.append(f'frames are {H}px tall; use 32 (normal), 40 (rare) or 48 (boss)')
    if W != n * H: return [f'{W}x{H} is not a row of square frames'], warn
    if ((a[..., 3] > 0) & (a[..., 3] < 255)).any(): bad.append('half-transparent pixels (soft edges)')
    m = a[..., 3] > 0; cols = Counter(map(tuple, a[m][:, :3].tolist()))
    cl = []         # "twins" (colours within 3 of each other, kept apart only so the game can recolour hair or skin) count once
    for c in cols:
        if not any(max(abs(c[i] - q[i]) for i in range(3)) <= 3 for q in cl): cl.append(c)
    if len(cl) > MAX_COLOURS: bad.append(f'{len(cl)} colours; the limit is {MAX_COLOURS} with the outline')
    L = lab(np.array(cl)); D = np.sqrt(((L[:, None] - L[None]) ** 2).sum(2)); D[np.arange(len(cl)), np.arange(len(cl))] = 99
    if len(cl) > 1 and D.min() < 3.5: i, j = np.unravel_index(D.argmin(), D.shape); warn.append('nearly identical colours #%02x%02x%02x and #%02x%02x%02x: merge them' % (cl[i] + cl[j]))
    hero = n == 10; dark = a[..., :3].astype(int).sum(2) < 130; edge = bare = lone = 0; F = []
    for i in range(n):
        f = a[:, i * H:(i + 1) * H]; fm = f[..., 3] > 0; F.append(f)
        if not fm.any(): bad.append(f'frame {i} is empty'); continue
        rim = edge_of(~fm); edge += rim.sum(); bare += (rim & ~dark[:, i * H:(i + 1) * H]).sum()
        key = f[..., 0].astype(int) << 16 | f[..., 1].astype(int) << 8 | f[..., 2]; key[~fm] = -1; p = np.pad(key, 1, constant_values=-2)
        lone += (fm & (p[1:-1, 2:] != key) & (p[1:-1, :-2] != key) & (p[2:, 1:-1] != key) & (p[:-2, 1:-1] != key)).sum()
        low = np.where(fm.any(1))[0].max()
        if i < 8 and low < H - 3: warn.append(f'frame {i} floats {H - 1 - low}px above the ground')
    if edge and bare / edge > .06: bad.append(f'{bare / edge:.0%} of the outside edge has no dark outline')
    if lone / m.sum() > .16: bad.append(f'{lone / m.sum():.0%} of pixels are single specks (smear); aim for solid shapes')
    if hero or n == 6:
        same = lambda i, j: (F[i] == F[j]).all()
        if same(0, 1): bad.append('idle frames 0 and 1 are the same picture')
        if same(3, 5): bad.append('walk frames 3 and 5 are the same picture: the other leg should be passing')
        if same(2, 4): bad.append('walk frames 2 and 4 are the same picture: the other leg should lead')
        elif hero and not reg.get('robe'):
            def lead(f):    # light (near) leg in front = above 0, dark (far) leg in front = below 0
                b = f[H - 7:H - 1]; k = (b[..., 3] > 0) & (b[..., :3].astype(int).sum(2) > 130); xs = np.where(k)[1]
                if len(xs) < 6: return 0
                mid = (xs.min() + xs.max()) / 2; lum = lab(b[..., :3])[..., 0]; X = np.arange(b.shape[1])[None].repeat(len(b), 0)
                fr, bk = lum[k & (X > mid)], lum[k & (X < mid)]
                return fr.mean() - bk.mean() if len(fr) and len(bk) else 0
            p, q = lead(F[2]), lead(F[4])
            if p * q >= 0 or min(abs(p), abs(q)) < 3: bad.append(f'walk: the same leg seems to lead in frames 2 and 4 (near leg light, far leg darker; front minus back {p:+.0f} / {q:+.0f})')
    return bad, warn


def load_reg():
    return json.load(open(REG)) if os.path.exists(REG) else {}


def rel(p): return os.path.relpath(os.path.abspath(p), ASSETS).replace(os.sep, '/')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sp = ap.add_subparsers(dest='cmd', required=True)
    c = sp.add_parser('convert'); c.add_argument('src'); c.add_argument('out'); c.add_argument('--frames', type=int, default=1)
    c.add_argument('--size', type=int, default=32, choices=SIZES); c.add_argument('--height', type=int, default=27, help='how tall the figure is in frame 0, without outline')
    c.add_argument('--colours', type=int, default=15); c.add_argument('--exact', action='store_true', help='sheet already lined up on a grid (64px sheets): keep every position')
    c.add_argument('--sat', type=float, default=1.25); c.add_argument('--contrast', type=float, default=1.18); c.add_argument('--light', type=float, default=0)
    t = sp.add_parser('ground'); t.add_argument('src'); t.add_argument('out'); t.add_argument('--colours', type=int, default=12); t.add_argument('--tint', default='1,1,1'); t.add_argument('--flat', type=float, default=.85)
    k = sp.add_parser('check'); k.add_argument('files', nargs='*')
    v = sp.add_parser('preview'); v.add_argument('src'); v.add_argument('out')
    p = sp.add_parser('colours'); p.add_argument('src')
    r = sp.add_parser('register'); r.add_argument('src'); r.add_argument('--robe', action='store_true', help='legs hidden by a robe: skip the leg test')
    for g in ('skin', 'hair', 'cloth'): r.add_argument('--' + g, default='', help='hex colours, main one first')
    o = ap.parse_args(); reg = load_reg()
    if o.cmd == 'convert':
        convert(np.array(Image.open(o.src).convert('RGBA')), o.frames, o.size, o.height, o.colours, o.exact, o.sat, o.contrast, o.light).save(o.out); print('wrote', o.out)
    elif o.cmd == 'ground':
        ground(Image.open(o.src), o.colours, [float(x) for x in o.tint.split(',')], o.flat).save(o.out); print('wrote', o.out)
    elif o.cmd == 'colours':
        a = np.array(Image.open(o.src).convert('RGBA'))
        for col, k in Counter(map(tuple, a[a[..., 3] > 0][:, :3].tolist())).most_common(): print('%02x%02x%02x' % col, k)
    elif o.cmd == 'preview':
        im = Image.open(o.src).convert('RGBA'); h = im.height; n = max(1, round(im.width / h)); z = 8
        big = Image.new('RGBA', (min(n, 5) * h * z, -(-n // 5) * h * z), (84, 112, 60, 255)); fs = []
        for i in range(n):
            f = im.crop((i * h, 0, (i + 1) * h, h)).resize((h * z, h * z), 0); big.alpha_composite(f, (i % 5 * h * z, i // 5 * h * z))
            g = Image.new('RGBA', f.size, (84, 112, 60, 255)); g.alpha_composite(f); fs.append(g.convert('RGB'))
        big.save(o.out + '.png'); seq = [(0, 400), (1, 400)] * 2 + [(i, 150) for i in (2, 3, 4, 5)] * 3 + [(6, 260), (7, 320), (8, 300), (9, 450)] if n == 10 else [(i, 300) for i in range(n)]
        fs[seq[0][0]].save(o.out + '.gif', save_all=True, append_images=[fs[i] for i, _ in seq[1:]], duration=[d for _, d in seq], loop=0); print('wrote', o.out + '.png and .gif')
    elif o.cmd == 'register':
        name = rel(o.src)
        if name.startswith('..'): sys.exit('the sheet must be inside public/assets')
        e = {g: ['#' + x.strip().lstrip('#').lower() for x in getattr(o, g).split(',') if x.strip()] for g in ('skin', 'hair', 'cloth')}; e = {g: x for g, x in e.items() if x}
        if o.robe: e['robe'] = True
        reg[name] = e; json.dump(dict(sorted(reg.items())), open(REG, 'w', newline='\n'), indent=1); print('registered', name)
    else:
        files = o.files or [os.path.join(ASSETS, f) for f in reg]; fail = 0
        for f in files:
            bad, warn = check(f, reg.get(rel(f), {})); fail += bool(bad); print(('FAIL ' if bad else 'OK   ') + rel(f))
            for b in bad: print('   -', b)
            for w in warn: print('   ~', w)
            if rel(f) not in reg: print('   ~ not registered yet: the game would draw it as old art')
        sys.exit(1 if fail else 0)


if __name__ == '__main__': main()
