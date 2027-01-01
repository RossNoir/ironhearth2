# Ironhearth 16-bit art style

Read this before making or changing any art on this branch. The target is a Super Nintendo RPG: real pixels, few colours, solid shapes. The game adds modern lighting, weather and effects on top, so the art itself stays clean.

**Look to match:** `docs/art/style16/heroes.png` (the five human heroes, already in the game). Match their proportions, palette strength and level of detail. Realistic adult proportions; no big-headed "chibi" characters.

## The rules

| | |
|---|---|
| Frame size | 32x32 normal characters, NPCs, pets and enemies. 40x40 rares. 48x48 bosses |
| On screen | The game draws every art pixel at exactly 2x. Never save art enlarged |
| Figure height | About 27 rows for an adult human in a 32px frame. Dwarves about 23, Tech Elves about 28 |
| Feet | On the second-last or last row, centred. The outline may use the last row |
| Colours | At most 16 per sheet, outline included. 3-4 shades per material |
| Outline | One pixel of `#18101e` all the way round the figure, in the file itself |
| Edges | Every pixel is fully solid or fully empty. No soft edges, glows or drop shadows |
| Shapes | Groups of the same colour. No single stray pixels, no noise, no dithering, no blended in-between colours |
| Light | From the top left |
| Colour identity | One strong colour per character that still reads at thumbnail size. Avoid brown-on-brown |
| Weapons | At least 2 pixels thick, never broken, clear of the legs when standing |
| Face | Eyes placed by hand: 1 pixel wide, `#18101e`, with skin between them |
| Facing | Right. The game mirrors it |

## Frames (one row, left to right)

- **Heroes, 10 frames:** 0-1 idle (breathing), 2-5 walk, 6 wind-up, 7 strike, 8 cast raise, 9 cast glow. Ranger: 6 is the bow draw, 7 the sword cut.
- **Enemies that move, 6 frames:** 0-1 idle, 2-5 walk, the same as the heroes' first six. For four legs, diagonal pairs move together (near front with far hind).
- **NPCs, 2 frames:** idle only. They never walk, so frame 1 is just the upper body 1px lower.
- **Ranger pets, 2 frames:** standing and mid-stride. The hawk: wings up and wings down.
- `scripts/art/woods16.py` builds all of the Whispering Woods creatures this way. Copy its approach for the next zone.

### Walking (this went wrong before)

Think **near leg** (closest to the viewer, lighter) and **far leg** (one shade darker), never left and right.

- 2: near leg forward, far leg back
- 3: near leg planted, far leg lifted and passing, body 1px higher
- 4: **far leg forward, near leg back**
- 5: **far leg planted, near leg lifted and passing**, body 1px higher

Arms swing opposite to the legs. `docs/art/style16/walk_legs.png` shows a correct set of legs. Copy the leg movement only, not that character's style.

## How to make a sheet

Image generators do not make real pixel art. They paint pictures of it with uneven, blurry pixels. So:

1. **Generate one standing pose**, large, on a flat magenta `#ff00ff` background: full body, facing right in three-quarter view, simple shapes, bold flat colours, thick weapon, no text, no shadow, no pixel-art effect. Never use magenta in the character. Do not generate walk frames.
2. **Convert it:**
   `python3 scripts/art/pixel16.py convert drawing.png base.png --height 27`
3. **Clean it up in code, pixel by pixel** (Pillow `putpixel` or small text maps): eyes, hands, weapon, outline gaps, muddy areas.
4. **Build the other frames by editing copies of that base**: move the body, redraw the legs and arms. Do not generate them.
5. **Look at it:** `python3 scripts/art/pixel16.py preview <sheet> /tmp/look` writes an enlarged picture and a moving GIF. Open both.
6. **Check it:** `python3 scripts/art/pixel16.py check <sheet>` must say OK. The check cannot judge taste, so step 5 still matters.
7. **Register it**, or the game will draw it as old art at the wrong size:
   `python3 scripts/art/pixel16.py register public/assets/sprites/vanguard.png --skin f9cb98,cf8656 --hair b26d3d,855035,63382e --cloth 4f5380,2e3052`

`--skin`, `--hair` and `--cloth` are for heroes only: they are the colours players can change, main colour first. If hair or skin shares a colour with something else (brown hair, brown boots), nudge the hair's version by 1 (`b26d3c` -> `b26d3d`) so only the hair changes. The check counts such twins as one colour. Robed characters whose legs never show: add `--robe`.

Save over the existing file name. New names need an entry in `src/core/assets.js`.

## Ground

- A tile is 16x16, drawn 2x. Either a 64x16 strip of 4 variants, or one seamless 64x64 picture that covers 4x4 tiles (better for grass, dirt and stone).
- At most 14 colours, low contrast, quieter than the characters. Whispering Woods grass should be greener and cooler than the heroes' leather and skin.
- Buildings and props already have the right pixel size (authored at 1x, drawn 2x). Leave them for now.

## Do not

- Run `gen_heroes.py`, `gen_gatewall.py`, `gen_enemies.py`, `gen_races.py` or `gen_classes.py`: they write the old art over the new sheets.
- Change game code, sheet names or frame order to fit a drawing.
- Do a whole batch before one character has been approved.
- Copy art from `graphical-update2` as it is. It is 64px art: use it for design ideas, or run `convert --frames 10 --exact` on a hero sheet.

## Where things stand

Done: the five human heroes; all Whispering Woods creatures (wolf, Fallow-Touched Wolf, boar, Bramble Boar, Slagborn, Surveyor, Grimfang); Tessa, Ilse, Hollis; grass, dirt road, water and cliff. Do not redo these.

Next, one at a time, each approved before the following one:

1. Hound (`sprites/pet_hound.png`), then lynx (`pet_lynx.png`), then hawk (`pet_hawk.png`).
2. Woods trees: `props/tree_small.png` (22x26) and `props/tree_large.png` (28x32), same sizes, drawn about 2.5x. Layered leaf clumps and a visible trunk, not a round ball. They are props, so they are not registered.

Before saying a batch is done: `python3 scripts/art/pixel16.py check`, `npm run build`, `npm run compat`, `npm test`.
