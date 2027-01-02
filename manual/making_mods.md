# Making and installing mods

A mod is a small pack of files that a game loads on top of its own. A skin, a sound, a screen layout, the game text, a scene or a set of tuning values: anything the game reads from its `assets/` folder can be replaced or added. To make one you need the game itself and a text editor. You don't need the engine, its source or a development build.

This page is for people who make mods and for game developers who want their game to be moddable.

## What a mod can change

A file in your mod replaces the game's file with the same path, as a whole: a strings file you replace has to keep every key it should still show. A file the game doesn't have is added.

| You want to change | Files | Edit with |
|---|---|---|
| Game text and translations | `assets/strings/<language>.txt` | A text editor |
| Numbers: speeds, health, cooldowns | `assets/**/*.tuning` | A text editor, or the [Tuning] window |
| Rule data: items, enemies, levels | `assets/tables/*.table` | A text editor, or a spreadsheet (the table is a CSV file) |
| Dialogue | `assets/dialogue/*` | A text editor |
| Screens and menus | `assets/ui/*.ui` | MkUI |
| Sound events and mixing | `assets/**/*.events` | MkAudio |
| Sounds and music | `.wav`, `.ogg` | An audio editor |
| Images and skins | `.png` | An image editor |
| Scenes and levels | `assets/**/*.scene` | A text editor, or MkRender |

3D models (`.glb`, `.vrm`), camera files and HDR images need one more step, described below. A mod can carry view scripts (see "Scripts" below), which can't change the match. In a game whose rules are written in Luau ({doc}`rules_in_luau`), a mod can replace the rules files, and everyone in the match then needs that mod. A mod can't change C++ code.

## 1. Start a mod folder

```bash
<game> --new-mod my-mod
```

This writes `my-mod/mod.info` and an empty `my-mod/assets/`. To see which files of the game a mod can replace, run:

```bash
<game> --list-moddable
```

It prints every file under `assets/` in the game's own pack. Put your file under the same path in your mod folder.

A shipped game keeps its files inside its pack. To start from the game's own file, take it out of the pack:

```bash
<game> --extract-asset ui --extract-to my-mod
```

This writes the game's own files under `my-mod/assets/...`. Give it a folder (`ui`), one file (`ui/hud.ui`) or `all`. A file that is already in the mod folder is kept, so your edits are never overwritten. Edit the files you want to change and delete the rest, because the mod needs only the files that differ.

```
my-mod/
  mod.info
  assets/
    strings/en.txt          same path as in the game: this file replaces the game's
    sounds/pop.wav          a file the game doesn't have is added
```

Nothing outside `assets/` is allowed (`mod.info` is the one exception): the project file, modules and code stay the game's.

`mod.info` has these keys. All of them are optional, and `#` starts a comment.

| Key | Meaning |
|---|---|
| `id` | The name of the mod: 1-48 letters, digits, `_`, `.` or `-` (default: the folder name). Two mods with one id: the second is skipped |
| `version` | Shown to players when a join is refused |
| `title` | A readable name |
| `order` | An integer, default 0. Mods load from the lowest to the highest, and the later one wins when two replace one file |
| `requires` | The engine version the mod needs, like `0.9` |
| `needs` | Other mods this one is built on, like `base-mod, ui-pack >= 1.2` (an id, optionally `>=` a version). They load first, and this mod is skipped if one is missing, too old, switched off or skipped itself |

### 3D models, cameras and HDR images

A shipped game can't read `.glb`, `.vrm`, camera files and `.hdr` images as they are, so convert them first with the cook tool `mealkit_modcook`, which comes with the engine's development build:

```bash
mealkit_modcook my-mod
```

It writes a converted file next to each source (`tree.glb.mkmodel`, and `.mkcam` or `.mkenv` for camera clips and HDR images) and skips the ones that are up to date. Run it again after you change a source. The pictures of your mod that a `.material` file names are converted too. The next step then packs the converted files and leaves the sources out, and refuses a model that has no converted file or an older one. A model's collision shape is part of what the simulation reads, so a mod with a model is one that everyone in the match needs. Engine updates can change the format of converted models; the game then refuses the old ones with a message. Run `mealkit_modcook` of the new engine on the mod folder and pack the mod again.

