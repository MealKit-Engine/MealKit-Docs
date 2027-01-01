# Sound and feedback

Sound and "game feel" (camera shake, screen flash, hit stop) are data. Sound designers change them without touching code, and the changes are heard at once, even during play.

## Sound events

Game code plays a **sound event** by name, never a file: `ctx.audio.play("hit", position, {{"speed", 9.0f}})`, or `ctx.audio.play2D("click")` for sounds with no position.
Events live in `assets/sounds.events`. Sound designers edit it in **MkAudio**, the audio tool of the MealKit family (below); it is also plain text that can be edited by hand:

```text
# MealKit audio events. Edit them in MkAudio or by hand
@format audio-events 2

mixbus ambience
parent music
volume 0.6

mixbus music
duckBy voice
duckVolume 0.35

event hit
clips sounds/hit_1.wav sounds/hit_2.wav sounds/hit_3.wav
param speed
paramMin 3
paramMax 15
volumeAtMin 0.2
```

An `event <name>` block is one event and a `mixbus <name>` block defines a bus; `music <name>` and `snapshot <name>` blocks are described below. Keys that are left out keep their defaults. The event keys are:

| Keys | Meaning |
|---|---|
| `clips`, `container` | Sound files (paths under `assets/`, separated by spaces). `random` picks one each time, `switch` picks by the parameter, `blend` crossfades by the parameter, `sequence` plays them in order, one per play, `shuffle` plays every clip once in random order before any comes again, `layer` plays all of them together |
| `weights` | For `random`: how often each clip is picked next to the others, one number per clip (`3 1`; missing is 1, 0 is never) |
| `avoid` | For `random`: this many last picks are not picked again (default 1; 0 allows the same clip twice in a row) |
| `chance` | How likely a play is heard at all, 0 to 1 (default 1). A miss is dropped with the reason "chance" |
| `scatterMin`, `scatterMax`, `scatterHeight` | For 3D sounds: each play is heard from a random place this many meters around its position, and up to `scatterHeight` above or below it. For birds, leaves or distant shots |
| `param`, `paramMin`, `paramMax` | The parameter that drives the container and the curves |
| `volume`, `pitch`, `volumeRandom`, `pitchRandom` | Base volume and pitch, and random variation each time |
| `volumeAtMin` ... `lowpassAtMax` | Curves: volume, pitch and low-pass filter at the start and end of the parameter range |
| `delay`, `delayRandom` | Seconds before the sound starts, and up to this much more at random |
| `fadeIn`, `fadeOut` | Seconds to fade in, and the shortest fade when the sound is stopped |
| `repeatMin`, `repeatMax` | For ambience such as birds: after a clip ends the next one plays after a time between the two (seconds), until the sound is stopped |
| `spatial`, `minDistance`, `maxDistance` | 3D position; full volume within the minimum distance, silent beyond the maximum |
| `falloff` | How it gets quieter in between: `linear` (default), `inverse` (as in open air: fast near the sound, then a long quiet tail) or `squared` (between the two) |
| `doppler` | How much the pitch changes when the sound or the listener moves (1 is real, 0 is off, the default) |
| `bus` | Mix bus: `music`, `sfx`, `ui`, `voice`, or a bus defined with `mixbus` |
| `loop`, `stream` | Loop; stream from disk instead of loading into memory (music) |
| `bank` | The clips are in memory only while this bank is loaded (below) |
| `priority`, `maxInstances`, `steal`, `cooldown` | Voice management (below) |
| `occlusionVolume`, `occlusionLowpass` | How a 3D sound is heard when something stands between it and the listener: volume multiplier and low-pass cutoff when fully blocked (defaults 0.35 and 1200 Hz) |
| `subtitle`, `subtitleSeconds` | A game string key shown at the bottom of the screen when the sound plays (players turn subtitles on or off in the settings), and for how long. Plays of the same key share one line. The screen is `assets/ui/subtitles.ui` |
| `lineWait` | For dialogue lines (below): the seconds a line waits for its turn before it is dropped (default 5) |

