(mkaudio)=
# Audio tool (MkAudio)

MkAudio is a separate program for sound designers ([MkAudio](https://github.com/MealKit-Engine/MkAudio), free, MIT). Open it from the editor's **Tools** menu once it is installed ({doc}`tools`), or start it with `MkAudio --project <project folder>`.

- **Assets**: the project's sound files with thumbnails of their waveform. Drag one onto an event or a clip field, also from the editor's **Assets** ({doc}`tools`).
- **Events**: the list of events, with add, duplicate and delete. Add asks what the event starts as: a one-shot, a random one-shot, a loop or a footstep. Events with a missing clip are red. Double-click an event to play it. Ctrl and Shift click select several, and a change then goes to all of them. Events can have a folder, tags (search for `tag:combat`) and a color, and be muted or soloed while you listen.
- **Event**: every setting of the selected event, with its name and the play and stop buttons staying at the top while you scroll. Volumes are in dB (the file keeps factors). Clips are picked from the `.wav` and `.ogg` files under `assets/`; in the list to pick from, each file shows its length and has a button to hear it. Each clip of the event shows its waveform and length; click it to hear that file alone. Parameters, modulators and curves have a graph each: double-click a curve to add a point, drag to move one, right-click for the shapes. The graphs have numbers on both axes and show the value at the preview's setting; **Larger** gives a graph more room. The **Preset** row picks a preset; values that differ from it are bold. The 3D section draws the distance fade.
- **Buses**: a mixer with a strip per bus: fader, level meter, mute, solo, effects and sends. Drag an effect to change the order. **Table** shows the buses as a list, where the effects button of a bus turns on reverb, sets ducking and holds the fixed effects (below).
- **Music**: the music tracks with their stems, tempo, transition and stem parameter. **Play** starts the track (switching on its transition point when another plays), the bar and beat are shown, a slider moves the stem parameter, and the stinger buttons play the selected event on the next beat or bar.
- **Mix**: snapshots, each with a **preview** box that turns it on in the preview, the output presets, [game values](sound.md#game-values-that-move-the-mix) that move buses and snapshots, and reverb sliders to hear buses with reverb.
- **Loudness**: how loud the preview is to the ear (LUFS) and its highest peak. **Measure loudness** lists every event and track, so one that is much louder than the rest is easy to find. **Spectrum** shows how loud each pitch of a bus is now, with a line for the peaks.
- **Preview**: plays the selected event through the same runtime the game uses, with a slider for each parameter (a list for one with states), the distance and the occlusion. It can also say the event as a dialogue line.
- **Problems**: checks the events as you edit, for example missing or unreadable clips, buses nobody defined, settings that do nothing, music stems of different lengths and audio files nothing uses. Click one to go to the event.
- **Profiler**: the last 30 seconds of the preview or of a running game: how many sounds were mixed, the level, a row per event, which sounds were dropped and why, and the memory each bank takes. It records only while it is open.
- **Live**: the running development builds of the game and the editor for this project. **Play in game** plays the selected event in the game at the listener, and the game's voices and bus levels are shown.

## Hearing edits in the running game

**Hear edits before saving** in the **Live** panel is on by default: unsaved edits, mute and solo go to the running game at once, and its playing sounds change. Nothing is written: the game goes back to the saved file when you turn it off or close MkAudio, at the latest 5 seconds later. In a multiplayer match only your own game changes. Saving makes the edit permanent.
A game built with an older engine can't do this; save to hear changes there. When two copies of MkAudio are open, the game plays the one that was edited last, and the other says so in its **Live** panel.

## Copying events

**Copy events** and **Paste events** (Ctrl+C and Ctrl+V while the event list has the keyboard, also in the **Edit** menu and on right-click) copy the selected events with the presets, buses and clip files they need, also into another project.

## Renaming and finding uses

When you rename an event, a music track or a snapshot that other files of the project name, MkAudio lists the places and asks. **Rename everywhere and save** also changes the data files (`.feedback`, `.ui`, `.scene`, `.prefab`, `.tuning`, `.table`). Game code and `modules/` are only listed: change those yourself. **Only here** renames it in the events file alone. Undo does not change the other files back; rename again for that. **Where it is used...** on right-click lists the places for an event, a track, a snapshot or a bus.

## Dropping files

Drop `.wav`, `.ogg`, `.mp3` or `.flac` files on MkAudio:

- On the event list they become events. Files that differ only in their number become one random event: `hit_1.wav` to `hit_5.wav` make `hit`. Dropped on an event, the new ones get its folder and bus; dropped on a folder, they go into it.
- On the **Event** panel they are added to the selected event as clips.
- On the **Music** panel they become one track, with the files as its stems.

Without dragging, **Import files from your computer...** at the end of an event's clip list opens the system's file window and adds what you pick to that event.

Files from outside the project are copied to `assets/sounds/`, with `_` for a space in the name. The same file is not copied twice, and a different one with a name that is taken gets a number, so nothing is overwritten. Undo takes back the events, not the copies. For more than 200 files or 500 MB, MkAudio asks first.

When another program renders over a clip, MkAudio and the running game read it again by themselves. If it still can't be read after 10 seconds, MkAudio says so and the old sound stays.

The game plays WAV and Ogg, so MkAudio turns an `.mp3` or `.flac` into a `.wav` as it takes it in (16 bit, or 24 for a FLAC that has more), and events name the `.wav`. A file that is already under `assets/` gets the `.wav` beside it; the original stays. A recording for a dialogue line that wants a `.wav` can be an `.mp3` or `.flac` too.

## Loop points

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

## Comparing versions

The clock beside the name of an event lists what it was since MkAudio was opened. A click plays a version, and **Go back to this** brings it back.
**Compare** next to it keeps the event as A while you go on in B, and the `` ` `` key switches between them. Saving always writes B. **Keep A** or **Keep B** ends it.

## Unused and unknown events

`MkAudio --check --project <project folder>` also reads the game's code, its feedback tables and scenes. It warns about names the code plays that no event has, and about events nothing plays. When the code lies somewhere else, add `--code <folder>`, once for each folder.

A name that the code puts together can't be seen. `play("step_" + ground)` counts for every event that starts with `step_`; for anything else write a comment with the names, where `*` stands for the rest:

```cpp
// sounds: boss.intro boss.phase*
```

## Hearing sounds together

**Soundboard** and **Top view** are closed at first; open them in the **View** menu.

- **Soundboard**: drag events onto a board and give each a volume, a place, a start time and a time after which it plays again. **Play all** starts them. With **In the game** they also play in the running game, at its listener and not at their places.
- **Top view**: the sounds of the board, or the event you preview, and the listener from above. Drag them, or the tip of the listener's arrow to turn it, and the distance and direction are heard at once. The wheel zooms, and Shift snaps to 1 m.

Boards are kept in your user folder, not in the project.

## Recording and CPU

The Profiler of MkAudio can **Record** a running game: which sounds played, how loud, what was dropped and why, the buses and the music, 30 times a second. Drag the time bar afterwards to see any moment again, which answers "why was this sound missing?". **Save...** keeps the recording as a file for somebody else. The sound itself is recorded only when you ask for it, and only the last 120 seconds.

A phone or a browser has no connection to the tool. There the game records by itself, and you open the file in MkAudio:

```cpp
ctx.audio.startRecording();
ctx.audio.saveRecording(userDataDirectory() + "/sound.mkas"); // later
```

The **CPU** table shows how busy the audio thread is and what the effects of each bus cost. Over 100 % the sound crackles. It is measured only while you look at the table, and the numbers of a debug build say little.

## Saving and checking

Ctrl+S saves `assets/sounds.events`; a running game or editor reloads it at once. Ctrl+Z and Ctrl+Y undo and redo.

To notice when a sound changes by accident, run the golden render tests: `MkAudio --golden --project <project folder>` plays every event alone without a sound device and compares how loud it is over time with `tests/audio/<event>.golden`. The first run writes the files; commit them. Later runs print `GOLDEN ok` or `GOLDEN FAIL <event>` with the time and level that differ (within 1.5 dB counts as the same). After an intended change, `--update` rewrites the files.

`MkAudio --loudness --project <project folder>` prints how loud every event and track is; with `--max-peak -1` it fails when one peaks above -1 dB.
**Bring to** in the Loudness panel sets the volume of an event, or of all of them, to a loudness you give.

`MkAudio --check --project <project folder>` prints what the Problems panel shows and fails on an error, with `--strict` also on a warning, and with `--max-memory <MB>` when the clips need more memory than that. `MkAudio --render <folder> --project <project folder>` writes every event as a WAV file, as the game would play it alone.
