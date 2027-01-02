# Editor

The general-purpose editor `MkEditor` runs the game in play mode, edits tuning, tables and other data, and builds game code and releases. Scenes are edited in MkRender ({doc}`scene_editor`); the editor shows the open scene read-only and plays it. The first steps are in {doc}`../getting_started/editor_quick_start`.

## Controls

| Control | Action |
|---|---|
| Right drag + `WASD` / `Q` `E` | Fly the camera (`Shift` for faster, wheel to change speed) |
| Wheel / middle drag | Move forward and back / pan |
| `Ctrl+S` | Save data (tuning, tables, project settings) |
| `Ctrl+O` | Open a scene to look at and play |
| `Ctrl+Z` / `Ctrl+Y` | Undo / redo in the data document in front |
| `F5` | Play / back to editing (`Esc` goes to the game, for its pause menu) |
| `Ctrl+R` / `Ctrl+B` | Build game code (hot reload) / build the active build profile (an export, `Export` when the project has no profiles; `Ctrl+F5` builds and runs it, `Ctrl+Shift+B` opens **Build Profiles...**). If the engine changed while the editor is open, the build can't replace the engine the editor is using: the editor offers **Save, Restart and Rebuild**, which closes it, builds the engine in a console window and opens the project again |
| `Ctrl+T` | Show or hide the Tables data page |

The **Help** menu opens this manual at the page about the window you are in (`Shift+F1`) and **Report a Problem...**. The theme and the sizes are in **Preferences**, shared with the tools ({doc}`tools`).

## Panels

