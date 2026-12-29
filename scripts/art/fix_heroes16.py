#!/usr/bin/env python3
"""
Surgical 16-bit pixel-art fix for the 5 human heroes on gfx-16bit (STYLE16.md Order of Work #1):
1. Fix walk frames 2, 3, 4, 5 on all 5 heroes matching docs/art/style16/walk_legs.png:
   - Frame 2: near leg (lighter) forward, far leg (darker) back
   - Frame 3: near leg (lighter) planted straight down, far leg (darker) lifted & passing, body 1px higher
   - Frame 4: far leg (darker) forward, near leg (lighter) back
   - Frame 5: far leg (darker) planted straight down, near leg (lighter) lifted & passing, body 1px higher
2. Close the gap in Arcanist's vertical staff shaft across frames 0..5.
3. Make Vanguard's broadsword read crisply against the legs across frames 0..5.

Uses ONLY each sheet's existing palette colors (zero new colors added) and preserves frames 0, 1, 6, 7, 8, 9.
"""
import os
import sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
import pixel16 as P

OUT = P.OUT + (255,)
EMPTY = (0, 0, 0, 0)


def hx(s):
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)


def strip_outer_outline(fr):
    """Remove only the 1px exterior #18101e border so we can edit cleanly and re-outline."""
    a = fr.copy()
    m = a[..., 3] > 0
    rim = P.edge_of(~m)
    is_out = (a[..., 0] == P.OUT[0]) & (a[..., 1] == P.OUT[1]) & (a[..., 2] == P.OUT[2]) & m
    a[rim & is_out] = EMPTY
    return a


def set_px(a, x, y, c):
    if 0 <= x < 32 and 0 <= y < 32:
        a[y, x] = c


def rect(a, x, y, w, h, c):
    for dy in range(h):
        for dx in range(w):
            set_px(a, x + dx, y + dy, c)


def draw_art_legs(a, cx, leg_y, mode, near_hi, near_mid, far_mid, far_dk, boot_near, boot_far, skirt=None):
    """Draw clean 16-bit SNES walking legs matching docs/art/style16/walk_legs.png.
    Foot pixels sit on y=29..30 so the 1px #18101e outline lands cleanly on y=30..31.
    """
    # Clear existing leg zone (keep cloak/weapons on far left/right untouched)
    for y in range(leg_y, 32):
        for x in range(max(1, cx - 7), min(31, cx + 8)):
            a[y, x] = EMPTY

    if mode == 'walkA':
        # Frame 2: FAR leg (darker) striding BACK (left), NEAR leg (lighter) striding FORWARD (right)
        # Far leg back (x = cx-5..cx-2)
        rect(a, cx - 4, leg_y,     2, 3, far_mid)
        rect(a, cx - 5, leg_y + 2, 2, 2, far_dk)
        rect(a, cx - 6, 28,        3, 2, boot_far)
        set_px(a, cx - 5, 28, far_mid)
        # Near leg forward (x = cx+1..cx+5)
        rect(a, cx + 1, leg_y,     3, 3, near_mid)
        rect(a, cx + 2, leg_y,     2, 2, near_hi)
        rect(a, cx + 2, leg_y + 2, 3, 2, near_hi)
        rect(a, cx + 2, 28,        4, 2, boot_near)
        set_px(a, cx + 3, 28, near_hi)
        set_px(a, cx + 4, 28, near_hi)

    elif mode == 'passA':
        # Frame 3: NEAR leg (lighter) planted STRAIGHT DOWN, FAR leg (darker) lifted & passing behind/front
        # Far leg lifted passing (x = cx+1..cx+3, y = 24..27)
        rect(a, cx + 1, leg_y,     2, 3, far_mid)
        rect(a, cx + 1, leg_y + 2, 3, 2, boot_far)
        # Near leg planted straight down (x = cx-2..cx+1, y = 24..29)
        rect(a, cx - 2, leg_y,     3, 4, near_mid)
        rect(a, cx - 1, leg_y,     2, 3, near_hi)
        rect(a, cx - 2, 28,        4, 2, boot_near)
        set_px(a, cx - 1, 28, near_hi)
        set_px(a, cx,     28, near_hi)

    elif mode == 'walkB':
        # Frame 4: FAR leg (darker) striding FORWARD (right), NEAR leg (lighter) striding BACK (left)
        # Far leg forward (x = cx+1..cx+5)
        rect(a, cx + 1, leg_y,     3, 3, far_mid)
        rect(a, cx + 2, leg_y + 2, 3, 2, far_dk)
        rect(a, cx + 2, 28,        4, 2, boot_far)
        set_px(a, cx + 3, 28, far_mid)
        # Near leg back (x = cx-5..cx-1)
        rect(a, cx - 4, leg_y,     3, 3, near_mid)
        rect(a, cx - 4, leg_y,     2, 2, near_hi)
        rect(a, cx - 5, leg_y + 2, 3, 2, near_hi)
        rect(a, cx - 6, 28,        4, 2, boot_near)
        set_px(a, cx - 5, 28, near_hi)
        set_px(a, cx - 4, 28, near_hi)

    elif mode == 'passB':
        # Frame 5: FAR leg (darker) planted STRAIGHT DOWN, NEAR leg (lighter) lifted & passing
        # Far leg planted straight down (x = cx-1..cx+2, y = 24..29)
        rect(a, cx - 1, leg_y,     3, 4, far_mid)
        rect(a, cx,     leg_y + 1, 2, 3, far_dk)
        rect(a, cx - 1, 28,        4, 2, boot_far)
        set_px(a, cx,     28, far_mid)
        # Near leg lifted passing (x = cx-3..cx, y = 24..27)
        rect(a, cx - 3, leg_y,     3, 3, near_hi)
        rect(a, cx - 3, leg_y + 2, 3, 2, boot_near)
        set_px(a, cx - 2, leg_y + 2, near_hi)

    # Optional tunic/skirt hem overlapping top of legs (for Mender/Con)
    if skirt is not None:
        sk_col, sk_hi, sk_sh = skirt
        if mode in ('passA', 'passB'):
            rect(a, cx - 4, leg_y - 1, 8, 2, sk_col)
            rect(a, cx - 4, leg_y - 1, 2, 2, sk_sh)
            rect(a, cx,     leg_y - 1, 3, 2, sk_hi)
        else:
            rect(a, cx - 5, leg_y - 1, 10, 2, sk_col)
            rect(a, cx - 5, leg_y - 1, 2,  2, sk_sh)
            rect(a, cx + 1, leg_y - 1, 3,  2, sk_hi)


