# Tools

MealKit is a family: the engine and its general-purpose editor in the middle, and small tools for each role around them, such as an audio tool for sound designers. Each tool is its own program in its own repository (free, MIT). The editor opens them from the **Tools** menu, and they work on the same project folder.
Work that a good free tool already does stays in that tool with an engine plugin: models in Blender ({doc}`blender`), screens in Penpot ({doc}`ui`).

## Opening a tool

**Tools** in the editor's menu bar lists the installed tools. Choosing one starts it with the open project (`<tool> --project "<project folder>"`).
A grayed-out tool cannot be opened; hover over it to see why:

- **Needs tool protocol N**: the tool was made for a different version of the editor connection. Update the tool or the engine.
- **Program not found**: the tool's manifest names a program that is not there.

**Project > Settings > Tools** lists the same tools with an **Open** button each; the page looks for new ones each time you open it, and **Open Tools Folder** opens the default install folder. Tools that are not installed are listed in the **Tools** menu too and open MkManager to install them ({doc}`projects`).

## Installing a tool

The tools made so far are **MkAudio** (sound events, {doc}`mkaudio`), **MkUI** (game screens, {doc}`mkui`), **MkRender** (scenes, look dev and lighting, {doc}`scene_editor`), **MkFx** (particle effects, `assets/effects/*.fx`) and **MkQA** (bug reports, crash reports and replays of a game, and its scenario and multiplayer tests). Each opens the project's files with `--project <folder>`; MkManager installs and updates them ({doc}`manager`). Building the MkAudio repository puts `MkAudio` and its `mealkit-tool.txt` in `build/windows/bin/` (`build/linux/bin/` on Linux); copy that folder as described below.

Opening a folder that has nothing of the tool's yet in MkUI, MkFx or MkAudio asks whether to start there, and makes the folder the tool keeps its files in.

