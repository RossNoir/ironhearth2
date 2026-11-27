#!/usr/bin/env python3
"""PLACEHOLDER title art. Replace by dropping your own files into public/assets/title/:
   title_bg.png    - full background (16:9 works best; pixel art scales crisply)
   title_logo.png  - logo on a solid MAGENTA (#FF00FF) background; the game keys the magenta out
This script only exists so the title screen looks right before real art arrives.
"""
import os, random, sys
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, OUT
from PIL import Image, ImageDraw, ImageFont


def bg():
    W, H = 320, 180
    c = C(W, H); rnd = random.Random(3)
    # dusk sky gradient (banded for a pixel look)
    sky = ['#141a3a', '#1b2150', '#272a63', '#3b2f6e', '#59397a', '#7d4a82', '#a85d7e', '#d4795f', '#f0a05a']
    for i, col in enumerate(sky):
        y0 = int(i * 100 / len(sky)); c.r(0, y0, W, 100 - y0 + 1, hx(col))
    for _ in range(70):
        y = rnd.randrange(0, 60); c.p(rnd.randrange(W), y, hx(rnd.choice(['#ffffff', '#cfd6ff', '#ffe9a8'])))
    # moon
    c.e(246, 14, 262, 30, hx('#f3efd8')); c.e(250, 14, 266, 30, hx('#27286a')); c.e(246, 14, 262, 30, hx('#efe6c0')); c.e(251, 13, 267, 29, hx('#2b2c6a'))
    # far mountains
    for x in range(W):
        h = 58 + int(14 * __import__('math').sin(x / 23.0) + 8 * __import__('math').sin(x / 9.0 + 2))
        c.r(x, h, 1, 100 - h + 30, hx('#2a2550'))
    # mid forest ridge
    for x in range(W):
        h = 88 + int(7 * __import__('math').sin(x / 11.0) + 4 * __import__('math').sin(x / 4.3))
        c.r(x, h, 1, 100, hx('#17233a'))
    for x in range(0, W, 5):
        h = 84 + int(6 * __import__('math').sin(x / 11.0))
        c.r(x, h - 4, 3, 5, hx('#17233a')); c.r(x + 1, h - 7, 1, 3, hx('#17233a'))
    # ground
    c.r(0, 118, W, 62, hx('#0f1a24'))
    for x in range(0, W, 2):
        c.p(x, 118 + rnd.randrange(3), hx('#1d2f2c'))
    # distant Gatewall: wall + two towers + gate with warm glow
    wx = 70
    c.r(wx, 100, 180, 22, hx('#2a3042')); c.r(wx, 100, 180, 2, hx('#4a5166'))
    for x in range(wx, wx + 180, 6): c.r(x, 97, 3, 3, hx('#2a3042'))
    for tx in (wx - 8, wx + 168):
        c.r(tx, 78, 20, 44, hx('#323a50')); c.r(tx, 78, 20, 2, hx('#58627f'))
        for x in range(tx, tx + 20, 5): c.r(x, 74, 3, 4, hx('#323a50'))
        c.r(tx + 8, 90, 4, 8, hx('#ffb03b')); c.r(tx + 9, 91, 2, 5, hx('#ffe08a'))
        c.r(tx + 4, 74, 12, 1, hx('#17111f'))
        c.r(tx + 9, 62, 2, 12, hx('#17111f')); c.r(tx + 11, 62, 7, 4, hx('#b8321e'))
    c.r(wx + 78, 96, 24, 26, hx('#17111f')); c.r(wx + 80, 98, 20, 24, hx('#ffb03b')); c.r(wx + 83, 101, 14, 21, hx('#ffd36b'))
    c.r(wx + 88, 98, 4, 24, hx('#8c3f31'))
    # cyan magic conduit running along the wall
    for x in range(wx + 6, wx + 170, 4): c.p(x, 108, hx('#59e6ff')); c.p(x + 1, 108, hx('#1fa6d4'))
    # road to the gate + lamps
    for y in range(122, 180):
        t = (y - 122) / 58.0; half = int(10 + t * 78)
        c.r(160 - half, y, half * 2, 1, hx('#3a3328' if y % 2 else '#40382c'))
    for (lx, ly) in [(110, 130), (210, 130), (80, 150), (240, 150), (40, 170), (280, 170)]:
        c.r(lx, ly - 14, 2, 14, hx('#101820')); c.r(lx - 1, ly - 18, 4, 4, hx('#ffb03b')); c.p(lx, ly - 17, hx('#fff2b0'))
        for dy in range(-4, 5):
            for dx in range(-6, 7):
                if dx * dx + dy * dy * 2 < 30: c.p(lx + dx, ly - 16 + dy, hx('#ffb03b')) if (dx + dy) % 3 == 0 and c.im.getpixel((min(max(lx + dx, 0), W - 1), ly - 16 + dy))[:3] != (255, 176, 59) and False else None
    # foreground trees (dark silhouettes) left/right
    for (tx, sc) in [(14, 1.0), (40, 0.8), (292, 1.0), (268, 0.85)]:
        c.r(tx - 2, 130, 5, 50, hx('#0a1118'))
        c.e(int(tx - 22 * sc), int(92), int(tx + 22 * sc), int(146), hx('#0c1620'))
        c.e(int(tx - 15 * sc), int(80), int(tx + 15 * sc), int(120), hx('#0c1620'))
    # embers drifting up
    for _ in range(26):
        x, y = rnd.randrange(W), rnd.randrange(60, 170); c.p(x, y, hx(rnd.choice(['#ffb03b', '#ff7a2a', '#ffd36b'])))
    c.im.convert('RGB').save(os.path.join(OUT, 'title', 'title_bg.png'))


