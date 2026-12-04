# Ironhearth music

One looping song per major zone. Put the files in `public/assets/audio/` with these exact names.
MP3 or OGG (change the extension in `src/music.js` for OGG), a seamless loop of about 1.5 to 3 minutes, around 128 kbps.
A missing file just stays silent, so tracks can arrive in any order. Songs crossfade when you change zones.

| File | Plays in | Feel |
|---|---|---|
| `title.mp3` | Title screen | done |
| `zone_hearthgate.mp3` | Hearthgate Rail Yard (starting zone) | Hopeful, night, steam and lanterns |
| `zone_ironhearth.mp3` | Ironhearth | Warm frontier capital, acoustic and brass |
| `zone_woods.mp3` | Whispering Woods | Exploration, pastoral with a hint of unease |
| `zone_slagborn.mp3` | Slagborn Hollow (dungeon) | Industrial cave, dread |
| `zone_thornmere.mp3` | Thornmere Vale (`zone_thornmere_vale.mp3` also works) | Pastoral farm valley gone sour: folk fiddle over a low electrical hum |
| `dungeon_millward_depot.mp3` | Millward Depot (dungeon). Until this file exists, the Thornmere song plays | Engine shed taken over: clanking machinery, steam, a cold electric pulse under an old Open Hearth work song |
| `dungeon_grimfang.mp3` | Grimfang's Den (cave dungeon). Until this file exists, the Woods song plays | Animal den under the forest: low drums, breath and growls, the Woods melody turned predatory |
| `inn.mp3` | Every inn interior. Until this file exists, the inn plays the song of the zone it's in | Warm tavern: hearth crackle, fiddle or lute, low chatter, a place to rest |
| `zone_anvil_reaches.mp3` | Anvil Reaches (Lv 12–17). Until this file exists, the Ironhearth song plays | Mountain mining country: a slow work-song over hammer strikes and wind, brass and low drums, a little colder near the snowline |
| `dungeon_shaft_nine.mp3` | Shaft Nine (dungeon). Until this file exists, the Anvil Reaches song plays | Deep mine under the cartel: dripping water, a lift cable groaning, tense low strings |
| `zone_ashen_quarry.mp3` | Ashen Quarry. Until this file exists, the Anvil Reaches song plays | done |
| `dungeon_assay_vault.mp3` | The Assay Vault (dungeon). Until this file exists, the Ashen Quarry song plays | Cold counting-house under the quarry: a ticking scale, brass, four motifs (one per power) that come together for the Standard |
| `zone_sunken_ruins.mp3` | Drowned Basin (Lv 18–20). The filename stays `sunken_ruins`: that's what the code looks for. Until this file exists, the Thornmere song plays | Flooded dredging basin: slow water, bells under the surface, a low pump pulse |
| `dungeon_sunken_archive.mp3` | The Sunken Archive (dungeon). Until this file exists, the Basin song plays | Flooded records hall: the Basin song stripped back, a slow pulse that quickens with the flood timer |

Later, as the zones are built: `zone_halcyon.mp3`. Zones not yet built (Greyspine, Rimewall, Sunscar, Fallowmarch) have no music wired yet.

Idea: one main Ironhearth melody arranged by tech level. Acoustic for the yard, Ironhearth and the woods;
brass and machinery for Thornmere and the Anvil Reaches; synths for Halcyon.
