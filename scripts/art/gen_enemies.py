#!/usr/bin/env python3
"""Project Ironhearth - enemy sprites (pixel art, 1x authored, drawn 2x in game).

Sizes: normal 24x24 (2 frames -> 48x24), rare 28x28, boss 36x36.
Every creature takes a PALETTE dict, so one body can be re-themed per zone
(e.g. wolf: grey -> ash, ember, frost). Variants are written to public/assets/sprites/variants/.

Run: python3 scripts/art/gen_enemies.py [--preview]
"""
import os, sys, random
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, INK, GLOW, GLOW2, CYAN, CYAN2, OUT, humanoid, SKIN
from PIL import Image

# ---- palettes: body, dark, light, belly, eye, accent
WOLF_PAL = {
    'grey':  dict(body='#6f7787', dark='#454b5a', light='#9aa3b5', belly='#b9c0cf', eye='#ffd36b', acc='#e8e4f4'),
    'ash':   dict(body='#5a5348', dark='#383229', light='#857c6c', belly='#a39a88', eye='#ff8a3b', acc='#d6cfc0'),
    'ember': dict(body='#8a4a2c', dark='#52281a', light='#c46a3a', belly='#e2a56e', eye='#ffe36b', acc='#ffb03b'),
    'frost': dict(body='#9fb6cc', dark='#6a849e', light='#d4e4f2', belly='#f0f7ff', eye='#59e6ff', acc='#ffffff'),
}
BOAR_PAL = {
    'brown': dict(body='#7a4a2c', dark='#4a2a18', light='#a56a3e', belly='#c9936a', eye='#ffd36b', acc='#efe3b8'),
    'ash':   dict(body='#5a5348', dark='#383229', light='#857c6c', belly='#a39a88', eye='#ff8a3b', acc='#d6cfc0'),
    'sand':  dict(body='#b08a52', dark='#7a5a2e', light='#d4b078', belly='#ecd4a4', eye='#3a2418', acc='#fff2d0'),
}


def P(d):
    return {k: hx(v) for k, v in d.items()}


def wolf(frame, pal, big=False):
    s = P(pal)
    W = 28 if big else 24
    c = C(W, W)
    o = 0 if not big else 2  # offset so the larger canvas keeps proportions
    by = 1 if frame else 0
    # legs (alternate gait)
    bl = (4, 7) if not frame else (3, 8)
    fl = (14, 17) if not frame else (15, 16)
    for x in bl + fl:
        c.box(x + o, 14 + o + by, 2, 6 - by + (1 if big else 0), s['dark'])
        c.r(x + o, 19 + o, 2, 1, shade(s['dark'], 0.7))
    # tail (bushy, raised)
    c.r(1 + o, 8 + o, 3, 3, s['body']); c.r(0 + o, 6 + o, 2, 3, s['body']); c.p(0 + o, 6 + o, s['light'])
    # body
    c.box(3 + o, 8 + o + by, 14, 7, s['body'])
    c.r(4 + o, 8 + o + by, 12, 1, s['light'])
    c.r(5 + o, 14 + o + by, 9, 1, s['belly'])
    c.r(8 + o, 10 + o + by, 3, 1, s['dark']); c.r(6 + o, 11 + o + by, 3, 1, s['dark'])  # stripes
    # head + snout
    c.box(15 + o, 6 + o + by, 6, 6, s['body'])
    c.r(20 + o, 9 + o + by, 3, 3, s['light']); c.p(22 + o, 9 + o + by, INK)               # snout + nose
    c.r(20 + o, 12 + o + by, 3, 1, hx('#f2f2f2')); c.p(21 + o, 13 + o + by, hx('#f2f2f2'))  # fangs
    c.r(15 + o, 4 + o + by, 2, 3, s['dark']); c.r(18 + o, 4 + o + by, 2, 3, s['body'])        # ears
    c.p(18 + o, 8 + o + by, s['eye']); c.p(19 + o, 8 + o + by, s['eye'])
    if big:  # elite look: scars, spines, tainted glow
        for x in range(5, 15, 3): c.p(x + o, 7 + o + by, s['acc'])
        c.r(9 + o, 9 + o + by, 1, 4, s['acc'])
        c.p(17 + o, 8 + o + by, s['acc']); c.p(16 + o, 9 + o + by, s['acc'])
    return c.outline()


