# MkManager

MkManager is a separate hub app (repository MkManager) that lists your projects, the engines they use and the installed MealKit tools. It does not contain an engine, so one Manager works with every engine version. Before Manager 0.8 and engine 0.9.63 the programs were called MealKitManager and MealKitEditor; MkManager opens older engines too.

Install the Manager from its download, or with `build.bat install` in the MkManager folder (to `%LOCALAPPDATA%\MealKit\manager`). The editor also starts without it: `editor.bat` shows your recent projects, and `MkEditor --project <folder>` opens one directly.

The top bar holds the logo and the name **MkManager** (click it to open the MealKit Engine page on GitHub), the **Projects**, **Tools** and **Learn** tabs, a **?** button (this manual and the keyboard shortcuts), **Jobs**, your GitHub account, and the settings gear (its tooltip shows the shortcut, `Ctrl+,`).

## Projects

**Projects**: the recent and favorite list the editor keeps. Click the star to mark a favorite (a filled star). Each row shows its tags, when it was last opened, its engine version, and for a git project the changed files and the commits that aren't sent yet. The tooltip on the time has the full dates. The list sorts by recent use, name, modified time or creation time, and the tags above it show only the projects with that tag. Double-click a project (or press Enter) to open it in its engine's editor; the Manager then closes, unless a job of its own is still running. When the engine's editor isn't built yet, the project's row and the strip at the bottom offer **Build Editor and Open**, which builds it and then opens the project. A project on a git branch other than `main` shows the branch name. **More > Play** (`Ctrl+Enter`) builds the game and starts it without the editor, and **Open in Code Editor** opens the folder in VS Code, set up for building and debugging (shown when VS Code is installed). On the selected project, click its name to rename it (the exe name changes too), its icon to pick a PNG, or its folder to move it; a project whose folder is gone gets **Find...**, one whose engine is not found gets **Find Engine...** (pick the engine folder), and the tools button opens it in a tool. **New Project** runs the chosen engine's `tools\new_project.ps1` and lists the registry's source modules to tick; the modules they need come along, those of a sample game are ticked already (more can be added later in the editor), **Import...** adds a game's folder, or every game inside a folder that holds several (or drag the folder into the window), and a project made with an older engine shows **Upgrade**. The project's **More** menu groups its actions: opening it, building it, its folder on disk, its name and place, its icon, its tags, and removing it from the list.

## Changing a project's engine

**Changing a project's engine.** Choose **More > Change Engine...** and pick an engine. The window lists the files that change before anything does: files you never touched are replaced, and for the ones you changed yourself the new version is put beside yours as `<file>.new`. What is replaced is kept in `.upgrade_backup`. An older engine works too, but may not open files the project saved with the newer one, so commit or keep a copy first.

## Building and exporting

**Build & Export...** in the **More** menu makes the game for this system, a web browser, Android or, on Linux, Windows, with the engine's own build script ({doc}`building_and_shipping`). A target whose tools are missing says which ones, and on Linux installs Emscripten or the Android tools for you. The strip at the bottom shows how far it is, then **Show Folder**.

## Copies and space

**Copies and space.** **Duplicate...** makes a copy with a name of its own, without the builds and the git history. **Save as Template...** keeps a copy that **New Project** lists under **My templates**, so a new game can start from it; right-click its card to delete it. **Archive...** packs the project into one zip file, with its git history and without builds; the project stays. **Size on Disk...** shows what takes the space and clears the build folders, which the next build makes again.

## Tools

**Tools**: MkEditor, every MealKit tool the Manager can install (MkAudio, MkUI, MkRender, ...) and the installed ones, each with one button: install, update, or open with the project picked above the cards. MkEditor comes with an engine, so its card opens the project with the engine that project uses, or installs that engine; when that engine's editor isn't built yet, the card's button builds it (**Build Editor and Open**). A project's **More > Open with Tool** opens it in a tool, installing the tool first when needed. The editor's [Tools] menu lists the tools you haven't installed and opens the Manager for them.

**Going back a tool version.** A tool's **More > Go Back to ...** switches to the version you had before the last update, and the update isn't offered again until a newer one is out. **What's New** shows its release notes.

## Learn

**Learn**: the tutorials of this manual, the sample games of your newest engine (**New Project...** starts from one) and what the new versions of the engine, MkManager and the tools changed.

## Settings and support

**Settings** (the gear): the language, theme and sizes (shared with the editor and the tools), the default folder for new projects, the Manager's version and update, and the engines: the ones your projects point to (the `engine` line of `mealkit.project`), folders you add, and engines to install, with the tools for them. An engine's **More > Remove from List** takes it off the list when no listed project uses it; its folder stays on the disk. **Remove from this PC...** deletes an engine the Manager installed. **Check Files** compares such an engine with the files that were installed, and **Repair** downloads its package again and puts back what is missing or changed. Installing says at once when the disk has too little room. The list of engines to install shows the newest of each series; **Show Older Versions** shows the rest. The page button on a version shows its release notes. **Get preview versions** also offers versions that are still being tried out. MkManager updates itself: it downloads a new version in the background, and the next start switches to it. **Restart Now** switches at once, and **Update MkManager automatically** turns this off.

**Support** (in Settings): **Save Diagnostics...** writes one zip file for a bug report, with versions, your engines and projects and their folders, settings, job output and crash reports; passwords in addresses are left out and nothing is sent. **Export Settings...** and **Import Settings...** move the language, theme, sizes, keyboard shortcuts and saved panel layouts of the whole suite to another PC. **Proxy** is for a network that reaches the internet through one.

## Work in the background

**Installs, Get Game and Sync** run in the background, and further installs wait their turn. The strip at the bottom shows how far the current one is and has a stop button. Afterwards **Resume** goes on where it stopped: a download keeps the part it has, and a game you were getting keeps the steps that were done. Choosing the same install or **Get Game...** again does the same, also after the Manager was closed. A stopped **Sync** leaves your changes saved on this PC and your last working version in place; the next sync goes on. **Jobs** in the top bar lists the last finished ones with what they printed.

## Keyboard

`F1` lists the keyboard shortcuts, where they can be changed too, and `Shift+F1` opens this page.