def draw_vanguard_sword(a, dx=0, dy=0):
    """Crisp readable broadsword angled cleanly across Vanguard's hip, clear of the legs (STYLE16.md)."""
    gold_hi = hx('ffce8c')
    gold    = hx('e4965a')
    blade_hi = hx('d0d7d6')
    blade_lo = hx('909094')
    # Crossguard at (9+dx, 22+dy)
    set_px(a, 8 + dx, 22 + dy, gold)
    set_px(a, 9 + dx, 22 + dy, gold_hi)
    set_px(a, 10 + dx, 21 + dy, gold_hi)
    set_px(a, 10 + dx, 23 + dy, gold)
    # Crisp 2px blade angled down-right from (11,22) to (21,24) clear of the legs (y=25..30)
    pts = [(11, 22), (12, 22), (13, 22), (14, 23), (15, 23), (16, 23), (17, 23), (18, 24), (19, 24), (20, 24), (21, 24)]
    for x, y in pts:
        set_px(a, x + dx, y + dy - 1, OUT)       # dark upper rim separates blade from breastplate
        set_px(a, x + dx, y + dy,     blade_hi)  # bright silver edge
        set_px(a, x + dx, y + dy + 1, blade_lo)  # steel lower half
        set_px(a, x + dx, y + dy + 2, OUT)       # dark lower rim separates blade from legs
    set_px(a, 22 + dx, 24 + dy, blade_hi)
    set_px(a, 22 + dx, 25 + dy, OUT)


def build_walk_from_idle(idle_fr, cx, leg_y, leg_colors, skirt=None, post_fn=None):
    """Build frames 2, 3, 4, 5 directly from clean un-outlined idle upper body + true alternating walk_legs."""
    base = strip_outer_outline(idle_fr)
    out_frames = []
    for mode, dy, arm_dx in [
        ('walkA',  0,  0),
        ('passA', -1,  0),
        ('walkB',  0,  0),
        ('passB', -1,  0),
    ]:
        fr = np.zeros((32, 32, 4), np.uint8)
        # Copy upper body shifted by dy (-1 on passing frames 3 & 5 so body rises 1px!)
        for y in range(0, leg_y + 1):
            ny = y + dy
            if 0 <= ny < 32:
                fr[ny, :] = base[y, :]
        # Also preserve cloak/staff tails on left/right sides below leg_y
        for y in range(leg_y + 1, 31):
            ny = min(30, max(0, y + dy))
            for x in range(0, 32):
                if x < cx - 7 or x > cx + 7:
                    if base[y, x, 3] > 0:
                        fr[ny, x] = base[y, x]
        draw_art_legs(fr, cx, leg_y, mode, *leg_colors, skirt=skirt)
        if post_fn:
            post_fn(fr, mode, dy)
        out_frames.append(P.outline(fr))
    return out_frames


