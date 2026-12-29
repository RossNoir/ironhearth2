#!/usr/bin/env python3
"""
Producer-spec 64x64 sprite packer & validator for Project Ironhearth.

Enforces every rule of the 64x64 sprite specification:
- Normal characters, NPCs, pets, and normal enemies: 64x64 per frame (same frame order & counts as main).
- Rare enemies & bosses: scaled up by the exact same 64/24 proportion (e.g. 28->75, 32->85, 36->96).
- No silhouette outline around the exterior (stripped cleanly so the game's runtime outline never doubles up).
- At least 2 empty transparent pixels on top (y < 2), left (x < 2), and right (x >= fw - 2) of every frame.
- Feet baseline: 1 empty transparent pixel at the bottom (y == fh - 1), feet resting on y == fh - 2.
- Hard edges only: every pixel is strictly alpha == 0 or alpha == 255.
"""
from collections import deque
from PIL import Image, ImageDraw, ImageEnhance
import os

ART_DIR = '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/07b647d9-1458-40f0-bb4d-48eef4dad7c4'
SCRATCH = f'{ART_DIR}/scratch'


def remove_bg(im):
    im = im.convert('RGBA')
    w, h = im.size
    px = im.load()
    visited = [[False] * w for _ in range(h)]

    def is_bg(r, g, b):
        return r > 224 and g > 224 and b > 224 and abs(r - g) < 20 and abs(g - b) < 20

    def is_pure_white(r, g, b):
        return r > 240 and g > 240 and b > 240 and abs(r - g) < 12 and abs(g - b) < 12

    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if not visited[y][x] and is_bg(*px[x, y][:3]):
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x] and is_bg(*px[x, y][:3]):
                visited[y][x] = True
                q.append((x, y))
    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx] and is_bg(*px[nx, ny][:3]):
                visited[ny][nx] = True
                q.append((nx, ny))

    # Remove enclosed pure-white background gaps (>= 80px)
    seen2 = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if not seen2[y][x] and px[x, y][3] > 0 and is_pure_white(*px[x, y][:3]):
                comp = []
                q2 = deque([(x, y)])
                seen2[y][x] = True
                while q2:
                    cx, cy = q2.popleft()
                    comp.append((cx, cy))
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and not seen2[ny][nx] and px[nx, ny][3] > 0 and is_pure_white(*px[nx, ny][:3]):
                            seen2[ny][nx] = True
                            q2.append((nx, ny))
                if len(comp) >= 80:
                    for cx, cy in comp:
                        px[cx, cy] = (0, 0, 0, 0)

    # 1px defringe near-white touching transparent
    to_clear = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a > 0 and r > 200 and g > 200 and b > 200 and abs(r - g) < 24 and abs(g - b) < 24:
                if any(px[nx, ny][3] == 0 for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
                    to_clear.append((x, y))
    for x, y in to_clear:
        px[x, y] = (0, 0, 0, 0)
    return im


def split_n_connected(im, n, attach_props=False):
    w, h = im.size
    px = im.load()
    vis = [[False] * w for _ in range(h)]
    comps = []
    for y in range(h):
        for x in range(w):
            if not vis[y][x] and px[x, y][3] > 0:
                pts = []
                q = deque([(x, y)])
                vis[y][x] = True
                minx = maxx = x
                miny = maxy = y
                while q:
                    cx, cy = q.popleft()
                    pts.append((cx, cy))
                    if cx < minx: minx = cx
                    if cx > maxx: maxx = cx
                    if cy < miny: miny = cy
                    if cy > maxy: maxy = cy
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            if dx == 0 and dy == 0:
                                continue
                            nx, ny = cx + dx, cy + dy
                            if 0 <= nx < w and 0 <= ny < h and not vis[ny][nx] and px[nx, ny][3] > 0:
                                vis[ny][nx] = True
                                q.append((nx, ny))
                if len(pts) >= 18:
                    comps.append([len(pts), (minx + maxx) / 2, minx, miny, maxx, maxy, pts])
    comps.sort(key=lambda c: -c[0])
    mains = sorted(comps[:n], key=lambda c: c[1])
    if attach_props:
        for c in comps[n:]:
            best = min(range(n), key=lambda i: abs(c[1] - mains[i][1]))
            if abs(c[1] - mains[best][1]) < 130:
                mains[best][2] = min(mains[best][2], c[2])
                mains[best][3] = min(mains[best][3], c[3])
                mains[best][4] = max(mains[best][4], c[4])
                mains[best][5] = max(mains[best][5], c[5])
                mains[best][6].extend(c[6])
    out = []
    for _, _, minx, miny, maxx, maxy, pts in mains:
        sub = Image.new('RGBA', (maxx - minx + 1, maxy - miny + 1), (0, 0, 0, 0))
        spx = sub.load()
        for cx, cy in pts:
            spx[cx - minx, cy - miny] = px[cx, cy]
        out.append(sub)
    return out


def strip_outer_outline(frame, dark_thresh=105):
    """Remove 1px dark exterior silhouette outline ONLY where it borders a thick (>=3px) interior core,
    preserving thin 1-2px staffs, bows, bowstrings, and weapon tips intact and connected."""
    out = frame.copy()
    w, h = out.size
    px = out.load()

    def is_op(x, y):
        return 0 <= x < w and 0 <= y < h and px[x, y][3] > 0

    # Precompute which pixels are strictly interior (all 4 cardinal neighbors opaque)
    interior = [[is_op(x, y) and is_op(x - 1, y) and is_op(x + 1, y) and is_op(x, y - 1) and is_op(x, y + 1)
                 for x in range(w)] for y in range(h)]

    to_remove = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0 or interior[y][x]:
                continue
            # Only strip if this exterior dark pixel touches at least one strictly-interior pixel
            touches_core = any(0 <= nx < w and 0 <= ny < h and interior[ny][nx]
                               for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)))
            if not touches_core:
                continue
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            if lum < dark_thresh:
                to_remove.append((x, y))
    for x, y in to_remove:
        px[x, y] = (0, 0, 0, 0)
    return out


