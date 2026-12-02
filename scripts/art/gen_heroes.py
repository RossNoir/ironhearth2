#!/usr/bin/env python3
"""Project Ironhearth - hero animation sheets (v0.23.4): the five classes on all five races, 10 frames each.
Frames (24x24, drawn 2x in game):  0-1 idle (breathing)  2-5 walk (contact, passing, contact, passing)
                                   6-7 attack (wind-up, strike)  8-9 cast (raise, glow)
Same look and colours as the old 2-3 frame sheets (gen_gatewall.hero / gen_classes.ranger, con / gen_races): only the
poses are new. Colours stick to the base colours and shade steps src/recolor.js knows, so the customizer still works.
Writes sprites/<class>.png and sprites/<class>_<race>.png (the Con: con_thief*.png).
Run: python3 scripts/art/gen_heroes.py [--preview]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, INK, GLOW, SKIN, CYAN, CYAN2, OUT, FF_EYE, RACE_HAIR
from PIL import Image

RACES = ['human', 'dwarf', 'elf', 'hajat', 'firstforged']
CLASSES = ['vanguard', 'arcanist', 'mender', 'ranger', 'con']
FILE = {'con': 'con_thief'}

# pose: body lift (by), legs, far arm (aL), near arm (aR), phase name
POSES = [
    dict(n='idle0', by=0, legs='stand', aL='down', aR='down'),
    dict(n='idle1', by=-1, legs='stand', aL='down', aR='down'),
    dict(n='walk0', by=0, legs='contactA', aL='swingF', aR='swingB'),
    dict(n='walk1', by=-1, legs='passA', aL='down', aR='down'),
    dict(n='walk2', by=0, legs='contactB', aL='swingB', aR='swingF'),
    dict(n='walk3', by=-1, legs='passB', aL='down', aR='down'),
    dict(n='atk0', by=0, legs='brace', aL='raise', aR='back'),
    dict(n='atk1', by=1, legs='lunge', aL='down', aR='fwd'),
    dict(n='cast0', by=0, legs='stand', aL='raise', aR='up'),
    dict(n='cast1', by=-1, legs='stand', aL='raise', aR='up'),
]


# ------------------------------------------------------------------ body
class Body:
    """Draws the body for one pose and remembers where the hands are, so the class code can hang its gear on them."""

    def __init__(s, c, race, pose, skin, hair, torso, legs, boots, hair_style='short', robe=None, belt=None, cape=None, tabard=None):
        s.c, s.race, s.pose = c, race, pose
        s.skin, s.hair = skin, hair if hair is not None else (RACE_HAIR if race != 'human' else None)
        s.torso, s.legs, s.boots = torso, legs, boots
        s.hair_style, s.robe, s.belt, s.cape, s.tabard = hair_style, robe, belt, cape, tabard
        s.dw = race == 'dwarf'
        s.by = pose['by'] + {'dwarf': 2, 'elf': -1}.get(race, 0)
        s.th = 6 if s.dw else 7                       # torso height
        s.hL = s.hR = None

    # the class code asks for these offsets to move gear with the hands
    def dR(s): return (s.hR[0] - s.restR[0], s.hR[1] - s.restR[1])
    def dL(s): return (s.hL[0] - s.restL[0], s.hL[1] - s.restL[1])

    def draw(s):
        c, by, skin, r = s.c, s.by, s.skin, s.race
        if r == 'hajat':   # tail, behind everything (sways with the step)
            sw = {'contactA': 1, 'contactB': -1}.get(s.pose['legs'], 0)
            c.r(4, 16 + by, 4, 2, shade(skin, 0.9)); c.r(2, 17 + by + max(0, sw), 3, 2, shade(skin, 0.85)); c.p(1, 18 + by + sw, shade(skin, 0.75)); c.r(5, 16 + by, 3, 1, skin)
        if s.cape:
            sw = 1 if s.pose['legs'] in ('contactA', 'contactB', 'lunge') else 0
            c.box(7 - sw, 11 + by, 10, 10 - max(0, by), s.cape)
        s.draw_far_arm()
        s.draw_legs()
        s.draw_torso()
        s.draw_near_arm()
        s.draw_head()
        return s

    def draw_legs(s):
        c, by, legs, boots, pose = s.c, s.by, s.legs, s.boots, s.pose['legs']
        top = 11 + by + s.th                          # legs start right under the torso, feet always on row 21
        if s.robe:
            rt = 14 + by if not s.dw else 18
            c.box(7, rt, 10, 21 - rt + 1, s.robe)
            c.r(7, 20, 10, 1, shade(s.robe, 0.65))
            if pose in ('contactA', 'contactB', 'brace'):
                c.r(8, 21, 2, 1, boots); c.r(14, 21, 2, 1, boots)
                if pose == 'contactA': c.p(8, 21, shade(s.robe, 0.65))      # back heel up under the hem
                if pose == 'contactB': c.p(15, 21, shade(s.robe, 0.65))
            elif pose == 'lunge':
                c.r(7, 21, 2, 1, boots); c.r(15, 21, 2, 1, boots); c.p(17, 20, shade(s.robe, 0.65))
            elif pose == 'passA': c.r(13, 21, 2, 1, boots)
            elif pose == 'passB': c.r(9, 21, 2, 1, boots)
            else: c.r(9, 21, 2, 1, boots); c.r(13, 21, 2, 1, boots)
            return
        lx, rx = {'contactA': (7, 14), 'contactB': (7, 14), 'brace': (7, 14), 'lunge': (6, 15)}.get(pose, (8, 13))
        upL = pose in ('contactA', 'passA')           # which foot is off the ground
        upR = pose in ('contactB', 'passB')
        for x, up in ((lx, upL), (rx, upR)):
            bot = 20 if up else 21
            c.box(x, top, 3, bot - top + 1, legs)
            c.r(x, bot, 3, 1, boots)

    def draw_torso(s):
        c, by, t = s.c, s.by, s.torso
        if s.dw:
            c.box(7, 11 + by, 10, 6, t)
            if s.tabard: c.r(10, 11 + by, 4, 6, s.tabard); c.r(10, 11 + by, 4, 1, shade(s.tabard, 1.25)); c.r(13, 11 + by, 1, 6, shade(s.tabard, 0.8))
            if s.belt: c.r(7, 15 + by, 10, 1, s.belt); c.p(12, 15 + by, GLOW)
        else:
            c.box(8, 11 + by, 8, 7, t)
            if s.tabard: c.r(10, 11 + by, 4, 7, s.tabard); c.r(10, 11 + by, 4, 1, shade(s.tabard, 1.25)); c.r(13, 11 + by, 1, 7, shade(s.tabard, 0.8))
            if s.belt: c.r(8, 16 + by, 8, 1, s.belt); c.p(12, 16 + by, GLOW)

    def _arm_geo(s):
        return (5, 17, 4) if s.dw else (6, 16, 5)     # far shoulder x, near shoulder x, arm length

    def draw_far_arm(s):
        c, by = s.c, s.by
        fx, nx, L = s._arm_geo(); top = 12 + by
        s.restL = (fx, 12 + (s.pose['by'] * 0) + by - s.pose['by'] + s.pose['by'] + L)   # rest hand: arm down at this body height
        s.restL = (fx, top + L)
        mode = s.pose['aL']; col = shade(s.torso, 0.9)
        if mode == 'raise':
            c.box(fx + 1, top - 2, 2, L, col); s.hL = (fx + 1, top - 2 + L)
        else:
            ox = {'swingF': 1, 'swingB': -1}.get(mode, 0)
            c.box(fx + ox, top, 2, L, col); s.hL = (fx + ox, top + L)
        c.p(*s.hL, s.skin)

    def draw_near_arm(s):
        c, by = s.c, s.by
        fx, nx, L = s._arm_geo(); top = 12 + by
        s.restR = (nx + 1, top + L)
        mode = s.pose['aR']; col = shade(s.torso, 0.78)
        if mode in ('down', 'swingF', 'swingB'):
            ox = {'swingF': 1, 'swingB': -1}.get(mode, 0)
            c.box(nx + ox, top, 2, L, col); s.hR = (nx + 1 + ox, top + L)
        elif mode == 'fwd':                            # arm out level in front
            c.box(nx, top, 4, 2, col); s.hR = (nx + 4, top)
        elif mode == 'up':                             # arm straight up beside the head
            c.box(nx, top - 5, 2, 6, col); s.hR = (nx + 1, top - 6)
        elif mode == 'back':                           # cocked back over the shoulder
            c.box(nx - 1, top - 3, 2, 4, col); s.hR = (nx - 1, top - 4)
        elif mode == 'draw':                           # bow string pulled to the cheek
            c.box(nx - 2, top - 1, 4, 2, col); s.hR = (nx - 2, top - 1)
        c.p(*s.hR, s.skin)

    def draw_head(s):
        c, by, skin, hair, r = s.c, s.by, s.skin, s.hair, s.race
        c.r(8, 3 + by, 8, 8, skin)
        c.r(8, 3 + by, 1, 1, (0, 0, 0, 0)); c.r(15, 3 + by, 1, 1, (0, 0, 0, 0))
        c.r(9, 10 + by, 6, 1, shade(skin, 0.82))
        if r == 'firstforged':
            c.r(8, 3 + by, 8, 1, shade(skin, 1.2)); c.r(8, 8 + by, 8, 1, shade(skin, 0.75))
            c.p(9, 4 + by, shade(skin, 1.3)); c.p(14, 4 + by, shade(skin, 1.3)); c.p(9, 9 + by, shade(skin, 1.3))
            c.r(11, 9 + by, 4, 1, shade(skin, 0.6))
            c.p(12, 7 + by, FF_EYE); c.p(14, 7 + by, FF_EYE)
            return
        if r == 'hajat':
            for (x, y) in [(9, 5), (11, 4), (10, 8), (13, 5), (9, 9)]: c.p(x, y + by, shade(skin, 0.85))
            c.p(12, 7 + by, hx('#e8c040')); c.p(14, 7 + by, hx('#e8c040'))
            c.r(9, 2 + by, 6, 1, hair); c.p(10, 1 + by, hair); c.p(12, 1 + by, hair); c.p(14, 1 + by, shade(hair, 1.2))
            c.r(8, 3 + by, 1, 4, hair); c.p(8, 7 + by, shade(hair, 0.8))
            return
        c.p(12, 7 + by, INK); c.p(14, 7 + by, INK)
        c.p(12, 6 + by, shade(skin, 1.1)); c.p(13, 9 + by, shade(skin, 0.7))
        hs = s.hair_style
        if hs == 'short':
            c.r(8, 2 + by, 8, 3, hair); c.r(8, 5 + by, 2, 2, hair); c.r(9, 2 + by, 5, 1, shade(hair, 1.25))
        elif hs == 'long':
            c.r(8, 2 + by, 8, 3, hair); c.r(7, 4 + by, 2, 7, hair); c.r(15, 4 + by, 1, 5, shade(hair, 0.8)); c.r(9, 2 + by, 5, 1, shade(hair, 1.25))
        elif hs == 'bald':
            c.r(8, 3 + by, 8, 1, shade(skin, 1.1))
        if r == 'dwarf':
            c.r(9, 8 + by, 6, 3, hair); c.r(10, 11 + by, 4, 2, hair); c.r(11, 13 + by, 2, 1, shade(hair, 0.85)); c.r(10, 8 + by, 4, 1, shade(hair, 1.2))
            c.p(13, 9 + by, shade(skin, 0.7))

    def post(s):
        """Bits over the class gear: elf ears, Hajat snout, Firstforged eyes, the dwarf beard."""
        c, by, skin, hair, r = s.c, s.by, s.skin, s.hair, s.race
        if r == 'elf':
            c.p(7, 6 + by, skin); c.p(6, 5 + by, skin); c.p(5, 4 + by, shade(skin, 1.1))
            c.p(16, 6 + by, shade(skin, 0.85)); c.p(17, 5 + by, shade(skin, 0.85))
        elif r == 'hajat':
            c.r(16, 7 + by, 3, 3, skin); c.r(16, 7 + by, 3, 1, shade(skin, 1.15)); c.p(18, 7 + by, INK)
            c.r(15, 9 + by, 4, 1, shade(skin, 0.7))
        elif r == 'firstforged':
            c.p(12, 7 + by, FF_EYE); c.p(14, 7 + by, FF_EYE)
        elif r == 'dwarf':
            c.r(10, 11 + by, 4, 2, hair); c.r(11, 13 + by, 2, 1, shade(hair, 0.85))


def sparkle(c, x, y, col, big=False):
    c.p(x, y, hx('#ffffff')); c.p(x - 1, y, col); c.p(x + 1, y, col); c.p(x, y - 1, col); c.p(x, y + 1, col)
    if big: c.p(x - 2, y, col); c.p(x + 2, y, col); c.p(x, y - 2, col); c.p(x, y + 2, col)


# ------------------------------------------------------------------ classes
def vanguard(c, race, pose):
    if pose['n'] == 'atk0': pose = dict(pose, aR='up')
    steel = hx('#9aa6b8'); amber = hx('#d98e1e')
    b = Body(c, race, pose, SKIN[1], None, steel, hx('#5b3a1e'), hx('#2b2018'), hair_style='bald', tabard=amber, belt=hx('#3b2418'))
    b.draw(); by = b.by; n = pose['n']
    # helm
    c.r(8, 2 + by, 8, 5, steel); c.r(8, 2 + by, 8, 1, shade(steel, 1.25)); c.r(15, 2 + by, 1, 5, shade(steel, 0.75))
    c.r(11, 6 + by, 5, 1, shade(steel, 0.55))
    c.r(11, 0 + by, 3, 2, hx('#c23b2e')); c.p(12, 0 + by, hx('#e8604f'))
    c.box(6, 10 + by, 3, 3, shade(steel, 1.05)); c.box(15, 10 + by, 3, 3, shade(steel, 0.9))
    # round shield on the far arm: follows the hand
    dx, dy = b.dL()
    sx, sy = 1 + dx, 11 + by + dy + (-1 if n == 'atk0' else 0) + (2 if n.startswith('cast') else 0) * 0
    c.e(sx, sy, sx + 7, sy + 7, hx('#7a4a1e')); c.e(sx + 1, sy + 1, sx + 6, sy + 6, amber)
    for (x, y) in ((3, 3), (4, 3), (3, 4), (4, 4)): c.p(sx + x, sy + y, hx('#fff2b0'))
    # sword in the near hand
    hx_, hy = b.hR
    blade, guard, grip = hx('#e3e9f2'), hx('#d98e1e'), hx('#5b3a1e')
    if pose['aR'] in ('down', 'swingF', 'swingB'):
        x = hx_ + 2
        c.r(x, hy - 11, 1, 9, blade); c.p(x, hy - 12, hx('#ffffff')); c.r(x - 1, hy - 2, 3, 1, guard); c.r(x, hy - 1, 1, 2, grip)
    elif n == 'atk0':          # wind-up: sword raised high and forward, ready to come down
        c.r(hx_ - 1, hy + 1, 3, 1, guard)
        for i in range(6): c.p(hx_ + 1 + i, hy - i, blade)
        c.p(hx_ + 6, hy - 6 if hy - 6 >= 0 else 0, hx('#ffffff'))
    elif n == 'atk1':          # the cut: blade brought down and out ahead
        c.r(hx_, hy - 1, 1, 3, guard)
        for i in range(3): c.p(hx_ + 1 + i, hy + 1 + i, blade)
        c.p(hx_ + 1, hy, blade); c.p(hx_ + 3, hy + 3, hx('#ffffff'))
    else:                      # cast: sword held straight up, catching the light
        top = max(0, hy - 6)
        c.r(hx_, top, 1, hy - top - 1, blade); c.r(hx_ - 1, hy - 1, 3, 1, guard); c.p(hx_, hy, grip)
        sparkle(c, hx_ - 2 if n == 'cast1' else hx_ + 2, top + 2, GLOW, big=(n == 'cast1'))
    b.post(); return c.outline()


def arcanist(c, race, pose):
    if pose['n'] == 'atk0': pose = dict(pose, aR='up')
    robe = hx('#4a3a96'); trim = hx('#8f7bf0'); hat = hx('#3a2d78')
    b = Body(c, race, pose, SKIN[0], hx('#e8e4f4'), hx('#5a48b0'), hx('#2d2552'), hx('#17111f'), hair_style='long', robe=robe)
    b.draw(); by = b.by; n = pose['n']
    c.r(8, 16 + by, 8, 1, trim); c.r(11, 11 + by, 2, 6, trim)
    c.r(7, 3 + by, 10, 2, hat); c.r(8, 1 + by, 8, 2, hat); c.r(10, by - 1 if by >= 0 else 0, 4, 2, hat)
    c.r(8, 4 + by, 8, 1, trim); c.r(8, 1 + by, 8, 1, shade(hat, 1.3))
    staff(c, b, n, orb=CYAN, orb2=CYAN2, kind='orb')
    b.post(); return c.outline()


def mender(c, race, pose):
    if pose['n'] == 'atk0': pose = dict(pose, aR='up')
    robe = hx('#e9e4d2'); green = hx('#2f8f5a')
    b = Body(c, race, pose, SKIN[2], hx('#4a2a1a'), hx('#f2ecd8'), hx('#2d2552'), hx('#17111f'), hair_style='short', robe=robe)
    b.draw(); by = b.by; n = pose['n']
    c.r(11, 11 + by, 2, 10, green); c.r(8, 16 + by, 8, 1, green)
    c.r(7, 2 + by, 10, 3, green); c.r(7, 4 + by, 2, 5, green); c.r(15, 4 + by, 2, 4, shade(green, 0.7))
    c.r(8, 2 + by, 8, 1, shade(green, 1.3)); c.r(9, 5 + by, 6, 1, shade(green, 0.6))
    staff(c, b, n, orb=hx('#6fe3a0'), orb2=hx('#2f8f5a'), kind='lantern')
    b.post(); return c.outline()


def staff(c, b, n, orb, orb2, kind):
    """The caster's staff in the near hand: upright when walking, cocked back, thrust out, or raised to cast."""
    wood = hx('#7d5232'); hxx, hy = b.hR
    def head(x, y, big=False):
        if kind == 'orb':
            c.e(x - 1, y - 1, x + 2, y + 2, CYAN); c.p(x, y, hx('#ffffff')); c.p(x - 1, y - 2, CYAN2); c.p(x + 2, y + 3, CYAN2)
        else:
            c.box(x - 1, y - 1, 3, 4, hx('#c9a24a')); c.r(x, y, 1, 2, hx('#b6ffcf')); c.p(x, y - 2, hx('#c9a24a'))
        if big: sparkle(c, x + (3 if kind == 'orb' else 3), y - 2, orb, big=True); sparkle(c, x - 3, y + 1, orb2)
    if b.pose['aR'] in ('down', 'swingF', 'swingB'):
        x = hxx + 2; top = hy - 10
        c.r(x, top, 1, 22 - top if top < 22 else 1, wood)
        head(x, top - 3 if kind == 'orb' else top - 2)
        if kind == 'lantern': c.p(x - 2, top - 2, orb); c.p(x + 3, top - 1, orb)
    elif n == 'atk0':          # wind-up: staff hoisted, the head gathering light
        hy2 = max(3, hy - 3)
        c.r(hxx, hy2, 1, 12, wood)
        head(hxx, hy2 - 1)
        c.p(hxx - 2, hy2 - 2, orb)
    elif n == 'atk1':          # thrust out ahead, head flaring
        for i in range(8): c.p(hxx - 3 + i, hy + 3 - i // 2, wood)
        head(hxx + 4, hy - 1, big=True)
    else:                      # cast: raised high, the head pulsing
        hy2 = max(3, hy - 3)
        c.r(hxx, hy2, 1, 12, wood)
        head(hxx, hy2 - 1, big=(n == 'cast1'))
        if n == 'cast1': c.p(hxx - 2, hy2 - 3, orb); c.p(hxx + 2, hy2 - 4, orb2)
    if b.pose['aL'] == 'raise':   # the free hand gathers a little light
        lx, ly = b.hL; c.p(lx + 1, ly - 1, orb)


R_CLOAK = hx('#3f6b3a'); R_LEATHER = hx('#7a5232'); R_DARK = hx('#4a3a2a'); R_HAIR = hx('#8a4a22'); R_SKIN = SKIN[1]
C_SCARF = hx('#6b3fa0'); C_LEATHER = hx('#33303a'); C_DARK = hx('#221f28'); C_HAIR = hx('#1d1a24'); C_SKIN = SKIN[0]
STEEL = hx('#d8dee8'); WOOD = hx('#7d5232')


def ranger(c, race, pose):
    b = Body(c, race, pose, R_SKIN, R_HAIR, R_LEATHER, R_DARK, hx('#2b2018'), hair_style='short', cape=R_CLOAK, belt=hx('#3b2418'))
    n = pose['n']
    b.draw(); by = b.by
    c.r(7, 2 + by, 10, 3, R_CLOAK); c.r(7, 4 + by, 2, 6, R_CLOAK); c.r(15, 4 + by, 2, 5, shade(R_CLOAK, 0.7))
    c.r(8, 2 + by, 8, 1, shade(R_CLOAK, 1.25)); c.r(7, 10 + by, 10, 2, R_CLOAK); c.r(7, 10 + by, 10, 1, shade(R_CLOAK, 1.12))
    c.r(9, 5 + by, 1, 3, R_HAIR)
    c.r(5, 7 + by, 2, 8, hx('#5a3a22')); c.p(5, 6 + by, hx('#e8e4d4')); c.p(6, 5 + by, hx('#e8e4d4')); c.p(6, 6 + by, hx('#b8321e'))
    hxx, hy = b.hR; dx, dy = b.dR()
    def bow(x0, y0):   # upright longbow, top at y0
        for y in range(18):
            ddx = 0 if 4 <= y <= 13 else (1 if y in (2, 3, 14, 15) else 2)
            c.p(x0 - ddx, y0 + y, WOOD)
        c.p(x0, y0 - 1, shade(WOOD, 1.25)); c.p(x0 - 2, y0 + 17, shade(WOOD, 1.25))
    if pose['aR'] in ('down', 'swingF', 'swingB'):
        bow(20 + dx, 3 + by + dy)
        c.r(18 + dx, 4 + by + dy, 1, 15, hx('#e8e4d4'))
        c.r(9, 16 + by, 1, 4, hx('#9aa6b8')); c.p(9, 15 + by, hx('#c9a24a'))
    elif n == 'atk0':      # the shot: bow out front, string pulled back to the cheek
        bx = 22
        for y in range(18):
            ddx = 0 if 5 <= y <= 12 else (1 if y in (3, 4, 13, 14) else 2)
            c.p(bx - ddx, 2 + by + y, WOOD)
        for (x, y) in ((bx - 2, 3), (18, 7), (16, 11), (18, 15), (bx - 2, 18)): c.p(x, y + by, hx('#e8e4d4'))
        c.r(16, 11 + by, 7, 1, hx('#c8b48a')); c.p(23, 11 + by, STEEL); c.p(15, 10 + by, hx('#e8e4d4'))   # arrow, fletching
        c.r(9, 16 + by, 1, 4, hx('#9aa6b8')); c.p(9, 15 + by, hx('#c9a24a'))
    elif n == 'atk1':      # the sword cut, as before
        c.r(hxx, hy - 2, 1, 3, hx('#c9a24a'))
        for i in range(4): c.p(hxx + 1 + i, hy - 2 - i, STEEL)
        c.p(hxx + 1, hy - 1, STEEL); c.p(hxx + 4, hy - 5, hx('#ffffff'))
        for y in range(4, 19): c.p(4 if 8 <= y <= 14 else 5, y + by, WOOD)
    else:                  # cast: bow held up, a leaf-green glint
        bow(hxx + 1, hy - 3)
        sparkle(c, hxx - 1, hy - 2, hx('#9be22e'), big=(n == 'cast1'))
    b.post(); return c.outline()


def con(c, race, pose):
    b = Body(c, race, pose, C_SKIN, C_HAIR, C_LEATHER, C_DARK, hx('#17111f'), hair_style='long', belt=C_SCARF)
    n = pose['n']
    b.draw(); by = b.by
    c.r(9, 8 + by, 7, 3, C_SCARF); c.r(9, 8 + by, 7, 1, shade(C_SCARF, 1.25)); c.r(15, 9 + by, 1, 2, shade(C_SCARF, 0.7))
    tail = {'contactA': 1, 'contactB': -1, 'atk1': 1}.get(pose['legs'] if n != 'atk1' else 'atk1', 0)
    c.r(6, 9 + by + max(0, tail), 3, 2, C_SCARF); c.p(5, 11 + by + tail, shade(C_SCARF, 0.8))
    c.r(9, 11 + by, 2, 6, C_SCARF)
    c.r(8, 2 + by, 8, 1, shade(C_HAIR, 1.25))
    c.r(7, 9 + by, 1, 2, C_DARK); c.r(8, 3 + by, 8, 1, C_HAIR)
    lx, ly = b.hL; rx, ry = b.hR
    if pose['aR'] in ('down', 'swingF', 'swingB'):
        c.r(lx - 1, ly - 1, 1, 4, STEEL); c.p(lx - 1, ly - 2, hx('#5a3a22')); c.p(lx - 1, ly + 3, hx('#ffffff'))   # knife, point down
        c.r(rx + 1, ry - 2, 1, 4, STEEL); c.p(rx + 1, ry - 3, hx('#5a3a22'))
    elif n == 'atk0':      # coiled: blades back, ready to spring
        c.r(rx - 3, ry, 3, 1, STEEL); c.p(rx - 4, ry, hx('#ffffff')); c.p(rx, ry, hx('#5a3a22'))
        c.r(lx - 1, ly - 3, 1, 3, STEEL); c.p(lx - 1, ly - 4, hx('#ffffff'))
    elif n == 'atk1':      # the lunge: both blades out low
        c.r(rx + 1, ry, 3, 1, STEEL); c.p(23, ry, hx('#ffffff'))
        c.box(16, 15 + by, 3, 2, shade(C_LEATHER, 0.8)); c.r(19, 15 + by, 3, 1, STEEL)
    else:                  # cast: a knife flipped up, smoke at the feet
        c.r(rx, ry - 4, 1, 3, STEEL); c.p(rx, ry - 5, hx('#ffffff'))
        for (x, y) in ((5, 20), (8, 21), (15, 21), (18, 20), (11, 21)): c.p(x + (1 if n == 'cast1' else 0), y - (1 if n == 'cast1' else 0), hx('#8a7fa0'))
        if n == 'cast1': c.p(4, 18, hx('#b0a6c4')); c.p(19, 18, hx('#b0a6c4'))
    b.post(); return c.outline()


DRAW = {'vanguard': vanguard, 'arcanist': arcanist, 'mender': mender, 'ranger': ranger, 'con': con}


def sheet(cls, race):
    return strip([DRAW[cls](C(24, 24), race, p) for p in POSES])


def gen_all():
    for cls in CLASSES:
        for race in RACES:
            name = FILE.get(cls, cls) + ('' if race == 'human' else f'_{race}') + '.png'
            sheet(cls, race).save('sprites', name)


def preview(path='/tmp/heroes_preview.gif', S=4):
    """Every class (rows) on every race (columns), cycling idle, walk, attack, cast."""
    seq = [0, 1] * 2 + [2, 3, 4, 5] * 3 + [6, 6, 7, 7, 7] + [8, 9, 8, 9, 8, 9]
    frames = []
    W, H = len(RACES) * 24 * S + 40, len(CLASSES) * 24 * S + 30
    sheets = {(c, r): sheet(c, r).im for c in CLASSES for r in RACES}
    for f in seq:
        im = Image.new('RGBA', (W, H), hx('#2a3a2a'))
        for j, cls in enumerate(CLASSES):
            for i, race in enumerate(RACES):
                fr = sheets[(cls, race)].crop((f * 24, 0, f * 24 + 24, 24)).resize((24 * S, 24 * S), Image.NEAREST)
                im.alpha_composite(fr, (20 + i * 24 * S, 15 + j * 24 * S))
        frames.append(im.convert('RGB').convert('P', palette=Image.ADAPTIVE, colors=255))
    dur = [500] * 4 + [130] * 12 + [140, 140, 260, 260, 260] + [260] * 6
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=dur, loop=0)
    # a still contact sheet of all 10 frames for one race per class
    still = Image.new('RGBA', (10 * 24 * S + 20, len(CLASSES) * 24 * S + 20), hx('#2a3a2a'))
    for j, cls in enumerate(CLASSES):
        im = sheets[(cls, 'human')].resize((240 * S, 24 * S), Image.NEAREST); still.alpha_composite(im, (10, 10 + j * 24 * S))
    still.save(path.replace('.gif', '_frames.png'))
    print('preview:', path)


if __name__ == '__main__':
    if '--preview' in sys.argv: preview()
    else: gen_all(); print('hero sheets written')