- **Layout**: **Assets** is on the left, the viewport, **Modules** and open data documents share the center as tabs, the console and other diagnostics are under them, and the **Inspector** is on the right with **Simulation State** behind it. **Window > Layout** picks Edit, Play, Build, Sounds or Data and resets the layout.
- **Window menu**: every dockable window is listed here and only here: the layouts, then Viewport, Assets, Inspector and Modules, then Console, Build Output, Profiler and Simulation State, with rarely used windows under **More Diagnostics**. Window titles have no icons.
- **Icon buttons**: hold the mouse over an icon to see its name, its shortcut and what it does. A button that is off says why.
- **Maximize**: double-click a window's tab, or press Shift+Space with the mouse over it (**Window > Maximize Panel**), to make it fill the editor with the other windows hidden. The same again, or the button after the tab, brings the layout back; so does opening another window. The windows keep their places. During play the key belongs to the game; the tab and the menu still work. MkRender, MkUI, MkAudio, MkFx and MkQA do the same, and in MkRender Shift+Space over the 3D view hides the panels.
- **Close**: move the mouse over a window's tab and click its X. **Window** opens it again (**View** in MkRender, MkUI, MkAudio, MkFx and MkQA, which close their panels the same way), and resetting the layout brings the layout's own windows back to their places.
- **Command palette**: Ctrl+P finds commands, scenes, tools, assets, table rows and tuning values. Letters can have gaps, and Korean initial consonants work.
- **Compact rows**: **Preferences > Interface** tightens rows so more fits on small screens.
- **Viewport tab**: the viewport is a tab. Drag other windows, such as the **Inspector**, next to it to switch between them, or dock it elsewhere. It can't float: let go outside a dock and it returns to the center. Starting play brings it to the front.
- **Settings**: **Project > Settings...** gathers project settings, preferences, tools and keyboard shortcuts under one list. Modules have their own window, **Window > Modules** (see {doc}`modules`).
- **Unsaved list**: when something is unsaved, click `Unsaved: N` in the status bar to save or revert each document.
- **Table views**: on a table page, filter rows, click a column header to sort, and edit the chosen row in the list below. Sorting only changes the view, not the file.
- **Find Uses**: right-click a file in **Assets** to list every place in the project that names it. Double-click a line to go to that file.
- **Used by / Uses**: the Inspector, for a selected file, lists the files that name it (and the project settings, if they do) and, for a scene, table or other text file, the assets it names. Click a line to open or select that file.
- **Saved layouts**: **Window > Layout** saves the current layout under a name. The **Window** menu also turns windows on and off; playing reopens the viewport.
- **Watch and graphs**: in **Window > Simulation State**, right-click a field and choose **Pin to Watch** to keep it at the top with its value (the list is kept for the next play), or **Watch as Graph**, or type a field path to graph it while playing.
- **Console**: **Window > Console** shows engine and game log lines. What is wrong right now (missing models, missing row references) is written to it once as a warning or an error, and again only if it is fixed and breaks later; there is no separate problem list. The info, warning and error buttons filter the lines, the search box finds a line, and the trash button empties the console. Drag over lines to select them, then press Ctrl+C or right-click > **Copy**.
- **Notices**: messages also appear at the bottom right of the viewport. Failures stay until you close them; click one to open the build output or the console. The bell in the status bar lists the messages that already left the viewport, with the number not yet looked at. While playing, the menu bar turns brown and the viewport gets an orange frame.
- **Status bar**: shows only what needs a look: running tasks (click for their progress, **Cancel** and **Output**), unsaved work, the play state, the hint for the item under the mouse, the messages bell and the fps.
- **Command palette**: press Ctrl+P (or **Window > Command Palette**) and type part of a command, scene or tool name, in English or Korean. Use the arrow keys and Enter to run it.
- **Preferences**: **Project > Settings, Preferences page** sets the camera speed, text size, autosave interval, code editor and what each file type opens with. The window layout is kept per project in `build\editor\layout.ini`. Press F1 for the list of keyboard shortcuts.
- **Viewport toolbar**: the row along the top of the viewport switches the floor grid and perspective or orthographic, and **Open in MkRender** opens the scene there. The figures button shows the scene's navigation mesh, the floor AI characters can walk on. The bulb button shows, while playing, how far each light of a feedback reaction or a particle effect reaches, as a wire sphere in its color. View modes, the pixel inspector and the camera speed are MkRender's (see {doc}`tools`). While playing, the left of the row shows the play status. Click the axis cube at the top right of the picture to look from that side.
- **Camera**: the wheel moves toward the point under the mouse, and the toolbar switches between perspective and orthographic. Ctrl+1 to Ctrl+9 save camera bookmarks for the scene; 1 to 9 go back to them.
- **Profiler**: **Window > Profiler** (or click the fps number in the status bar) graphs the CPU and GPU frame time, simulation tick, draw calls and network traffic of the last 30 seconds against the budgets in the roadmap. Values over budget turn red.
- **Jump to code**: click a blue `file(line)` line in the build output or the console to open it in the code editor set in Preferences (VS Code by default).
- **Scenes**: **Scene > Open...** (`Ctrl+O`) opens a scene to look at and play, and **Scene > Recent Scenes** reopens the scenes you used last in this project. **Scene > Open in MkRender** edits the open scene; right-click a scene in **Assets** and choose **Set as Start Scene** to make the game start with it (`scene` in `mealkit.project`). **Scene > Bake Navigation Mesh** works out where AI characters can walk in the open scene ({doc}`game_code`).
- **Play from here**: Shift+F5 (the list by the play button) starts a solo game with the player under the editor camera. MkRender asks for the same from its own camera ({doc}`scene_editor`). The scene file does not change.
- **Assets**: the **Assets** window on the left shows the `assets` folder as one tree of folders and files, whatever the panel's shape, with a search row above it and **Favorites** first when you have some. Above the files, **Data** lists the data documents (tuning, tables, feedback, effects, sounds); click one to open it as a tab beside the viewport. Click a file to show its details in the **Inspector**: the picture of a model or image, a sound's player, the first lines of a text file, and **Used by / Uses**. Double-click a file to open it: a scene in MkRender (or in the viewport without MkRender), a game table, tuning, `game.feedback`, effects or `sounds.events` as a data document tab, a `.ui` screen in MkUI, and text and other files in your system's default app (or in the code editor, if **Preferences** says so for text). Right-click a file for **Open With** (**This Editor** / **Data Window**, MkRender, MkUI, **Code Editor**, **System Default App**) and **Always Open .ext Files With**, which keeps the choice for that file type; the same per-type choices are in **Project > Settings, Preferences page, Open files with**. **Rename or Move** changes a file's path, and every place in the project that names it changes with it (see {doc}`tools`).
- **Dropping files in**: drag files or folders from your file manager onto the editor's window to copy them into `assets`; the originals stay where they are. Models (`.glb`, `.gltf`, `.vrm`) go to `models`, pictures to `textures`, `.wav` and `.ogg` to `sounds`, fonts to `fonts`, `.cube` to `lut` and prefabs to `prefabs`, or to the folder of the **Assets** window you let go on when that kind of file may be there. A `.gltf` brings its buffers and pictures (the pictures go to `textures`), and a message names any that are missing and any file the editor doesn't take. When another file already has the name, choose **Keep Both**, **Replace** or **Skip**. A model with a skeleton can then be set up as a character by MkRender's Character Setup: **Check What Setup Would Change**, then **Set Up Character**. Stop play before you drop.
- **Text**: **Open as Text** in a text file's details (Inspector) opens it in the editor's **Text** window, one tab per file. **Save** (`Ctrl+S`) writes the file and checks it with the same code the game uses, listing problems with their line under the text; **Revert** goes back to the saved file, and the folder button opens it in your code editor. When the file changes on disk the tab reloads it, or asks when you have edits. Edited tabs are saved before play.
- **Data documents**: tuning, tables, feedback, effects and sounds open from **Assets > Data** as tabs beside the viewport, several at once, with `*` on unsaved documents. **Undo** and **Redo** at the top of the tab, or Ctrl+Z and Ctrl+Y while it has focus, step back through its edits, including deleted rows and reloads. Particle effect files have no undo.
- **Inspector**: the right column shows the properties of what you picked last: a file in **Assets**, or the selected row of the table tab in front (click any cell to choose its row).
- **Diagnostics**: **Window** opens Console, Build Output, Profiler and Simulation State; **More Diagnostics** has Memory, Sound Monitor, Tests and Balance.
- **Balance**: plays bot matches in the background and shows how long rounds lasted, how often each side won, what players started with and how often that won, what happened how often (and what never did) and the averages of the state numbers. Every match is played differently. **Players in a match** sets how many bots play together. Pick another tuning to compare it with the one in use.
- **Rules during play**: in a solo match, saving `assets/game.compose`, a table, the flow table or a dialogue script changes the running match (see {doc}`composing_a_game`).
- **Tuning** (a data document): two pages. Game holds the values the simulation reads (`assets/game.tuning`); during solo play changes apply at once. Display holds the values that are only seen (`assets/view.tuning`); changes apply at once in every player window, even with several players.
- **Tuning presets (A/B)**: the **+** button saves the current values as a preset, `assets/game.<name>.tuning` beside the file (**Balance** can compare it in bot matches). Pick a preset (or **(file)**) for **A** and **B**, then **Show A** / **Show B** puts that set's values in place; while playing they apply at once, so two feels can be tried back to back. **Compare with: File** marks the fields that differ from the saved file instead of from the defaults, and **Only changed** then lists just those.
- **Tables** (a data document): the game's definition tables (`assets/tables/*.table`) and the engine's input bindings table as a spreadsheet, CSV import and export. Playing saves edited tables first.
- **Sounds** (a data document): output buses, playing voices and culled plays, and a preview of sound events (see {doc}`sound`).
- **Feedback** (a data document): the feedback file that turns tick events into sounds, camera shake, screen flash and hit stop (see {doc}`sound`).
- **Game screens**: `.ui` screens are made and previewed in MkUI, not in the editor (see {doc}`ui`).
- **Look dev and cutscene previews**: these are in MkRender ({doc}`scene_editor`).
- **Simulation State**: the simulation state declared with `MEALKIT_FIELD` while playing. It sits behind the Inspector and comes to the front when play starts; stopping brings the Inspector back.
- **Project Settings**: `mealkit.project` (Project > Settings).
- **Folder layout**: when a project opens, the editor runs the layout check in the background and lists misplaced files (see {doc}`projects`).
- **Build**: the **Build** menu builds the game code (`build.bat Editor`, hot reload) and the active build profile (`build.bat Export` without profiles; see {ref}`build-profiles`) in the background and shows the log in **Window > Build Output**. **Build Profiles...** edits the profiles, and **Open Release Folder** opens the result.
- **Tools**: the Tools menu opens the installed MealKit tools (separate programs such as the audio tool) with this project (see {doc}`tools`).

