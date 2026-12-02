#!/usr/bin/env python3
"""Project Ironhearth - playable races (v0.23.0): every class on a Dwarf, Tech Elf, Hajat and Firstforged body.
The class gear is the same code as the Human sheets (gen_gatewall.hero, gen_classes.ranger / con); only the body changes
(gen_gatewall.race_body), plus race_post() for what sits over the gear (elf ears, Hajat snout, Firstforged eyes, dwarf beard).
Writes sprites/<class>_<race>.png (the Con: con_thief_<race>.png). Human sheets are untouched.
Run: python3 scripts/art/gen_races.py [--preview]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import gen_gatewall as G
import gen_classes as K
from PIL import Image

RACES = ['dwarf', 'elf', 'hajat', 'firstforged']
_outline = G.C.outline
def _outline_with_race(self):
    G.race_post(self)
    return _outline(self)


def sheets(race):
    G.RACE = race; G.LAST.clear(); G.C.outline = _outline_with_race
    try:
        out = {}
        for k in ('vanguard', 'arcanist', 'mender'):
            out[f'{k}_{race}.png'] = G.strip([G.hero(k, 0), G.hero(k, 1)])
        out[f'ranger_{race}.png'] = G.strip([K.ranger(0), K.ranger(1), K.ranger(2)])
        out[f'con_thief_{race}.png'] = G.strip([K.con(0), K.con(1), K.con(2)])
        return out
    finally:
        G.RACE = 'human'; G.C.outline = _outline


def gen_all():
    # v0.23.4: the race sheets now come from gen_heroes.py (10 animation frames); sheets() stays as the 2-frame reference
    import gen_heroes
    gen_heroes.gen_all()


def preview(path='/tmp/races_preview.png'):
    S = 4
    names = ['vanguard', 'arcanist', 'mender', 'ranger', 'con_thief']
    sheet = Image.new('RGBA', (5 * 3 * 24 * S + 60, 5 * 24 * S + 50), G.hx('#2a3a2a'))
    for j, cls in enumerate(names):
        for i, race in enumerate(['human'] + RACES):
            f = os.path.join(G.OUT, 'sprites', f'{cls}.png' if race == 'human' else f'{cls}_{race}.png')
            im = Image.open(f).convert('RGBA'); im = im.resize((im.width * S, im.height * S), Image.NEAREST)
            sheet.paste(im, (10 + i * (3 * 24 * S + 10) // 1 if False else 10 + i * 3 * 24 * S // 1 * 0 + i * (72 * S // 1 + 10) * 0 + i * (3 * 24 * S // 1) // 1, 10 + j * (24 * S + 8)), im)
    sheet.save(path); print('preview:', path)


if __name__ == '__main__':
    gen_all(); print('race sheets written')
    if '--preview' in sys.argv: preview()