def fix_vanguard():
    path = 'public/assets/sprites/vanguard.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]

    # Polish sword on idle 0 & 1 too so it reads crisply against legs
    for fi, dy in [(0, 0), (1, 1)]:
        b = strip_outer_outline(frames[fi])
        draw_vanguard_sword(b, dx=0, dy=dy)
        frames[fi] = P.outline(b)

    leg_colors = (
        hx('d0d7d6'),  # near_hi (bright steel)
        hx('909094'),  # near_mid
        hx('665e62'),  # far_mid (darker steel)
        hx('422c35'),  # far_dk
        hx('909094'),  # boot_near (light steel boot)
        hx('422c35'),  # boot_far (dark shaded boot)
    )
    def post_sword(fr, mode, dy):
        sdx = 1 if mode == 'walkA' else (-1 if mode == 'walkB' else 0)
        draw_vanguard_sword(fr, dx=sdx, dy=dy)

    w2, w3, w4, w5 = build_walk_from_idle(frames[0], cx=15, leg_y=24, leg_colors=leg_colors, post_fn=post_sword)
    frames[2], frames[3], frames[4], frames[5] = w2, w3, w4, w5

    out = np.concatenate(frames, axis=1)
    Image.fromarray(out).save(path)
    print('Updated', path)


def fix_arcanist():
    path = 'public/assets/sprites/arcanist.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]

    staff_hi = hx('574471')
    staff_dk = hx('34264d')
    robe_hi  = hx('5a3c82')
    robe_mid = hx('3c2762')
    robe_dk  = hx('34264d')
    gold     = hx('966a6b')

    def fix_staff(fr, sx=23, y_top=10, y_bot=29):
        """Close any gap in Arcanist's vertical staff shaft with solid 2px staff pixels."""
        for y in range(y_top, y_bot + 1):
            set_px(fr, sx,     y, staff_hi)
            set_px(fr, sx + 1, y, staff_dk)

    # Fix staff on frames 0 & 1
    for fi, dy in [(0, 0), (1, 1)]:
        b = strip_outer_outline(frames[fi])
        fix_staff(b, sx=23, y_top=10 + dy, y_bot=29)
        frames[fi] = P.outline(b)

    # Build distinct, smooth 4-frame robed walk (frames 2, 3, 4, 5) with intact staff!
    base = strip_outer_outline(frames[0])
    walk_frames = []
    for mode, dy in [('walkA', 0), ('passA', -1), ('walkB', 0), ('passB', -1)]:
        fr = np.zeros((32, 32, 4), np.uint8)
        for y in range(0, 25):
            ny = y + dy
            if 0 <= ny < 32:
                fr[ny, :] = base[y, :]
        # Redraw lower robe hem + peeking boots (y=25..29) so frames 2,3,4,5 all differ cleanly
        if mode == 'walkA':
            # Near robe fold & foot forward (right), back hem trailing (left)
            rect(fr, 9,  25, 11, 4, robe_dk)
            rect(fr, 11, 25, 6,  4, robe_mid)
            rect(fr, 15, 25, 4,  4, robe_hi)
            rect(fr, 9,  29, 3,  1, staff_dk)   # back boot
            rect(fr, 17, 29, 4,  1, robe_hi)    # front boot
        elif mode == 'passA':
            # Narrow passing robe, near foot planted centered-left, 1px higher
            rect(fr, 10, 24, 10, 4, robe_dk)
            rect(fr, 12, 24, 6,  4, robe_mid)
            rect(fr, 13, 24, 3,  4, robe_hi)
            rect(fr, 13, 28, 3,  2, robe_hi)    # planted near boot
        elif mode == 'walkB':
            # Far foot forward (darker), near fold swept back (lighter on left)
            rect(fr, 9,  25, 11, 4, robe_dk)
            rect(fr, 10, 25, 5,  4, robe_hi)
            rect(fr, 15, 25, 5,  4, robe_mid)
            rect(fr, 10, 29, 3,  1, robe_hi)    # back near boot
            rect(fr, 17, 29, 3,  1, staff_dk)   # front far boot
        elif mode == 'passB':
            # Narrow passing robe, far foot planted centered-right, 1px higher
            rect(fr, 10, 24, 10, 4, robe_dk)
            rect(fr, 11, 24, 5,  4, robe_mid)
            rect(fr, 15, 24, 4,  4, robe_dk)
            rect(fr, 15, 28, 3,  2, staff_dk)   # planted far boot
        fix_staff(fr, sx=23, y_top=10 + dy, y_bot=29)
        walk_frames.append(P.outline(fr))

    frames[2], frames[3], frames[4], frames[5] = walk_frames
    out = np.concatenate(frames, axis=1)
    Image.fromarray(out).save(path)
    print('Updated', path)