## View modes

The **View Mode** list on MkRender's viewport toolbar colors the view by what costs time, so artists can see what is expensive:

| Mode | Shows |
|---|---|
| Lit | The normal picture |
| Wireframe | The triangle edges |
| Normals | The surface direction as a color |
| LOD Level | The level of detail drawn: green = full, yellow = level 1, red = level 2 |
| Overdraw | How many times each pixel is drawn, with no depth test: brighter means more layers |
| Material Features | The style features of each material: outline red, wind green, rim blue, dissolve yellow (colors add up when a material has several), none gray ({doc}`assets`) |
| Base Color | The color before lighting: the texture times the material color |
| Roughness | Roughness as gray: white is rough, black is smooth |
| Metallic | Metallic as gray: white is metal |
| Emissive | Only the light the materials give off |
| Sun Only | The sun's diffuse light and highlight with its shadow, without sky light or reflections |
| Ambient Only | The sky light that reaches the surface, without sun or reflections |
| Reflections Only | Only the environment reflections |
| Shadow Cascades | The sun shadow cascade each pixel reads: cascade 0 green, cascade 1 yellow, gray beyond the shadow distance |
| Mip Level | The mip level of the base color texture, blue for full size to red for level 5 and smaller (dark gray: no texture) |
| Texel Density | Base color texels per meter: blue at 16 or fewer, green at 256, red at 4096 or more (dark gray: no texture) |
| Light Clusters | With Forward+ on: how many point lights the pixel's cluster holds, blue for few to red for many, magenta where a cluster lost lights (raise the lights kept per cluster); gray when Forward+ is off |

