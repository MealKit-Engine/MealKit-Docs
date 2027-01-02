# Command line

The example game is called `sandbox`. In a game project, the executables carry the project name. Every program prints its full option list with `--help`.

## Game (`<game>.exe`)

| Option | Meaning |
|---|---|
| `--host [port]` | Host a room and wait in the lobby (default: `game.defaultPort` in `mealkit.project`). Without options a game with menus starts at its title screen |
| `--join <addr[:port]>` | Join a host |
| `--steam` | Host a Steam friends-only lobby (invite with `I` or `Shift+Tab`) |
| `--steam-join <lobby>` | Join a Steam lobby by id (invites from Steam join automatically) |
| `--relay <ws://...>` | Host and join rooms on a relay server (`tools\relay.py`; default: `game.relayNativeUrl`). With a relay, `--join` takes a six-digit room code |
| `--scene <file>` | Scene to play (default: `scene` in `mealkit.project`) |
| `--tuning <file>` | Tuning values (default `assets/game.tuning`) |
| `--players <n>` | Maximum players when hosting (default: `game.defaultMaxPlayers`, at most 8) |
| `--local-players <n>` | Players on this PC, up to 4: the first has keyboard and mouse, the others a gamepad each ({doc}`../manual/split_screen`). Also in the headless exe |
| `--bodies <n>` | Number of boxes in the example (default: the scene's box spawn areas; set by the host; same as `--match-data`) |
| `--delay <ms>` | Fixed input delay in milliseconds (default: chosen by the host from the players' ping, `inputDelayAuto` in `mealkit.project`) |
| `--seed <n>` | World seed |
| `--vsync <0\|1>` | Vertical sync (default 1) |
| `--fps <n>` | Frame cap when vsync is off |
| `--size <w> <h>` | Window size |
| `--render-scale <s>` | Fixed 3D resolution scale 0.25 to 1 (dynamic resolution off) |
| `--debug` | Turn on the D3D12 debug layer |
| `--quality <0-2>` | Graphics preset for this run: 0 low, 1 medium, 2 high (over the player's setting) |
| `--touch` | The mouse is a finger, to try the on-screen controls ({doc}`../manual/input`) |
| `--user-folder <folder>` | Read and write saves, settings and keys there instead of in the player's folder |
| `--local` | Host on 127.0.0.1 only (testing on one PC) |
| `--threads <n>` | Physics worker threads (default: automatic) |
| `--auto-start <n>` | Host: start when n players are in the lobby |
| `--exit-tick <t>` | Print the state hash after tick t and exit |
| `--bot` | Drive the local player with scripted input |
| `--shadow` | Run a shadow simulation and compare state hashes every tick |
| `--rewind-test` | Record inputs and snapshots, rewind and replay at the exit tick |
| `--replay <file>` | Watch a saved replay (`.rec`, the user folder's `replays/` keeps the latest matches, {doc}`../manual/multiplayer`) |
| `--bug-report-at <frame>` | Save a bug report at that frame, as if F9 was pressed (tests) |
| `--crash-at <frame>` | Crash on purpose at that frame to test crash reports (tests) |
| `--capture <png> [tick]` | Save a screenshot after the given tick (without a tick: the last frame of `--frames`) |
| `--fixed-fps <n>` | Every frame is 1/n seconds of game time however long it takes to draw, and nothing loads in the background, so the pictures of two runs can be compared (picture tests) |
| `--frames <n>` | Draw n frames and exit (screens outside a match, such as the title) |
| `--ui-press <frame:node,...>` | Press the UI widget with that node name at that frame (screen flow tests, e.g. `20:start,50:solo`) |
| `--play-input <frame:action,...>` | At that frame move the pointer (`x y` on a 1920 x 1080 screen), `click` or press a key (screen flow tests) |
| `--gpu-capture` | Load RenderDoc or PIX if installed; `F11` captures the next frame (development builds, {doc}`../manual/editor`) |
| `--gpu-capture-at <frame>` | Capture that frame without opening RenderDoc (tests) |
| `--perf-title` | Show performance numbers in the window title (development builds always do) |
| `--no-focus`, `--hidden` | Show the window without taking focus, or never show it while it still renders (captures, benchmarks) |
| `--system-info` | Print CPU and GPU features and exit (exit code 2 when the GPU or CPU lacks a requirement) |
| `--benchmark [seconds]` | Benchmark mode: offline, fixed seed, bot input, vsync and sound off; measure for 30 seconds (or the given number) after a 3 second warm-up, write `benchmark.txt` and exit ({doc}`../manual/performance`) |
| `--benchmark-warmup <s>` | With `--benchmark`: seconds after match start left out of the measurement (default 3; 0 shows load hitches) |
| `--benchmark-out <file>` | Path of the benchmark report (default `benchmark.txt`) |
| `--name <text>` | Player name in the lobby. Joining a running match again with the same name takes back the old slot |
| `--any-build` | Host: accept peers running a different build (compiler comparison tests) |
| `--net-lag <ms>`, `--net-jitter <ms>`, `--net-loss <%>` | Simulate a slow, uneven or lossy connection for this process: added round trip time, extra random delay per packet, share of packets dropped (testing) |
| `--hash-log <file>` | Write `<tick> <hash>` for every tick |
| `--desync-test <tick>` | Nudge one physics body before that tick to cause a desync (tests the desync dumps, {doc}`../manual/multiplayer`) |
| `--record-inputs <file>` | Save confirmed inputs and hashes (replay with `--headless --replay-inputs`) |
| `--mute` | Start with sound off (automated tests) |
| `--debug-ui` | Start with the debug UI shown (development builds, `F1` toggles it) |
| `--console-run <line>` | Open the dev console (`F2`, development builds) with this command already run |
| `--settings` | Start with the settings screen open |
| `--project-set <key> <value>` | Use this value for a `mealkit.project` key in this run only (repeatable; game items as `game.<key>`) |
| `--no-mods` | Do not load the packs in the user's mods folder |
| `--list-mods`, `--list-moddable` | List the mod packs and what became of each, or the game files a mod can replace, and exit ({doc}`../manual/making_mods`) |
| `--new-mod <name>`, `--make-mod <folder> [--mod-out <file.pak>]` | Write a mod skeleton, or pack a mod folder into a `.pak`, and exit |
| `--publish-mod <pack>` | Upload a mod pack to the Steam Workshop and exit (with `--workshop-id`, `--workshop-preview`, `--workshop-note`, `--workshop-public`) |
| `--extract-asset <path> [--extract-to <folder>]` | Write the game's own file, a folder of them or `all` out of its pack, and exit |
| `--cook <out.pak> [--cook-web\|--cook-android]` | Cook the assets the game reaches into a pack and exit (development builds; the Export build runs it) |
| `--pack <file.pak>` | Play from this pack instead of the assets folder (default: the `.pak` next to the exe) |
| `--modules` | List the engine modules built into the executable, in dependency order, and exit |
| `--lang <code>` | Language of the game text (`assets/strings/<code>.txt`, default: `language` in `mealkit.project`) |
| `--headless` | Run without a window (the options below) |

## Headless (`<game>_headless.exe`, `<game>.exe --headless`)

| Option | Meaning |
|---|---|
| `--exit-tick <t>` | Run until tick t, print the state hash and exit (required unless replaying) |
| `--host [port]`, `--join <addr[:port]>`, `--local` | Networking, as in the game |
| `--players <n>`, `--auto-start <n>` | Maximum players; host starts when n players are in the lobby (default: `--players`) |
| `--match-data <n>` | Game-defined match value sent by the host (example: number of boxes, 0 = the scene's) |
| `--delay`, `--seed`, `--threads`, `--scene`, `--tuning`, `--shadow`, `--hash-log`, `--record-inputs`, `--any-build`, `--net-lag`, `--net-jitter`, `--net-loss` | As in the game |
| `--dedicated` | Host a dedicated server (with `--host`): it holds slot 0 without playing, `--players` counts clients (at most 7), `--auto-start <n>` is the minimum that starts the match, and it exits when the last client leaves (one match per process). No host migration: if it dies the match ends |
| `--away-at <t>[:<s>]` | Stop at tick t for s seconds (10 without `:s`), as a phone app in the background does (awayPauseSeconds test) |
| `--abort-host-at <t>` | The first player who took over as host exits at tick t without closing the session (host migration test) |
| `--replay-inputs <file>` | Replay a recorded match and compare every tick hash (no network) |
| `--verify-job <file>` [`--verify-max-ticks <n>`] | Verify one uploaded recording from its inputs alone; prints one `VERIFY` line (exit 0 ok, 2 recorded hashes differ, 3 rejected, 1 error) |
| `--state-trace <file>` [`--state-trace-every <n>`] | With `--replay-inputs`: write every state value every n ticks (default 30), to compare runs field by field |
| `--test <file>` [`--update-expected`] | Run a scenario test (`tests/*.scenario`) and check state values |
| `--project <folder>` | Read `assets/` and `modules/` from this project folder instead of the one the program was built from |
| `--bots <n>` | A match with n scripted players in one process, without a session (balance runs) |
| `--bake-navmesh`, `--check-navmesh` | Bake the navigation mesh of the start scene (or `--scene <file>`) into `assets/navmesh/<scene>.navmesh` and exit; or only check that the file is what a bake would write now (exit 2 when it isn't) |
| `--check-files` | Check `game.tuning` and its presets, `game.compose` and `tables/flow.table` against the game's code: names and values it doesn't take, systems that aren't in the build. Exit code 1 on an error. `MkQA --check` runs it too |
| `--write-kinds`, `--final-state`, `--query` [`--query-path <path>`], `--gym` | Write `kinds.txt`/`systems.txt` for MkRender; print the final state numbers, and a `ROUND <n> ticks <t> winner <side>` line per finished round if the game reports rounds; print one JSON `QUERY` line (needs `--exit-tick`); learning-agent environment over stdin/stdout |

Window options (`--bot`, `--vsync`, `--fps`, `--size`, `--debug`, `--mute`, `--debug-ui`, `--settings`, `--lang`) are accepted and ignored.

## Editor (`MkEditor.exe`)

| Option | Meaning |
|---|---|
| (none) | The start screen: recent projects and Open folder |
| `--project <folder>` | Open a project |
| `[scene file]` | Open this scene |
| `--lang <code>` | Editor language for this run only (the saved setting is not changed; used for documentation screenshots) |
| `--frames <n>` | Exit after n frames |
| `--check-files`, `--check-file <file>` | Check the project's table, bindings, feedback, animation, cutscene and composition files, or one, without a window (exit 1 on an error) |
| `--capture <png>` | Save a screenshot before exiting |
| `--hidden`, `--mute` | Never show the window, nor those of the other players, while it still draws (no sound either); or only turn the sound off |
| `--view-mode <n>` | Start in a view mode: 1 wireframe, 2 normals, 3 LOD level, 4 overdraw, 5 material features, and more numbers for the lighting debug views of MkRender ({doc}`../manual/editor`) |
| `--gpu-capture` | Load RenderDoc or PIX if installed: the Profiler window's camera button and `F11` capture the next frame |
| `--play`, `--play-menus`, `--players <n>`, `--bot` | Start play mode (`--play-menus` goes through the game's menus), with several players and bot input |
| `--replay <file>` | Start by playing a saved replay or bug report zip (Scene > Open Replay...) |
| `--replay-tick <n>` | With `--replay`: play as fast as possible to tick n and pause there |
| `--build-game` | Build the game code first |
| `--export` | Make a release build |
| `--upgrade` | Upgrade the project right away |
| `--module-window <module>/<title>` | Start with this window of a source module open, for example `hfsm/Graph` or `hfsm/Demo` |
| `--project-settings` | Start with the Project Settings window open |
| `--tables`, `--sounds`, `--feedback` | Start with the Tables, Sounds or Feedback panel open |
| `--ui` | Start with the UI tab in front (the screen list; screens are edited in the MkUI Designer) |
| `--ui-check` | Compare the screens exported from Penpot with Penpot's layout boxes, print `UI-CHECK` lines and exit (exit code 2 on a difference; with `--lang` for the text language) |
| `--ui-render <ui/x.ui> <png>` | Draw one screen at half its board size, save it and exit (pixel comparison with the Penpot preview) |
| `--portrait <model> <png>` | Draw a model (path under `assets`) from the front on a transparent background, save it and exit (engine 0.9.117). For dialogue portraits |
| `--portrait-size <W>x<H>`, `--portrait-frame bust\|half\|full` | With `--portrait`: size of the picture (768x1024) and how much of the model is in it (`bust`) |
| `--portrait-yaw <degrees>`, `--portrait-clip "<clip> <seconds>"` | With `--portrait`: turn the camera around the model, and pose it with a moment of one of its clips |
| `--lookdev`, `--lookdev-model <model>` | Open the look dev preview at start, showing that model, for automated captures (the preview is not in the Window menu; look dev is in MkRender, {doc}`../manual/scene_editor`) |
| `--look-through <id>` | Look through that virtual camera at start |
| `--tool-path <folder>` | Also look for MealKit tools in this folder (repeatable; a tool you are building) ({doc}`../manual/tools`) |
| `--list-tools` | Print the tools the Tools menu finds and exit (no window) |
| `--bodies <n>`, `--debug` | As in the game |
| `--scene <file>`, `--window <W>x<H>` | Open this scene; window size (default 1600x900) |
| `--tuning`, `--composition`, `--event-graph`, `--problems` | Start with the Tuning, Composition, Event Graph or Problems page open |
| `--theme <name>` | Use this editor theme for this run only |
| `--asset-grid`, `--asset-select <path>`, `--open-asset <path>`, `--compact`, `--layout <n>` | Asset browser and layout options for automated captures |
| `--cutscene <name>`, `--palette <text>`, `--command <name>`, `--input <name>`, `--pixel <x,y>`, `--lookdev-material <n>`, `--lookdev-pixel <x,y>` | Further options for automated captures and tests |
| `--coedit-host <port>`, `--coedit-join <addr:port>` | Start a table co-edit session at launch (automated runs) |
| `--player-window --project <folder> [--player-index <n>] [--view-tuning <file>]` | The extra player window of multiplayer play (started by the editor itself; takes the game's options such as `--join`) |

For example: `MkEditor.exe --project . --frames 60 --capture out.png`. The scene editor's options are in {doc}`../manual/scene_editor`.

## Engine tools (`tools\`)

| Script | What it does |
|---|---|
| `new_project.ps1 -Name <name> [-Path <folder>] [-Template <template>] [-Modules <names>]` | Create a game project from a template (`arena` = the example game, the default; `coop` = the co-op example; `racing` = the racing example; `empty`/`empty2d` = a floor, no menus; or the git address or folder of another sample repo) and add source modules (`screens,matchflow,camrig`) |
| `sample.ps1 <command> [name ...]` | The example games in `samples/` (engine repository). Commands: `status`, `sync`, `bump <name> [tag]`, `local on` and `local off`. Compare with, fetch or move the versions pinned in `samples.lock`, or link a sibling checkout (`sample-<name>`) while changing it |
| `rename_project.ps1 -Project <folder> -Name <name>` | Rename a project (and its exe) |
| `upgrade_project.ps1 -Project <folder> [-DryRun] [-Force] [-Source] [-KeepModules]` | Upgrade a project to the current engine template and engine modules (`-KeepModules` leaves the modules, `-DryRun` only shows what would change, `-Force` also replaces files you edited, `-Source` replaces the game code with the example code, with a backup) |
| `move_project.ps1 -Project <folder> -To <new folder>` | Move a project folder (deletes its `build\` first; the project manager calls it) |
| `module.ps1 search\|list\|add\|update\|remove\|resolve\|versions ...` | Add, update and remove the modules of a project ({doc}`../manual/modules`); `module.ps1 engine ...` handles the engine's own modules |
| `kit.ps1 list`, `kit.ps1 add <kit> -Project <folder> -Kind <object kind>` | Add a module kit (modules, systems and settings on one object kind) to a project |
| `ide.ps1 [-Project <folder>] [-Ide vscode\|clangd\|all] [-Os <os>] [-Force] [-DryRun]` | Write `.vscode/` and `.clangd` for a project ({doc}`../getting_started/workflow`) |
| `check.ps1 [-Changed] [-Quick] [-Only <groups>] [-DryRun]` | The checks by group: builds, unit tests, determinism tests, captures (`-Changed` runs only the groups matching modified files, `-Quick` only build, unit and determinism tests, `-DryRun` with `-Changed` lists the groups) |
| `mp_test.ps1 -Clients <n> -Ticks <t> [-Headless] [-Exe <path>] [-ClientExe <path>] [-Lag <ms>] [-Jitter <ms>] [-Loss <%>]` | Multiplayer determinism test (`-Lag`, `-Jitter`, `-Loss` pass the network simulation options to every peer) |
| `soak_test.ps1 [-Minutes <n>] [-Players <n>] [-Exe <path>,...] [-Lag <ms>] [-Jitter <ms>] [-Loss <%>]` | Long matches without a window, alone and with several players: finds memory that keeps growing and players that drift apart ({doc}`../engine_dev/testing`) |
| `record_replay.ps1` | Remake the committed input recordings after an intended simulation change |
| `live_probe.ps1 [-Project <folder>] [-Kind game\|editor] [-Wait <s>] [-Events <n>] [-Topics stats]` | Find the running editor and game builds of a project, call `api/hello` and read state events ({doc}`tool_contract`) |
| `ci_test.ps1`, `ci_compare.ps1` | What CI runs for each build, and the comparison between builds |
| `check_platform.ps1`, `check_strings.ps1` | OS calls outside the platform layer; editor translations |
| `check_libs.ps1 [-Path <folder>]` | Runtime parts of MealKit tools in `third_party/` (the audio runtime), and a local checkout given with `-Path`, use no engine headers or macros |
| `update_tool.ps1 <mkaudio\|mkcontract\|mkkit\|mkrender\|mkui> [-From <checkout>] [-Ref <tag>]` | Copy a MealKit tool library tag into `third_party/<lib>` and rebuild the notices. `update_mkaudio.ps1` and the other `update_<name>.ps1` forward to it ({doc}`../engine_dev/internals/audio`) |
| `check_layout.ps1 [-Project <folder>]` | Project folder layout and third-party metadata (also run by the release build and the editor) |
| `gen_notices.ps1 [-Check]` | Build `third_party/VERSIONS.txt` and `THIRD_PARTY_NOTICES.txt` from `third_party/<lib>/mealkit.txt` (`-Check` only compares) |
| `make_sample_models.py`, `make_sample_sounds.py`, `make_sample_terrain.py` | Regenerate the sample models, sounds and terrain |

The full index of `tools\` is `tools/README.md` in the engine repository.