A tool is a folder with a manifest file `mealkit-tool.txt` next to its program. Put the folder in `%LOCALAPPDATA%\MealKit\tools\` (for example `%LOCALAPPDATA%\MealKit\tools\audio\`), then open **Project > Settings > Tools**: it shows up there.

To keep tools somewhere else, add a `toolPath` line to the editor settings file `%LOCALAPPDATA%\MealKit\editor_settings.txt`, one line per folder:

```text
language ko
toolPath D:\MealKitTools
```

A `toolPath` folder can be a tool folder itself or a folder of tool folders. `MkEditor.exe --list-tools` prints what the editor finds, and `--tool-path <folder>` adds a folder for one run (useful while building a tool).

### Finding and renaming assets

MkEditor, MkRender, MkUI, MkFx and MkAudio can list every place in the project that names an asset, and rename or move the asset together with all these places: scenes, prefabs, tables, screens, effects, sound events, cutscenes, feedback, the project settings and the game's code.

Right-click the asset where the tool lists it (**Assets** in the editor and MkRender, **Files** and **Screens** in MkUI, **Effects** in MkFx, a clip of an event in MkAudio) and choose **Where it is used** or **Rename or move**. Type the new path: the window lists the places first and changes nothing until you press **Rename**. Save your work before, because a rename changes files.

- Yellow lines can't be changed there: an exported model names its textures and shaders itself, and the files of a module belong to the module. Export or edit them yourself, and choose to leave them if you want to rename anyway.
- Gray lines with a question mark are the same word with perhaps another meaning, such as an effect named without its folder in game code. A rename leaves them: check them yourself.
- **Undo asset rename** in the **Edit** menu takes the newest rename back, up to 20. They are kept in the project's `build/undo-rename/` folder. When one of the files was changed since, nothing happens and the message says which.

Every tool does the same in a terminal, also for a folder of assets:

```bat
MkRender.exe --uses models/tree.glb --project D:\Games\MyGame
MkRender.exe --rename-asset models/tree.glb --to models/nature/oak.glb --project D:\Games\MyGame --dry-run
MkRender.exe --undo-rename --project D:\Games\MyGame
```

`--dry-run` only shows what would change, and `--anyway` renames although places stay that can't be changed. With MealKit-MCP, an AI assistant can do it too, with a preview first.

### MealKit-MCP

**MealKit-MCP** lets an AI assistant that speaks MCP, such as Claude Code, look at a project and run the engine's checks and tests. It has no window, so it is not in the **Tools** menu, and it needs [Node.js](https://nodejs.org/).
Install it on MkManager's **Tools** page, pick your project above the cards, and press **Copy Command** on its card. Paste the command into a terminal: it adds the server to Claude Code for that project.

What the assistant sees and knows:

- **Pictures**: a rendered scene, an effect, the editor or the running game, and the screenshot of a bug report come back as a picture it can look at.
- **This manual** and the list of the engine's functions: it searches them instead of guessing names.
- **Game text in other languages**: it drafts the lines that are new or changed. They stay drafts until a person reviews them, and a reviewed line is never overwritten. See [Drafts in other languages](assets.md).
- **What each action does**: every one is marked as only reading or as changing something, so that your AI program can ask you before a change. While a long test or build runs, the program shows how far it is, and stopping it there also stops the test or build.

#### Changes to files

With it the assistant can also change the project's files: scenes and prefabs, screens, effects, tables and sound events. It never writes them itself. The tool each file belongs to checks the new text and writes it, so MkRender, MkUI, MkFx and MkAudio have to be installed for their files. For tables, the engine's editor does it. Build your game code for the editor first: the fields of a table are declared there, and without it they can't be checked.

The assistant first gets a preview with the differences and the warnings, and nothing is written until it asks for that. A change that brings a mistake into the file is refused. Ask the assistant to undo to take the last change back: the last 20 of each file are kept in the project's `build/undo-write/` folder. A file you changed yourself since then is left alone.

You can do the same in a terminal, here with a dry run that only shows the difference:

```bat
MkRender.exe --write scenes/arena.scene --from new.scene --project D:\Games\MyGame --dry-run
MkRender.exe --undo-write scenes/arena.scene --project D:\Games\MyGame
```

#### Tests and bug reports

With MkQA installed, the assistant can read a bug report or crash report of your game with its screenshot, open it in the editor at the tick it was made, and turn it into a test. It can also write [scenario tests](game_code.md) of its own, run them, and run the multiplayer test over a bad network. Try a sentence like "write a test that a pushed player respawns after 3 seconds". Running tests needs the Release build of your game, so build it again after you change code.

## Language

The editor, MkManager and the tools share one language. The first time, they take the language of your system, or English if they have no translation for it. To change it, use the language icon at the right end of a tool's menu bar or MkManager's **Settings > General**; programs that are open follow within a second.

English, Korean, Japanese, Chinese (Simplified and Traditional), Spanish, French, German and Brazilian Portuguese come with every tool. All but English and Korean are machine translated. MkManager's **Settings > General** also lists **Language packs** when there are any: a pack adds its language to the editor and the tools, which show it from their next start. Text a pack doesn't translate stays in English.

On Linux, Japanese and Chinese text needs a font of the system that has those characters, such as Noto Sans CJK (`fonts-noto-cjk` on Ubuntu and Debian). Without it, some characters show as `?`.

### Translating into another language

A language pack is one text file, `%LOCALAPPDATA%\MealKit\languages\<code>.txt`, for example `it.txt`. It starts with the language's own name, then has one line per text, with the English on the left:

```text
#name = Italiano
Save = Salva
%d files = %d file
```

Keep marks such as `%d` and `%s` as they are and in the same order; a line where they differ is ignored. To see all texts, open the `strings/ko.txt` next to a tool's program, and the engine's `engine/res/strings/ko.txt` for the editor.

## Look, help and assets

These work the same in the editor, MkManager and the tools.

- **Theme and sizes**: a dark theme (the default), a light one, high contrast, or the one your system uses; the size of everything; and the size of text alone. Change them in a tool's **Settings** (`Ctrl+,`), the editor's **Preferences** or MkManager's **Settings > General**. Programs that are open follow at once. On Linux the tools can also open in a native Wayland window, from their next start.
- **Panel layouts**: **View > Layouts** saves the arrangement of a tool's panels under a name and brings it back.
- **Help**: **Help > Manual** (`Shift+F1`) opens this manual, in English or Korean, at the page about the window you are in.
- **Assets**: where a tool asks for a file of the project, its picker shows thumbnails, and you can drag an asset from the editor or another tool onto the field.

## Live connection

While a development build of the game or the editor runs, tools can connect to it to change values and read its state without restarting, like FMOD's Live Update. The editor and every development game window (the game's `build\windows\Release`, `Debug` or `Profile` exe) open a small server on this computer only, and write how to reach it in the project's `build\live\` folder. Export builds (**Build > Build Active Profile** with an export profile, or `build.bat Export`) do not have it.

`tools\live_probe.ps1` in the engine shows what is running for a project:

```bat
powershell -ExecutionPolicy Bypass -File tools\live_probe.ps1 -Project D:\Games\MyGame -Events 2
```

With a game running, or the editor playing, the MkUI Designer and MkFx show what you change in a screen or an effect before you save it. Saving, or closing the tool, goes back to the file.

How tools use the connection is in {doc}`../reference/tool_contract`.

## Check the whole project

MkQA checks every file of a project at once, each with the tool it belongs to, and lists the errors and warnings:

```bat
MkQA.exe --check --project D:\Games\MyGame
```

## Memory check

A test can pass while the game reads or writes memory it shouldn't, and crash later on a player's PC. Build the game with memory checkers (`build.bat Sanitize`, on Linux and macOS `pwsh build.ps1 -Config Sanitize`), then tick **Memory check** in MkQA's run settings, or add `--memory-check` to `--run-tests`. Scenarios and random input then run with that build, and a bad access fails the test with the checker's report first. Runs are slower and are not kept in the build history. On Windows the checker is AddressSanitizer. On Linux and macOS it also reports undefined behavior.

## Old saves

A new version of a game must still load the saves its players have. Keep a copy of the `.save` files of each version you release in `tests/saves/<name>/` (they are in the `saves` folder of the game's user folder), then run the tests with the **Run All** button, or add `--saves` to `--run-tests`. MkQA runs the game for two seconds on a copy of each folder. The test fails when the game never loads a file, reports a problem with one (an unknown field, or a save from a newer version) or ends with an error. It needs module game 0.2.90 or newer and a screen.

## Text that doesn't fit

A text that fits in English can be cut in another language. MkQA's screen check has MkUI lay out every screen in each resolution and language, and once more with stand-in texts a third longer. Run it with **Run All**, or add `--screens` to `--run-tests`. It fails on a text that is cut or runs over the edge of the screen. It needs MkUI but no screen. A text that is meant to be cut, such as a long player name, gets an `allow` line in `art/ui/checks.txt`.

## Daily test runs

MkQA can run a project's tests every day with nobody there: `MkQA --schedule 03:00 --project <folder>`, with the options of `--run-tests` beside it (such as `--screens --saves`). It hands the run to the Task Scheduler on Windows, or cron elsewhere, and `--unschedule` stops it. The results go to the build history, and a report of the last run to `build/mkqa/scheduled.html`. A scheduled run does not build the game first.

## Files tools share

Tools read and write the project's files, so every MealKit text file (tables, tuning, scenes, `.ui` screens, string tables, bindings, feedback, animation states, cutscenes, dialogue scripts, `mealkit.project`) has a **format line** after its comment header, for example `@format table 1`. Keep that line when you edit a file by hand. When a format changes, the engine and the tools read the older versions and write the new one.
