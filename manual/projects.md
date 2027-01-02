# Engine folder and game projects

Like Godot, **one general-purpose editor** opens many **game project folders**. Game code is C++, and the editor loads a project's game code as a DLL.

| Folder | What | What you do there |
|---|---|---|
| The engine folder (the engine repository, for example `D:\MealKit`) | The engine core (`engine/`) and the engine modules (`modules/`, one folder per module, the editor among them), the general-purpose editor `MkEditor.exe`, third-party libraries, shared build settings (`cmake/`), tools, the reference samples `samples/sandbox` and `samples/coop` | Engine and editor development, determinism tests |
| A game project folder (for example `D:\GameEngine\MealKit\<game>`) | `mealkit.project`, game code (`source/`), assets (`assets/`), builds (`build/`), **the release (`export/<os>/<game>/`)** | Making the game |

There are two kinds of builds:

| Build | Result | Used for |
|---|---|---|
| `build.bat Editor` | Engine: `mealkit.dll` + `MkEditor.exe` / project: `<game>_game.dll` (game code only, a few seconds) | The editor. Dynamic CRT, optimized with debug info |
| `build.bat` (Release) | One `<game>.exe` (engine linked statically, static CRT) | Release, determinism tests |

- The editor loads a **copy** of the game DLL, so you can rebuild game code while the editor is open. When a new DLL appears, the editor **swaps it in automatically in edit mode (hot reload)**.
- If the game DLL is missing or older than the engine (compared with the engine import library `mealkit.lib` and the newest engine header), the editor builds the game code first when it opens the project.
- The boundary between the engine and game code is `mealkit::game::GameInstance` (`modules/game/include/mealkit/game/GameInstance.h` in the engine repository). The game implements it (engine services arrive as `GameContext&`) and exports the editor entry point with `MEALKIT_GAME_MODULE(name, class)`. The release exe's `main` belongs to the engine too: `app/main.cpp` is one line, `MEALKIT_GAME_MAIN(GameSession, Headless)`, and the engine handles the command line (`--help`), window, session, screen services and automated test output. When this contract changes, `kApiVersion` goes up and DLLs with another number are not loaded.
- The shipped exe uses the game class directly, so there is no DLL boundary cost.

The engine repository's reference samples are game projects in `samples/<name>/`, fetched from their own repos (`sample-sandbox`, `sample-coop`) at the version the engine pins in `samples.lock` (`tools\sample.ps1 status`, `sync`; the first build of the engine repository fetches them), each with its own `mealkit.project`, code (`sim/`, `view/`, `app/`) and `assets/`: `samples/sandbox` (physics party versus, the template for new projects) and `samples/coop` (co-op third person). The engine build compiles both, and they are the targets of the engine determinism test (`tools\mp_test.ps1`).

## MkManager

MkManager is a separate hub app (repository MkManager) that lists your projects, the engines they use and the installed MealKit tools. It does not contain an engine, so one Manager works with every engine version. Before Manager 0.8 and engine 0.9.63 the programs were called MealKitManager and MealKitEditor; MkManager opens older engines too. Its page is {doc}`manager`.

After creation, a project's modules are managed in the editor's **Modules** window.

## In every tool

**Switching projects.** In MkEditor, MkAudio, MkUI, MkRender, MkFx and MkQA, a window without a project starts on your recent projects and **Open folder...**. With a project open, its name at the right end of the menu bar is a menu: it switches to another recent project, opens a folder, and **Open in** opens this project in the editor or another tool. Unsaved work is asked about first. MkAudio, MkUI, MkFx and MkRender also keep unsaved work in your user folder every 10 seconds; after a crash, the next start with that project offers to recover it. The editor has the same menu (also Project > Open Another Project...), but it opens the other project in a new window, with the editor of that project's own engine.

**Going back several steps.** MkFx, MkUI, MkAudio and MkRender have a **History** tab beside their first panel (also **View > History**). It lists each change by name, and a click goes back or forward to it.

**When a tool crashes.** MkFx, MkUI, MkAudio, MkRender and MkQA write a report on your computer, in the tool's own user folder under `crash/`. The next start says so, and a click opens the report in MkQA (without MkQA: its folder). Nothing is sent anywhere; attach the zip when you report the problem.

## Project settings

`mealkit.project` holds the project settings: `name`, `engine`, `engineVersion`, `scene`, `tickRate`, the input delay range, the art style (`lightingModel`, `toonRamp`, {doc}`assets`), and game entries (`game.*`). Edit them in the editor under Project > Settings.