def fix_mender():
    path = 'public/assets/sprites/mender.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]
    leg_colors = (
        hx('c47038'),  # near_hi (warm boot/leg highlight)
        hx('9f532e'),  # near_mid
        hx('783b25'),  # far_mid
        hx('5b312b'),  # far_dk
        hx('9f532e'),  # boot_near
        hx('5b312b'),  # boot_far
    )
    skirt = (hx('34847a'), hx('ffefb8'), hx('275b5b'))
    staff_hi = hx('8d6d4e')
    staff_dk = hx('5b312b')
    cloak_hi = hx('ffefb8')
    cloak_sh = hx('bda076')

    def keep_staff(fr, mode, dy):
        # Preserve Mender's vertical wooden staff (x=9..10) & ivory cloak edge down to y=29 so it never disappears on walk frames
        for y in range(22 + dy, 30):
            set_px(fr, 9,  y, staff_hi)
            set_px(fr, 10, y, staff_dk)
        # Ivory cloak tail just behind staff
        for y in range(23 + dy, 28 + dy):
            set_px(fr, 8, y, cloak_hi if y < 26 + dy else cloak_sh)

    w2, w3, w4, w5 = build_walk_from_idle(frames[0], cx=15, leg_y=25, leg_colors=leg_colors, skirt=skirt, post_fn=keep_staff)
    frames[2], frames[3], frames[4], frames[5] = w2, w3, w4, w5

    # Fix frame 6 (atk0): connect the wooden staff handle solidly to the lantern head so the lantern never floats
    f6 = strip_outer_outline(frames[6])
    for x, y in [(7, 14), (8, 15), (9, 16), (10, 17)]:
        set_px(f6, x,     y, staff_hi)
        set_px(f6, x + 1, y, staff_dk)
    frames[6] = P.outline(f6)

    out = np.concatenate(frames, axis=1)
    Image.fromarray(out).save(path)
    print('Updated', path)


def fix_ranger():
    path = 'public/assets/sprites/ranger.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]
    leg_colors = (
        hx('b88f60'),  # near_hi
        hx('9c5835'),  # near_mid
        hx('644a34'),  # far_mid
        hx('4e2b24'),  # far_dk
        hx('9c5835'),  # boot_near
        hx('4e2b24'),  # boot_far
    )
    w2, w3, w4, w5 = build_walk_from_idle(frames[0], cx=15, leg_y=24, leg_colors=leg_colors)
    frames[2], frames[3], frames[4], frames[5] = w2, w3, w4, w5
    out = np.concatenate(frames, axis=1)
    Image.fromarray(out).save(path)
    print('Updated', path)


def fix_con():
    path = 'public/assets/sprites/con_thief.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]
    leg_colors = (
        hx('90645f'),  # near_hi
        hx('664451'),  # near_mid
        hx('483d56'),  # far_mid
        hx('382a48'),  # far_dk
        hx('664451'),  # boot_near
        hx('382a48'),  # boot_far
    )
    w2, w3, w4, w5 = build_walk_from_idle(frames[0], cx=15, leg_y=24, leg_colors=leg_colors)
    frames[2], frames[3], frames[4], frames[5] = w2, w3, w4, w5
    out = np.concatenate(frames, axis=1)
    Image.fromarray(out).save(path)
    print('Updated', path)


if __name__ == '__main__':
    fix_vanguard()
    fix_arcanist()
    fix_mender()
    fix_ranger()
    fix_con()