A `mixbus` block sets a bus's `parent` (default `master`) and its mix `volume`, which is multiplied by the player's volume setting for that bus.
`reverb true` gives the bus reverb from reverb zones (below). `duckBy <bus>` lowers this bus while anything plays on the other bus or its children: down to `duckVolume`, in `duckAttack` seconds, and back in `duckRelease` seconds. Voice lines over music is the usual case. The other effects of a bus are in [Bus effects](#bus-effects).
The file is reloaded when it changes, also during play. The engine moves the listener with the camera.
Files written in format 1 (engine 0.7.12 and older) read as they are.
Projects made with engine 0.5.1 or older have `assets/sounds.table` instead; the engine still reads it with a warning, and `tools\upgrade_project.ps1` converts it to `sounds.events`.

### Presets

A `preset` block holds values that many events share, such as the distance and the variation of every footstep. An event starts from it with `base` and writes only what differs:

```text
@format audio-events 3

preset footstep
volumeRandom 0.1
pitchRandom 0.05
maxDistance 25

event step_wood
base footstep
clips sounds/step_wood_1.wav sounds/step_wood_2.wav

event step_giant
base footstep
clips sounds/step_giant.wav
maxDistance 80
```

When the preset changes, every event made from it follows, except where it has its own value. A preset can have a `base` too. Presets come before the events in the file.

### Parameters and curves

`param` with `volumeAtMin` ... `lowpassAtMax` is the short form: one parameter and straight lines. An event can also declare any number of parameters, and curves with as many points as needed:

```text
event engine
clips sounds/engine.wav
loop true
parameter rpm
rpm.max 7000
rpm.speed 4000
parameter far
far.max 120
far.source distance
curve rpm pitch 0:0.6 3000:1:smooth 7000:1.5
curve far lowpass 10:20000:exp 120:1500
```

`parameter rpm` declares one, and the lines that begin with `rpm.` set it:

| Line | Meaning |
|---|---|
| `.min`, `.max` | The range (0 to 1 if left out); values outside it are cut off |
| `.default` | The value when nobody gives one (the minimum if left out) |
| `.speed` | How fast it moves to a new value, in units per second (0 is at once). A new sound starts right at its value |
| `.source` | The engine measures it: `distance` (meters to the listener), `angle` (degrees from where the listener looks, 0 to 180) or `speed` (how fast the sound moves, in meters per second; the game moves it with `setPosition`) |
| `.state` | A name for a value (below) |

Game code gives the values when it plays the sound, or later: `ctx.audio.setParam(handle, "rpm", 3200.0f)`. `ctx.audio.setGlobalParam("rain", 0.7f)` gives one to every sound that wasn't told itself, and a value given to the sound also wins over `.source`.

A `curve` line has the parameter, what it changes, and the points as `value:result`. It changes `volume`, `pitch` or `lowpass` (Hz). A word after a point shapes the way to the next one: `smooth`, `in` (slow, then fast), `out` (fast, then slow), `exp` (even steps for the ear, good for `lowpass`) or `hold` (stays, then jumps); without a word it is a straight line. Several curves on the same volume or pitch multiply, and for `lowpass` the lowest counts.

### States and switches

A state is a name for a value of a parameter, so code can say `wood` instead of a number:

```text
event step
base footstep
container switch
param surface
parameter surface
surface.max 1
surface.state grass 0
surface.state wood 1
group grass random
grass.clips sounds/step_grass_1.wav sounds/step_grass_2.wav
grass.when grass
clip wood sounds/step_wood.wav
wood.when wood
wood.volume 0.8
```

```cpp
ctx.audio.play("step", position, {audio::stateParam("surface", "wood")});
ctx.audio.setGlobalParam("weather", "rain"); // every event looks the state up in its own parameter
```

A `clip` or `group` line declares a part of the event with a name of its own, so it can have its own `volume`, `pitch`, `volumeRandom` and `pitchRandom`, and curves can change it alone (`curve speed wood.volume 0:0 5:1`). In a `switch`, `.when` is the state (or number) that picks the part; a part without `.when` plays when no other fits. If nothing fits, the sound is dropped with the reason "nothing picked". In a `blend`, `.when` is the value where the part is at full volume. A group picks from its clips by its own container, and `.in` puts a part inside a group.

### Tracks and times

With tracks an event is made of several clips that start at their own times. The game still plays one sound:

```text
event explosion
track body
track debris
debris.volume 0.7
clip boom sounds/boom.wav
boom.in body
boom.to 1.2
boom.fadeOut 0.3
group rocks shuffle
rocks.in debris
rocks.at 0.35
rocks.chance 0.8
rocks.clips sounds/rocks_1.wav sounds/rocks_2.wav sounds/rocks_3.wav
```

All tracks play side by side. `.in` puts a clip or a group on a track, and `.at` is the second it starts at. Groups can be inside groups, for example a `random` of steps inside a `switch` of surfaces. These lines set a part:

| Line | Meaning |
|---|---|
| `.at` | The second it starts at, on a track or in a `layer` |
| `.chance` | How likely it plays, 0 to 1. The rest of the event plays without it |
| `.weight`, `.avoid` | As in the event: how often a `random` group picks this part, and how many last picks a group leaves out |
| `.volume`, `.volumeRandom`, `.pitch`, `.pitchRandom` | Its own volume and pitch, on top of those of the event |
| `.from`, `.to` | Clips: the seconds of the file to play, so a long recording can be cut without a new file |
| `.fadeIn`, `.fadeOut` | Clips: seconds to fade at the two ends of what is played |
| `.loop` | Clips: this one goes round by itself while the sound plays |
| `.loopFrom`, `.loopTo` | Clips with `.loop`: the part that repeats, in seconds of the file ("Loop points" below) |

With `loop true` an event with tracks or a `length` comes round as a whole, not clip by clip: from `loopStart` to `length` (seconds; without `length`, to the end of the last clip), and each round picks its clips again.

The clips of the next round are picked up to 0.2 seconds before it begins. A state or value that reaches a `switch` later than that counts from the round after.

### Start and end parts

An engine starts, runs and dies down. `.part start` marks what plays first, `.part end` what plays when the game stops the sound; the rest of the event runs in between:

```text
event engine
loop true
clips sounds/engine_run.wav
clip ignition sounds/engine_start.wav
ignition.part start
clip shutdown sounds/engine_stop.wav
shutdown.part end
```

`ctx.audio.stop(handle)` fades out the running part and plays the end part, and the sound counts as playing until that is over. A second `stop` cuts it off. A sound that is stopped while it can't be heard ends without its end part.

- Until the end part is over, the sound also counts for `maxInstances`.
- When the event has only start and end parts and no tracks or `length`, as here, `loop true` repeats the clips of the running part by themselves. They are picked once and not again.
- The running part is picked up to 0.2 seconds before the start part is over, so a parameter set by then still chooses its clip.

### Modulators

A modulator moves by itself between 0 and 1, and a curve puts it on something:

```text
event alarm
clips sounds/alarm.wav
loop true
modulator wobble lfo
wobble.rate 3
modulator swell adsr
swell.attack 0.5
swell.release 1
curve wobble pitch 0:0.95 1:1.05
curve swell volume 0:0 1:1
```

| Kind | What it does | Settings |
|---|---|---|
| `lfo` | Goes up and down in a loop | `.rate` (times per second, up to about 20), `.shape` (`sine`, `triangle`, `square`, `saw`, `random`, `noise` for a smooth random), `.phase` (0 to 1) |
| `adsr` | Rises when the sound starts, falls to a level, and fades when the game stops the sound. That fade is only waited for when a curve puts it on the `volume` of the event itself, not on that of a part | `.attack`, `.decay`, `.release` (seconds), `.sustain` (0 to 1) |
| `follower` | Follows how loud a bus is | `.bus`, `.min` and `.max` (the dB that count as 0 and 1), `.attack`, `.release` (seconds) |

An event made from a preset also takes its parameters, curves, modulators and parts. `none curves` (or `parameters`, `modulators`, `structure`) leaves them out, and a line such as `rpm.max 9000` changes one in place.
A file that uses any of this is format 3; MkAudio writes format 2 as long as nothing in the file needs more, so older engines can read it.

### Sounds without files

Wind, motors and the clicks of a menu can be made while the game runs, without a WAV file. A `synth` line stands where a `clip` line would, with a kind behind the name:

```text
event car
loop true
parameter rpm
rpm.max 7000
parameter gas
synth motor engine
motor.cylinders 6
motor.idle 800
curve rpm motor.rpm 0:0 7000:7000
curve gas motor.load 0:0 1:1
```

```cpp
m_motor = ctx.audio.play("car", position);
// every frame
ctx.audio.setParam(m_motor, "rpm", rpm);
ctx.audio.setParam(m_motor, "gas", pedal);
ctx.audio.setPosition(m_motor, position);
```

| Kind | Keys (default, range) |
|---|---|
| `wind` | `strength` (0.5, 0 to 1), `tone` (500 Hz, 50 to 5000), `width` (0.5; 0 whistles, 1 is noise), `gust` (0.3, 0 to 1), `gustRate` (0.2 per second, 0.01 to 5), `howl` (0, 0 to 1) |
| `engine` | `rpm` (1000, 0 to 20000), `idle` (800), `cylinders` (4, 1 to 16), `load` (0.5, 0 to 1), `rough` (0.2, 0 to 1), `noise` (0.2, 0 to 1), `body` (180 Hz, 40 to 1000) |
| `ui` | `shape` (`sine`, `triangle`, `square`, `noise`), `freq` (880 Hz, 20 to 16000), `to` (0; the frequency at the end), `length` (0.1 s, 0.005 to 5), `attack` (0.002 s), `decay` (0.08 s), `click` (0, 0 to 1), `bright` (0.5, 0 to 1) |

- A `synth` takes the same keys as a clip (`.volume`, `.pitch`, `.at`, `.in` a group, `.when`), and both can be in one group. A curve can move every key of the table except `cylinders`, `length` and `shape`; it writes the value itself, in the unit of the key.
- `wind` and `engine` go on forever, so give the event `loop true`. Without it they end after `length` seconds (2 if you don't say). They also end after `length` in a looping event that comes round, which is one with a `length`, a `track` or a part that begins later: the sound plays that long in each round and is silent until the next. MkAudio's check warns about it.
- Each play is a little different. `.seed 1` (or any number above 0) makes it the same every time.

In MkAudio, **Add > Sound without a file** makes one, with a slider for each key and a gas pedal to try a motor. An older engine warns and leaves the part silent. The co-op sample has a quiet wind made this way.

### Actions

An event can do things beside sounding, so a sound designer can change the mix, the music or other sounds without game code:

```text
event boss_roar
clips sounds/roar.wav
do start snapshot fear on
do start stop birds fade 1
do start play rumble with
do start music boss after 0.5
do end snapshot fear off
```

Each `do` line says when (`start` or `end` of the sound) and what:

| Line | What happens |
|---|---|
| `play EVENT` | Another event plays at the same place with the same parameters. With `with`, it follows this sound and stops when this sound is over |
| `stop EVENT` | Every sound of that event stops. An event that stops its own name stops the others, so only the newest is heard |
| `snapshot NAME on` or `off` | Turns a snapshot on or off |
| `set PARAMETER VALUE` | Sets a global parameter, to a number or a state |
| `music TRACK` or `music none` | Switches the music, or stops it |

- `after SECONDS` makes any of them wait, and `stop` and `music none` take `fade SECONDS`.
- A `start` line that still waits is dropped when the sound is stopped, but not when it is simply over.
- A sound that never started (a limit, a cooldown, its chance) does nothing, and stopping all sounds starts nothing.
- MkAudio edits them in the **Actions** section of an event, and **Problems** reports names that don't exist and events that start each other for ever.

(mkaudio)=
### Events inside events

A clip called `event:<name>` is not a file: where it would play, that event starts. A list can so choose between events, and a timeline or layer can hold one at its time:

```text
event yell
clips event:yell_angry event:yell_scared

event blast
container layer
clips sounds/blast.wav
clip debris event:debris
debris.at 0.4
```

The inner event keeps its own bus and settings and plays where the outer one is, with its parameters. The outer sound lasts until the inner ones are over, stopping it stops them, and they go at most 8 deep. In MkAudio use **Add event** under the clips.

### Sounds the game chooses

`ctx.audio.playWith("say", file, position)`, or `play2DWith`, plays an event with a sound file the game chose, such as a recording of the player. `file` is a full path. It takes the place of the part called `slot`, or without one of every clip that would play; bus, volume, effects and 3D are those of the event.

### MkAudio

MkAudio is a separate program for sound designers ([MkAudio](https://github.com/MealKit-Engine/MkAudio), free, MIT). Open it from the editor's **Tools** menu once it is installed ({doc}`tools`), or start it with `MkAudio --project <project folder>`.

- **Assets**: the project's sound files with thumbnails of their waveform. Drag one onto an event or a clip field, also from the editor's **Assets** ({doc}`tools`).
- **Events**: the list of events, with add, duplicate and delete. Add asks what the event starts as: a one-shot, a random one-shot, a loop or a footstep. Events with a missing clip are red. Double-click an event to play it. Ctrl and Shift click select several, and a change then goes to all of them. Events can have a folder, tags (search for `tag:combat`) and a color, and be muted or soloed while you listen.
- **Event**: every setting of the selected event, with its name and the play and stop buttons staying at the top while you scroll. Volumes are in dB (the file keeps factors). Clips are picked from the `.wav` and `.ogg` files under `assets/`; in the list to pick from, each file shows its length and has a button to hear it. Each clip of the event shows its waveform and length; click it to hear that file alone. Parameters, modulators and curves have a graph each: double-click a curve to add a point, drag to move one, right-click for the shapes. The graphs have numbers on both axes and show the value at the preview's setting; **Larger** gives a graph more room. The **Preset** row picks a preset; values that differ from it are bold. The 3D section draws the distance fade.
- **Buses**: a mixer with a strip per bus: fader, level meter, mute, solo, effects and sends. Drag an effect to change the order. **Table** shows the buses as a list, where the effects button of a bus turns on reverb, sets ducking and holds the fixed effects (below).
- **Music**: the music tracks with their stems, tempo, transition and stem parameter. **Play** starts the track (switching on its transition point when another plays), the bar and beat are shown, a slider moves the stem parameter, and the stinger buttons play the selected event on the next beat or bar.
- **Mix**: snapshots, each with a **preview** box that turns it on in the preview, the output presets, [game values](#game-values-that-move-the-mix) that move buses and snapshots, and reverb sliders to hear buses with reverb.
- **Loudness**: how loud the preview is to the ear (LUFS) and its highest peak. **Measure loudness** lists every event and track, so one that is much louder than the rest is easy to find. **Spectrum** shows how loud each pitch of a bus is now, with a line for the peaks.
- **Preview**: plays the selected event through the same runtime the game uses, with a slider for each parameter (a list for one with states), the distance and the occlusion. It can also say the event as a dialogue line.
- **Problems**: checks the events as you edit, for example missing or unreadable clips, buses nobody defined, settings that do nothing, music stems of different lengths and audio files nothing uses. Click one to go to the event.
- **Profiler**: the last 30 seconds of the preview or of a running game: how many sounds were mixed, the level, a row per event, which sounds were dropped and why, and the memory each bank takes. It records only while it is open.
- **Live**: the running development builds of the game and the editor for this project. **Play in game** plays the selected event in the game at the listener, and the game's voices and bus levels are shown.

#### Hearing edits in the running game

**Hear edits before saving** in the **Live** panel is on by default: unsaved edits, mute and solo go to the running game at once, and its playing sounds change. Nothing is written: the game goes back to the saved file when you turn it off or close MkAudio, at the latest 5 seconds later. In a multiplayer match only your own game changes. Saving makes the edit permanent.
A game built with an older engine can't do this; save to hear changes there. When two copies of MkAudio are open, the game plays the one that was edited last, and the other says so in its **Live** panel.

#### Copying events

**Copy events** and **Paste events** (Ctrl+C and Ctrl+V while the event list has the keyboard, also in the **Edit** menu and on right-click) copy the selected events with the presets, buses and clip files they need, also into another project.

#### Renaming and finding uses

When you rename an event, a music track or a snapshot that other files of the project name, MkAudio lists the places and asks. **Rename everywhere and save** also changes the data files (`.feedback`, `.ui`, `.scene`, `.prefab`, `.tuning`, `.table`). Game code and `modules/` are only listed: change those yourself. **Only here** renames it in the events file alone. Undo does not change the other files back; rename again for that. **Where it is used...** on right-click lists the places for an event, a track, a snapshot or a bus.

#### Dropping files

Drop `.wav`, `.ogg`, `.mp3` or `.flac` files on MkAudio:

- On the event list they become events. Files that differ only in their number become one random event: `hit_1.wav` to `hit_5.wav` make `hit`. Dropped on an event, the new ones get its folder and bus; dropped on a folder, they go into it.
- On the **Event** panel they are added to the selected event as clips.
- On the **Music** panel they become one track, with the files as its stems.

Without dragging, **Import files from your computer...** at the end of an event's clip list opens the system's file window and adds what you pick to that event.

Files from outside the project are copied to `assets/sounds/`, with `_` for a space in the name. The same file is not copied twice, and a different one with a name that is taken gets a number, so nothing is overwritten. Undo takes back the events, not the copies. For more than 200 files or 500 MB, MkAudio asks first.

When another program renders over a clip, MkAudio and the running game read it again by themselves. If it still can't be read after 10 seconds, MkAudio says so and the old sound stays.

The game plays WAV and Ogg, so MkAudio turns an `.mp3` or `.flac` into a `.wav` as it takes it in (16 bit, or 24 for a FLAC that has more), and events name the `.wav`. A file that is already under `assets/` gets the `.wav` beside it; the original stays. A recording for a dialogue line that wants a `.wav` can be an `.mp3` or `.flac` too.

#### Loop points

A clip that loops repeats whole. To play an attack first and then repeat only a part, turn on **Loop** for the clip and move the ends of the bar under its waveform, or write it in the file:

```text
event engine
clip motor sounds/motor.wav
motor.loop true
motor.loopFrom 0.8
motor.loopTo 3.2
```

It plays from the start to 3.2 seconds, and then 0.8 to 3.2 again and again. The WAV itself is not changed. Streamed clips always repeat whole.
**Play the seam** starts one second before the loop goes back and keeps playing while you move the points. The lines at the sides of the waveform trim the clip, and the dots at the top fade it. A music track has the same editor for its loop.

MkAudio also reads the markers and the loop an audio editor wrote into a WAV. **Copy into the event** takes them; the markers only when the event has a timeline.

#### Comparing versions

The clock beside the name of an event lists what it was since MkAudio was opened. A click plays a version, and **Go back to this** brings it back.
**Compare** next to it keeps the event as A while you go on in B, and the `` ` `` key switches between them. Saving always writes B. **Keep A** or **Keep B** ends it.

#### Unused and unknown events

`MkAudio --check --project <project folder>` also reads the game's code, its feedback tables and scenes. It warns about names the code plays that no event has, and about events nothing plays. When the code lies somewhere else, add `--code <folder>`, once for each folder.

A name that the code puts together can't be seen. `play("step_" + ground)` counts for every event that starts with `step_`; for anything else write a comment with the names, where `*` stands for the rest:

```cpp
// sounds: boss.intro boss.phase*
```

#### Hearing sounds together

**Soundboard** and **Top view** are closed at first; open them in the **View** menu.

- **Soundboard**: drag events onto a board and give each a volume, a place, a start time and a time after which it plays again. **Play all** starts them. With **In the game** they also play in the running game, at its listener and not at their places.
- **Top view**: the sounds of the board, or the event you preview, and the listener from above. Drag them, or the tip of the listener's arrow to turn it, and the distance and direction are heard at once. The wheel zooms, and Shift snaps to 1 m.

Boards are kept in your user folder, not in the project.

#### Recording and CPU

The Profiler of MkAudio can **Record** a running game: which sounds played, how loud, what was dropped and why, the buses and the music, 30 times a second. Drag the time bar afterwards to see any moment again, which answers "why was this sound missing?". **Save...** keeps the recording as a file for somebody else. The sound itself is recorded only when you ask for it, and only the last 120 seconds.

A phone or a browser has no connection to the tool. There the game records by itself, and you open the file in MkAudio:

```cpp
ctx.audio.startRecording();
ctx.audio.saveRecording(userDataDirectory() + "/sound.mkas"); // later
```

The **CPU** table shows how busy the audio thread is and what the effects of each bus cost. Over 100 % the sound crackles. It is measured only while you look at the table, and the numbers of a debug build say little.

#### Saving and checking

Ctrl+S saves `assets/sounds.events`; a running game or editor reloads it at once. Ctrl+Z and Ctrl+Y undo and redo.

To notice when a sound changes by accident, run the golden render tests: `MkAudio --golden --project <project folder>` plays every event alone without a sound device and compares how loud it is over time with `tests/audio/<event>.golden`. The first run writes the files; commit them. Later runs print `GOLDEN ok` or `GOLDEN FAIL <event>` with the time and level that differ (within 1.5 dB counts as the same). After an intended change, `--update` rewrites the files.

`MkAudio --loudness --project <project folder>` prints how loud every event and track is; with `--max-peak -1` it fails when one peaks above -1 dB.
**Bring to** in the Loudness panel sets the volume of an event, or of all of them, to a loudness you give.

`MkAudio --check --project <project folder>` prints what the Problems panel shows and fails on an error, with `--strict` also on a warning, and with `--max-memory <MB>` when the clips need more memory than that. `MkAudio --render <folder> --project <project folder>` writes every event as a WAV file, as the game would play it alone.

### Footsteps by surface

An event that has a parameter named `surface` with states, like the one above, gets the floor by itself. Give the floor objects of a scene a field `surface` with the name of the material. In the `.scene` file:

```text
field surface wood
```

- `ctx.audio.play("step", position)` then looks for the marked floor under the position (up to 3 m down) and plays with its state. A `surface` that the code gives wins. Without a marked floor, or with a material the event has no state for, the event's default plays.
- Any object can carry the field. The floor is the box of a solid, the bounds of a model, or the height of a terrain.
- An unmarked floor on top of a marked one is not seen. Mark every floor that players walk on, or none under it.
- The floors are taken when the match starts, so a platform that moves keeps its first place.
- The field is only for the view (scene module 0.3.22 or newer): players may differ in it, and the simulation can't read it. Slippery ice needs a field of its own.

The steps themselves come from the animation: an `event 0.25 Footstep` line in the `.anim` file ({doc}`assets`) plays the reaction `Footstep` of the feedback file at the character, and that reaction names the sound:

```text
reaction Footstep
  sound step
  effect dust
```

`ctx.audio.surfaceAt(position)` tells the material, for example to choose the dust.

### Music

A `music <name>` block is a track. Its `stems` are files of the same length that play together and loop. Game code starts a track with `ctx.audio.playMusic("arena")` and stops it with `ctx.audio.stopMusic(seconds)`.

```text
music arena
stems sounds/music_bass.wav sounds/music_drums.wav sounds/music_arp.wav
bpm 120
stemParam tension
```

| Keys | Meaning |
|---|---|
| `bpm`, `beatsPerBar`, `offset` | Tempo, time signature, and the seconds before the first beat (a pickup) |
| `transition` | Where `playMusic` switches to this track while another one plays: `bar` (default), `beat` or `immediate`. The switch lands on that exact sample |
| `crossfade` | Seconds the old track fades out and this one fades in at the switch |
| `stemParam`, `paramMin`, `paramMax`, `stemFade` | The first stem always plays; the others come in one after another as this game parameter rises from `paramMin` to `paramMax` (`ctx.audio.setGlobalParam("tension", 0.8f)`), each taking `stemFade` seconds |
| `volume`, `bus`, `loop` | Track volume, bus (default `music`), looping |
| `loopStart`, `loopEnd` | Seconds the loop goes back to and from (`loopEnd` 0 is the end of the file). What is before `loopStart` is an intro that plays once |

`ctx.audio.stinger("victory", audio::Quantize::Bar)` plays a sound event on the next beat or bar of the playing music (right away when none plays). `ctx.audio.music()` tells the playing track, the bar and the beat.

### Music with sections

A track can have named parts and rules for moving between them, so the music follows the game:

```text
music battle
stems sounds/battle_bass.wav sounds/battle_drums.wav
bpm 120
parameter threat
threat.state calm 0
threat.state boss 1
section intro 0
section a 8
section b 24 48
section outro 48 56
jump a b at bar if threat = boss
jump a a
jump b a at end if threat = calm fill drum_roll 2
jump b b
jump outro stop
```

`section <name> <start> [<end>]` names a part of the files, in seconds. Without an end it goes up to the next section. The words of the lines below (`end`, `bar`, `beat`, `immediate`, `stop`, `start`, `same`, `none`) can't be names. Game code only says what happens, `ctx.audio.setGlobalParam("threat", "boss")`, and the `jump` lines say what the music does then:

- `jump <from> <to>`: the first name is the section that plays, or `*` for any. A `*` line doesn't start the section it names again while that one plays, except `at end`; `jump a a at immediate` does nothing for the same reason. `stop` instead of the second name ends the track.
- `at`: where the jump can happen: `end` of the section (default), `bar`, `beat`, `immediate`, or the name of a `marker`.
- `if threat = boss and health < 0.3`: only while this holds. For "or", write a second line. `chance 0.5` lets the line hold only sometimes.
- `fill drum_roll 2` plays a sound event for two beats between the parts. `keep` lands on the same bar and beat of the other section. `fade` crosses over in that many seconds.
- **The order is the priority**: the earliest point comes first; at the same point the first line that fits wins. In the example, `a` repeats until the boss comes.
- A condition is read 0.2 seconds before the point (0.05 for `immediate`), since files need time to open. A later change waits for the next point.
- Without a line that fits, the next section in time follows.

`ctx.audio.musicGoTo("outro")` jumps by hand, on the next bar if nothing else is given. `ctx.audio.music()` tells the section and the next one.

**Tempo changes.** `tempo 48 140 3` sets 140 BPM and three beats per bar from second 48 on. `bpm`, `beatsPerBar` and `offset` are the first part.

**From one track to another.** `enter` lines stand in the track that is entered:

```text
music battle
enter explore at bar land same in 1 out 1
enter explore.cave at beat land section b
enter * at beat fill hit_fill 1
```

- The name is a track, a section of a track, `*` for any other track, or `none` for silence. The most exact line wins, whatever the order.
- `land`: `start` (default), `same` (the same bar and beat, for two versions of one song), `section <name>` or `marker <name>`.
- `out` and `in` are the fades in seconds. What a line leaves out comes from `transition` and `crossfade`. In a playlist, tracks follow each other without a fade unless a line has `out`.

**Stems with their own settings.** `stem choir sounds/choir.wav` adds a stem with its own `choir.volume`, and `curve threat choir.volume 0:0 1:1` lets a parameter move it. A track can have at most 8 stems, those in groups included.
A `group` picks stems at random, so a loop doesn't sound the same each time:

```text
group perc random
perc.count 2
stem shaker sounds/shaker.wav
shaker.in perc
stem conga sounds/conga.wav
conga.in perc
stem clap sounds/clap.wav
clap.in perc
```

It picks again at each section (`perc.every section`), or once when the track starts (`play`).

**Playlists.** A `music` block with `tracks` instead of stems plays other tracks:

```text
music radio
tracks song_a song_b song_c
order shuffle
gap 1
```

`order` is `sequence`, `shuffle` or `random`, `gap` the seconds of silence between tracks, and `repeats` the number of rounds (0 is for ever). `ctx.audio.playMusic("radio")` starts it and `ctx.audio.musicNext()` skips a track.

**Quieter under stingers.** `stingerDuck 0.5` turns the track down to half while a stinger plays. `stingerAttack` and `stingerRelease` are the seconds down and up again.

Music is only for the ears: players in one match may hear different sections, and the simulation can't ask for them. An engine older than mkaudio 0.14.0 plays only the `stems` of such a track, in a loop, and nothing for a playlist.

### Callbacks

Game code can listen to what the sound does, for example to flash a light on the beat:

```cpp
// GameSession.h
audio::Subscription m_beat;

// GameSession::start
m_beat = ctx.audio.listen(audio::noticeBit(audio::NoticeKind::MusicBeat), "arena",
                          [this](const audio::Notice&) { m_flash = 1.0f; });

// GameSession::stop
m_beat.reset();
```

| Kind | When |
|---|---|
| `Started`, `Ended` | A sound begins, and is over. `reason` tells why: `Finished`, `Stopped`, `Cut` (another sound took its place) or `Dropped` (it never began) |
| `Marker` | A playing sound passes a `marker` line of its event; `marker` has its name |
| `MusicStarted`, `MusicEnded` | A track begins or is over |
| `MusicBeat`, `MusicBar` | Every beat and every bar of the track, with `beat` and `bar` |
| `MusicSection` | A section begins, also when it repeats; `marker` has its name |
| `MusicMarker` | The track passes one of its markers: `marker drop 32.5` in the `music` block, in seconds |

- Join several kinds with `|`. The name is an event or a track, and an empty name means all. `listen(handle, kinds, ...)` follows one playing sound.
- `listen` returns a `Subscription`, and the callback works as long as that exists. Keep it in the object the callback uses, such as the match object, and call `reset()` in its `stop()`: the exported game keeps the match object longer than the match. In the editor, stopping play ends all callbacks as well.
- Callbacks run on the main thread once per frame, after the ticks. They may play and stop sounds. `late` tells how many seconds ago the moment was.
- **Callbacks are for the picture and the sound only.** Never change the game state or the player's input from one: machines run at different frame rates, so the match would differ between players and in replays. A rule that follows the music counts ticks instead, since the tempo and the tick rate are known.
- Never wait for a callback either, for example to end an intro. A machine without a sound device gets none.

### Snapshots

A snapshot is a set of bus values that is turned on and off, for example a muffled mix while a pause menu is open:

```text
snapshot pause
fade 0.25
volume music 0.6
lowpass sfx 900
```

`volume <bus> <value>` multiplies a bus's volume and `lowpass <bus> <Hz>` filters it while the snapshot is on; `fade` is the time to turn it on or off. Game code calls `ctx.audio.setSnapshot("pause", true)`. When several are on, volumes multiply and the lowest cutoff wins.

A snapshot can also change values of effects and sends ([below](#effects-in-any-order)). `set` names the bus, then what, then the value while the snapshot is on:

```text
snapshot underwater
priority 10
set weapons grit.drive 0
set weapons send.hall 0.8
set sfx eqHigh -12
```

- What can be set: a value of an `effect` line (`grit.drive`), `grit.on` (0 or 1), the amount of a send (`send.hall`), or a number of the bus itself (`eqHigh`, `compThreshold`).
- `priority`: where a snapshot with a higher number sets the same thing, the lower one is not heard. With equal numbers volumes multiply, and the later one in the file sets the value.
- `ctx.audio.setSnapshotIntensity("underwater", 0.5f)` lets half of it be heard, for example by how deep the player is.

`ctx.audio.setEffect("weapons", "grit", "drive", 12.0f)` changes one value from code. It lasts until the file is read again or the match ends.

### Game values that move the mix

A value of the game can turn a bus down, open an effect or a send, or bring a snapshot in by degrees, with no code of yours for the sound. A `mixbus` or `snapshot` block declares a `parameter` and `curve` lines as an event does ([Parameters and curves](#parameters-and-curves)):

```text
mixbus sfx
send hall 1
parameter health
health.max 100
health.default 100
curve health volume 0:0.4 100:1
curve health lowpass 0:800:exp 100:20000
curve health send.hall 0:0.8 100:0

snapshot underwater
parameter depth
depth.max 5
curve depth intensity 0:0 5:1
volume music 0.4
```

The parameter's value is that of the global parameter with its name. Until the game gives one it is `.default`, without that `.min`; `.speed` limits how fast it moves.

| Curve of | Target | What the value does |
|---|---|---|
| a bus | `volume` | Times the bus's volume |
| a bus | `lowpass` | Hz, 0 is off. Of this and the snapshots, the lowest counts |
| a bus | `send.<bus>` | Times the amount of that `send` line |
| a bus | `<effect>.<key>`, `<effect>.on`, or a number of the bus (`eqHigh`, `compThreshold`) | Is the value. Snapshots set from there, and `setEffect` has no say |
| a snapshot | `intensity` | 0 to 1: how much of it is heard. The snapshot is then on by itself (`setSnapshot` has no say), `setSnapshotIntensity` multiplies the curve, and it moves within the snapshot's `fade` |

An output preset takes no curve.

**Who gives the value.** Any of these:

- A reaction of the [feedback file](#feedback-file) with `globalParam`: the event's strength field becomes the value. This also works for the events of Luau rules, so a game needs no C++ for it:

  ```text
  reaction Health
    players local
    globalParam health
    strengthFrom strength
  ```

  with `emit("Health", p, p.hearts * 20)` in `assets/rules/main.luau` whenever the value changes. The event's player decides whose screen hears it (`players local`).
- A `do start set depth 3` line of an event ([Actions](#actions)).
- C++: `ctx.audio.setGlobalParam("health", 40.0f)` from view code.

When a match ends the values these curves go by are forgotten, so a menu after it has the mix of the defaults. Only this PC hears the change: it is not part of the simulation.

In MkAudio, **Mix > Game values > Move by a game value...** adds one to a bus or a snapshot: its name, range, default and speed, a **Try it** slider to hear it, and a graph for each curve.

### Output presets

A snapshot with `output true` is an **output preset**: how the player listens, not what happens in the game. One is on at a time, on top of all other snapshots.

```text
mixbus master
limiter true
effect night compressor
night.on false
night.threshold -30
night.makeup 8

snapshot night
output true
set master night.on 1
```

In the **Mix** panel, MkAudio adds ready-made ones for headphones, a TV and the night. The effect stands on `master` and is off, so it costs nothing until the player chooses the preset.

The player chooses in the standard settings screen (settings module 0.2.2 or newer): **Audio** has the row **Output preset** when the events file has any. The choice is saved with the other settings and stays when a match ends. The row uses the strings `settings.audio.output` and `settings.audio.output.none`; a string `settings.audio.output.<name>` gives a preset a nicer name.
A game with its own options menu offers the names in `ctx.audio.outputs()` and sets the setting, which applies and saves it:

```cpp
settings::Settings values = ctx.settings.values();
values.audio.output = "night"; // empty: none
ctx.settings.set(values);
```

### Walls and rooms

The engine muffles 3D sounds behind walls: every frame it checks a few of the playing 3D sounds with a physics ray from the listener, and a blocked sound eases to its event's `occlusionVolume` and `occlusionLowpass`. This needs the game to return its physics world from `GameInstance::physics()` (the sample does).
A **reverb zone** is a scene object (**Add > Reverb zone** in MkRender): a box with room size, damping, amount, width and a change time. While the listener is inside it (the smallest one when zones overlap), buses with `reverb true` get that reverb, and it fades back out when the listener leaves. Reverb zones are view only and outside the content hash, so players may differ in them.

By default a sound is behind a wall or it is not. In `GameInstance::start`, `ctx.audio.setOcclusionRays(5)` checks five points of a sound instead of one, so a sound half behind a corner is half muffled. It stays within a fixed number of rays per frame.

### Wall materials

`material` lines at the top of the events file, before the first block, say how much comes through one wall:

```text
material wood volume 0.35 lowpass 1200
material concrete volume 0.05 lowpass 400
material default volume 0.2 lowpass 800
```

- The name is the text field `surface` of the scene object, the same as for footsteps. `default` is for walls without a line of their own; without it they muffle like `occlusionVolume` and `occlusionLowpass` of the event.
- A sound is followed through up to three walls, and each one takes its share. Two walls in one model with one collision body count once.

### Rooms and doors

A sound in the next room comes through the open door, not straight through the wall. This needs rooms and portals in the scene:

- A room is a reverb zone with a name in the field `room`. Zones with the same name are one room, for an L shape. Everything outside the zones is one more room.
- A portal is a **Sound portal** object (`sound_portal`): a flat box in the doorway, as large as the opening. Its thinnest side is the way through, and there must be a different room 30 cm in front of it and behind it.
- The field `open` is how far it is open at the start (0 to 1). Game code follows the door it draws with `ctx.audio.setPortalOpen("cellar_door", amount)`, where the name is the object's.

The sound then seems to come from the door, quieter and duller the further the way bends. Through a closed door you hear what the wall lets through. Rooms and portals are view only, like reverb zones, and need module-scene 0.3.23. An older one doesn't know sound portals: the sound works, but the object is drawn as a box and counts in the content hash. Without rooms nothing is computed.

### Size, direction and distance

```text
event generator
clips sounds/generator.wav
size 2.5
coneInner 90
coneOuter 200
coneVolume 0.3
coneLowpass 2500
parameter far
far.source distance
far.max 40
curve far lowpass 5:20000:exp 40:2500
curve far flat 1:1 4:0
```

- `size`: the radius of the source in meters. Close by, a big thing is heard from a wide angle and not from one point.
- `coneInner`, `coneOuter`: full angles in degrees. Inside the inner one the sound is as it is, outside the outer one it has `coneVolume` and `coneLowpass`. It needs the direction from the game, `ctx.audio.setDirection(handle, forward)`; without a call the sound is the same all around.
- A parameter with `source distance` can move `lowpass`, `flat` (1: heard without a direction, 0: from its place), `spread` (degrees) or a send such as `send.hall`.

### Surround speakers and headphones

The standard settings screen (settings module 0.2.3) has two more rows under **Audio**, both off at first:

- **Surround speakers** (`audio.surround`) plays 5.1 or 7.1 when the device has it, and stereo otherwise. Changing it opens the sound device again: sounds that play end, and the music goes on at its place (a playlist starts with its first track). A loop doesn't come back by itself: listen for its `Ended` and start it again, or ask every frame, as the co-op sample does with its wind: `if (!ctx.audio.playing(m_wind)) m_wind = ctx.audio.play2D("wind");`. `sub 0.3` in a `mixbus` block sends the lowest tones of that bus to the subwoofer.
- **3D sound for headphones** (`audio.headphones`) lets the player hear above, below and behind (HRTF). The row is only there when the game has it.

Headphone sound is an extra library, so other games don't grow. It is made from the source of Steam Audio (Apache-2.0) in the engine's `third_party/steamaudio`. In the game's `CMakeLists.txt`, after `mealkit_add_game`:

```cmake
if(TARGET mealkit_hrtf)
    target_link_libraries(${game_target} PRIVATE mealkit_hrtf)
    target_compile_definitions(${game_target} PRIVATE GAME_HRTF=1)
endif()
```

Copy the measured ears, `cipic_124.sofa` from the CIPIC database, from the engine's `third_party/steamaudio/data/` into `assets/hrtf/` and call `audio::useHrtf(ctx.audio)` (`mealkit/audio/Hrtf.h`) in `GameInstance::start`, inside `#if GAME_HRTF`. The file is 3.6 MB and is read in the background when the player first turns the setting on. The export writes the notices of CIPIC and Steam Audio into `THIRD_PARTY_NOTICES.txt`.

### Voice management

The engine mixes at most `audioVoices` voices at once (Project Settings, default 32). Voices beyond that, and voices too far or too quiet to hear, become **virtual**: they keep counting their play position without being mixed, and come back when they are audible again.
Several plays of the same event in one frame are merged into one louder voice. An event can limit its own instances (`maxInstances`, with `steal`: `oldest`, `quietest` or `none`) and repeats (`cooldown`).
The simulation never plays sounds. It leaves tick events, and the view side turns them into sounds, so sound never affects the game state.
Physics impact sounds come from `PhysicsWorld::setContactEvents`; the contacts come in the same order whatever the number of physics threads.

### Sound names in code

A typing mistake in an event name is found only when the sound doesn't play. The build therefore writes the names of `assets/sounds.events` into a header:

```cpp
#include "mealkit_sounds.h"

ctx.audio.play(sounds::event::hit, position);
ctx.audio.playMusic(sounds::music::arena);
```

- There is one namespace each for `event`, `music`, `snapshot`, `bus`, `param` and `marker`. A renamed event is then a build error, and the code editor completes the names.
- `-` and `.` become `_`: `ui.click` is `sounds::event::ui_click`. When two names would become the same, both are left out and a comment in the header says so.
- The header is written again when the names change, and changing a volume compiles nothing. It lies in the build folder, so don't commit it. The names as text (`"hit"`) keep working.
- `sim/` can't include it (SimCheck `SIM009`): the simulation leaves tick events and never plays a sound.

### Sounds panel

Assets > Data > Sounds, and Window > More Diagnostics > Sound Monitor in MkEditor show the output buses with level meters and volume (their effects and sends when you hold the mouse over a slider), the output preset, the playing voices (mixed or virtual, audibility, distance, how much is blocked, and with rooms the way the sound takes), the rooms and portals (red: a portal with the same room on both sides), the dialogue lines that play and wait, the banks with their memory, the most recently culled plays and why (cooldown, voice limit, missing clip, chance ...), and a preview of the selected event with a slider or a list of states for each of its parameters. A parameter the engine measures can be given a value there too, and the clips that play in the event are listed with their times. Hold the mouse over a playing voice to see the same for a sound of the game. Events are edited in MkAudio.

### Sound size in exported games

When the game is exported, WAV files are packed as Ogg Vorbis to make them smaller. Keep your sources as WAV: paths in the event file don't change. **Shipped sound: Ogg Vorbis quality** in **Project Settings** sets the quality from 1 to 10 (default 5); 0 packs the WAV files unchanged.

### Compression per platform and event

**Project Settings** has a sound codec for desktop, Android and browsers. Left empty, everything is as described above, browsers get ADPCM, and Android gets the same files as the desktop.

| Codec | What it is for |
|---|---|
| `none` | The WAV file, unchanged |
| `vorbis 1` to `vorbis 10` | Everything; 5 is the usual quality |
| `opus 16` to `opus 256` | Voices at 32 and effects at 64 to 96 kbit/s are good starting points; much smaller for speech. Needs the library below |
| `adpcm` | Browsers: cheap to decode, at most 24 kHz |

One event can ask for something else, on every platform. A `preset` can say it for many:

```text
preset voice_line
bus voice
compress opus 32

event ui.click
clips sounds/click.wav
compress none
```

A clip that several events use gets the best of what they ask for. Music never becomes Opus, because its stems must stay together to the sample. The log of the export lists how much each codec saved and the ten largest sounds. **Listen as shipped** in MkAudio plays a clip as it will sound, while the game runs.

Opus needs a library in the game, so that games without it don't grow. Without these lines in `CMakeLists.txt`, after `mealkit_add_game`, the export stops and says so:

```cmake
if(TARGET mealkit_audio_opus)
    target_link_libraries(${game_target} PRIVATE mealkit_audio_opus)
endif()
```

### Bus effects

A `mixbus` block can have these fixed effects, always in the order of the table. They work on everything that plays on the bus and its children, and cost nothing while they are off:

```text
mixbus master
limiter true

mixbus music
compressor true
compThreshold -24
sidechain voice
```

| Keys | Meaning |
|---|---|
| `highpass` | Cuts the sound below this frequency (Hz, 0 is off) |
| `eqLow`, `eqMid`, `eqHigh` | Turns the low, middle and high tones up or down (dB, 0 is off). `eqLowHz`, `eqMidHz` and `eqHighHz` move the bands (200, 1000 and 5000 Hz) |
| `compressor`, `compThreshold`, `compRatio`, `compAttack`, `compRelease`, `compMakeup` | Turns the bus down while it is louder than the threshold (dB): with a ratio of 4, a sound 8 dB over it ends up 2 dB over it. Attack and release are in seconds, makeup is dB added afterwards |
| `sidechain` | The compressor listens to this other bus instead, so the bus makes room by how loud the other one is. `duckBy` is the simple way: it goes down by a fixed amount while anything plays |
| `echoTime`, `echoFeedback`, `echoMix` | Repeats the sound after this many seconds (0 is off, up to 2); how much of each repeat comes back, and how loud the repeats are |
| `limiter`, `ceiling` | Never lets the bus go over the ceiling (dB, default -1). Usually on `master`, so many sounds at once do not distort. The bus sounds 5 ms later |

### Effects in any order

An `effect` line adds an effect to a bus or to one event. The effects work in the order of their lines, on a bus after the fixed ones above and before its `limiter`:

```text
mixbus weapons
parent sfx
effect grit distortion
grit.drive 6
effect glue compressor
glue.threshold -20

event radio_call
clips sounds/call.wav
effect phone radio
phone.mix 0.9
```

The first word is a name you choose, the second the kind. `<name>.<key>` sets a value, and `<name>.on false` switches the effect off; an effect that is off costs nothing.

| Kind | What it does | Keys |
|---|---|---|
| `eq` | Turns tones up or down | `highpass`, `eqLow`, `eqMid`, `eqHigh` and their `Hz` keys, as on a bus |
| `compressor` | Turns loud parts down | `threshold`, `ratio`, `attack`, `release`, `makeup`, `sidechain` |
| `parametric` | Four bands you place yourself | `freq1` to `freq4` (Hz), `gain1` to `gain4` (dB), `q1` to `q4` (higher is narrower) |
| `multiband` | A compressor each for lows, mids and highs, so a boom doesn't turn down the whole sound | `lowSplit`, `highSplit` (Hz), `lowThreshold`, `midThreshold`, `highThreshold`, `ratio`, `attack`, `release`, `lowGain`, `midGain`, `highGain` |
| `limiter` | Never lets the sound over the ceiling | `ceiling` |
| `echo` | Repeats | `time`, `feedback`, `mix` |
| `reverb` | A room, with its own values and not those of a reverb zone | `room`, `damp`, `width`, `wet`, `dry` |
| `convolution` | The sound of a real place, from a recording of it (an impulse response) | `ir` (the file), `wet`, `dry`, `gain` |
| `distortion` | Makes it rough | `drive` (dB), `tone` (Hz, cuts the harsh top), `mix` |
| `radio` | A phone or walkie-talkie | `low`, `high` (Hz), `drive`, `noise`, `mix` |
| `chorus`, `flanger` | Makes it wider and moving | `rate`, `depth`, `mix`; the flanger also `feedback` |
| `tremolo` | Volume goes up and down | `rate`, `depth` |
| `pitch` | Higher or lower at the same speed. For voices and creatures, not for music; about 25 ms late | `semitones`, `mix` |
| `stereo` | Narrower or wider; `cross` lets each ear hear some of the other side, which is easier on headphones | `width`, `cross` |
| `filter` | One band with a resonance: `lowpass`, `highpass`, `bandpass`, `notch` or `peak` | `type`, `cutoff` (Hz), `q`, `gain` (dB, of a peak) |
| `gate` | Silences what is quieter than the threshold, such as hiss and long tails | `threshold`, `range`, `attack`, `hold`, `release` |
| `phaser` | A swirl of notches that wander | `rate`, `depth`, `feedback`, `mix` |
| `crusher` | Fewer bits and a lower sample rate, like an old console or a broken radio | `bits`, `sampleRate` (Hz), `mix` |

MkAudio draws the curve of an `eq`, `filter` or `parametric` above its values.

- A bus has at most 8 effects and an event 4. Every sound of an event has its own copy, so put costly ones on a bus, above all `convolution`.
- The effect of an event rings on after the sound has ended, up to 10 seconds. `playing` is already false then.
- A curve can move a value of an event's effect: `curve far phone.noise 0:0 50:0.2`.

### VCA faders

A VCA is one volume over several buses, wherever they are in the tree. It does not change where their sound goes:

```text
vca effects 0.8

mixbus weapons
vca effects

mixbus steps
vca effects
```

`vca <name> <volume>` lines come before the first block. In MkAudio the faders are above the buses, and a bus picks one in its menu under **VCA fader**. Game code turns one with `ctx.audio.setVcaVolume("effects", 0.5f)`, on top of the volume in the file.

### Sends and returns

A `send` gives a copy of a bus or an event to another bus. That way many sounds share one reverb, each with its own amount:

```text
mixbus hall
effect room reverb
room.wet 1
room.dry 0

mixbus weapons
parent sfx
send hall 0.25

event shout
clips sounds/shout.wav
send hall 0.6
```

- The bus that gets the copies is called a return. It is a bus like any other: give it `wet 1` and `dry 0`, so it plays only the reverb and not the dry sound a second time.
- The copy is taken after the effects and the volume: turning `weapons` down turns its reverb down as well.
- A curve can move the amount, as a factor: `curve far send.hall 0:0.2 40:1`.
- A send that would lead back to its own bus is left out, and MkAudio says so in **Problems**. `master` has no sends.

### HDR: loud sounds push quiet ones down

With `hdrWindow` a bus makes room for its loudest sound, like eyes that get used to the light. Each event says with `loudness` how loud it is in the world, in dB:

```text
mixbus sfx
hdrWindow 30

event explosion
clips sounds/explosion.wav
loudness 20

event step
clips sounds/step.wav
loudness -20
```

- Alone, the step plays 20 dB down. While an explosion is near it isn't heard at all, because it is more than 30 dB under it, and it comes back gradually afterwards. `hdrRelease` sets how fast (a time constant in seconds, default 0.5).
- `loudness` is how loud the thing really is, not how loud it should play. Distance counts too: a far explosion pushes less.
- Sounds with `loudness 0` and nothing louder on the bus play as without HDR. Music takes no part; use `duckBy` for it.

### Dialogue lines

Spoken lines should not talk over each other. `say` plays an event as a **dialogue line**, and only one line plays at a time:

```cpp
ctx.audio.say("guard_alarm", guardPosition); // or say2D for a voice with no position
```

- A line waits while another one plays. The event with the higher `priority` goes first, and it interrupts a line of lower priority.
- A line that waited longer than its event's `lineWait` is dropped, because it would come too late. An event that already waits is not added twice.
- The subtitle shows when the line starts, for as long as it lasts.

`ctx.audio.stopLines()` stops the line that plays and all that wait; call it when the match ends. Put the events on the `voice` bus and give the music `duckBy voice`, and the music goes down under them.

### Picking a line by situation

A character often has several lines for one occasion. Give them the same `dialogue`, say who speaks and when each fits, and let the code say only the dialogue:

```text
event line.guard.hello
clips voices/guard/hello.wav
bus voice
subtitle line.guard.hello
dialogue greet
speaker guard

event line.guard.hurt
clips voices/guard/hurt.wav
bus voice
subtitle line.guard.hurt
dialogue greet
speaker guard
if health < 0.3 and situation = combat
priority 5
```

```cpp
ctx.audio.say("greet", guardPosition,
              {audio::stateParam("speaker", "guard"), {"health", 0.2f}, audio::stateParam("situation", "combat")});
```

- Of the lines whose `speaker` and conditions fit, the one with the most conditions is said. Among equals the choice changes, and none comes twice until all were said.
- A condition is a parameter, one of `= != < <= > >=`, and a number or a state name; `and` joins several. A value nobody gave makes the condition false.
- The line is chosen when `say` is called, not when its turn comes. If none fits, nothing is said, and **[Sounds]** shows "no line fits".

The subtitle shows the speaker's name when the string tables have the key `speaker.guard`. A line that is long can change its subtitle on the way: `cue 2.4 line.guard.hello.2` shows that key from second 2.4 on, `cue 4 -` hides it, and a language at the end (`cue 2.9 line.guard.hello.2 en`) makes a time for that recording only.

### Voices in several languages

Put each language in its own folder, and leave the language out of the clip name. `clips voices/guard/hello.wav` plays the first of these that is there:

1. `assets/voices/<player's language>/guard/hello.wav`
1. `assets/voices/<project's language>/guard/hello.wav`
1. `assets/voices/guard/hello.wav`

When none of them is there, the recording of any other language is played. So a game with only English voices still speaks for a Korean player, with Korean subtitles. When there are voices in two languages or more, the settings screen has **Voice language** ({doc}`settings`). An exported game contains every language, or only those in the project setting `voiceLanguages`.

In MkAudio, **Dialogue > Recordings** lists every line with its text and what is recorded, a placeholder or missing in each language. Without a window: `MkAudio --recordings --project <folder>`.

**Tables.** Writers can work in a spreadsheet: **Dialogue > Export table...** writes a CSV file with one line of dialogue per row, **Import table...** shows what is new, changed or gone before it takes anything over. The texts go to `assets/strings/`.

**Placeholder voices.** To hear a scene before the recording session, set up a text-to-speech program of your own in **Dialogue > Voice program...**; none comes with MkAudio, and its licence is yours to check. The program is kept in your user folder, never in the project. Placeholders are marked, and the check warns about them until a real recording has replaced them.

### Moving lips

With `mouth true` in the event, `ctx.audio.mouthOf("guard")` tells how far the guard's mouth is open now, 0 to 1. Use it in the view to turn a jaw bone or scale a mouth:

```cpp
const f32 open = ctx.audio.mouthOf("guard"); // 0 when the guard says nothing
```

It is the loudness of the recording, whatever the distance and the volume.

`ctx.audio.mouthShapeOf("guard")` also hears which vowel it is: how much of `a`, `i`, `u`, `e` and `o`, which together make how far the mouth is open. It works for any language and needs no preparation. {doc}`assets` tells how to put it on a face. It listens for vowels only, so the lips don't close on "m", "b" and "p", and it sometimes takes an "o" for a "u". In MkAudio, the preview shows the vowel while a line plays.

Both are for the picture only, so never use them for rules of the game.

### Banks

Clips that are not streamed are loaded when the event file is read, and stay in memory. In a game with many sounds, give the events that only some matches need a `bank`, and load the banks of a match when it starts:

```cpp
void GameSession::start(game::GameContext& ctx, ...) {
    ctx.audio.setBanks({"forest", "wolves"});
```

After `setBanks` exactly these banks are loaded: the new ones are added, those not in the list are freed, and the ones already there are not loaded again. It returns when the clips are ready, so call it in `start`, where the loading screen hides the wait. `loadBank` and `unloadBank` change one bank.
An event whose bank is not loaded still plays, but it is read from disk at that moment and the log warns about it. Events without a `bank`, such as menu sounds, are always in memory. The banks stay loaded after the match, until the next `setBanks`; when you stop playing in the editor, they are unloaded.

### Loading banks while the screen moves

`setBanks` holds the game up until everything is decoded. `loadBankAsync` returns at once and loads in the background, so a loading bar can move:

```cpp
ctx.audio.loadBankAsync("forest"); // when the loading screen opens
m_bar = ctx.audio.bankProgress("forest"); // every frame; 1 is done
```

Sounds of the bank can play before it is ready; they are read from disk. `setBanks` or `loadBank` with the same bank waits for the rest. A file that is missing gives a warning in the log and doesn't stop the bar.

### Sounds without a bank, streams and music

Clips without a `bank` are decoded in the background too, from the start of the game, and the files of music and streamed sounds are read there. A sound that is asked for before its file is read starts a moment later instead of stopping the game. A loading screen can wait for them: `ctx.audio.bankLoaded("")` is true when all clips without a bank are ready, and `bankProgress("")` moves a bar.

The project setting `soundStreaming` turns this off. In the editor clips load at once.

## Feedback file

`assets/game.feedback` maps **tick events** to reactions. Game code passes every tick event to `ctx.feedback.trigger(event, localPlayer)` and does nothing else.
The event type is a `MEALKIT_STRUCT` whose first `MEALKIT_ENUM` field is the event kind. Each reaction is a block named after the kind (`reaction Push`), with its fields on indented lines; more reactions for the same kind take a suffix (`reaction Push.local`):

```text
@format feedback 1

reaction Push
  sound push
  shake 0.12
  shakeSeconds 0.2

reaction Push.local
  players local
  flash 0.06
```

| Fields | Meaning |
|---|---|
| `players` | Whose events: `any`, `local` (the player of this window) or `others` |
| `strengthFrom`, `strengthFull` | An event field that scales the reaction, and its value at full strength (empty is always full) |
| `positionFrom` | An event field holding the position (empty is everywhere) |
| `sound`, `soundParam` | A sound event to play, and a sound parameter set to the strength field |
| `globalParam` | A global sound parameter set to the strength field: moves [buses and snapshots](#game-values-that-move-the-mix), music and sounds that go by it |
| `shake`, `shakeSeconds`, `shakeFrequency`, `shakeRange` | Camera shake: size at full strength, time, speed, and the distance where it fades out |
| `flash`, `flashSeconds`, `flashColor` | Screen flash: strength, time and color |
| `hitStop` | Hit stop: the view freezes for this many seconds |
| `squash`, `squashFrequency`, `squashDamping`, `targetFrom` | Object squash and stretch: a spring kicked on the object whose id is in the `targetFrom` field (negative `squash` squashes, positive stretches), its frequency in Hz and damping (1 is no wobble). View code multiplies `ctx.feedback.objectSquash(id)` into the object's scale with `feedback::squashScale` |
| `emissivePulse`, `emissivePulseSeconds` | Object glow: the object whose id is in the `targetFrom` field lights up in its own colors and fades. View code passes `ctx.feedback.objectGlow(id)` to `render::instanceGlow` when it draws the object |
| `effect` | A particle effect played at the event position (`assets/effects/<name>.fx`, the strength scales the particle count) |

**Hit stop freezes only the view.** The simulation keeps running in lockstep with the other players; when the stop ends, the view jumps back to the current state.

**At most three big flashes a second.** Fast flashing can cause seizures, so the engine limits it in every game: `flash`, `exposureKick`, `bloomKick` and event lights that reach the camera count when they change the brightness by about a tenth or more. A reaction past the limit skips those parts, and its sound, shake and particles play. The log says when a flash was left out. Lights of particles and what your own code draws are not counted, so keep those slow yourself.

### Feedback panel

Assets > Data > Feedback lists the game's event kinds and their reactions. Edits are saved automatically and a playing game picks them up at once (the file can also be edited in the **Text** window). **Preview** plays the reactions of the selected kind right now, even while editing.

(mkfx)=
### Particle effects

A particle effect is one file, `assets/effects/<name>.fx`, with one or more **emitters**: an explosion can be smoke, fire and sparks, each with its own start time, movement and look.

Edit effects in the **MkFx** tool ({doc}`tools`). It plays them with the same particle code as the game and starts a new effect from a preset such as sparks, smoke or an explosion. The `...` button of a value makes it change over the particle's life (a curve or a color ramp), lets each particle take its own value between two, or multiplies it by a **parameter**, a named number or color of the effect. Renaming an effect in MkFx also changes the reactions that use it. Its status bar shows how much one play draws: above 2 screens, use fewer or smaller particles.

MkFx draws the effect with the game's renderer, so fog, tone mapping and light look as in the game. The `...` button of the preview puts a floor, a model or a scene of the project behind it, and **Overdraw** colors how often each pixel is drawn. **Count graph** in the preview's options shows how many particles there are over time. While a game or the editor runs with the same project, it shows your edits before you save them (**Preview > Show edits in the game**). **File > Import pictures** packs the frames of an animation into one flipbook.

**New effect** also offers finished templates (muzzle flash, hit impact, fireball, campfire, rain, snow, portal, firework and more), sorted into categories and found by a search; the one under the mouse plays. In an emitter's settings, the groups **Emission**, **Motion** and **Look** fold, **Search settings** finds one by name, and a dot marks a value that differs from the default (or from the effect it starts from): click the dot to set it back. A curve has its values at the side and the share of the particle's life below; **Curve shape** starts it from a common one and **Larger** makes the graph bigger.

In the preview, drag to turn the camera, drag with the middle button or Shift to slide it, and press F to frame the selected emitter. Ctrl and drag moves the effect, and Home puts camera and effect back. Where the game's renderer can't be used, the corner of the preview says that it is a simple one, and why.

The button beside **Picture** has built-in pictures: soft dot, ring, spark, star, smoke, flame and others, two of them flipbooks. The ones an effect uses are written into `assets/textures/mkfx/`. **Edit > Resize or retime** makes the whole effect larger or smaller, faster or slower. **File > Bake to flipbook** draws it from the front into one picture with transparency, a cell per moment, for far away or for many copies at once.

**Assets > Data > Effects** in the editor (or the **Effects** command) shows the fields of an effect's emitters, with curves as text, and saves edits automatically. **Preview Effect** plays the effect at the camera focus. Put the effect name in a reaction's `effect` field to play it on that event. View code can also play one directly with `ctx.feedback.playEffect(name, position)`; an effect that loops then plays one round. Particles are view side only and freeze during hit stop.

The file is text, and only values that differ from the defaults are in it:

```text
@format effect 2
param power 1 0 3

emitter smoke
  count 14
  delay 0.1
  blend alpha

emitter sparks
  count 40 * power
  gravity 4 | 9
  size 0 0.1, 0.3 0.4 smooth, 1 0
```

An emitter starts from these fields. Their tooltips in MkFx say the rest.

| Fields | What they do |
|---|---|
| `count`, `delay`, `rate`, `bursts`, `distance` | How many particles, and when: at the start, per second, at given moments, or per meter the effect moves |
| `duration`, `loop`, `prewarm` | How long `rate` and `bursts` run, whether they start again, and how many seconds the effect seems to have run at its start |
| `rateOverTime` | A curve over the emitter's `duration` that `rate` is multiplied by (below) |
| `shape`, `radius`, `shapeSize`, `shapeMesh` | Where particles start: `sphere`, `cone`, `box`, `ring`, `edge`, or on the surface of a model (`mesh`) |
| `from`, `when` | Plays the emitter at the `birth`, `death` or `collision` of each particle of another emitter, like sparks where a shard lands |
| `offset`, `arc`, `shell` | Where the emitter is from the effect's place, the degrees of a `sphere`, `cone` or `ring` that particles start in, and whether only on the surface or rim of a `sphere` or `cone` |
| `speedScale`, `orbit`, `radial` | Over a particle's life: the share of its speed that moves it, turns per second around `direction`, and speed away from the emitter (or toward it) |
| `sizeBySpeed`, `colorBySpeed`, `speedRange` | Size and color multiplied by a curve over the particle's speed, from standing still to `speedRange` (m/s) |
| `space`, `inherit` | Whether particles move along with the effect (`local`), and the share of its speed they start with |
| `gravity`, `drag`, `wind`, `vortex`, `attract`, `noise` | What moves them. Wind works through `drag` |
| `collide`, `bounce`, `friction`, `hitLoss` | Bouncing off a `floor` under the effect or the `world`, the game's physics |
| `draw` | `sprite`, `stretched` along the way, a `ribbon` through the particles, a `beam` to a point, a `mesh`, or a `distortion` of the picture behind |
| `facing` | For a `sprite`: `camera` turns it to the viewer, `flat` lays it across `direction`, on the ground when that points up |
| `upright`, `angle` | Whether particles start the way their picture is drawn instead of turned by chance, and how many degrees an upright one is turned |
| `texture`, `columns`, `rows`, `fps`, `frameBlend` | A PNG under `assets/`, or a flipbook of that many cells |
| `blend`, `lit`, `light`, `sort` | Glowing (`add`), covering (`alpha`) or darkening (`multiply`), lit by the scene, giving light themselves, and what is in front |
| `shader` | A particle shader of the project (below) |
| `gpu` | `yes`: moved by the graphics card, for thousands of particles |

Particles can also come unevenly over the duration. `rateOverTime` is a curve from its start (0) to its end (1), and a burst can come again and again or only by chance:

```text
emitter embers
  rate 40
  rateOverTime 0 0, 0.2 1, 1 0               # swells up, then dies away
  bursts 0 8 every 0.25 x4, 1.2 20 50%       # 8 particles four times, then 20 in half of the plays
  duration 1.5
```

A burst is `<seconds> <count>`, then optionally `every <seconds>` (with `x<times>`, else to the end of the duration) and `<percent>%`. The chance is thrown each time the burst comes. In MkFx these are **Rate over time** and the second row of each burst, and the timeline marks where a burst comes again. Chances only change what is seen: they take nothing from the game's simulation, so replays and networked play are as before. An engine before 0.9.110 skips `rateOverTime` and the whole `bursts` line that uses `every` or `%`.

An effect can also start from another one: `base fire` has all of `fire`, and the file keeps only what is different.

#### Effects that stay

For a torch, an engine's smoke or a charging beam, hold on to the effect with `startEffect` and move it every frame:

```cpp
m_torch = ctx.feedback.startEffect("torch", hand);      // when it is lit (feedback::EffectHandle)
ctx.feedback.moveEffect(m_torch, hand);                 // every frame
ctx.feedback.setEffectParam(m_torch, "power", 0.5f);    // a `param` line of the effect, for this one only
ctx.feedback.stopEffect(m_torch);                       // no new particles, the ones there fade out
```

`placeEffect` jumps to a place without a trail of particles, `aimEffect` sets where beams end, `setEffectStrength` changes the strength and `removeEffect` takes the effect away at once. The calls do nothing once the effect is over.

#### Many particles

- `reach 20 40` in an effect keeps all particles up to 20 m from the camera and none beyond 40 m. The Low and Medium graphics presets leave 40% and 70% of the particles.
- A frame draws at most 16,384 particles that the processor moves. When there are more, effects with a lower `priority` lose theirs first, and the log says so. `cap 500` limits one effect, all its plays together.
- An emitter with `gpu yes` may have up to 262,144. With `collide world` they bounce off what the camera sees, not off the physics, and they can't play other emitters.

#### Particle shaders

`shader rings` uses `assets/shaders/rings.particle.hlsl`. The file has one function that changes the color and opacity of each pixel; a running game picks up edits.

```hlsl
// Rings that open over the particle's life
void surfParticle(inout ParticleSurface s)
{
    float d = length(s.uv - 0.5) * 2.0;
    s.alpha *= step(abs(d - 0.2 - s.life * 0.6), 0.1);
    s.color *= 1.0 + s.random;
}
```

It can read `uv`, `worldPos` (meters), `life` (0 at birth, 1 at the end), `random` (each particle has its own) and `time` (seconds). A color above 1 blooms.

#### Checking effects

- `MkFx --check <file.fx>` lists problems and values the game would change.
- `MkFx --golden --project <folder>` draws every effect and compares it with the pictures in the project's `tests/effects/`. Add `--update` to record them. A picture that looks different goes to `build/effects/` with the difference in red.

#### Older files

Files from before engine 0.9.64 (`@format effect 1`) still work and look the same. MkFx and the editor write the new format when they save one, and `upgrade_project.ps1` converts all of them.