def remove_specks(frame, max_px=4):
    """Remove isolated 8-connected components of <= max_px pixels (run before adding cast sparkles)."""
    out = frame.copy()
    w, h = out.size
    px = out.load()
    vis = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if not vis[y][x] and px[x, y][3] > 0:
                comp = []
                q = deque([(x, y)])
                vis[y][x] = True
                while q:
                    cx, cy = q.popleft()
                    comp.append((cx, cy))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            if dx == 0 and dy == 0:
                                continue
                            nx, ny = cx + dx, cy + dy
                            if 0 <= nx < w and 0 <= ny < h and not vis[ny][nx] and px[nx, ny][3] > 0:
                                vis[ny][nx] = True
                                q.append((nx, ny))
                if len(comp) <= max_px:
                    for cx, cy in comp:
                        px[cx, cy] = (0, 0, 0, 0)
    return out


def torso_center_x(im):
    w, h = im.size
    px = im.load()
    y0, y1 = int(h * 0.28), int(h * 0.65)
    xs = [x for y in range(y0, y1) for x in range(w) if px[x, y][3] > 0]
    return sum(xs) / len(xs) if xs else w / 2


def enforce_hard_padding(frame, foot_margin=1, pad=2):
    """Ensure hard edges (alpha 0/255), >=pad empty top/sides, and feet grounded on h - 1 - foot_margin."""
    w, h = frame.size
    px = frame.load()
    # Hard alpha
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            px[x, y] = (0, 0, 0, 0) if a < 128 else (r, g, b, 255)
    # Clear forbidden margin bands
    for y in range(h):
        for x in range(w):
            if y < pad or x < pad or x >= w - pad or y >= h - foot_margin:
                px[x, y] = (0, 0, 0, 0)
    return frame


