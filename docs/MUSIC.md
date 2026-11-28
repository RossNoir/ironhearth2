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
| `dungeon_millward.mp3` | Millward Depot (dungeon). Until this file exists, the Thornmere song plays | Engine shed taken over: clanking machinery, steam, a cold electric pulse under an old Open Hearth work song |
| `zone_anvil_reaches.mp3` | Anvil Reaches (Lv 12–17). Until this file exists, the Ironhearth song plays | Mountain mining country: a slow work-song over hammer strikes and wind, brass and low drums, a little colder near the snowline |

Later, as the zones are built: `zone_ashen_quarry.mp3`,
`zone_drowned_basin.mp3`, `zone_halcyon.mp3`. Other dungeons use their zone's song.

Idea: one main Ironhearth melody arranged by tech level. Acoustic for the yard, Ironhearth and the woods;
brass and machinery for Thornmere and the Anvil Reaches; synths for Halcyon.