The last eleven modes (Base Color to Light Clusters) show one part of the lighting or one texture property at a time, so a technical artist can check a look. They need the PBR lighting model's terms: with toon or unlit lighting they still show the PBR values.

View modes are a look-dev tool: they are in MkRender, not in the editor's viewport, and are left out of shipped builds.

Pixel Inspector at the bottom of MkRender's **View Mode** list reads single pixels for a technical artist: while it is on, the left button over the viewport shows the pixel under it (dragging keeps reading) as the HDR color before post-processing, the color after exposure, its luminance and the final sRGB value. The readout sits at the bottom of the viewport, on the side away from the pixel. The final color is read from the screen, so anything drawn over the viewport (a panel, the axis cube) shows in it; the HDR values do not. The editor's `--pixel x,y` still reads one window pixel every frame (for captures).

## GPU capture

For graphics programmers: start the editor (or a development game exe) with `--gpu-capture` and the engine loads **RenderDoc** (Direct3D 12 and Vulkan) or **PIX** (Direct3D 12) if one is installed. The camera button next to **Vertical Sync** in the **Profiler** window, or `F11`, then captures the next frame; with RenderDoc, the RenderDoc window opens with the capture. Captures go to `%LOCALAPPDATA%\MealKit\gpu-captures`.
Without `--gpu-capture` or without an installed tool, the button is hidden. The tool has to be loaded before the graphics device is created, which is why it is a start option.

## Play mode

Play mode runs the game inside the editor with the open scene, as saved (MkRender saves before it asks the editor to play). It can run several players at once, pause, and rewind.
For automated checks, the editor also runs from the command line (see {doc}`../reference/command_line`).

The list at the right end of the viewport's bar sets the play view size, like a game view's aspect list: **Free Aspect** fills the tab, and an aspect (16:9, 4:3, ...) or a resolution (1920x1080, ...) gives the game the largest rectangle of that shape, centred, with black bars around it. A resolution also shows the scale it is drawn at. While paused (`F6`) the game gets a frame time of 0, so its presentation (animations, camera, UI timers) stops with the simulation; `F7` gives it the time of the tick it steps.

To see only the game, double-click the viewport's tab: it fills the editor with the other windows hidden (like a maximized game view), and a second double-click brings the layout back.

Playing alone, `F6` pauses and `F7` steps one tick. To go back to an earlier tick as well, turn on **Record for rewind**, either in the play options or with the clock button on the bar during play: the editor then keeps about the last three minutes in memory, from the tick you turn it on, and the timeline on the bar moves through them while paused. It is off by default, so nothing is kept unless you ask for it, and the editor remembers the setting. A replay can always be rewound.

The player count in the play options is shown only when the project has the `net` engine module; without it, play is always one player.

With two to four players, **Simulated network** in the play options makes the player windows' connection to the editor slow or unreliable, to see how the game holds up over the internet: presets (home line, mobile, far abroad, bad), or sliders for lag (added round-trip time), jitter and packet loss. The input delay then follows the ping, as in the released game, and the status line shows both. The setting is kept, and the play options say **(slow net)** while it is on.

How the editor works inside (game DLL loading, hot reload, play mode, rewind) is in {doc}`../engine_dev/internals/editor`.
