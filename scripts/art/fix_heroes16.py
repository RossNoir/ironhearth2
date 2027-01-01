#!/usr/bin/env python3
"""
Surgical 16-bit pixel-art fix for the 5 human heroes on gfx-16bit:
1. Walk legs (frames 2, 3, 4, 5) matched to Frame 0's EXACT leg length (feet on y=30, outline on y=31),
   2px slender thickness, and Frame 0's exact near/far colors so characters never shrink or thicken when moving.
2. Close Arcanist's staff gap across frames 0..5 AND remove the stray white pixel (f1fafe) inside Arcanist's eye across all 10 frames.
3. Keep Vanguard's broadsword clear of the legs across frames 0..5.
4. Keep Mender's lantern staff continuous across walk frames 2..5 and frame 6 (atk0).

Uses ONLY each sheet's existing palette colors and preserves frames 0, 1, 6, 7, 8, 9 (except Arcanist's eye pixel & Mender's f6 staff).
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


def draw_slender_legs(a, cx, leg_y, mode, near_hi, near_mid, far_mid, far_dk, boot_near, boot_far, skirt=None):
    """Draw 2px-wide slender legs matching Frame 0's exact length (feet on y=30, outline on y=31) and colors."""
    # Clear existing leg zone from leg_y to y=31
    for y in range(leg_y, 32):
        for x in range(max(1, cx - 6), min(31, cx + 7)):
            a[y, x] = EMPTY

    # Number of rows from leg_y to y=30 inclusive (typically 5 rows: y=26..30, or 6 rows: y=25..30)
    mid_y = leg_y + (30 - leg_y) // 2

    if mode == 'walkA':
        # Frame 2: FAR leg (darker, 2px wide) striding BACK (left), NEAR leg (lighter, 2px wide) striding FORWARD (right)
        # Far leg back: hip (cx-2, leg_y) -> shin (cx-3..cx-4) -> foot on y=30 (cx-5..cx-4)
        for y in range(leg_y, 30):
            dx = -2 - (y - leg_y) // 2
            c = far_mid if y < mid_y else far_dk
            set_px(a, cx + dx,     y, c)
            set_px(a, cx + dx + 1, y, far_dk)
        rect(a, cx - 5, 29, 2, 2, boot_far)
        set_px(a, cx - 4, 29, far_mid)

        # Near leg forward: hip (cx+1, leg_y) -> shin (cx+2..cx+3) -> foot on y=30 (cx+3..cx+5)
        for y in range(leg_y, 30):
            dx = 1 + (y - leg_y) // 2
            set_px(a, cx + dx,     y, near_mid)
            set_px(a, cx + dx + 1, y, near_hi)
        rect(a, cx + 3, 29, 3, 2, boot_near)
        set_px(a, cx + 4, 29, near_hi)

    elif mode == 'passA':
        # Frame 3: NEAR leg (lighter, 2px wide) planted STRAIGHT DOWN to y=30, FAR leg (darker, 2px wide) lifted & passing at y=28
        # Far leg lifted passing (slightly forward/behind)
        for y in range(leg_y, 28):
            set_px(a, cx + 1, y, far_mid)
            set_px(a, cx + 2, y, far_dk)
        rect(a, cx + 1, 27, 2, 2, boot_far)

        # Near leg planted straight down all the way to y=30
        for y in range(leg_y, 30):
            set_px(a, cx - 1, y, near_mid)
            set_px(a, cx,     y, near_hi)
        rect(a, cx - 1, 29, 3, 2, boot_near)
        set_px(a, cx, 29, near_hi)

    elif mode == 'walkB':
        # Frame 4: FAR leg (darker, 2px wide) striding FORWARD (right), NEAR leg (lighter, 2px wide) striding BACK (left)
        # Far leg forward
        for y in range(leg_y, 30):
            dx = 1 + (y - leg_y) // 2
            c = far_mid if y < mid_y else far_dk
            set_px(a, cx + dx,     y, far_dk)
            set_px(a, cx + dx + 1, y, c)
        rect(a, cx + 3, 29, 3, 2, boot_far)
        set_px(a, cx + 4, 29, far_mid)

        # Near leg back
        for y in range(leg_y, 30):
            dx = -2 - (y - leg_y) // 2
            set_px(a, cx + dx,     y, near_mid)
            set_px(a, cx + dx + 1, y, near_hi)
        rect(a, cx - 5, 29, 3, 2, boot_near)

    elif mode == 'passB':
        # Frame 5: FAR leg (darker, 2px wide) planted STRAIGHT DOWN to y=30, NEAR leg (lighter, 2px wide) lifted & passing at y=28
        # Far leg planted straight down all the way to y=30
        for y in range(leg_y, 30):
            set_px(a, cx,     y, far_mid)
            set_px(a, cx + 1, y, far_dk)
        rect(a, cx, 29, 3, 2, boot_far)
        set_px(a, cx + 1, 29, far_mid)

        # Near leg lifted passing
        for y in range(leg_y, 28):
            set_px(a, cx - 2, y, near_mid)
            set_px(a, cx - 1, y, near_hi)
        rect(a, cx - 2, 27, 2, 2, boot_near)
        set_px(a, cx - 1, 27, near_hi)

    # Optional skirt hem (Mender) cleanly overlapping hip row, highlight follows near leg
    if skirt is not None:
        sk_col, sk_hi, sk_sh = skirt
        w_sk = 7 if mode in ('passA', 'passB') else 9
        x0 = cx - w_sk // 2
        rect(a, x0, leg_y - 1, w_sk, 2, sk_col)
        if mode == 'walkB':
            rect(a, x0, leg_y - 1, 3, 2, sk_hi)
            rect(a, cx + 2, leg_y - 1, 2, 2, sk_sh)
        else:
            rect(a, x0, leg_y - 1, 2, 2, sk_sh)
            rect(a, cx, leg_y - 1, 2, 2, sk_hi)


