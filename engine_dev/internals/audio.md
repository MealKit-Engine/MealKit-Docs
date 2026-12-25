# Audio

This page explains how sound works inside: the sound event table, how a play request becomes a voice, how the engine chooses which voices are mixed, and how buses and 3D position work.
How to write sound events is in {doc}`../../manual/sound`. The code is in {engine}`modules/audio`.

`audio` is a module of kind `view` in the `framework` layer (its `module.txt`). It requires `live`, `physics`, `scene` besides the kernel (`core`, `platform`, `jobs`). The rules are in {engine}`docs/ENGINE_MODULES.md` and "Dependencies between engine folders" in {engine}`docs/CODING_MODEL.md`. `feedback` comes after it and plays sounds through it.
Sound is view side only: the simulation leaves tick events, and the view plays sounds for them. SimCheck blocks `audio/` headers in `sim/`. The design is in {engine}`docs/CODING_MODEL.md` ("How to play sounds").

## Runtime and glue

Sound has two layers, so the runtime lives in its own repository, shared with the MealKit audio tool ({engine}`docs/DECISIONS.md` 2026-10-26):

- **The runtime** `mkaudio::Mixer` from [MkAudio](https://github.com/MealKit-Engine/MkAudio), vendored at a fixed version in {engine}`third_party/mkaudio`, does the mixing, buses, voices, containers, curves and subtitles described on this page. It is a library outside the engine: it includes no MealKit header and uses only miniaudio, stb_vorbis and the standard library. `tools\check_libs.ps1` fails the check if it uses an engine header or macro. Events come in as plain `mkaudio::EventDef` values through `setEvents`, clips as file paths, and log lines through a callback.
- **The glue** `audio::Engine` in {engine}`modules/audio` keeps the game API. It reads `assets/sounds.events` with the runtime's `mkaudio::loadEventFile`, finds clip files with `findAsset`, writes the runtime's log lines to the engine log and adds the profiler zone. `Handle`, `Param` and the panel types are aliases of the runtime's types.

## miniaudio

The runtime is built on miniaudio. {engine}`third_party/mkaudio/src/MiniaudioConfig.h` sets it up, and {engine}`third_party/mkaudio/src/MiniaudioImpl.cpp` is the only file with the implementation:

- Decoders: WAV (sound effects, decoded into memory) and Ogg Vorbis through stb_vorbis (music, streamed from disk). MP3, FLAC, encoding and generators are compiled out.
- Device backends per platform: WASAPI on Windows, PulseAudio or ALSA on Linux, AAudio or OpenSL ES on Android, Core Audio on macOS and Web Audio in the browser (it starts after the first click or key press on the page).

Why the engine uses miniaudio instead of SDL is in {engine}`docs/DECISIONS.md` (2026-10-18).

`Mixer::init` ({engine}`third_party/mkaudio/src/Mixer.cpp`) opens the default output device with one listener and **mixes in stereo**; miniaudio converts to the device's channel layout (7.1 and so on), so the mixing cost does not grow with the speaker count.
When there is no output device, `init` returns `false`, every later call does nothing, and the game runs without sound.

### Live service

`audio::addLiveService` adds the service `audio/` to the live connection of development game builds and the editor ({doc}`live`), for MkAudio:

| Request | What it does |
|---|---|
| `POST audio/play` | Body `event=<name>&p.<parameter>=<value>...`, where the value is a number or the name of a state: plays the event at the listener's position (so 3D events are heard up close) |
| `POST audio/say` | The same body, up to 16 parameters: plays the event as a dialogue line |
| `POST audio/reload` | Reads the events file again now, which ends a preview. With `clips` (names, one per line) it reads only those clips again |
| `POST audio/preview` | Plays the events file in the body instead of the one on disk (below) |
| `POST audio/snapshot`, `POST audio/output` | Turns a snapshot on or off or sets its intensity; chooses the output preset. 404 for a name the file does not have |
| `POST audio/music` | `track`, `section`, `next=1` or `stop=1`, with `at`: plays music, goes to a section, skips in a playlist or stops |
| `POST audio/language` | `language`: voices of that folder of `assets/voices/`, until the settings change it |
| `POST audio/record`, `GET audio/record`, `GET audio/record/data` | Starts and stops a recording of the mixer, says how long it is, and gives its chunks |
| `POST audio/profile` | `on`: CPU numbers in `audio/state` |
| `POST audio/encode` | `clip` and `codec`: a clip as the cook step would pack it |
| `GET audio/state` | The file, the number of events, voice counts and clip memory, the playing voices, the buses with their levels, music, snapshots, dialogue lines, banks, and the sounds that were dropped with the reason |

`audio/state?since=<number>` returns only the drops after that number, oldest first. `dropSeq` is the newest number: a tool sends it as `since` the next time, so it sees every drop once, as long as no more than 256 came in between. When `dropSeq` is smaller than the number the tool remembers, the audio was started again; when the first drop is not `since + 1`, more than the last 256 were dropped in between.

`audio/state?notices=<number>` works the same way for callbacks (below): `noticeSeq` and `notices` say what sounds and music did after that number. The glue adds its own listener on the first such request and removes it when nobody has asked for 5 seconds, so a game without a tool pays nothing.

`audio/preview` carries the whole file a tool has open. `Engine::previewEvents` reads it into a new `EventFile`, and only a text without errors goes on to `Impl::apply`, the same function that loading a file ends in. `setEvents` keeps the playing sounds, so an edit is heard in them.
Every request of the session sets the preview back to 5 seconds, and `update` counts them down by its `dt`, at most 0.25 seconds each time. At zero, on a change of the file on disk and on `audio/reload`, `loadEvents` reads the file on disk and clears mute and solo. Nothing here writes a file or reaches the simulation. A text costs about as much as loading the file: about 5 ms on a desktop CPU for 2,000 events, on the main thread. MkAudio sends one at most every 0.15 seconds.

The service asks for the audio engine on each request, so it answers 503 when there is none (the editor before a project is open).

### Changing the runtime

Work on the runtime happens in a MkAudio checkout, which has its own tests (mixing without a device, `Desc::noDevice` and `render`) and CI. To try a change in the engine before it is released, configure the engine with `-DMEALKIT_MKAUDIO_DIR=<checkout>`; CMake then builds the runtime from the checkout instead of `third_party/mkaudio`. When the change is tagged in MkAudio, `tools\update_mkaudio.ps1 -From <checkout> -Ref <tag>` copies that tag into `third_party/mkaudio` (only `CMakeLists.txt`, `include/`, `src/` and the license, with the version in `mealkit.txt`) and rebuilds the notices.

## Sound events

A game plays an event name, never a file: `ctx.audio.play("hit", position, {{"speed", 6.0f}})`.
Events are `event` blocks of `assets/sounds.events`, read by the runtime's `mkaudio::parseEvents` ({engine}`third_party/mkaudio/include/mkaudio/Events.h`) into `mkaudio::EventDef`: clips, container, a parameter and its curve, random volume and pitch, delay, fades, repeats, distances and falloff, bus, bank, loop, stream, priority, instance limit, steal rule, cooldown and subtitle. `mixbus` blocks become `BusDef` values (parent, mix volume, effects) for `Mixer::setBuses`.

- The file is view-only, outside the content hash. Every 0.25 seconds `update` checks its write time and reads it again when it changed, so an edit is heard during play. MkAudio also asks for a reload at once after saving (below).
- If the project still has the old `assets/sounds.table`, the glue turns its `row` lines into `event` lines (the keys are the same), reads it and warns; `tools\upgrade_project.ps1` converts the file.
- On reload, each event keeps its last play time (for the cooldown) and its last clip. Playing sounds find their event again by name; a sound whose event was removed stops.
- Clips that are not streamed are decoded into memory when the events are read (`MA_SOUND_FLAG_DECODE`), or when their bank is loaded (below). Playing one makes a copy of the decoded sound (`ma_sound_init_copy`), so no disk read happens during play. Streamed clips are opened from the file each time they start.

### Events with parameters and parts

An event of format 3 can start from a preset and declare parameters, modulators, curves, clips and groups ({engine}`third_party/mkaudio/include/mkaudio/EventParts.h`). The reader resolves presets, so the mixer only sees events with their final values.
`setEvents` compiles such an event into a `Program` ({engine}`third_party/mkaudio/src/Program.h`): names become indices, and each group knows its children and its parameter. An event without any of it has no program and takes the path described below, with nothing added.

Each update, before the voices are ranked, the mixer works out for a voice with a program:

1. The parameters. The value given to the sound wins, then the measured one (`.source`), then the global one, then the default. It is cut to the range and moves at most `.speed` per second. A state is looked up by name in the event's own parameter, so a global state can mean a different number in each event.
2. The modulators, from the time since the last update. A follower reads the level of its bus.
3. The curves. Those on the same volume or pitch multiply, for low-pass the lowest one counts.

The result is the volume, pitch and cutoff of the event and of each part that plays. The audio thread eases the volumes over 10 ms, so an LFO does not click between two frames.
When a sound starts, the groups pick from the event downward; a switch without a match drops the sound (`nothing picked`). `Mixer::values`, which the glue passes on as `Engine::values`, tells the parameters and modulators of a playing sound now, and `Mixer::parts` the clips inside it; the Sounds panel shows them, and the live service lists the parameters of each voice.

An event with a track, a start or end part, a `length`, or a part that starts later in a layer runs on a **timeline**. The voice remembers the engine frame its timeline began at. Each update opens the clips that start within the next 0.2 seconds and gives miniaudio their exact start frame, so the times hold no matter when the update came.
Trims, loops and the fades of a clip are done by a small data source around the decoded clip (`Slice`), on the audio thread and to the frame. A clip with a loop region (`loopFrom`, `loopTo`) plays up to `loopTo` and then repeats the region, in the same data source.
A timeline that becomes virtual only keeps counting; when it is heard again, the clips in progress open at their place.
`stop` fades the running clips and starts the end part, and the voice is released when that is over.

### Sounds without files

A `synth` node is one more source where a clip would be, so delays, containers, 3D and effects work without code of their own. It computes on the audio thread in steps of 64 frames counted from the start of the sound, without allocating, and its random numbers come from its seed. The glue has nothing to find for it: only clip names go through `findClip`, and the cook step, the banks and the memory numbers don't know these sounds. `audio/state` shows them as `synth:<id>`. A virtual `wind` or `engine` starts anew when it comes back, because nobody can hear that it is not the same wind.

### Mute, solo and clips read again

`Mixer::setAudition` silences events and buses while a tool listens. It isn't part of the events file. Mute wins over solo, with any solo everything else is silent, and silenced sounds go on, so they come back where they would be. In a game it only works during a preview (`Engine::setAudition`).
`Mixer::reloadClip` reads one clip file again after another program wrote it; the sounds that use it go on with the new one. When the file can't be read, the old one stays.

## Voices

The engine has 256 voice slots. Each slot is a `Voice`: the event, its position and parameters, its state and up to 4 layers (miniaudio sounds).
A voice is **real** when miniaudio mixes it, or **virtual** when it only counts its play position. At most `maxVoices` voices are real; the default is 32, from the project setting `audioVoices`.

`play` and `play2D` only take a free slot and mark it pending. They return a `Handle` (slot index and generation number). When a sound ends, its slot's generation goes up, so an old handle stops working instead of controlling a new sound.
With no free slot the request is dropped (`voice limit`), and an unknown event name is dropped too (`missing event`).

Once per frame, `Engine::update` does three steps.

### 1. Starting pending requests

`startPending` sorts the pending requests by event, then by strength (the value of the event's curve parameter, or its volume). For each event:

1. While the cooldown runs, requests are dropped (`cooldown`).
2. When more requests for one event arrive in the same frame than `maxInstances`, only the strongest ones are kept (`same frame`). Ten hits in one frame do not play ten sounds.
3. When the event already has `maxInstances` voices, one is stolen: the oldest or the quietest, by the `steal` field. With `steal = none` the new request is dropped (`max instances`).
4. `start` picks a random volume and pitch inside the ranges and chooses the clip. A `switch` container rounds the parameter to a clip index. A `random` container never picks the clip it played last time (it draws from the other clips, by their `weights`). A `sequence` container goes through its clips in order, and a `shuffle` container deals a mixed set of all clips before it mixes them again. An event that misses its `chance` is dropped before this step (`chance`), and `scatterMax` moves the sound to a random place around its position.

### 2. Choosing real voices

`manageVoices`:

1. Releases voices that finished or faded out.
2. Computes each voice's **audibility**: volume × curve volume × distance attenuation. Distance attenuation is 1 inside `minDistance` and 0 beyond `maxDistance`; the event's `falloff` sets the curve between them (linear, inverse or squared).
3. Sorts voices by (priority + 1) × audibility, newest first on ties.
4. Walks the list. The first `maxVoices` voices with audibility of at least 0.002 are real: a new or returning voice is created in miniaudio, an existing one gets its new volume, pitch, position and filter.
5. Any other voice: a one-shot sound is dropped (`inaudible` or `voice limit`); a loop becomes virtual. Its play position is saved and its miniaudio sound is freed. A virtual voice advances its position by `dt × pitch` each frame, and when it becomes real again it continues from that position (modulo the clip length), so a far-away engine hum does not restart from the beginning.

### 3. Applying parameters

`apply` turns the event row into miniaudio values for each real voice:

- Volume = volume × random scale × lerp(`volumeAtMin`, `volumeAtMax`, t) × fade, where t is the parameter's position between `paramMin` and `paramMax`.
- Pitch the same way with the pitch fields (never below 0.01).
- With a low-pass curve, each layer runs through a second-order low-pass filter node. The cutoff is lerped the same way, and the filter is rebuilt only when the cutoff moves by more than 1 Hz.
- A `blend` container plays up to 4 clips together and crossfades neighbours by the parameter: layer i gets weight max(0, 1 − |t × (n − 1) − i|).

`stop(handle, fade)` fades the volume to 0 over the given time, then the voice is released.

Every dropped request is added to a list of the last 256 drops with its reason, its time and a number that goes up by one. The editor's Sounds panel shows that list, the voices (`voices()`), the dialogue lines, the banks and the bus meters; tools read it through the live service (above).

## Dialogue lines

`say` puts a line in a list instead of taking a voice slot. Each update, before pending requests start, `updateLines` drops lines that waited longer than their event's `lineWait` (`line waited too long`), then looks at the waiting line with the highest priority. If no line plays, it is requested like any other sound, 0.2 seconds after the last one ended. If a line of lower priority plays, that one is stopped (`line interrupted`) and the new one starts. So a line goes through the same steps as every voice, and its volume, position and bus work the same. Once it is mixed, its subtitle gets the length of the clip.

### Dialogues

`say` first looks for an event of that name, then for a dialogue: `setEvents` keeps a map from each `dialogue` name to its events, empty when the file has none. The choice is made in `say`, so the waiting list only ever holds events.

### Languages

The mixer knows no folders. The glue's `findClip` turns a clip name `voices/a.wav` into the file of the player's language, then of the project's, then the name as it is written, and at last of any other language that has it. `setLanguage` resolves all clips again and calls `setEvents`, as a hot reload does, but only when some event has a clip in `voices/`; buses, snapshots and music are not touched. `languageOf` tells the mixer which language a file is spoken in, which picks the `cue` lines: a missing Korean recording is heard in English, with the English times. The settings module calls it, only when the player's language changes. The cook step has the same rule (`addVoiceFiles` in module-game), because no text file names `voices/en/a.wav`.

### Mouth value

With `mouth true` the source around the clip measures the loudness of every 10 ms before volume, distance and bus, so lips don't close because the speaker is far away. The audio thread writes one atomic number per voice; the main thread smooths it in `mouth` and `mouthOf`. Other events aren't measured.

## Banks

The mixer keeps the names of the loaded banks. A clip is in memory when it is not streamed and an event that uses it has no bank or a loaded one. `loadBank` decodes what is missing on the calling thread and returns; `unloadBank` frees the clips no such event uses. Playing sounds go on.
The glue's `setBanks` compares the list with what is loaded: it loads the new banks first and unloads the others after that, so a clip that an old and a new bank share stays in memory. Both sets are in memory for that moment. `resetMatch` (play stops in the editor) unloads all banks. The game names its banks in code, in `GameInstance::start` ({engine}`docs/DECISIONS.md` 2026-12-24).

### Loading in the background

`loadBankAsync` gives the mixer's jobs to `jobs::run`, at most two at a time. A job only reads and decodes a file into its own memory; the mixer takes the result in `update`, so all of its state still belongs to the main thread. The job also reads the file, from a pack too: `Desc::readFileThreadSafe` is on, because `pack::read` holds a lock while it reads. A read on the main thread at the same moment waits for it. In browsers and on a single core there is no pool, and the mixer decodes for about 2 ms per `update` instead.

The glue takes the job pool only while something loads. `shutdown` and `restart` wait for the jobs after the mixer has cancelled them.

### Codecs in the pack

The cook step decides per clip (`clipCodecs` in module-game): the `compress` line of the event, or of its presets, goes before the project's setting for the platform. Only the text of the events file is read for this; the mixer ignores the key. A file keeps its path, and the decoder goes by the content. Android uses the desktop's pack unless the project has `soundCodecAndroid`; then the export cooks one of its own (`--cook-android`).

`mealkit_audio_opus` compiles one small source file into the game, which calls `Engine::setClipDecoders` before `main`. The mixer asks these decoders first, and they refuse everything that isn't Ogg Opus, so WAV and Vorbis files take the same way as before. The editor doesn't get them: it unloads the game's library, and it plays the WAV files anyway.

### Recording and profiling

`startRecording` creates a `mkaudio::SessionRecorder`, and `update` hands it the mixer after every frame. Without one it is a single test of a pointer. The recording is a ring of chunks of one second, so a tool fetches the ones it doesn't have yet with `audio/record/data`, and its copy survives a crash of the game up to the last request. `setProfiling` reads the clock around every effect. It ends 5 seconds after the last call, and each `audio/state` counts as one while it is on.

## Subtitles

An event with a `subtitle` string key adds a line to `subtitles()` when it is played: the key and the seconds left (`subtitleSeconds`). A second play of the same key only extends the time, so a burst of pushes is one line. `update` counts the lines down and removes them. The list does not depend on the volume, so the lines appear when the sound is muted. `game::Frontend` shows them (below).

## Buses

Buses are miniaudio sound groups. `master`, `music`, `sfx`, `ui` and `voice` are made at start; any other bus name in the table makes a new bus under `master`.

Each bus is wired as: bus group → FX node → master group → master FX node → device.
The FX node (next section) ends with a peak meter that keeps the peak, falling by 3 % per audio block, in an atomic value that the main thread reads; this is the only data the audio thread writes for the main thread.

`setBusVolume` sets a group's volume (the settings screen does this). `setMuted` sets the whole engine's volume to 0, for example when the window is in the background.

## Effects on buses

Each bus has one custom node after its group instead of a plain meter: bus group → FX node → parent group. The node runs on the audio thread and does, in order:

- a high-pass and a three-band equalizer (low shelf, peak, high shelf), each skipped at 0;
- a 2-pole low-pass (snapshots), skipped when no snapshot filters the bus;
- a compressor. It follows the peak level of the bus, or with a `sidechain` the last level of the other bus;
- an echo: a delay line of up to 2 seconds that feeds back into itself and loses some highs each time;
- reverb, only on buses with `reverb true`: an own Freeverb (8 combs and 4 allpasses per channel, the public-domain algorithm) added on top of the dry sound. The main thread eases the values toward `setReverb`'s target and the node eases the amount across each block; when the amount reaches 0 the buffers are cleared so an old tail never returns;
- a limiter that looks 5 ms ahead, so the gain is already down when a peak arrives;
- the peak meter.

The main thread writes the node's settings as atomics every update; the buffers are allocated on the main thread before an effect is switched on. An effect that is off has no buffer and does no work per sample.
Before the limiter comes the chain of the bus's `effect` lines, when it has any (below).
Bus volume is the player volume × mix volume × ducking × snapshot volume. Ducking follows the trigger bus: a bus counts as sounding when a mixed voice or a music track plays on it or on one of its children.

### Chains

An `effect` line is one step of a chain. {engine}`third_party/mkaudio/src/EffectDefs.cpp` has one table of all kinds with their keys, ranges and defaults; the file reader, the checks, the mixer, snapshots, curves and MkAudio's editor all go by it.
The main thread builds a chain with all its buffers and then swaps one atomic pointer. The old chain is freed once the audio thread is past the swap. When only values change, the main thread writes atomics and the audio thread eases toward them, so nothing clicks. The audio thread never allocates, locks or frees.
`on` is eased too, so a snapshot can switch an effect on without a click. A chain step that is off is skipped, and a bus without `effect` lines has no chain: one pointer is tested.

An event with effects or sends gets a node of its own between its clips and the bus, per playing voice. Its chain works on the finished mix of the event, so the volume from distance and curves is applied after it: a far sound is as distorted as a near one, only quieter. When the sound ends, the node rings on by itself until it is silent.

`convolution` splits the recording into blocks of 512 samples and multiplies their spectra, which costs about the same for every block and makes the wet sound 512 samples (about 11 ms) late. The recording is decoded and transformed on the main thread.

### Sends

A send is a second output of a node, connected to another bus group: FX node → tap → parent group, and tap → return. miniaudio would follow a loop without end, so the main thread knows all edges (bus to parent, bus to send) and leaves out a send that would close one. Without sends no tap exists.
Each group adds one sample frame of delay, so a copy that takes a longer way arrives a frame or two later than the dry sound.

### HDR

`manageVoices` works out HDR on the main thread, before the voices are ranked. For each bus with `hdrWindow`, the top is the loudest voice: `loudness` plus the audibility in dB, never below 0. It rises in about 20 ms and falls with `hdrRelease`. Each voice then plays as far under full level as it is under the top. Below the window it is inaudible and becomes virtual like any quiet sound, so HDR also saves voices.

### Snapshots with values

Volumes and low-pass cutoffs of snapshots multiply as before. A `set` value starts at the file's value (or that of `setEffect`) and goes through the snapshots that are on, in rising priority, each blending by its weight times its intensity. The output preset comes last.
`Engine::resetMatch` turns snapshots off, sets their intensity back to 1 and drops the values of `setEffect`. It leaves the output preset, which belongs to the player.

## Music

Music tracks are not voices: each track holds one streamed `ma_sound` per stem. `playMusic` finds the next beat or bar of the current track from its start frame and tempo (at least 50 ms ahead, since the audio thread mixes in blocks), schedules the new stems with `ma_sound_set_start_time_in_pcm_frames` plus a fade-in from that frame, and the old stems with `ma_sound_set_stop_time_with_fade_in_pcm_frames`. So the switch is exact to the sample no matter when the game calls it. Stems loop independently (the whole file, or from `loopEnd` back to `loopStart`) and stay together because they have the same length.
Each update moves every stem's weight toward its target from the stem parameter (a global parameter), and stopped tracks are freed a little after their end. Stingers are ordinary voices with a start frame on the music's grid.

### Sections, jumps and playlists

A track with `section`, `jump`, `tempo`, `stem`, `group` or `tracks` lines gets a compiled graph ({engine}`third_party/mkaudio/src/MusicGraph.h`). A track without them has none and runs the code above unchanged, so old files keep their sound.
Each update works out the next point where the music can leave the section. 0.2 seconds before it the conditions are read, and the first jump line that fits is taken. The mixer then opens a second set of stems at the landing place and gives both sets their exact frame, so the cut is exact however late the update came. The audio thread decides nothing.
Sections that follow each other in the file, and a section that loops to itself without a condition, open nothing. The graph has its own random numbers, so music with groups does not change which clips events pick.

## Callbacks

Listeners run in one place, at the end of `Mixer::update` on the main thread. Everything that happens before is only noted, with the engine frame it falls on, and then handed out in the order of the frames. Beats and markers are worked out from engine frames; the audio thread never calls anybody. So a callback may play, stop or listen, and never runs inside a caller's `play` or `stop`. A kind nobody listens to is not even noted.

`Engine::listen` returns a `Subscription`, which removes the listener when it is destroyed. It holds a weak pointer to a token of the engine, so it may outlive the engine. `resetMatch` drops all listeners and makes a new token: it runs before the editor unloads the game DLL, and after it no code of the game is held.

## Sound names

`mealkit_soundnames` ({engine}`engine/tools/SoundNames.cpp`) reads `assets/sounds.events` with the runtime's reader and writes `mealkit_sounds.h` with `mkaudio::namesHeader`. `mealkit_add_game` runs it before the view code is compiled. The header is written only when its text changes, so an edit of a volume compiles nothing. SimCheck refuses it and `mkaudio/` in `sim/` (`SIM009`).

## Floor materials

`setSurfaces` keeps an oriented box for each scene object with a field `surface`: its scale, or the bounds of its model. A terrain is asked for its height. The two callbacks in `SurfaceShapes` answer that, so `modules/audio` needs no asset module; `game::setSceneSounds` fills them for the game and for play in the editor.
`surfaceAt` goes straight down from 0.25 m above the position, 3 m at most, and takes the highest hit. It uses no physics ray, which would hit the walking character itself. `play` with a position asks it only for events that declare a parameter `surface` with states; the list of these events is made when the file is read. Inside the bounds of a marked model it takes what lies below, and the model only when there is nothing; a tilemap gives a box for each run of solid cells.

## Occlusion and reverb zones

The runtime only takes numbers: `emitters()` lists the mixed 3D voices and `setOcclusion(handle, amount)` sets one (eased over 0.12 s into volume and low-pass, which uses the voice's low-pass node). The glue casts the rays: each update it checks up to 4 voices in turn with `PhysicsWorld::castRay` from the listener, stopping 1.5 m short of the sound so the body making it does not hide it. It reads the physics world between ticks on the main thread; the game exe and editor play pass `GameInstance::physics()` every frame, so audio never keeps a world from a finished match.
Reverb zones come from the scene's `reverb_zone` objects at match start. Each update the glue finds the smallest box around the listener (boxes may be rotated) and calls `setReverb` with its values and fade time when the zone changes.

With 5 rays (`EngineDesc::occlusionRays`), with `material` lines or with several listeners another path runs: rays to the middle and to four points on a disc of the sound's size, 8 rays per frame on average, loud and new sounds first. The middle ray goes on behind each body it hits, three walls at most, and multiplies what their materials let through. The material is the marked scene object at the place of the hit. With 1 ray and no materials the code above runs unchanged.

### Rooms and portals

`setReverbZones(scene)` also collects the rooms (zones with a field `room`) and the `sound_portal` boxes, and hands both to the mixer, which finds the way through the doors. The glue reads the field and the kind by name, so it builds with a scene module that doesn't know them. `portals()` tells the rooms on both sides of each portal, looked up 0.3 m in front of it and behind it.

### Opening the device again

`setSurround` and the first use of a spatializer call `restart`: the mixer is shut down and started with other values, and the glue puts back the bus volumes, snapshots, output preset, effect values, banks, rooms, audition, listeners, streams and the music: a track at its place, a playlist from its first track. It is the music the game asked for last, not what `music()` says, because a stopped track still fades out. Subscriptions and streams therefore have ids of the glue's own, not the mixer's. Playing sounds are lost, and who listens to one by its handle gets `Ended` with the reason `Stopped`. If no device opens at all, the values are kept and the next change tries again. If the device doesn't open with more speakers, it opens in stereo.

### Headphones (HRTF)

The mixer knows only the interface `mkaudio::Spatializer`. `mealkit_hrtf` ({engine}`modules/audio/src/mealkit/audio/hrtf/Hrtf.cpp`) wraps the one that MkAudio builds from Steam Audio's source, and exists only when that source is in `third_party/steamaudio` (or `MEALKIT_STEAMAUDIO_DIR`); the CMake option `MEALKIT_HRTF` turns it off. The table is read by a job when the player first turns headphones on, and sounds stay panned until it is ready. `resetMatch` drops the spatializer, since its code may be in the game DLL.

## 3D sound

Every frame `game::Frontend` passes the camera position and forward direction to `setListener` ({engine}`modules/game/src/mealkit/game/Frontend.cpp`). Spatial voices get their position each time parameters are applied.
MealKit uses a left-handed coordinate system and miniaudio a right-handed one, so z is negated for the listener and every sound position.
miniaudio then does the panning, the Doppler effect and the linear attenuation with the event's minimum and maximum distance; for the other falloffs the mixer multiplies the volume by `mkaudio::attenuation`. The mixer uses the same function for audibility, so the choice of real voices matches what is heard.

Randomness here (volume, pitch, clip choice) uses the runtime's own small PCG32 generator seeded from the clock. It is view side only, so it does not need to be deterministic.

## Techniques used

| Technique | Where | What it does |
|---|---|---|
| Event-based sound | `SoundEvent`, `Engine::play`, `mkaudio::EventDef` | Game code names an event; how it sounds is data in a table that sound designers edit. |
| Fixed slot pool with generations | `Voice`, `Handle` | 256 preallocated slots. A generation number per slot makes old handles harmless, like the simulation's pool ids. |
| Deferred start | `request`, `startPending` | Requests wait until the next update, so all requests of one frame are seen together before any starts. |
| Same-frame grouping | `startPending` | Sorts one frame's requests by strength and keeps only as many as the instance limit. |
| Voice stealing | `startPending` | When an event is at its limit, the oldest or quietest voice of that event is stopped for the new one. |
| No immediate repeat | `start` | Random containers draw from the clips other than the last one. |
| Virtual voices | `manageVoices` | Inaudible or over-limit loops stop mixing but keep counting their position, and resume in place. |
| Priority × audibility ranking | `manageVoices` | Chooses the voices to mix by importance times estimated loudness. |
| Distance attenuation curves | `attenuation`, `estimate` | Full volume inside the minimum distance, silent beyond the maximum, one of three curves between. The same function is used for ranking and for mixing. |
| Line queue | `say`, `updateLines` | One dialogue line plays at a time; the rest wait by priority and expire. |
| Banks | `loadBank`, `freeUnused`, `Engine::setBanks` | Clips are in memory only while an event that needs them is loaded. |
| Numbered drop list | `cull`, `CullInfo::number` | Each dropped sound has a number, so a tool that polls asks only for the new ones. |
| Parameter curves | `apply` | The short form: one parameter drives volume, pitch and low-pass cutoff by linear interpolation. |
| Music graph | `MusicGraph`, `updateMusic` | Sections and jumps are compiled from the file; a jump is decided 0.2 s ahead and prepared as a second set of stems. |
| Look-ahead scheduling | timeline of a `Program` | Clips are opened shortly before their time and started at an exact frame by the audio thread. |
| Compiled events | `Program` | Names of parameters, parts and curve targets are resolved once when the file is read, so while a sound plays only the values the game gives are matched by name. |
| Crossfade blend container | `apply` | Triangle weights between neighbouring clips make a smooth blend along the parameter. |
| Audio graph with groups | `Impl::bus` | Buses are miniaudio sound groups chained to the master, so one volume change affects all sounds of a bus. |
| Peak meter with decay | `fxProcess` | The bus FX node tracks the peak level and lets it fall slowly, read through an atomic. |
| Freeverb | `Freeverb`, `fxProcess` | Parallel lowpass-feedback combs and series allpasses, stereo spread by a 23-sample offset. |
| Sample-exact scheduling | `playMusic`, `boundary` | Music switches and stingers are given absolute engine frames on the beat grid instead of starting on the next update. |
| Ducking and snapshots | `updateMix` | Bus gains move linearly toward targets each update; snapshot cutoffs interpolate in octaves. |
| Swapped effect chains | `effect` lines of a bus or event | Chains are built on the main thread and handed over with one atomic pointer, so the audio thread never waits or allocates. |
| Partitioned convolution | `convolution` | Long recordings are applied block by block in the frequency domain. |
| HDR window | `manageVoices` | The loudest sound sets the top, and the others are placed under it. |
| Collected callbacks | `Mixer::listen`, `Mixer::update` | What happened is noted and handed out at one known point of the frame, so a callback can call the mixer again. |
| Generated names | `mealkit_soundnames` | The build turns the names in the data into constants, so a wrong name does not compile. |
| Occlusion rays in turn | `Engine::Impl::occlusion` | A fixed number of rays per frame, rotated over the playing 3D voices, with eased results. |
| Decode once, copy to play | `decode`, `ma_sound_init_copy` | Effects are decoded when the table loads; each play shares the decoded data. |
| Streaming | `MA_SOUND_FLAG_STREAM` | Long music is read from disk while it plays instead of being decoded into memory. |
| Handedness conversion | `setListener`, `apply` | Negates z so miniaudio's right-handed space matches MealKit's left-handed one. |
| Library boundary | `third_party/mkaudio`, `tools\check_libs.ps1` | The runtime has its own repository, CMake project and include folder, and is checked for engine includes, so it builds and is used without MealKit. |
