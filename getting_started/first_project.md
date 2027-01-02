# Your first project

Like Godot, MealKit has **one general-purpose editor** that opens many **game project folders**. See {doc}`../manual/projects` for what a project folder contains.

## Opening a project

**MkEditor** starts on your recent projects and **Open folder...**. New projects are made in **MkManager**, a separate program that also installs engines and tools ({doc}`../manual/projects`); the editor's **File > New project...** opens it.

- Run `editor.bat` in the engine folder (Linux: `./editor.sh`; it builds the editor first if needed), or run `build\windows\Editor\bin\MkEditor.exe` (`build/linux/Editor/bin/MkEditor`) directly. Started without `--project`, the editor shows the start screen.
- The Manager offers New Project, Import, search and the language (Korean/English). New Project shows the templates with a picture and, for the example games, their version. Pick a genre above the example games to see only those. It takes the git address or folder of another sample repo (see below) and lists source modules to add. In the list you can star a project (favorites), click the icon, the name (= the exe name, `tools\rename_project.ps1`) or the folder path (moves the folder) to change it, and double-click to open the project.
- The icon you pick (`icon.png`, project setting `icon`) becomes the game exe icon in release builds. Without one, the MealKit icon is used.
- A project folder's `editor.bat` runs `MkEditor.exe --project <that folder>`. The engine repository's reference sample `samples/sandbox` opens with `editor.bat sample [scene]` (`./editor.sh sample [scene]` on Linux; open `samples/coop` the same way with `--project`).

## Creating a project from the command line

```powershell
powershell -ExecutionPolicy Bypass -File tools\new_project.ps1 -Name MyGame          # → <workspace>\games\MyGame (the `games` folder beside the engine folder)
powershell -ExecutionPolicy Bypass -File tools\new_project.ps1 -Name MyGame -Path E:\Games
powershell -ExecutionPolicy Bypass -File tools\new_project.ps1 -Name MyGame -Template empty
```

`-Template` picks the starting point (the editor's Create New Project window has the same choice):

- `arena` (default) copies the example game's code and `assets/`: a physics party versus game with AI, boxes, jump pads and cutscenes.
- `coop` copies the co-op third person example the same way.
- `racing` copies the racing example: laps on a track drawn from a scene path, two cars and a motorbike, computer drivers and boost pads.
- A git address or folder of another sample repo (for example `-Template https://github.com/MealKit-Engine/sample-coop`) copies that sample like `arena`. A git address uses the repo's newest `v*` tag.
- `empty` starts with one character per player on a floor and goes straight into the match: no menus, no countdown, no rounds. `empty2d` is the same as a side view on a plane, drawn with pixel-art sprites (a character that idles and runs, platforms) with pixel snapping on. `empty` and `rules` start with the anime look: neutral tone mapping, so toon and VRM models keep their painted colors. For a realistic game, set **Tone mapping** to **AgX** in MkRender's **Environment** window ({doc}`../manual/scene_editor`).

`-Modules` adds source modules at once ({doc}`../manual/modules`): `screens` (title, menu, lobby, pause and results screens), `matchflow` (waiting, start countdown, rounds and results) and `camrig` (orbit and zoom, a 2D follow camera), for example `-Modules screens,matchflow`. Each module's `docs/index.md` shows the few lines that connect it to your game. The example games already use all three.

Both fill in the files from `templates/project` (`mealkit.project`, `CMakeLists.txt`, `build.bat`, `build.ps1`, `editor.bat`, `README.md`, `CLAUDE.md`, `AGENTS.md`, `docs/AGENT_NOTES.md`), and `mealkit.project` records the template in `templateName`. `tools/ide.ps1` then writes `.vscode/` and `.clangd` for your OS. `CLAUDE.md` (and `AGENTS.md`, for agents other than Claude Code, which points to it) holds the commands, ten core rules and a "when doing X, read Y" table; the detailed rules are in `docs/AGENT_NOTES.md`. For a project made from an example game, `.mealkit-template` also records which sample, version and commit it came from, and `upgrade_project.ps1 -Source` shows the old and the new version.
The example games `arena`, `coop` and `racing` live in their own repos (`sample-sandbox`, `sample-coop`, `sample-racing`). If the engine's `samples/` folder does not have them yet, `new_project.ps1` fetches the version the engine pins (`tools\sample.ps1 sync`).
The engine location is the `engine` line in the project's `mealkit.project`, and the engine's `tools\build.ps1` does the actual build (`build.bat` on Windows, `pwsh build.ps1` on Linux and macOS).
The project's `CMakeLists.txt` includes `cmake/MealKit.cmake` and creates the game exe, the game DLL and the release target with a single `mealkit_add_game(...)`.

## Upgrading a project

The engine version is in the engine's `VERSION` file. When the project template changes, the version goes up, and the editor suggests upgrading a project when it opens one.
`tools\upgrade_project.ps1 -Project <folder>` replaces only template files you have not changed (tracked by hashes in `.mealkit-template`) and leaves your changed files next to the new version as `.new`. It also updates the engine modules in the project's `modules/` to the engine's versions, because older copies may not build against a newer engine; files you changed in them are kept the same way, and `-KeepModules` leaves the modules as they are.
