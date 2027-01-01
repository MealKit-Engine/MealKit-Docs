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

MkManager is a separate hub app (repository MkManager) that lists your projects, the engines they use and the installed MealKit tools. It does not contain an engine, so one Manager works with every engine version. Before Manager 0.8 and engine 0.9.63 the programs were called MealKitManager and MealKitEditor; MkManager opens older engines too.

The top bar holds the logo and the name **MkManager** (click it to open the MealKit Engine page on GitHub), the **Projects**, **Tools** and **Learn** tabs, a **?** button (this manual and the keyboard shortcuts), **Jobs**, your GitHub account, and the settings gear (its tooltip shows the shortcut, `Ctrl+,`).

- **Projects**: the recent and favorite list the editor keeps. Click the star to mark a favorite (a filled star). Each row shows its tags, when it was last opened, its engine version, and for a git project the changed files and the commits that aren't sent yet. The tooltip on the time has the full dates. The list sorts by recent use, name, modified time or creation time, and the tags above it show only the projects with that tag. Double-click a project (or press Enter) to open it in its engine's editor; the Manager then closes, unless a job of its own is still running. When the engine's editor isn't built yet, the project's row and the strip at the bottom offer **Build Editor and Open**, which builds it and then opens the project. A project on a git branch other than `main` shows the branch name. **More > Play** (`Ctrl+Enter`) builds the game and starts it without the editor, and **Open in Code Editor** opens the folder in VS Code, set up for building and debugging (shown when VS Code is installed). On the selected project, click its name to rename it (the exe name changes too), its icon to pick a PNG, or its folder to move it; a project whose folder is gone gets **Find...**, one whose engine is not found gets **Find Engine...** (pick the engine folder), and the tools button opens it in a tool. **New Project** runs the chosen engine's `tools\new_project.ps1` and lists the registry's source modules to tick; the modules they need come along, those of a sample game are ticked already (more can be added later in the editor), **Import...** adds a game's folder, or every game inside a folder that holds several (or drag the folder into the window), and a project made with an older engine shows **Upgrade**. The project's **More** menu groups its actions: opening it, building it, its folder on disk, its name and place, its icon, its tags, and removing it from the list.
- **Tools**: MkEditor, every MealKit tool the Manager can install (MkAudio, MkUI, MkRender, ...) and the installed ones, each with one button: install, update, or open with the project picked above the cards. MkEditor comes with an engine, so its card opens the project with the engine that project uses, or installs that engine; when that engine's editor isn't built yet, the card's button builds it (**Build Editor and Open**). A project's **More > Open with Tool** opens it in a tool, installing the tool first when needed. The editor's [Tools] menu lists the tools you haven't installed and opens the Manager for them.
- **Learn**: the tutorials of this manual, the sample games of your newest engine (**New Project...** starts from one) and what the new versions of the engine, MkManager and the tools changed.
- **Support** (in Settings): **Save Diagnostics...** writes one zip file for a bug report, with versions, your engines and projects and their folders, settings, job output and crash reports; passwords in addresses are left out and nothing is sent. **Export Settings...** and **Import Settings...** move the language, theme, sizes, keyboard shortcuts and saved panel layouts of the whole suite to another PC. **Proxy** is for a network that reaches the internet through one.
- **Settings** (the gear): the language, theme and sizes (shared with the editor and the tools), the default folder for new projects, the Manager's version and update, and the engines: the ones your projects point to (the `engine` line of `mealkit.project`), folders you add, and engines to install, with the tools for them. An engine's **More > Remove from List** takes it off the list when no listed project uses it; its folder stays on the disk. **Remove from this PC...** deletes an engine the Manager installed. **Check Files** compares such an engine with the files that were installed, and **Repair** downloads its package again and puts back what is missing or changed. Installing says at once when the disk has too little room. The list of engines to install shows the newest of each series; **Show Older Versions** shows the rest. The page button on a version shows its release notes. **Get preview versions** also offers versions that are still being tried out. MkManager updates itself: it downloads a new version in the background, and the next start switches to it. **Restart Now** switches at once, and **Update MkManager automatically** turns this off.

**Changing a project's engine.** Choose **More > Change Engine...** and pick an engine. The window lists the files that change before anything does: files you never touched are replaced, and for the ones you changed yourself the new version is put beside yours as `<file>.new`. What is replaced is kept in `.upgrade_backup`. An older engine works too, but may not open files the project saved with the newer one, so commit or keep a copy first.

**Build & Export...** in the **More** menu makes the game for this system, a web browser, Android or, on Linux, Windows, with the engine's own build script ({doc}`building_and_shipping`). A target whose tools are missing says which ones, and on Linux installs Emscripten or the Android tools for you. The strip at the bottom shows how far it is, then **Show Folder**.

**Copies and space.** **Duplicate...** makes a copy with a name of its own, without the builds and the git history. **Save as Template...** keeps a copy that **New Project** lists under **My templates**, so a new game can start from it; right-click its card to delete it. **Archive...** packs the project into one zip file, with its git history and without builds; the project stays. **Size on Disk...** shows what takes the space and clears the build folders, which the next build makes again.

**Going back a tool version.** A tool's **More > Go Back to ...** switches to the version you had before the last update, and the update isn't offered again until a newer one is out. **What's New** shows its release notes.

**Installs, Get Game and Sync** run in the background, and further installs wait their turn. The strip at the bottom shows how far the current one is and has a stop button. Afterwards **Resume** goes on where it stopped: a download keeps the part it has, and a game you were getting keeps the steps that were done. Choosing the same install or **Get Game...** again does the same, also after the Manager was closed. A stopped **Sync** leaves your changes saved on this PC and your last working version in place; the next sync goes on. **Jobs** in the top bar lists the last finished ones with what they printed.

After creation, a project's modules are managed in the editor's **Modules** window.

Install the Manager from its download, or with `build.bat install` in the MkManager folder (to `%LOCALAPPDATA%\MealKit\manager`). The editor also starts without it: `editor.bat` shows your recent projects, and `MkEditor --project <folder>` opens one directly.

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
