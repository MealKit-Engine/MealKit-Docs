# Workflow (VS Code + editor)

Work in the **game project folder** when making a game, and in the engine folder when changing the engine.

1. **Open the editor**: the project's `editor.bat`, or the project manager. The first time takes a few minutes while the engine editor and the game code are built.
2. **Open the project folder in VS Code** (keep the editor open). When VS Code suggests the recommended extension (C/C++), install it. The project's `.vscode/` and `.clangd` are written for your OS by the engine's `tools/ide.ps1` when the project is created; run `pwsh -NoProfile -File <engine>/tools/ide.ps1 -Project <folder>` to write them again (a file you edited is kept and the new text goes to `<name>.new`).
3. Split the work like this:

| What you want to do | Where |
|---|---|
| Lay out the map (boxes, models, spawn points, lighting and fog) | Editor → `Ctrl+S` saves `assets/scenes/*.scene` |
| Game rules (movement, jumping, pushing, physics) | VS Code → the project's `source/sim/` (in the engine example, `samples/sandbox/sim/`). One file per system, run order in `World::step()` |
| Camera, controls, what is drawn on screen | VS Code → the project's `source/view/` (one match is run by `source/app/GameSession.cpp`) |
| Add engine or editor features | VS Code → `engine/` (core) or `modules/<name>/` (engine modules, such as `modules/editor/`) in the engine folder → `build.bat Editor` (close the editor first) |
| Make the game for release | Editor → Build → Release Build (`Ctrl+B`) → `export/<os>/<game>/` |
| Make 3D models | Blender → export glTF (.glb) into `assets/models/` |

4. **After changing game code**: VS Code `Ctrl+Shift+B` (build game code) or `Ctrl+R` in the editor. The editor swaps in the new code without closing. Compiler errors (MSVC, clang-cl, clang, gcc) appear in VS Code's Problems list; in the editor's build log and [Log] window, a `file:line` opens in your code editor.
5. **Debugging**: VS Code `F5` → `Editor (debug game code)` (game code inside the editor) or `Game (Debug)` (the shipped exe). To debug an editor that is already open, use `Attach to Editor or Game` and pick `MealKitEditor` (the game code is loaded into it).
6. **Check multiplayer**: run the engine's `tools\mp_test.ps1 -Exe <project>\build\<os>\Release\bin\<name> -Clients 3 -Ticks 900` (it must print PASS; {doc}`first_gameplay`). The engine repository's own `.vscode` also has a `Multiplayer Determinism Test` task, but the `.vscode` that `tools/ide.ps1` writes for a project has only the build tasks (`Build Game Code`, `Build Release`, `Build Debug`, `Build Profile (Tracy)`, `Export Game`) and the launch configurations.
7. **Other code editors**: in the editor, Preferences → Code editor takes `code`, `devenv` (Visual Studio), `rider`, `clion`, `zed`, `subl`, `kate` or `notepad++` (a name or a full path); files open at the right line. Visual Studio and Rider open the project folder as a CMake project (`CMakePresets.json`; on Linux the `linux-*` presets). Zed, Neovim, Helix and CLion read `.clangd`.
