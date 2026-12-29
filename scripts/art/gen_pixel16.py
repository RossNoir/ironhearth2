#!/usr/bin/env python3
"""
Project Ironhearth — Pixel-Native 16-Bit RPG Character Generator (32x32 native -> 2x nearest-neighbor 64x64).

Matches the iconic 16-bit SNES/FFVI/Chrono Trigger pixel aesthetic:
- Authored on a crisp 32x32 pixel grid (1 art pixel = 2x2 pixels in the 64x64 output frame).
- Simple 1x2 dark pixel eyes, rounded heads, bold 10-14 color shaded clusters, zero muddy gradients.
- True 10-frame animations matching src/render/entities.js heroFrame():
    0: idle0       1: idle1 (breathe)
    2: walk0 (L)   3: walk1 (pass)    4: walk2 (R)   5: walk3 (pass)
    6: atk0 (wind-up / Ranger bow draw)
    7: atk1 (downward-forward strike / Ranger short-sword slash)
    8: cast0 (raise)   9: cast1 (raise + radiant glow)
- Producer 64x64 spec compliant:
    * No outer silhouette outline (game adds it at runtime)
    * >=2 empty pixels on top/left/right of every 64x64 frame
    * Feet baseline 1px up from bottom (y = 62 in 64x64)
    * Hard edges only (alpha strictly 0 or 255)
"""
import sys
from PIL import Image
sys.path.insert(0, 'scripts/art')
from spec64 import validate_strip, SCRATCH

# ---- Palette helpers ----
def hx(h):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)

def sh(c, f):
    return (
        max(0, min(255, int(c[0] * f))),
        max(0, min(255, int(c[1] * f))),
        max(0, min(255, int(c[2] * f))),
        255,
    )

# Shared core colors (aligned with src/recolor.js HSL bands!)
EYE      = hx('#231826')
SKIN     = hx('#e8b88a')
SKIN_HI  = hx('#f7d5b0')
SKIN_SH  = hx('#c28b5e')
LEATHER  = hx('#7a4d2e')
LEATH_HI = hx('#a66e44')
LEATH_SH = hx('#50311d')
BOOT     = hx('#543826')
BOOT_HI  = hx('#785239')
BOOT_SH  = hx('#362218')
STEEL    = hx('#9aa7b8')
STEEL_HI = hx('#d2dce8')
STEEL_SH = hx('#616d80')
GOLD     = hx('#dfa93c')
GOLD_HI  = hx('#fae078')
GOLD_SH  = hx('#9c6b1c')
CYAN     = hx('#68e4ff')
CYAN_HI  = hx('#d6fbff')
CYAN_SH  = hx('#2996ba')
WOOD     = hx('#8c5a32')
WOOD_HI  = hx('#ba814d')
WOOD_SH  = hx('#57341b')
WHITE    = hx('#f2ede4')
WHITE_SH = hx('#c7bfb2')


