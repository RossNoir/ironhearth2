#!/usr/bin/env python3
"""Project Ironhearth - profession trainers (v0.13). 24x24, 2 frames, drawn 2x in game.
Run: python3 scripts/art/gen_professions.py
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gen_gatewall import C, hx, shade, strip, humanoid, INK, GLOW, GLOW2, CYAN, SKIN


def dunn(frame):
    """Forgemaster Dunn: broad smith, leather apron, soot, a hammer over the shoulder and a glowing ingot."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[2], hx('#3b2418'), hx('#7a3e2c'), hx('#3a2e28'), hx('#17111f'), hair_style='bald', belt=hx('#8a6a2a'), tabard=hx('#5a3a24'))
    c.r(9, 9 + by, 6, 2, hx('#3b2418'))                                    # beard
    c.p(10, 13 + by, hx('#2a2226')); c.p(14, 15 + by, hx('#2a2226'))      # soot
    c.r(18, 2 + by, 1, 12, hx('#7d5232')); c.box(16, 1 + by, 5, 3, hx('#8d929e'))   # hammer
    c.box(3, 15 + by, 4, 3, hx('#e8604f')); c.r(4, 15 + by, 2, 1, hx('#ffd36b'))   # hot ingot in tongs
    c.r(5, 14 + by, 1, 1, hx('#43464f'))
    return c.outline()


def ansel(frame):
    """Shrinekeeper Ansel: long ember-red robe, lantern-staff with a floating mote, warm-gold trim."""
    c = C(24, 24)
    by = humanoid(c, frame, SKIN[1], hx('#e8e4f4'), hx('#8a2e22'), hx('#5a1e18'), hx('#17111f'), hair_style='long', robe=hx('#7a2a20'), belt=hx('#c9a24a'))
    c.r(10, 11 + by, 4, 7, hx('#c9a24a')); c.r(11, 11 + by, 2, 7, hx('#ffd36b'))   # stole
    c.r(19, 4 + by, 1, 16, hx('#7d5232')); c.box(17, 1 + by, 5, 4, hx('#c9a24a')); c.r(18, 2 + by, 3, 2, hx('#ffb03b'))   # lantern
    c.p(21, 0 + (1 - by), hx('#ffe08a')); c.p(16, 6 + by, hx('#ffd36b'))                                                    # motes
    return c.outline()


if __name__ == '__main__':
    strip([dunn(0), dunn(1)]).save('npcs', 'dunn.png')
    strip([ansel(0), ansel(1)]).save('npcs', 'ansel.png')
    print('profession trainers written')