`version` is the game version players see (title screen, lobby, window title). It is part of the simulation version, so players with different versions cannot join each other; raise it when you ship a change. `exportVersionFolder` puts it in the release folder name.

`photoMode` gives players a free camera and pictures ({doc}`photo_mode`).

`tickRate` is the number of simulation ticks per second: 30 (default) or 60. 60 makes controls and collisions finer but doubles the simulation CPU and the input packets, so it suits games with few moving objects. Time values in tuning, tables and scenes are written in seconds, so changing it needs no data changes; every player must use the same value (it is part of the content hash). The editor applies a new value from the next play.
To rename a project (the name is also the exe name), use MkManager or `tools\rename_project.ps1 -Project <folder> -Name <new name>`. The game code's C++ namespace is the project name in lower case (`MyGame` → `mygame`, with `_game` added if that is a C++ keyword); new projects get it and renaming changes it too.

## Folder layout

The engine fixes the project layout, so tools find files without settings and source files never end up in a release.

| Folder | What goes there |
|---|---|
| `source/` | Game code (`sim/`, `view/`, `app/`) |
| `assets/` | Only what ships with the game. Directly inside it: the kind folders `scenes/ prefabs/ models/ textures/ sounds/ voices/ effects/ ui/ fonts/ tables/ strings/ lut/ probes/ terrain/ animation/ cutscenes/ dialogue/ navmesh/` and the fixed files `game.tuning`, `view.tuning`, `input.bindings`, `game.feedback`, `sounds.events`. Subfolders inside a kind folder are free |
| `art/` | Source files of external tools (`.blend`, Penpot, PSD, audio projects). Not shipped, not in the content hash |
| `modules/` | Modules, one folder per module: source modules ({doc}`modules`) and the engine modules the game is built with ({doc}`../engine_dev/engine_modules`) |
| `third_party/` | The game's own libraries: one folder per library with its original `LICENSE` and a `mealkit.txt` |
| `build/`, `export/` | Generated |

`tools\check_layout.ps1 -Project <folder>` checks the layout: unknown files directly in `assets/`, wrong extensions in kind folders, source formats in `assets/`, and libraries without metadata or with a license outside the allowed list.
`check.ps1`, the release build and the editor use the same script. New projects get every folder, and `upgrade_project.ps1` adds missing ones.

### Third-party libraries

Copy only the files needed to build into `third_party/<lib>/`, keep its `LICENSE`, and write `mealkit.txt` with `name`, `version`, `license`, `source`, `usedIn` and `kept`. If the library has a `CMakeLists.txt`, also give the target to link with `cmakeTarget`; otherwise it is used as headers only (`include` names the header folder).
`mealkit_add_game()` links these libraries into the game exe and DLL only. `sim/` code cannot include their headers (SimCheck `SIM011`), and a library the engine already has cannot be added again.
The release build merges the notices of MealKit itself, the engine libraries inside the exe, the game libraries and the fonts in `assets/fonts/` into `THIRD_PARTY_NOTICES.txt`.
In the engine repository, `tools\gen_notices.ps1` builds `third_party/VERSIONS.txt` and `THIRD_PARTY_NOTICES.txt` from the same metadata.

## Working in a team with Git

A new project has a `.gitignore` (build and export folders, captures, editor settings) and a `.gitattributes` (line endings and binary files). Commit both with the project.

Git LFS is a recommendation, not the default: it needs `git-lfs` on every machine and many hosts limit LFS storage. Turn it on when `assets/` or `art/` grows past what your host handles: uncomment the `filter=lfs` lines in `.gitattributes` and run `git lfs install` once on each machine.

Scene, prefab and table files are plain text with one key per line, so Git merges them like source code. Two people adding entities at the same place in one scene still conflict. Keep both blocks (each entity starts with `entity`) and open the scene in the editor to check it. Splitting a large scene into several scenes and prefabs avoids most conflicts.

## Game code folders

Game code is split into three folders. `mealkit_add_game()` collects them by pattern, so adding a file needs no CMake change.

| Folder | What goes there |
|---|---|
| `sim/` | Deterministic simulation. System functions take only `World&` and `World::step()` calls them in order. SimCheck checks this folder at build time |
| `view/` | Camera, input, drawing. Reads the `sim/` state but never changes it |
| `app/` | `GameSession` (the `GameInstance` implementation), `main.cpp` (`MEALKIT_GAME_MAIN`), `GameModule.cpp`, `Headless.cpp` |

The rules for `sim/` are in the engine's {engine}`coding model <docs/CODING_MODEL.md>` ("Determinism rules"). See also {doc}`multiplayer`.
