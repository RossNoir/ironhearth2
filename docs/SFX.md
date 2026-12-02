# Sound effects (v0.9.1)

Every sound below is a **synthesized placeholder** built in `src/sfx.js` — the game needs no audio files.

To replace one with a real sound, put a file in **`src/sfx/`** named exactly after it
(`crit.mp3`, `level_up.ogg`, `fireball.wav` …) and rebuild. Anything you don't replace keeps the placeholder.
Keep them short (under ~1.5 s, except `level_up`, `teleport`, `meteor`) and normalised to roughly the same loudness.

| Name | When it plays |
|---|---|
| ui_click | Any button press |
| ui_open / ui_close | A window opens / closes |
| ui_error | Not enough rage/mana, can't do that |
| coin | Gold received |
| loot | Item drops |
| splash | Stepping into water (v0.23.2) |
| wade | A slosh per stride while you wade (v0.23.2) |
| upgrade | Item drops that's an upgrade |
| equip | Equip an item |
| sell | Sell an item / sell all junk |
| learn | Learn a skill rank at a trainer |
| talent | Spend a talent point |
| quest_accept | Accept a quest |
| quest_progress | Quest objective ticks up |
| quest_complete | Objective finished / quest turned in |
| level_up | You level up (with the beam of light) |
| hit | Normal hit |
| crit | Critical hit (your crits also shake the screen) |
| hit_heavy | Shield Slam / Shield Bash |
| cleave | Cleave |
| hurt | You take damage |
| enemy_die | Enemy dies |
| ally_die | A party member dies |
| cast_start | You begin a cast |
| enemy_cast | An enemy on screen starts casting (interrupt cue) |
| interrupt | You interrupt a cast |
| telegraph | Red ground appears (dodge cue) |
| steam | Old Nine's Steam Vent goes off |
| zap | Electric blasts: Overcharge, Arc Field, Grid Discharge, a draw-cell feeding Prest |
| boss_phase | A boss changes phase |
| fireball / fire_hit | Fireball launch / impact |
| missile / arcane_hit | Arcane missile / impact |
| frost | Frost Nova |
| smite / holy_hit | Smite cast / holy impact |
| heal | Direct heal |
| renew | Renew cast (ticks are silent) |
| shield | Blink Barrier |
| taunt | Taunt |
| shout | Battle Shout |
| aegis | Aegis Wall |
| prayer | Prayer of Healing |
| halo | Divine Halo |
| meteor | Meteor falling (impact uses fire_hit) |
| rez | Resurrection |
| gather | Gather a node / use a quest object |
| potion | Drink a potion |
| hearth_cast / teleport | Hearthstone cast / arrival |
| zone | Enter a new map |
| inn | Open the inn |
| hire | Hire a party member |
| waystone | Use a waystone |

Options → **Sound Effects** volume, **Crit Shake** on/off, **Effects** Full/Reduced (fewer particles for older handhelds).