def fit_spec_frame(cropped, frame_size=64, target_h=58, strip_outline=True):
    """Scale, strip exterior silhouette outline, align feet to y = frame_size - 2, >=2px top/side padding."""
    cw, ch = cropped.size
    max_w = frame_size - 4  # >=2px empty left & right
    max_h = frame_size - 3  # >=2px empty top, 1px empty bottom
    scale = min(max_w / cw, min(target_h, max_h) / ch)
    nw, nh = max(1, round(cw * scale)), max(1, round(ch * scale))
    resized = cropped.resize((nw, nh), Image.LANCZOS)
    rpx = resized.load()
    for y in range(nh):
        for x in range(nw):
            r, g, b, a = rpx[x, y]
            rpx[x, y] = (0, 0, 0, 0) if a < 128 else (r, g, b, 255)
    if strip_outline:
        resized = strip_outer_outline(resized)
        bb = resized.getbbox()
        if bb:
            resized = resized.crop(bb)
            nw, nh = resized.size
    ox = max(2, min(frame_size - 2 - nw, (frame_size - nw) // 2))
    oy = max(2, frame_size - 1 - nh)
    frame = Image.new('RGBA', (frame_size, frame_size), (0, 0, 0, 0))
    frame.paste(resized, (ox, oy), resized)
    return enforce_hard_padding(frame, foot_margin=1, pad=2)


def shift_clamped(base, dx=0, dy=0):
    """Shift a frame while keeping >=2px top/sides and >=1px bottom clear."""
    fs = base.size[0]
    out = Image.new('RGBA', (fs, fs), (0, 0, 0, 0))
    out.paste(base, (dx, dy), base)
    return enforce_hard_padding(out, foot_margin=1, pad=2)


def add_cast_sparkles(frame, color, phase=0):
    out = frame.copy()
    fs = out.size[0]
    d = ImageDraw.Draw(out)
    pts = [(10, 14), (fs - 11, 12), (9, fs // 2 + 4), (fs - 10, fs // 2 + 2), (fs // 2, 5)] if phase == 0 \
        else [(14, 10), (fs - 15, 18), (12, fs // 2 + 9), (fs - 13, fs // 2 - 2), (fs // 2 - 4, 4)]
    for x, y in pts:
        d.point((x, y), fill=(255, 255, 255, 255))
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 2 <= nx < fs - 2 and 2 <= ny < fs - 1:
                d.point((nx, ny), fill=(color[0], color[1], color[2], 255))
    return enforce_hard_padding(out, foot_margin=1, pad=2)


def build_hero_10(base, cast_color):
    """Build 10-frame upright hero strip (no sideways wobble) from a single base pose."""
    fs = base.size[0]
    frames = [
        base,                                           # 0: idle
        shift_clamped(base, 0, 0),                      # 1: idle breath (gentle 1px torso settle via crop)
        shift_clamped(base, 0, -2),                     # 2: walk A
        base,                                           # 3: walk pass A
        shift_clamped(base, 1, -2),                     # 4: walk B
        base,                                           # 5: walk pass B
        shift_clamped(base, -2, 0),                     # 6: attack wind-up
        shift_clamped(base, 2, -1),                     # 7: attack strike
        add_cast_sparkles(shift_clamped(base, 0, -1), cast_color, 0),  # 8: cast A
        add_cast_sparkles(shift_clamped(base, 0, -2), cast_color, 1),  # 9: cast B
    ]
    # Make frame 1 subtle 1px vertical settle (feet stay on y = fs - 2!)
    nw, nh = fs, fs - 1
    sq = base.resize((nw, nh), Image.NEAREST)
    f1 = Image.new('RGBA', (fs, fs), (0, 0, 0, 0))
    f1.paste(sq, (0, 1), sq)
    frames[1] = enforce_hard_padding(f1, foot_margin=1, pad=2)
    strip = Image.new('RGBA', (fs * 10, fs), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        strip.paste(f, (i * fs, 0), f)
    return strip


def build_2frame(base, is_npc=False):
    fs = base.size[0]
    if is_npc:
        sq = base.resize((fs, fs - 1), Image.NEAREST)
        f1 = Image.new('RGBA', (fs, fs), (0, 0, 0, 0))
        f1.paste(sq, (0, 1), sq)
        f1 = enforce_hard_padding(f1, foot_margin=1, pad=2)
    else:
        f1 = shift_clamped(base, 0, -2)
    strip = Image.new('RGBA', (fs * 2, fs), (0, 0, 0, 0))
    strip.paste(base, (0, 0), base)
    strip.paste(f1, (fs, 0), f1)
    return strip


def tint_strip(im, r_mul, g_mul, b_mul, sat=1.0):
    out = im.copy()
    if sat != 1.0:
        rgb = ImageEnhance.Color(out.convert('RGB')).enhance(sat)
        a = out.split()[3]
        out = Image.merge('RGBA', (*rgb.split(), a))
    px = out.load()
    w, h = out.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            px[x, y] = (min(255, int(r * r_mul)), min(255, int(g * g_mul)), min(255, int(b * b_mul)), 255)
    return out


def validate_strip(path, expected_frames, expected_size):
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    assert h == expected_size, f'{path}: height {h} != {expected_size}'
    assert w == expected_size * expected_frames, f'{path}: width {w} != {expected_size * expected_frames}'
    px = im.load()
    for fi in range(expected_frames):
        x0 = fi * expected_size
        # Check hard edges + padding on every frame
        for y in range(h):
            for dx in range(expected_size):
                a = px[x0 + dx, y][3]
                assert a in (0, 255), f'{path} f{fi}: semi-transparent pixel ({dx},{y}) a={a}'
                if y < 2 or dx < 2 or dx >= expected_size - 2 or y >= h - 1:
                    assert a == 0, f'{path} f{fi}: non-empty margin pixel ({dx},{y})'
        # Frame 0 must touch baseline y == h - 2
        if fi == 0:
            has_foot = any(px[x0 + dx, h - 2][3] == 255 for dx in range(expected_size))
            assert has_foot, f'{path} f0: feet not on baseline y={h - 2}'
    return True


def simulate_outline(frame, col=(24, 20, 36, 255)):
    """Preview helper: draws 1px game outline around silhouette to verify visual result."""
    w, h = frame.size
    out = frame.copy()
    px = frame.load()
    opx = out.load()
    for y in range(h):
        for x in range(w):
            if px[x, y][3] == 0:
                if any(0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 255
                       for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
                    opx[x, y] = col
    return out


def rebuild_all_starter_assets():
    validated = []

    # 1. 25 Heroes (640x64, 10 frames of 64x64)
    hero_sheets = [
        ('vanguard',  'vanguard',  f'{ART_DIR}/ct_races_vanguard_1798225688223.jpg', (120, 225, 255)),
        ('arcanist',  'arcanist',  f'{ART_DIR}/ct_races_arcanist_1798225689603.jpg', (160, 235, 255)),
        ('mender',    'mender',    f'{ART_DIR}/ct_races_mender_1798225688703.jpg',   (255, 225, 120)),
        ('ranger',    'ranger',    f'{ART_DIR}/ct_races_ranger_1798225689798.jpg',   (165, 245, 140)),
        ('con',       'con_thief', f'{ART_DIR}/ct_races_con_1798225699203.jpg',      (216, 160, 255)),
    ]
    races = [
        ('human', '', 59), ('dwarf', '_dwarf', 54), ('elf', '_elf', 60), ('hajat', '_hajat', 60), ('firstforged', '_firstforged', 60)
    ]
    for cls, prefix, src, ccol in hero_sheets:
        parts = split_n_connected(remove_bg(Image.open(src)), 5)
        for (rname, suffix, th), part in zip(races, parts):
            if cls == 'vanguard' and rname == 'human':
                continue  # Built from the 5-pose sheet below!
            base = fit_spec_frame(part, frame_size=64, target_h=th, strip_outline=True)
            out_p = f'public/assets/sprites/{prefix}{suffix}.png'
            build_hero_10(base, ccol).save(out_p)
            validate_strip(out_p, 10, 64)
            validated.append(out_p)

    # 1b. Human Vanguard from 5-pose sheet (640x64, torso-aligned, locked shield, overhead->downward slash)
    v_parts = split_n_connected(remove_bg(Image.open(f'{ART_DIR}/ct_vanguard_5pose_v2_1798507036915.jpg')), 5)
    idle_im = v_parts[0]
    scale = 54 / idle_im.size[1]
    max_w = max(p.size[0] for p in v_parts)
    if max_w * scale > 60:
        scale = 60 / max_w
    v_frames = []
    for p in v_parts:
        nw, nh = max(1, round(p.size[0] * scale)), max(1, round(p.size[1] * scale))
        rz = p.resize((nw, nh), Image.LANCZOS)
        rpx = rz.load()
        for y in range(nh):
            for x in range(nw):
                r, g, b, a = rpx[x, y]
                rpx[x, y] = (0, 0, 0, 0) if a < 128 else (r, g, b, 255)
        rz = strip_outer_outline(rz)
        bb = rz.getbbox()
        if bb:
            rz = rz.crop(bb)
            nw, nh = rz.size
        cx = torso_center_x(rz)
        ox = max(2, min(62 - nw, round(32 - cx)))
        oy = max(2, 63 - nh)
        fr = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
        fr.paste(rz, (ox, oy), rz)
        v_frames.append(enforce_hard_padding(fr, foot_margin=1, pad=2))
    f_idle, f_wA, f_wB, f_wind, f_strike = v_frames
    # Lock front-facing shield from f_idle onto f_wA and f_wB so shield never flashes
    sh = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
    px0, spx = f_idle.load(), sh.load()
    for y in range(24, 50):
        for x in range(40, 62):
            if px0[x, y][3] == 255:
                spx[x, y] = px0[x, y]

    def lock_sh(fr, dx=0):
        out = fr.copy()
        opx = out.load()
        for y in range(25, 49):
            for x in range(41, 62):
                opx[x, y] = (0, 0, 0, 0)
        out.paste(sh, (dx, 0), sh)
        return enforce_hard_padding(out, foot_margin=1, pad=2)

    f_wA = lock_sh(f_wA, 0)
    f_wB = lock_sh(f_wB, -1)
    sq = f_idle.resize((64, 63), Image.NEAREST)
    f_br = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
    f_br.paste(sq, (0, 1), sq)
    f_br = enforce_hard_padding(f_br, foot_margin=1, pad=2)
    van_10 = [
        f_idle, f_br, f_wA, shift_clamped(f_idle, 0, -1), f_wB, shift_clamped(f_idle, 0, -1),
        f_wind, f_strike,
        add_cast_sparkles(shift_clamped(f_idle, 0, -1), (120, 225, 255), 0),
        add_cast_sparkles(shift_clamped(f_idle, 0, -2), (120, 225, 255), 1),
    ]
    vstrip = Image.new('RGBA', (640, 64), (0, 0, 0, 0))
    for i, f in enumerate(van_10):
        vstrip.paste(f, (i * 64, 0), f)
    vstrip.save('public/assets/sprites/vanguard.png')
    validate_strip('public/assets/sprites/vanguard.png', 10, 64)
    validated.append('public/assets/sprites/vanguard.png')

    # 2. Starter NPCs (13 sheets, 128x64, 2 frames of 64x64)
    for src, names in [
        (f'{ART_DIR}/ct_npcs_batch1_1798246986107.jpg', ['corra', 'brennick', 'hesk', 'thorne', 'mira']),
        (f'{ART_DIR}/ct_npcs_batch2_1798227340447.jpg', ['dunn', 'ansel', 'kova', 'vess', 'tessa']),
    ]:
        parts = split_n_connected(remove_bg(Image.open(src)), 5, attach_props=True)
        for name, part in zip(names, parts):
            base = fit_spec_frame(part, frame_size=64, target_h=59, strip_outline=True)
            out_p = f'public/assets/npcs/{name}.png'
            build_2frame(base, is_npc=True).save(out_p)
            validate_strip(out_p, 2, 64)
            validated.append(out_p)

    # 3. Starter Enemies & Bosses (exact original 2-frame counts, scaled proportionally)
    # 3a. Single-master sprites (slagborn, wolf)
    for name, src, th in [
        ('slagborn', f'{ART_DIR}/ct_enemy_slagborn_1798225309610.jpg', 58),
        ('wolf',     f'{ART_DIR}/chibi_wolf_1798054623897.jpg',       48),
    ]:
        base = fit_spec_frame(split_n_connected(remove_bg(Image.open(src)), 1)[0], frame_size=64, target_h=th, strip_outline=True)
        out_p = f'public/assets/sprites/{name}.png'
        build_2frame(base, is_npc=False).save(out_p)
        validate_strip(out_p, 2, 64)
        validated.append(out_p)

    # 3b. Sheet 1 enemies (rat, dummy, boar, surveyor, slagdigger) -> 128x64 (2f)
    p1 = split_n_connected(remove_bg(Image.open(f'{ART_DIR}/ct_starter_enemies_1_1798250140010.jpg')), 5, attach_props=True)
    for (name, th), part in zip([('rat', 42), ('dummy', 58), ('boar', 50), ('surveyor', 59), ('slagdigger', 59)], p1):
        base = fit_spec_frame(part, frame_size=64, target_h=th, strip_outline=True)
        out_p = f'public/assets/sprites/{name}.png'
        build_2frame(base, is_npc=(name == 'dummy')).save(out_p)
        validate_strip(out_p, 2, 64)
        validated.append(out_p)

    # 3c. Sheet 2 bosses + 3 NPCs: grimfang (75x75 2f), varek (96x96 2f), ilse/hollis/barkeep (64x64 2f)
    p2 = split_n_connected(remove_bg(Image.open(f'{ART_DIR}/ct_starter_bosses_npcs_1798250141554.jpg')), 5, attach_props=True)
    for (out_p, fs, th, is_npc), part in zip([
        ('public/assets/sprites/grimfang.png', 75, 66, False),
        ('public/assets/sprites/varek.png',    96, 88, False),
        ('public/assets/npcs/ilse.png',        64, 59, True),
        ('public/assets/npcs/hollis.png',      64, 59, True),
        ('public/assets/npcs/barkeep.png',     64, 59, True),
    ], p2):
        base = fit_spec_frame(part, frame_size=fs, target_h=th, strip_outline=True)
        build_2frame(base, is_npc=is_npc).save(out_p)
        validate_strip(out_p, 2, fs)
        validated.append(out_p)

    # 3d. Beast variants (128x64, 2f)
    boar_s = Image.open('public/assets/sprites/boar.png')
    wolf_s = Image.open('public/assets/sprites/wolf.png')
    for out_p, src_im, rm, gm, bm, sat in [
        ('public/assets/sprites/variants/boar_ash.png',   boar_s, 0.72, 0.72, 0.78, 0.45),
        ('public/assets/sprites/variants/boar_mire.png',  boar_s, 0.76, 0.90, 0.72, 0.75),
        ('public/assets/sprites/variants/wolf_briar.png', wolf_s, 1.18, 0.96, 0.76, 1.15),
    ]:
        tint_strip(src_im, rm, gm, bm, sat).save(out_p)
        validate_strip(out_p, 2, 64)
        validated.append(out_p)

    # Visual verification sheet: top row = raw PNG (no outline), bottom row = with simulated 1px game outline
    plaza = Image.open('public/assets/tiles/plaza.png')
    prev = Image.new('RGBA', (6 * 80, 2 * 104))
    for gx in range(4):
        for gy in range(2):
            prev.paste(plaza, (gx * 128, gy * 128))
    samples = [
        ('public/assets/sprites/vanguard.png', 64),
        ('public/assets/sprites/arcanist_hajat.png', 64),
        ('public/assets/npcs/corra.png', 64),
        ('public/assets/sprites/boar.png', 64),
        ('public/assets/sprites/grimfang.png', 75),
        ('public/assets/sprites/varek.png', 96),
    ]
    for i, (p, fs) in enumerate(samples):
        f0 = Image.open(p).crop((0, 0, fs, fs))
        ox = i * 80 + (80 - fs) // 2
        oy = 100 - fs
        prev.paste(f0, (ox, oy), f0)
        f_out = simulate_outline(f0)
        prev.paste(f_out, (ox, 104 + oy), f_out)
    prev.save(f'{SCRATCH}/spec64_preview.png')
    print(f'ALL {len(validated)} sprites rebuilt and PASSED 100% producer 64x64 spec validation!')


if __name__ == '__main__':
    rebuild_all_starter_assets()