class Grid32:
    """Crisp 32x32 pixel-art canvas (feet baseline at y=30, leaving y=31 empty -> 2px bottom, shifted 1px down at 64x64 for exact y=62)."""
    def __init__(self):
        self.im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
        self.px = self.im.load()

    def p(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 1 <= x <= 30 and 1 <= y <= 30:
            self.px[x, y] = c

    def r(self, x, y, w, h, c):
        for dy in range(int(h)):
            for dx in range(int(w)):
                self.p(x + dx, y + dy, c)

    def line(self, x0, y0, x1, y1, c):
        x0, y0, x1, y1 = int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1))
        dx, dy = abs(x1 - x0), abs(y1 - y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        err = dx - dy
        while True:
            self.p(x0, y0, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 > -dy:
                err -= dy
                x0 += sx
            if e2 < dx:
                err += dx
                y0 += sy

    def to_64(self):
        """Scale 2x nearest-neighbor into 64x64 with feet resting on y=62 (1 empty bottom row) and >=2px top/sides."""
        up = self.im.resize((64, 64), Image.NEAREST)
        # Shift down 1px so y=30 (rows 60..61) lands on rows 61..62, leaving y=63 empty and y=0..1 empty!
        out = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
        out.paste(up, (0, 1), up)
        # Guarantee forbidden margins are strictly empty
        px = out.load()
        for y in range(64):
            for x in range(64):
                if y < 2 or x < 2 or x >= 62 or y >= 63:
                    px[x, y] = (0, 0, 0, 0)
        return out


# 10 engine poses: (body_dy, leg_mode, arm_mode, cape_sway)
POSES = [
    (0,  'idle',  'idle',  0),   # 0: idle0
    (1,  'idle',  'idle',  0),   # 1: idle1 (gentle 1px settle, feet stay planted!)
    (0,  'walkA', 'walkA', 1),   # 2: walk0 (near leg forward, far leg back)
    (-1, 'pass',  'pass',  0),   # 3: walk1 (narrow passing, 1px lift)
    (0,  'walkB', 'walkB', 1),   # 4: walk2 (far leg forward, near leg back)
    (-1, 'pass',  'pass',  0),   # 5: walk3 (narrow passing, 1px lift)
    (0,  'brace', 'atk0',  1),   # 6: atk0 (wind-up / Ranger bow draw)
    (1,  'lunge', 'atk1',  2),   # 7: atk1 (downward-forward strike / Ranger sword slash)
    (0,  'idle',  'cast0', 1),   # 8: cast0 (raise)
    (-1, 'idle',  'cast1', 2),   # 9: cast1 (raise + glow)
]


def draw_head(g, cx, top_y, hair_base, hair_hi, hair_sh, style='spiky'):
    """Rounded 8x7 16-bit head with iconic 1x2 dark eyes (like FFVI / Chrono Trigger / user reference)."""
    # Face base (rounded corners)
    g.r(cx - 3, top_y + 2, 7, 5, SKIN)
    g.r(cx - 2, top_y + 7, 5, 1, SKIN_SH)  # chin shade
    g.r(cx - 3, top_y + 2, 2, 4, SKIN_SH)  # back-cheek shadow
    g.r(cx,     top_y + 2, 3, 2, SKIN_HI)  # forehead/cheek highlight
    # Iconic 1x2 dark pixel eyes (facing right: left eye at cx+1, right eye at cx+3)
    g.p(cx + 1, top_y + 4, EYE); g.p(cx + 1, top_y + 5, EYE)
    g.p(cx + 3, top_y + 4, EYE); g.p(cx + 3, top_y + 5, EYE)

    # Hair crown & style
    g.r(cx - 3, top_y,     7, 2, hair_base)
    g.r(cx - 2, top_y - 1, 5, 1, hair_hi)
    g.r(cx - 4, top_y + 1, 2, 4, hair_sh)  # back hair
    g.p(cx - 2, top_y + 2, hair_base)      # sideburn
    g.p(cx - 1, top_y + 1, hair_hi)        # hair shine
    g.p(cx + 1, top_y + 1, hair_hi)
    if style == 'spiky':
        g.p(cx - 4, top_y, hair_base)
        g.p(cx + 4, top_y + 1, hair_base)
        g.p(cx,     top_y + 2, hair_base)  # bangs
        g.p(cx + 2, top_y + 2, hair_base)
    elif style == 'swept':
        g.r(cx - 5, top_y + 1, 2, 2, hair_base)
        g.p(cx - 5, top_y + 3, hair_sh)
        g.p(cx + 4, top_y + 1, hair_hi)
        g.p(cx + 2, top_y + 2, hair_base)
    elif style == 'ponytail':
        # Chestnut ponytail bouncing behind head
        g.r(cx - 6, top_y + 1, 2, 4, hair_base)
        g.p(cx - 6, top_y + 1, hair_hi)
        g.p(cx - 7, top_y + 3, hair_sh)
        g.p(cx - 6, top_y + 5, hair_sh)
        g.p(cx + 1, top_y + 2, hair_base)
        g.p(cx + 3, top_y + 2, hair_sh)
    elif style == 'ranger':
        g.p(cx - 4, top_y + 1, hair_base)
        g.p(cx + 3, top_y + 1, hair_base)
        g.p(cx + 1, top_y + 2, hair_base)


def draw_legs(g, cx, leg_y, mode, pant, pant_sh, boot=BOOT, boot_hi=BOOT_HI, boot_sh=BOOT_SH, robe=None, robe_hi=None, robe_sh=None):
    """True alternating 16-bit legs grounded on y=30 (never wobbling, wide->narrow->opposite->narrow)."""
    if robe is not None:
        # Flowing robe skirt with clear stepping boots peeking underneath!
        g.r(cx - 4, leg_y, 8, 6, robe)
        g.r(cx - 4, leg_y, 2, 6, robe_sh)
        g.r(cx + 1, leg_y, 2, 5, robe_hi)
        if mode == 'idle':
            g.r(cx - 3, 29, 2, 2, boot_sh); g.p(cx - 2, 29, boot)
            g.r(cx + 1, 29, 3, 2, boot);    g.p(cx + 2, 29, boot_hi)
        elif mode == 'pass':
            g.r(cx - 3, leg_y, 7, 5, robe)
            g.r(cx - 1, 28, 3, 2, boot);    g.p(cx, 28, boot_hi)
        elif mode == 'walkA':
            # Near foot forward (+3), far foot trailing back (-4)
            g.r(cx - 5, leg_y + 2, 2, 4, robe_sh)
            g.r(cx - 4, 29, 2, 2, boot_sh)
            g.r(cx + 2, 29, 3, 2, boot);    g.p(cx + 3, 29, boot_hi)
        elif mode == 'walkB':
            # Far foot forward (+2), near foot back (-3) with dark-front/light-back swap
            g.r(cx - 4, leg_y + 2, 2, 4, robe_sh)
            g.r(cx - 3, 29, 3, 2, boot);    g.p(cx - 2, 29, boot_hi)
            g.r(cx + 1, 29, 2, 2, boot_sh)
        elif mode in ('brace', 'lunge'):
            sp = 1 if mode == 'lunge' else 0
            g.r(cx - 5 - sp, leg_y + 1, 10 + sp * 2, 5, robe)
            g.r(cx - 5 - sp, 29, 3, 2, boot_sh)
            g.r(cx + 2 + sp, 29, 3, 2, boot); g.p(cx + 3 + sp, 29, boot_hi)
        return

    # Articulated pants + boots (Vanguard, Ranger)
    if mode == 'idle':
        # Back leg (left)
        g.r(cx - 3, leg_y, 2, 4, pant_sh)
        g.r(cx - 3, 28, 3, 3, boot_sh); g.p(cx - 2, 28, boot)
        # Front leg (right)
        g.r(cx + 1, leg_y, 2, 4, pant)
        g.r(cx + 1, 28, 3, 3, boot); g.p(cx + 2, 28, boot_hi)
    elif mode == 'pass':
        # Narrow passing stride (legs together, 1px higher)
        g.r(cx - 1, leg_y, 3, 4, pant)
        g.r(cx - 2, leg_y + 1, 1, 3, pant_sh)
        g.r(cx - 1, 27, 3, 3, boot); g.p(cx, 27, boot_hi)
    elif mode == 'walkA':
        # Left/near leg striding FORWARD (right), far leg trailing BACK (left)
        g.r(cx - 4, leg_y + 1, 2, 3, pant_sh)
        g.r(cx - 5, 28, 3, 2, boot_sh)  # lifted back heel
        g.r(cx + 1, leg_y, 2, 4, pant)
        g.r(cx + 2, 28, 3, 3, boot); g.p(cx + 3, 28, boot_hi)
    elif mode == 'walkB':
        # Opposite stride: far leg stepping FORWARD (right, shaded), near leg striding BACK (left, bright)
        g.r(cx + 1, leg_y + 1, 2, 3, pant_sh)
        g.r(cx + 2, 28, 3, 3, boot_sh)
        g.r(cx - 3, leg_y, 2, 4, pant)
        g.r(cx - 4, 28, 3, 3, boot); g.p(cx - 3, 28, boot_hi)
    elif mode == 'brace':
        g.r(cx - 4, leg_y, 2, 4, pant_sh)
        g.r(cx - 5, 28, 3, 3, boot_sh)
        g.r(cx + 2, leg_y, 2, 4, pant)
        g.r(cx + 2, 28, 3, 3, boot); g.p(cx + 3, 28, boot_hi)
    elif mode == 'lunge':
        g.r(cx - 5, leg_y + 1, 3, 3, pant_sh)
        g.r(cx - 6, 28, 3, 3, boot_sh)
        g.r(cx + 2, leg_y, 3, 4, pant)
        g.r(cx + 3, 28, 3, 3, boot); g.p(cx + 4, 28, boot_hi)


def draw_cast_aura(g, cx, cy, col, col_hi):
    for dx, dy in [(-9, -6), (9, -7), (-10, 4), (10, 3), (0, -11)]:
        g.p(cx + dx, cy + dy, col_hi)
        for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            g.p(cx + dx + ox, cy + dy + oy, col)


# ==================== 1. VANGUARD ====================
def render_vanguard(pose_idx):
    g = Grid32()
    dy, leg_m, arm_m, sway = POSES[pose_idx]
    cx = 15 + (1 if arm_m == 'atk1' else 0)
    ty = 16 + dy  # torso top
    NAVY, NAVY_HI, NAVY_SH = hx('#2d4173'), hx('#4664a8'), hx('#1c284a')
    HAIR, HAIR_HI, HAIR_SH = hx('#7a4b2a'), hx('#a86d3e'), hx('#4c2d18')

    # Flowing navy cape behind body
    g.r(cx - 7 - sway, ty + 1, 4 + sway, 9, NAVY)
    g.r(cx - 7 - sway, ty + 6, 3 + sway, 4, NAVY_SH)
    g.p(cx - 5 - sway, ty + 2, NAVY_HI)

    # Legs (steel greaves + dark pants)
    draw_legs(g, cx, 24, leg_m, hx('#3b404f'), hx('#262936'), STEEL, STEEL_HI, STEEL_SH)

    # Steel breastplate + navy surcoat + belt
    g.r(cx - 4, ty, 8, 8, STEEL)
    g.r(cx - 4, ty, 2, 8, STEEL_SH)
    g.r(cx - 1, ty + 1, 3, 3, STEEL_HI)
    g.r(cx - 3, ty, 6, 2, NAVY)            # navy collar scarf
    g.r(cx - 4, ty + 6, 8, 2, LEATHER)     # belt
    g.r(cx,     ty + 6, 2, 2, GOLD_HI)     # gold buckle
    g.r(cx - 1, ty + 8, 3, 2, NAVY_HI)     # tabard flap
    # Rounded steel pauldrons with Zeal cyan gem
    g.r(cx - 5, ty, 3, 3, STEEL_HI); g.p(cx - 3, ty + 1, CYAN)
    g.r(cx + 3, ty, 2, 3, STEEL);    g.p(cx + 4, ty + 1, CYAN)

    # Head
    draw_head(g, cx, 9 + dy, HAIR, HAIR_HI, HAIR_SH, style='spiky')

    # Front-facing round shield (LOCKED front angle on idle/walk so it NEVER flashes!)
    def draw_shield(sx, sy):
        g.r(sx - 2, sy - 3, 5, 7, GOLD)
        g.r(sx - 3, sy - 2, 7, 5, GOLD)
        g.r(sx - 2, sy - 2, 5, 5, STEEL)
        g.r(sx - 1, sy - 2, 3, 2, STEEL_HI)
        g.r(sx,     sy,     2, 2, GOLD_HI)  # boss
        g.p(sx - 2, sy + 2, GOLD_SH)

    sh_x = cx + 6 + (1 if arm_m == 'walkB' else 0)
    sh_y = ty + 4 + (0 if arm_m not in ('cast0', 'cast1') else -3)
    draw_shield(sh_x, sh_y)

    # Broadsword + sword arm
    if arm_m in ('idle', 'pass', 'walkA', 'walkB'):
        sw_dx = -1 if arm_m == 'walkA' else (1 if arm_m == 'walkB' else 0)
        g.r(cx - 5 + sw_dx, ty + 3, 2, 4, STEEL)
        g.p(cx - 5 + sw_dx, ty + 6, SKIN)
        # Hilt + blade angled cleanly down-right
        g.r(cx - 6 + sw_dx, ty + 6, 3, 1, GOLD)
        g.line(cx - 4 + sw_dx, ty + 6, cx + 3 + sw_dx, ty + 9, STEEL_HI)
        g.line(cx - 4 + sw_dx, ty + 7, cx + 2 + sw_dx, ty + 10, STEEL_SH)
    elif arm_m == 'atk0':
        # Overhead wind-up!
        g.r(cx - 6, ty - 2, 2, 4, STEEL_HI)
        g.p(cx - 6, ty - 3, GOLD_HI)
        g.line(cx - 5, ty - 3, cx + 1, ty - 8, STEEL_HI)
        g.line(cx - 4, ty - 3, cx + 2, ty - 7, STEEL)
    elif arm_m == 'atk1':
        # Downward-forward slash follow-through!
        g.r(cx - 1, ty + 4, 3, 2, STEEL_HI)
        g.r(cx + 1, ty + 5, 2, 2, GOLD_HI)
        g.line(cx + 3, ty + 6, cx + 11, ty + 10, STEEL_HI)
        g.line(cx + 2, ty + 7, cx + 10, ty + 11, STEEL)
    elif arm_m in ('cast0', 'cast1'):
        # Heroic Battle Shout: sword raised high!
        g.r(cx - 6, ty - 2, 2, 4, STEEL_HI)
        g.r(cx - 7, ty - 3, 3, 1, GOLD_HI)
        g.line(cx - 6, ty - 4, cx - 2, ty - 11, STEEL_HI)
        g.line(cx - 5, ty - 4, cx - 1, ty - 10, CYAN if arm_m == 'cast1' else STEEL)
        if arm_m == 'cast1':
            draw_cast_aura(g, cx, ty, CYAN, CYAN_HI)
    return g.to_64()


# ==================== 2. ARCANIST ====================
def render_arcanist(pose_idx):
    g = Grid32()
    dy, leg_m, arm_m, sway = POSES[pose_idx]
    cx = 15
    ty = 16 + dy
    ROBE, ROBE_HI, ROBE_SH = hx('#4b3688'), hx('#7459bd'), hx('#2c1f54')
    HAIR, HAIR_HI, HAIR_SH = hx('#d9dce8'), hx('#f5f7ff'), hx('#9aa0b8')

    # Flowing cloak tail
    g.r(cx - 6 - sway, ty + 3, 3 + sway, 9, ROBE_SH)
    g.p(cx - 5 - sway, ty + 11, GOLD)

    # Robed lower body + stepping boots
    draw_legs(g, cx, 23, leg_m, ROBE_SH, ROBE_SH, BOOT, BOOT_HI, BOOT_SH, robe=ROBE, robe_hi=ROBE_HI, robe_sh=ROBE_SH)

    # High-collared Zeal coat-robe + gold trim + cyan crystal clasp
    g.r(cx - 4, ty, 8, 8, ROBE)
    g.r(cx - 4, ty, 2, 8, ROBE_SH)
    g.r(cx + 1, ty + 1, 2, 6, ROBE_HI)
    g.r(cx - 4, ty - 1, 8, 2, ROBE_HI)  # high Zeal collar
    g.line(cx - 3, ty + 1, cx - 3, ty + 8, GOLD)
    g.line(cx + 2, ty + 1, cx + 2, ty + 8, GOLD)
    g.r(cx, ty + 1, 2, 2, CYAN_HI); g.p(cx, ty + 2, CYAN)  # crystal clasp

    # Head (swept silver hair)
    draw_head(g, cx, 9 + dy, HAIR, HAIR_HI, HAIR_SH, style='swept')

    # Ornate slender crystal staff
    if arm_m in ('idle', 'pass', 'walkA', 'walkB'):
        sx = cx + 6
        g.r(cx + 3, ty + 2, 3, 2, ROBE_HI); g.p(cx + 5, ty + 3, SKIN)
        g.line(sx, ty - 3, sx, 29, hx('#3a2e52'))
        g.line(sx + 1, ty - 2, sx + 1, 29, hx('#5c4c7a'))
        g.r(sx - 1, ty - 6, 3, 3, CYAN); g.p(sx, ty - 5, CYAN_HI); g.p(sx, ty - 3, GOLD)
    elif arm_m == 'atk0':
        g.r(cx - 5, ty + 2, 2, 2, SKIN)
        g.line(cx - 8, ty - 2, cx + 3, ty + 7, hx('#4a3b68'))
        g.r(cx - 9, ty - 4, 3, 3, CYAN); g.p(cx - 8, ty - 3, CYAN_HI)
    elif arm_m == 'atk1':
        g.r(cx + 4, ty + 2, 3, 2, ROBE_HI); g.p(cx + 6, ty + 2, SKIN)
        g.line(cx - 2, ty + 5, cx + 11, ty + 1, hx('#4a3b68'))
        g.r(cx + 10, ty - 1, 3, 3, CYAN_HI); g.p(cx + 11, ty, CYAN)
    elif arm_m in ('cast0', 'cast1'):
        # Both hands raising glowing cyan crystal staff HIGH overhead!
        g.r(cx + 2, ty - 2, 2, 3, ROBE_HI); g.p(cx + 3, ty - 3, SKIN)
        g.line(cx + 2, ty - 9, cx + 6, ty + 7, hx('#4a3b68'))
        g.r(cx + 1, ty - 12, 3, 4, CYAN_HI); g.p(cx + 2, ty - 10, CYAN)
        if arm_m == 'cast1':
            draw_cast_aura(g, cx + 2, ty - 4, CYAN, CYAN_HI)
    return g.to_64()


# ==================== 3. MENDER ====================
def render_mender(pose_idx):
    g = Grid32()
    dy, leg_m, arm_m, sway = POSES[pose_idx]
    cx = 15
    ty = 16 + dy
    TEAL, TEAL_HI, TEAL_SH = hx('#247a6c'), hx('#3da894'), hx('#154d45')
    HAIR, HAIR_HI, HAIR_SH = hx('#7a4424'), hx('#a86336'), hx('#4c2814')
    LAMP, LAMP_HI = hx('#f5b83d'), hx('#fff5b8')

    # Ivory traveling cloak behind
    g.r(cx - 6 - sway, ty + 2, 3 + sway, 10, WHITE_SH)
    g.r(cx - 5 - sway, ty + 2, 2, 8, WHITE)

    # Tunic + boots
    draw_legs(g, cx, 23, leg_m, TEAL_SH, TEAL_SH, BOOT, BOOT_HI, BOOT_SH, robe=TEAL, robe_hi=TEAL_HI, robe_sh=TEAL_SH)

    # Emerald-teal tunic + ivory shoulder mantle + leather belt
    g.r(cx - 4, ty, 8, 8, TEAL)
    g.r(cx - 4, ty, 2, 8, TEAL_SH)
    g.r(cx,     ty + 2, 2, 6, TEAL_HI)
    g.r(cx - 5, ty, 10, 3, WHITE)          # ivory traveling mantle
    g.r(cx - 5, ty + 2, 10, 1, WHITE_SH)
    g.r(cx - 4, ty + 5, 8, 2, LEATHER)     # leather belt + pouch
    g.p(cx + 1, ty + 5, GOLD_HI)

    # Head (chestnut ponytail)
    draw_head(g, cx, 9 + dy, HAIR, HAIR_HI, HAIR_SH, style='ponytail')

    # Brass hearth-lantern staff
    if arm_m in ('idle', 'pass', 'walkA', 'walkB'):
        sx = cx - 6
        g.p(cx - 5, ty + 3, SKIN)
        g.line(sx, ty - 2, sx, 29, WOOD)
        g.line(sx + 1, ty - 2, sx + 1, 29, WOOD_SH)
        g.r(sx - 1, ty - 6, 3, 4, GOLD); g.r(sx, ty - 5, 2, 2, LAMP_HI); g.p(sx, ty - 6, GOLD_SH)
    elif arm_m == 'atk0':
        g.line(cx - 9, ty - 3, cx + 2, ty + 7, WOOD)
        g.r(cx - 10, ty - 5, 3, 3, GOLD); g.p(cx - 9, ty - 4, LAMP_HI)
    elif arm_m == 'atk1':
        g.p(cx + 4, ty + 3, SKIN)
        g.line(cx - 1, ty + 6, cx + 10, ty, WOOD)
        g.r(cx + 9, ty - 2, 3, 4, GOLD); g.r(cx + 10, ty - 1, 2, 2, LAMP_HI)
    elif arm_m in ('cast0', 'cast1'):
        # Lantern staff raised high + free hand lifted in prayer!
        g.r(cx + 4, ty - 1, 2, 2, WHITE); g.p(cx + 6, ty - 2, SKIN)
        g.line(cx - 6, ty - 7, cx - 8, ty + 6, WOOD)
        g.r(cx - 7, ty - 11, 4, 4, GOLD); g.r(cx - 6, ty - 10, 2, 2, LAMP_HI)
        if arm_m == 'cast1':
            draw_cast_aura(g, cx, ty - 4, LAMP, LAMP_HI)
    return g.to_64()


# ==================== 4. RANGER ====================
def render_ranger(pose_idx):
    g = Grid32()
    dy, leg_m, arm_m, sway = POSES[pose_idx]
    cx = 15
    ty = 16 + dy
    CLOAK, CLOAK_HI, CLOAK_SH = hx('#356b38'), hx('#559452'), hx('#1f4223')
    HAIR, HAIR_HI, HAIR_SH = hx('#6b4226'), hx('#99623a'), hx('#422614')

    # Quiver of arrows on back + forest-green scout cloak
    g.r(cx - 7, ty - 3, 3, 5, LEATHER_SH := LEATH_SH)
    g.p(cx - 7, ty - 4, WHITE); g.p(cx - 5, ty - 4, WHITE)
    g.r(cx - 6 - sway, ty + 1, 3 + sway, 10, CLOAK)
    g.r(cx - 6 - sway, ty + 6, 2 + sway, 5, CLOAK_SH)

    # Articulated ranger legs + boots
    draw_legs(g, cx, 24, leg_m, hx('#495238'), hx('#2e3624'), BOOT, BOOT_HI, BOOT_SH)

    # Brown leather scout tunic + green shoulder cowl + belt
    g.r(cx - 4, ty, 8, 8, LEATHER)
    g.r(cx - 4, ty, 2, 8, LEATH_SH)
    g.r(cx,     ty + 2, 3, 4, LEATH_HI)
    g.r(cx - 5, ty, 10, 2, CLOAK_HI)       # green scout collar
    g.r(cx - 4, ty + 6, 8, 2, LEATH_SH)    # belt
    g.p(cx + 1, ty + 6, GOLD_HI)

    # Head
    draw_head(g, cx, 9 + dy, HAIR, HAIR_HI, HAIR_SH, style='ranger')

    # Weapons: Frame 6 = BOW DRAW, Frame 7 = SHORT-SWORD MELEE SLASH, Frame 8-9 = COMMAND CAST
    if arm_m in ('idle', 'pass', 'walkA', 'walkB'):
        # Recurve bow held steadily on right + sheathed short-sword at left hip
        bx = cx + 6
        g.p(cx + 4, ty + 4, SKIN)
        g.line(bx, ty - 2, bx + 2, ty + 3, WOOD_HI)
        g.line(bx + 2, ty + 3, bx, ty + 9, WOOD)
        g.line(bx, ty - 2, bx, ty + 9, WHITE_SH)  # bowstring
        g.line(cx - 5, ty + 6, cx - 2, ty + 9, STEEL)  # hip sword
    elif arm_m == 'atk0':
        # TRUE BOW DRAW aiming right!
        g.r(cx + 2, ty + 2, 4, 2, LEATH_HI); g.p(cx + 6, ty + 2, SKIN)
        g.p(cx,     ty + 2, SKIN)
        g.line(cx + 6, ty - 3, cx + 8, ty + 2, WOOD_HI)
        g.line(cx + 8, ty + 2, cx + 6, ty + 7, WOOD)
        g.line(cx + 6, ty - 3, cx + 1, ty + 2, WHITE)  # drawn bowstring!
        g.line(cx + 1, ty + 2, cx + 6, ty + 7, WHITE)
        g.line(cx + 1, ty + 2, cx + 10, ty + 2, WOOD_HI)  # arrow shaft
        g.p(cx + 11, ty + 2, STEEL_HI)                     # arrowhead
    elif arm_m == 'atk1':
        # TRUE SHORT-SWORD MELEE SLASH!
        g.r(cx + 1, ty + 4, 2, 2, SKIN)
        g.r(cx + 2, ty + 5, 2, 1, GOLD)
        g.line(cx + 4, ty + 5, cx + 11, ty + 9, STEEL_HI)
        g.line(cx + 3, ty + 6, cx + 10, ty + 10, STEEL)
    elif arm_m in ('cast0', 'cast1'):
        # Focus / Sic 'Em command signal (hand raised high!)
        g.r(cx - 5, ty - 4, 2, 5, LEATH_HI); g.p(cx - 5, ty - 5, SKIN)
        g.line(cx + 6, ty - 1, cx + 8, ty + 4, WOOD_HI)
        g.line(cx + 8, ty + 4, cx + 6, ty + 9, WOOD)
        g.line(cx + 6, ty - 1, cx + 6, ty + 9, WHITE_SH)
        if arm_m == 'cast1':
            draw_cast_aura(g, cx, ty - 3, hx('#98f078'), hx('#e4ffcf'))
    return g.to_64()


def simulate_2x_outline(frame64, col=(34, 24, 30, 255)):
    """Simulate a 1px (on 32x32 grid = 2px on 64x64) game silhouette outline for preview comparison."""
    s = frame64.resize((32, 32), Image.NEAREST)
    px = s.load()
    out = s.copy()
    opx = out.load()
    for y in range(32):
        for x in range(32):
            if px[x, y][3] == 0:
                if any(0 <= nx < 32 and 0 <= ny < 32 and px[nx, ny][3] == 255
                       for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
                    opx[x, y] = col
    return out.resize((64, 64), Image.NEAREST)


def main():
    builders = [
        ('vanguard', render_vanguard),
        ('arcanist', render_arcanist),
        ('mender',   render_mender),
        ('ranger',   render_ranger),
    ]
    grass = Image.open('public/assets/tiles/grass.png')
    path_t = Image.open('public/assets/tiles/path.png')
    # Preview: 4 rows (classes) x 6 key poses (idle, walkA, pass, walkB, atk0/bow, atk1/strike, cast1 -> 7 cols!)
    cols = [0, 2, 3, 4, 6, 7, 9]
    prev = Image.new('RGBA', (len(cols) * 72, len(builders) * 72))
    for gx in range(5):
        for gy in range(3):
            prev.paste(grass if gy != 1 else path_t, (gx * 128, gy * 128))

    for r, (name, fn) in enumerate(builders):
        strip = Image.new('RGBA', (640, 64), (0, 0, 0, 0))
        frames = [fn(i) for i in range(10)]
        for i, f in enumerate(frames):
            strip.paste(f, (i * 64, 0), f)
        out_p = f'public/assets/sprites/{name}.png'
        strip.save(out_p)
        validate_strip(out_p, 10, 64)
        print(f'Generated & validated pixel-native 16-bit {out_p} (640x64)')
        for c, fi in enumerate(cols):
            fo = simulate_2x_outline(frames[fi])
            prev.paste(fo, (c * 72 + 4, r * 72 + 4), fo)

    prev.save(f'{SCRATCH}/pixel16_4heroes_preview.png')
    print('Saved pixel16_4heroes_preview.png')


if __name__ == '__main__':
    main()