def boar(frame, pal):
    s = P(pal)
    c = C(24, 24)
    by = 1 if frame else 0
    for x in ((5, 8) if not frame else (4, 9)) + ((14, 17) if not frame else (15, 16)):
        c.box(x, 16 + by, 2, 4 - by, s['dark'])
    c.r(5, 19, 2, 1, hx('#2a1b12')); c.r(15, 19, 2, 1, hx('#2a1b12'))
    # body, stocky
    c.box(3, 8 + by, 15, 9, s['body'])
    c.r(4, 8 + by, 13, 1, s['light']); c.r(5, 16 + by, 11, 1, s['belly'])
    for x in range(5, 17, 2): c.p(x, 7 + by, s['dark']); c.p(x, 6 + by, s['dark'])      # bristle mane
    c.p(2, 9 + by, s['dark']); c.p(1, 10 + by, s['dark'])                                 # tail
    # head
    c.box(16, 8 + by, 6, 7, s['body'])
    c.r(20, 11 + by, 3, 4, s['light']); c.p(22, 11 + by, INK); c.p(22, 12 + by, INK)       # snout/nose
    c.p(19, 10 + by, s['eye']); c.p(20, 10 + by, s['eye'])
    c.r(16, 6 + by, 2, 3, s['dark'])                                                       # ear
    c.r(20, 15 + by, 1, 2, s['acc']); c.r(22, 14 + by, 1, 2, s['acc']); c.p(22, 13 + by, s['acc'])  # tusks
    return c.outline()