def draw_vanguard_sword(a, dx=0, dy=0):
    """Crisp readable broadsword angled cleanly across Vanguard's hip, clear of the legs (STYLE16.md)."""
    gold_hi  = hx('ffce8c')
    gold     = hx('e4965a')
    blade_hi = hx('d0d7d6')
    blade_lo = hx('909094')
    set_px(a, 8 + dx,  21 + dy, gold)
    set_px(a, 9 + dx,  21 + dy, gold_hi)
    set_px(a, 10 + dx, 20 + dy, gold_hi)
    set_px(a, 10 + dx, 22 + dy, gold)
    pts = [(11, 21), (12, 21), (13, 21), (14, 22), (15, 22), (16, 22), (17, 22), (18, 23), (19, 23), (20, 23), (21, 23)]
    for x, y in pts:
        set_px(a, x + dx, y + dy - 1, OUT)
        set_px(a, x + dx, y + dy,     blade_hi)
        set_px(a, x + dx, y + dy + 1, blade_lo)
        set_px(a, x + dx, y + dy + 2, OUT)
    set_px(a, 22 + dx, 23 + dy, blade_hi)
    set_px(a, 22 + dx, 24 + dy, OUT)


def draw_wide_stride_legs(a, cx, leg_y, mode, near_hi, near_mid, far_mid, far_dk, boot_near, boot_far):
    """Wide athletic 2px-wide stride matching Ranger & Con's wide Frame 0 stance (feet on y=30, outline on y=31)."""
    # Clear existing leg zone from leg_y to y=31 across wide stance
    for y in range(leg_y, 32):
        for x in range(max(1, cx - 7), min(31, cx + 9)):
            a[y, x] = EMPTY

    mid_y = leg_y + (30 - leg_y) // 2

    if mode == 'walkA':
        # Frame 2: FAR leg (darker) kicking BACK to cx-7, NEAR leg (lighter) striding FORWARD to cx+7..8
        # Far leg back: hip (cx-3, leg_y) -> diagonal back -> foot at cx-7..cx-6, y=29..30
        for i, y in enumerate(range(leg_y, 30)):
            dx = -3 - i  # -3, -4, -5, -6
            c = far_mid if y < mid_y else far_dk
            set_px(a, cx + dx,     y, c)
            set_px(a, cx + dx + 1, y, far_dk)
        rect(a, cx - 7, 29, 2, 2, boot_far)
        set_px(a, cx - 6, 29, far_mid)

        # Near leg forward: hip (cx+2, leg_y) -> diagonal forward -> foot at cx+5..cx+7, y=29..30
        for i, y in enumerate(range(leg_y, 30)):
            dx = 2 + i   # +2, +3, +4, +5
            set_px(a, cx + dx,     y, near_mid)
            set_px(a, cx + dx + 1, y, near_hi)
        rect(a, cx + 5, 29, 3, 2, boot_near)
        set_px(a, cx + 6, 29, near_hi)
        set_px(a, cx + 7, 30, boot_near)

    elif mode == 'passA':
        # Frame 3: NEAR leg (lighter) planted at cx-2..cx-1, FAR leg (darker) swinging forward with bent knee at cx+2..cx+4 (clear separation!)
        # Near leg planted straight/slightly angled down to y=30
        for y in range(leg_y, 30):
            set_px(a, cx - 2, y, near_mid)
            set_px(a, cx - 1, y, near_hi)
        rect(a, cx - 2, 29, 3, 2, boot_near)
        set_px(a, cx - 1, 29, near_hi)

        # Far leg swinging forward (knee at cx+2..3, lifted foot at cx+3..4, y=28..29)
        for i, y in enumerate(range(leg_y, 29)):
            dx = 2 + (i // 2)
            c = far_mid if y < mid_y else far_dk
            set_px(a, cx + dx,     y, c)
            set_px(a, cx + dx + 1, y, far_dk)
        rect(a, cx + 3, 28, 2, 2, boot_far)

    elif mode == 'walkB':
        # Frame 4: FAR leg (darker) striding FORWARD to cx+7..8, NEAR leg (lighter) kicking BACK to cx-7
        # Far leg forward
        for i, y in enumerate(range(leg_y, 30)):
            dx = 2 + i
            c = far_mid if y < mid_y else far_dk
            set_px(a, cx + dx,     y, far_dk)
            set_px(a, cx + dx + 1, y, c)
        rect(a, cx + 5, 29, 3, 2, boot_far)
        set_px(a, cx + 6, 29, far_mid)
        set_px(a, cx + 7, 30, boot_far)

        # Near leg back
        for i, y in enumerate(range(leg_y, 30)):
            dx = -3 - i
            set_px(a, cx + dx,     y, near_mid)
            set_px(a, cx + dx + 1, y, near_hi)
        rect(a, cx - 7, 29, 3, 2, boot_near)

    elif mode == 'passB':
        # Frame 5: FAR leg (darker) planted at cx+1..cx+2, NEAR leg (lighter) swinging through lifted at cx-4..cx-2
        # Far leg planted straight down to y=30
        for y in range(leg_y, 30):
            set_px(a, cx + 1, y, far_mid)
            set_px(a, cx + 2, y, far_dk)
        rect(a, cx + 1, 29, 3, 2, boot_far)
        set_px(a, cx + 2, 29, far_mid)

        # Near leg lifted swinging back/through (clear separation from far leg)
        for i, y in enumerate(range(leg_y, 29)):
            dx = -3 - (i // 2)
            set_px(a, cx + dx,     y, near_mid)
            set_px(a, cx + dx + 1, y, near_hi)
        rect(a, cx - 4, 28, 2, 2, boot_near)
        set_px(a, cx - 3, 28, near_hi)


def build_walk_from_idle(idle_fr, cx, leg_y, leg_colors, skirt=None, post_fn=None, wide_stride=False):
    base = strip_outer_outline(idle_fr)
    out_frames = []
    for mode, dy in [('walkA', 0), ('passA', -1), ('walkB', 0), ('passB', -1)]:
        fr = np.zeros((32, 32, 4), np.uint8)
        for y in range(0, leg_y + 1):
            ny = y + dy
            if 0 <= ny < 32:
                fr[ny, :] = base[y, :]
        for y in range(leg_y + 1, 31):
            ny = min(30, max(0, y + dy))
            for x in range(0, 32):
                if x < cx - 6 or x > cx + 8:
                    if base[y, x, 3] > 0:
                        fr[ny, x] = base[y, x]
        if wide_stride:
            draw_wide_stride_legs(fr, cx, leg_y, mode, *leg_colors)
        else:
            draw_slender_legs(fr, cx, leg_y, mode, *leg_colors, skirt=skirt)
        if post_fn:
            post_fn(fr, mode, dy)
        out_frames.append(P.outline(fr))
    return out_frames


def fix_vanguard():
    path = 'public/assets/sprites/vanguard.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]

    for fi, dy in [(0, 0), (1, 1)]:
        b = strip_outer_outline(frames[fi])
        draw_vanguard_sword(b, dx=0, dy=dy)
        frames[fi] = P.outline(b)

    # Exact Frame 0 Vanguard steel greave/boot colors: 909094 (near steel, d0d7d6 shin highlight) & 665e62 (shaded far steel)
    leg_colors = (
        hx('d0d7d6'),  # near_hi (polished steel greave highlight)
        hx('909094'),  # near_mid
        hx('665e62'),  # far_mid
        hx('4f5380'),  # far_dk (shaded blue-steel behind cloak)
        hx('909094'),  # boot_near (matching steel)
        hx('665e62'),  # boot_far (1-step shaded steel)
    )
    def post_sword(fr, mode, dy):
        sdx = 1 if mode == 'walkA' else (-1 if mode == 'walkB' else 0)
        draw_vanguard_sword(fr, dx=sdx, dy=dy)

    w2, w3, w4, w5 = build_walk_from_idle(frames[0], cx=15, leg_y=26, leg_colors=leg_colors, post_fn=post_sword, wide_stride=True)
    frames[2], frames[3], frames[4], frames[5] = w2, w3, w4, w5
    Image.fromarray(np.concatenate(frames, axis=1)).save(path)
    print('Updated', path)


def fix_arcanist():
    path = 'public/assets/sprites/arcanist.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]

    # 1. Fix stray white hair pixel (f1fafe) sitting inside the left eye socket (directly above the left eye #18101e,
    #    sandwiched horizontally between skin-shade cf8656 and skin f9cb98) across ALL 10 frames!
    white = np.array([0xf1, 0xfa, 0xfe, 255], np.uint8)
    skin_hi = np.array([0xf9, 0xcb, 0x98, 255], np.uint8)
    skin_sh = np.array([0xcf, 0x86, 0x56, 255], np.uint8)
    eye_col = np.array([0x18, 0x10, 0x1e, 255], np.uint8)
    for fi in range(10):
        f = frames[fi]
        for y in range(6, 13):
            for x in range(10, 20):
                if (f[y, x] == white).all() and (f[y, x - 1] == skin_sh).all() and (f[y, x + 1] == skin_hi).all() and (f[y + 1, x] == eye_col).all():
                    f[y, x] = skin_hi

    staff_hi = hx('574471')
    staff_dk = hx('34264d')
    robe_hi  = hx('5a3c82')
    robe_mid = hx('3c2762')
    robe_dk  = hx('34264d')

    def fix_staff(fr, sx=23, y_top=10, y_bot=29):
        for y in range(y_top, y_bot + 1):
            set_px(fr, sx,     y, staff_hi)
            set_px(fr, sx + 1, y, staff_dk)

    for fi, dy in [(0, 0), (1, 1)]:
        b = strip_outer_outline(frames[fi])
        fix_staff(b, sx=23, y_top=10 + dy, y_bot=29)
        frames[fi] = P.outline(b)

    # 2. Match Frame 0's exact robe length (hem y=28..29, matching dark boots on y=30, outline on y=31)
    base = strip_outer_outline(frames[0])
    walk_frames = []
    for mode, dy in [('walkA', 0), ('passA', -1), ('walkB', 0), ('passB', -1)]:
        fr = np.zeros((32, 32, 4), np.uint8)
        for y in range(0, 26):
            ny = y + dy
            if 0 <= ny < 32:
                fr[ny, :] = base[y, :]
        if mode == 'walkA':
            rect(fr, 10, 26, 10, 4, robe_dk)
            rect(fr, 12, 26, 6,  3, robe_mid)
            rect(fr, 15, 26, 4,  3, robe_hi)
            rect(fr, 10, 30, 2,  1, robe_dk)   # far back boot on y=30
            rect(fr, 17, 30, 3,  1, robe_mid)  # near front boot on y=30 (matching robe tone)
        elif mode == 'passA':
            rect(fr, 11, 25, 9,  4, robe_dk)
            rect(fr, 13, 25, 5,  4, robe_mid)
            rect(fr, 14, 25, 2,  4, robe_hi)
            rect(fr, 13, 29, 3,  2, robe_mid)  # planted near boot to y=30
        elif mode == 'walkB':
            rect(fr, 10, 26, 10, 4, robe_dk)
            rect(fr, 11, 26, 4,  3, robe_hi)
            rect(fr, 15, 26, 5,  3, robe_mid)
            rect(fr, 10, 30, 3,  1, robe_mid)  # near back boot on y=30
            rect(fr, 18, 30, 2,  1, robe_dk)   # far front boot on y=30
        elif mode == 'passB':
            rect(fr, 11, 25, 9,  4, robe_dk)
            rect(fr, 12, 25, 4,  4, robe_mid)
            rect(fr, 15, 25, 4,  4, robe_dk)
            rect(fr, 15, 29, 3,  2, robe_dk)   # planted far boot to y=30
        fix_staff(fr, sx=23, y_top=10 + dy, y_bot=29)
        walk_frames.append(P.outline(fr))

    frames[2], frames[3], frames[4], frames[5] = walk_frames
    Image.fromarray(np.concatenate(frames, axis=1)).save(path)
    print('Updated', path)


def fix_mender():
    path = 'public/assets/sprites/mender.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]
    # Exact Frame 0 Mender brown leather boots: 783b25 (near) & 5b312b (1-step shaded far)
    leg_colors = (
        hx('9f532d'),  # near_hi (subtle upper highlight)
        hx('783b25'),  # near_mid
        hx('5b312b'),  # far_mid
        hx('5b312b'),  # far_dk
        hx('783b25'),  # boot_near
        hx('5b312b'),  # boot_far
    )
    skirt = (hx('34847a'), hx('ffefb8'), hx('275b5b'))
    staff_hi = hx('8d6d4e')
    staff_dk = hx('5b312b')
    cloak_hi = hx('ffefb8')
    cloak_sh = hx('bda076')

    def keep_staff(fr, mode, dy):
        for y in range(22 + dy, 30):
            set_px(fr, 9,  y, staff_hi)
            set_px(fr, 10, y, staff_dk)
        for y in range(23 + dy, 28 + dy):
            set_px(fr, 8, y, cloak_hi if y < 26 + dy else cloak_sh)

    w2, w3, w4, w5 = build_walk_from_idle(frames[0], cx=15, leg_y=27, leg_colors=leg_colors, skirt=skirt, post_fn=keep_staff)
    frames[2], frames[3], frames[4], frames[5] = w2, w3, w4, w5

    f6 = strip_outer_outline(frames[6])
    for x, y in [(7, 14), (8, 15), (9, 16), (10, 17)]:
        set_px(f6, x,     y, staff_hi)
        set_px(f6, x + 1, y, staff_dk)
    frames[6] = P.outline(f6)

    Image.fromarray(np.concatenate(frames, axis=1)).save(path)
    print('Updated', path)


def fix_ranger():
    path = 'public/assets/sprites/ranger.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]
    # Exact Frame 0 Ranger brown leather boots: 9c5835 (near) & 723c29 (1-step shaded far)
    leg_colors = (
        hx('9c5835'),  # near_hi
        hx('9c5835'),  # near_mid
        hx('723c29'),  # far_mid
        hx('723c29'),  # far_dk
        hx('9c5835'),  # boot_near
        hx('723c29'),  # boot_far
    )
    w2, w3, w4, w5 = build_walk_from_idle(frames[0], cx=15, leg_y=26, leg_colors=leg_colors, wide_stride=True)
    frames[2], frames[3], frames[4], frames[5] = w2, w3, w4, w5
    Image.fromarray(np.concatenate(frames, axis=1)).save(path)
    print('Updated', path)


def fix_con():
    path = 'public/assets/sprites/con_thief.png'
    a = np.array(Image.open(path).convert('RGBA'))
    frames = [a[:, i * 32:(i + 1) * 32].copy() for i in range(10)]
    # Exact Frame 0 Con dark plum-brown boots: 664451 (near, subtle 90645f shin edge) & 483d56 (1-step shaded far)
    leg_colors = (
        hx('90645f'),  # near_hi (subtle shin highlight)
        hx('664451'),  # near_mid
        hx('483d56'),  # far_mid
        hx('483d56'),  # far_dk
        hx('664451'),  # boot_near (matching dark plum-brown)
        hx('483d56'),  # boot_far (1-step shaded)
    )
    w2, w3, w4, w5 = build_walk_from_idle(frames[0], cx=15, leg_y=26, leg_colors=leg_colors, wide_stride=True)
    frames[2], frames[3], frames[4], frames[5] = w2, w3, w4, w5
    Image.fromarray(np.concatenate(frames, axis=1)).save(path)
    print('Updated', path)


if __name__ == '__main__':
    fix_vanguard()
    fix_arcanist()
    fix_mender()
    fix_ranger()
    fix_con()