## 2. Make the pack

```bash
<game> --make-mod my-mod
```

This writes `my-mod.pak` and `my-mod.pak.info` next to where you ran it. `--mod-out some/folder/name.pak` puts them elsewhere. The command stops with the reason if the folder has something a mod can't carry, and it prints whether the mod is view-only (see below).

## 3. Install it

In MkManager, open the project's menu, choose **Mods...** and then **Install Mod...**, and pick the `.pak` file. The `.pak.info` beside it comes along. The same window turns a mod off or on, deletes it, and shows the mods each one needs, with a warning when one of them is switched off or too old. If you have the engine's development build, **Prepare Models...** runs `mealkit_modcook` for a mod folder.

By hand, copy both files into the game's `mods` folder:

| OS | Folder |
|---|---|
| Windows | `%LOCALAPPDATA%\<game>\mods` |
| Linux | `~/.local/share/<game>/mods` |
| macOS | `~/Library/Application Support/<game>/mods` |

`<game>` is the game's name in its project settings. A game reads the folder when it starts, so a change counts from the next start. The log says `Pack: ... (id my-mod ...)` for each mod it loads.

To switch a mod off without deleting it, write its id on a line of `mods/disabled.txt` (`#` starts a comment). `<game> --no-mods` starts the game without any mods.

## 4. See what is installed

```bash
<game> --list-mods
```

lists each pack of the mods folder as `loaded`, `disabled` or `skipped`. A skipped mod shows the reason: a broken `mod.info`, an id that is already in use, a newer engine requirement, or a mod it needs that is missing, too old or switched off. For a loaded mod it shows the order, how many of the game's files it replaces, and whether it is view-only. When two mods replace the same file, the later one wins, and both the list and the log name the file.

## Scripts

A mod can carry **view scripts**: WebAssembly files in `assets/scripts/`, run on your own screen only. A script can react to what happens in the game, play one of the game's feedback reactions or effects, show a text the game's screen can use, and write to the log. It can't change the match, so a mod with only scripts is view-only.

Write a script in C, C++, Rust or AssemblyScript, anything that builds to `wasm32`. The engine's `modules/script/sdk/` folder has `mk.h`, which declares what a script can call, and `example.c`, a complete script. Put the built `.wasm` file in the mod folder's `assets/scripts/` and make the pack as usual. `--list-mods` shows a mod's scripts.

A script runs in a sandbox. It can't open files, use the network or read the clock, and a script that asks for anything else doesn't load. Each call may run 200000 instructions and the script may use 1 MB of memory. A script that runs over is stopped for that session, with a line in the log, and the game goes on. Only a game that was built with scripting reads `.wasm` files: others ignore them.

## Publishing to the Steam Workshop

A game built with the Steam backend can upload a mod pack made with `--make-mod` to the Steam Workshop: `<game> --publish-mod my-mod.pak` (Steam must be running). It makes a new, private item and prints its id; `--workshop-id <n>` updates an existing item, `--workshop-preview <image>` sets its picture, `--workshop-note <text>` the change note and `--workshop-public` makes it visible to everyone. With the project setting `workshopMods` on (and `modsFolder` on), the game also loads the Workshop mods the player subscribed to.

## Playing with others

- A **view-only** mod (skins, sounds, screens, text) changes nothing the simulation reads. Players in one match can have different mods, or none.
- A mod that changes a file the simulation reads (scenes, tuning, tables, dialogue, `game.compose`) changes the game itself, so **everyone in the match needs the same pack**. Someone without it is refused, and the message says which pack: "needs pack my-mod 1.0". `--make-mod` and `--list-mods` name these files.

Nothing is downloaded automatically: players install the pack themselves.

## For game developers

- The mods folder is read only when the game has a pack (a shipped game). A development build, which reads its files from `assets/`, ignores it.
- A mod can't carry anything outside `assets/`, so the project file, with settings such as the relay address, stays yours. A game can turn the whole folder off with the project setting `modsFolder`.
- What is moddable is what is data: keep numbers in tuning files, rule data in tables and text in strings files, and mods can change them without any code.
- A file the simulation reads is part of the content hash. A mod that changes one splits matches from players without it, which is the rule that keeps every peer in step.