def surveyor(frame):
    """Meridian Surveyor: corporate field tech, slate coat, cyan survey lens."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[0], hx('#2a2a3a'), hx('#44556e'), hx('#2d3548'), hx('#17111f'), hair_style='short', robe=hx('#3a4a63'), belt=hx('#8d95a8'))
    c.r(8, 2 + by, 8, 3, hx('#24324a')); c.r(8, 4 + by, 9, 1, hx('#24324a')); c.r(9, 2 + by, 5, 1, hx('#4a6288'))    # cap
    c.r(13, 6 + by, 3, 2, CYAN2); c.p(14, 6 + by, CYAN)                                                           # visor lens
    # survey rod with glowing prism on the right
    c.r(19, 6 + by, 1, 16, hx('#8d95a8')); c.box(18, 3 + by, 3, 4, hx('#3a4a63')); c.p(19, 4 + by, CYAN); c.p(19, 5 + by, CYAN2)
    c.r(4, 14 + by, 3, 4, hx('#c4cadb')); c.p(5, 15 + by, CYAN)                                                   # clipboard/tablet
    return c.outline()


def slagborn(frame, hot='#ff7a2a', hot2='#ffc04a', rock='#5a4f4a'):
    """Slagborn miner: hulking stone-skinned, glowing cracks, pickaxe."""
    r, rd, rl = hx(rock), shade(hx(rock), 0.65), shade(hx(rock), 1.3)
    h1, h2 = hx(hot), hx(hot2)
    c = C(24, 24); by = -1 if frame else 0
    for x in ((6, 13) if not frame else (5, 14)):
        c.box(x, 17, 5, 4, rd); c.r(x, 20, 5, 1, hx('#2a1b12'))
    c.box(4, 8 + by, 16, 10, r); c.r(5, 8 + by, 14, 1, rl)
    c.r(2, 9 + by, 3, 7, rd); c.r(19, 9 + by, 3, 7, rd)
    c.box(2, 7 + by, 5, 4, rl); c.box(17, 7 + by, 5, 4, r)        # shoulders
    c.box(8, 2 + by, 8, 7, rd); c.r(9, 2 + by, 6, 1, r)             # head
    c.r(10, 5 + by, 2, 1, h2); c.r(13, 5 + by, 2, 1, h2)             # eyes
    for (x, y) in [(8, 11), (9, 12), (10, 13), (14, 10), (15, 11), (12, 15), (7, 15)]:
        c.p(x, y + by, h1)
    c.p(9, 11 + by, h2); c.p(15, 10 + by, h2)
    c.r(21, 4 + by, 1, 16, hx('#7d5232')); c.r(19, 3 + by, 5, 2, hx('#8d95a8')); c.p(19, 4 + by, hx('#c4cadb'))      # pick
    return c.outline()


def grimfang(frame):
    return wolf(frame, dict(body='#4a4a3a', dark='#2a2a22', light='#6f7a4a', belly='#8a9a5a', eye='#b6ff4a', acc='#84cc16'), big=True)


def varek(frame):
    """Foreman Varek: boss. 36x36 hulking slag-foreman, hard hat with lamp, glowing ledger, mallet."""
    c = C(36, 36); by = -1 if frame else 0
    rock, rd, rl = hx('#4e4640'), hx('#322c28'), hx('#7a6e66')
    h1, h2 = hx('#ff6a2a'), hx('#ffd36b')
    for x in ((9, 21) if not frame else (8, 22)):
        c.box(x, 26, 7, 7, rd); c.r(x, 32, 7, 1, hx('#2a1b12'))
    c.box(6, 12 + by, 24, 15, rock); c.r(7, 12 + by, 22, 1, rl)
    c.box(2, 11 + by, 8, 7, rl); c.box(26, 11 + by, 8, 7, rock)
    c.r(2, 17 + by, 5, 10, rd); c.r(29, 17 + by, 5, 10, rd)
    c.box(12, 3 + by, 12, 10, rd); c.r(13, 3 + by, 10, 1, rock)
    c.r(15, 8 + by, 3, 2, h2); c.r(20, 8 + by, 3, 2, h2); c.r(16, 11 + by, 4, 1, hx('#17111f'))
    # hard hat + headlamp
    c.box(11, 0 + by, 14, 5, hx('#e8b020')); c.r(10, 4 + by, 16, 1, hx('#b98810')); c.r(16, 1 + by, 4, 3, GLOW); c.p(17, 2 + by, hx('#ffffff'))
    # lava cracks
    for (x, y) in [(10, 16), (11, 17), (12, 19), (13, 21), (22, 15), (23, 17), (24, 19), (18, 22), (17, 23), (16, 21)]:
        c.p(x, y + by, h1); c.p(x + 1, y + by, h1)
    c.p(12, 18 + by, h2); c.p(23, 16 + by, h2)
    # glowing ledger (left hand) + big mallet (right)
    c.box(0, 22 + by, 7, 6, hx('#7a2a1a')); c.r(1, 23 + by, 5, 4, hx('#efe3b8')); c.r(2, 24 + by, 3, 1, hx('#7a2a1a')); c.p(3, 22 + by, h2)
    c.r(33, 8 + by, 2, 22, hx('#7d5232')); c.box(29, 3 + by, 7, 6, hx('#8d95a8')); c.r(30, 4 + by, 5, 1, hx('#c4cadb'))
    return c.outline()


def gen_all():
    strip([wolf(0, WOLF_PAL['grey']), wolf(1, WOLF_PAL['grey'])]).save('sprites', 'wolf.png')
    strip([boar(0, BOAR_PAL['brown']), boar(1, BOAR_PAL['brown'])]).save('sprites', 'boar.png')
    strip([surveyor(0), surveyor(1)]).save('sprites', 'surveyor.png')
    strip([slagborn(0), slagborn(1)]).save('sprites', 'slagborn.png')
    strip([grimfang(0), grimfang(1)]).save('sprites', 'grimfang.png')
    strip([varek(0), varek(1)]).save('sprites', 'varek.png')
    # re-theme variants for other zones (not wired to a zone yet)
    for name, pal in WOLF_PAL.items():
        if name != 'grey': strip([wolf(0, pal), wolf(1, pal)]).save('sprites/variants', f'wolf_{name}.png')
    for name, pal in BOAR_PAL.items():
        if name != 'brown': strip([boar(0, pal), boar(1, pal)]).save('sprites/variants', f'boar_{name}.png')
    strip([slagborn(0, '#59e6ff', '#d4f6ff', '#4a5266'), slagborn(1, '#59e6ff', '#d4f6ff', '#4a5266')]).save('sprites/variants', 'slagborn_crystal.png')


def preview():
    S = 4
    files = ['wolf', 'boar', 'surveyor', 'slagborn', 'grimfang', 'varek']
    paths = [os.path.join(OUT, 'sprites', f + '.png') for f in files]
    vd = os.path.join(OUT, 'sprites', 'variants')
    paths += [os.path.join(vd, f) for f in sorted(os.listdir(vd))]
    sheet = Image.new('RGBA', (1500, 520), hx('#27502f'))
    x = y = 8; rowh = 0
    for pth in paths:
        im = Image.open(pth).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
        if x + im.width > 1490: x = 8; y += rowh + 8; rowh = 0
        sheet.paste(im, (x, y), im); x += im.width + 12; rowh = max(rowh, im.height)
    sheet.save('/tmp/enemy_preview.png')


if __name__ == '__main__':
    gen_all()
    if '--preview' in sys.argv: preview()
    print('enemy art written')