def logo():
    # drawn at 1x then the game scales it; magenta background is keyed out at runtime
    W, H = 200, 64
    im = Image.new('RGBA', (W, H), (255, 0, 255, 255)); d = ImageDraw.Draw(im)
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', 25)
    sub = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 8)
    d.fontmode = '1'
    text = 'IRONHEARTH'
    tw = d.textlength(text, font=font); x0 = (W - tw) / 2; y0 = 10
    for ox, oy in [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, 1), (-1, 1), (1, -1), (0, 2), (1, 2)]:
        d.text((x0 + ox, y0 + oy), text, font=font, fill=(23, 17, 31, 255))
    d.text((x0, y0 + 1), text, font=font, fill=(124, 45, 18, 255))
    # gold gradient by row
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).text((x0, y0), text, font=font, fill=255)
    mask = mask.point(lambda v: 255 if v > 110 else 0)
    px = im.load(); m = mask.load()
    for y in range(H):
        for x in range(W):
            if m[x, y]:
                t = max(0.0, min(1.0, (y - y0) / 24.0))
                px[x, y] = (int(255 - 40 * t), int(226 - 90 * t), int(120 - 80 * t), 255)
    d.rectangle([40, 44, W - 41, 45], fill=(23, 17, 31, 255)); d.rectangle([41, 44, W - 42, 44], fill=(255, 176, 59, 255))
    st = 'THE EMBER OF THE WHISPERING WOODS'
    sw = d.textlength(st, font=sub)
    for ox, oy in [(-1, 0), (1, 0), (0, -1), (0, 1)]: d.text(((W - sw) / 2 + ox, 50 + oy), st, font=sub, fill=(23, 17, 31, 255))
    d.text(((W - sw) / 2, 50), st, font=sub, fill=(255, 226, 150, 255))
    im.convert('RGB').save(os.path.join(OUT, 'title', 'title_logo.png'))


if __name__ == '__main__':
    os.makedirs(os.path.join(OUT, 'title'), exist_ok=True)
    bg(); logo(); print('placeholder title art written')
