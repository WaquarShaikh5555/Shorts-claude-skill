# Building your own mcbot toolkit (in-game mode)

The in-game mode of `minecraft-shorts` (`skills/minecraft-shorts/references/mode-ingame.md`) needs a toolkit that is
not in this repo: it holds game files that can't be shared. Without it, Claude falls back to the script-only mode (you
play, record and cut in Replay Mod yourself). This page is the map for building your own `$MCBOT_DIR` with Claude.
Build it one step at a time and test each step before the next.

## Versions

- Minecraft **Java 1.21.4**, Fabric, on both server and client. ServerReplay writes the Flashback format only from
  1.21.4; newer versions are untested.
- Render with **Flashback**, not Replay Mod. Sodium is optional (works with Flashback on 1.21.4, no speed gain).
- One server at a time (same ports).

## Folder layout

```
$MCBOT_DIR/
  server-1214/     Fabric 1.21.4 server + ServerReplay, RCON on
  client-1214/     Fabric 1.21.4 client + Flashback + your auto-render mod (launched from the CLI, e.g. portablemc)
  autorender_fb/   source of the auto-render mod
  fx.js            in-world graphics over RCON
  <take>.js        one Mineflayer script per take
  ingame/cam_fb.py     take log -> camera keyframes (shots.json)
  ingame/render_fb.py  replay + shots.json -> mp4, no clicks
  ingame/mix.py        VO + game SFX + music
```

## Steps

1. **Server.** Fabric 1.21.4 + ServerReplay, RCON enabled, `replay encoding set flashback`. Record an area with
   `replay start chunks from <x1> <z1> to <x2> <z2>`, so no real player has to be online.
2. **Bot.** Mineflayer (offline mode) acts the scene from a JS script. The take logs every key moment
   (`mark` + epoch ms) and its start time `t0`. The camera follows the log, so a reshoot needs no retiming.
3. **Graphics.** Labels, numbers and floating blocks = display entities summoned over RCON
   (`text_display` / `block_display` / `item_display` + `interpolation_duration`). ServerReplay records them and the
   interpolation renders smooth at 60 fps. Keep one RCON command in flight at a time.
4. **Camera.** A Python script turns the take log into keyframes per tick. A keyframe position is the camera's feet:
   the eye is 1.62 blocks higher, so subtract 1.62 or every subject sits low in frame.
5. **Render without clicks.** A small Fabric mod in the client opens the replay in Flashback, sets the keyframes from
   a JSON file and queues the export. Flashback has no public API for this: have Claude read Flashback's classes
   first and reach them by reflection. Check Flashback's license before you share such a mod.
6. **Sound + finish.** VO is the master clock (ElevenLabs or your own recording + word timings), then game sounds on
   the logged fx events, music, captions (`captions` skill).

## Traps

- **Replay clock != take clock.** ServerReplay can stall at `replay start`: offset = (take `t0` - replay metadata
  date) / 1000. Render one still at a known fx time to check it.
- **Forceload** every chunk that holds graphics for the whole take, or they vanish; kill old fx (`@e[tag=fx]`) after
  each take.
- **First frames** of an export can show half-loaded chunks: add a short pre-roll and trim it.
- A camera outside the recorded area renders sky only; past ~230 blocks from the subject it renders fog.
- `/particle` and real explosions are not recorded; fireworks are.
- A display entity inside a solid block renders black: give it a light override.
- Look at a contact sheet of every shot before you call a render done.
