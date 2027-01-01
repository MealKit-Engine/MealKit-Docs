# Player settings and saves

Every game gets the same settings without writing them: display, audio, controls, keys and game options. The engine stores them, applies them and opens a standard settings screen; the game only restyles the screen.

## What is in it

| Tab | Settings |
|---|---|
| Display | Window mode (windowed, borderless window, fullscreen), resolution of the window, vertical sync, frame limit, render scale, graphics quality, field of view, brightness, bloom, anti-aliasing, film grain, chromatic aberration. HDR while the screen under the window has it on |
| Audio | Master, music, effects, interface and voice volume (the audio buses), mute when the window is in the background, the output preset (headphones, TV, night) when the game's sound file has any ({doc}`sound`). Surround speakers, and 3D sound for headphones when the game has it |
| Controls | Mouse and gamepad sensitivity, invert Y, gamepad rumble strength (0 turns it off; in games that have it) |
| Keys | One row per button action: press it, then press the new key (Esc cancels). A key used by another action is marked. Reset restores the project's keys |
| Game | Language, voice language (when the game has recordings in two languages or more), interface size, text size, less motion in menus, high contrast, reading menus aloud and the speed of the voice, hiding bad words in chat and names, subtitles, network status (ping and the player a match is waiting for), screen shake, flashing lights, hit stop, color blindness correction |

**Accessibility**: screen shake and flashing lights scale what the feedback file does (0 % turns them off), and hit stop can be turned off; these change only the picture. Flashing lights covers screen flashes, event lights, lights of particles, bloom and exposure kicks and object flashes. Without any setting, no more than three big whole-screen flashes start in a second (see {doc}`sound`). Subtitles show a line at the bottom of the screen while a sound with a subtitle plays (see {doc}`sound`). **Color blindness correction** (protanopia, deuteranopia, tritanopia) shifts the colors those players cannot tell apart into ones they can; it is folded into the scene's color LUT, so it costs nothing extra. Text size, less motion in menus, high contrast (the theme's `variant contrast` lines) and reading menus aloud (the system's voice: Windows, macOS, Linux with Speech Dispatcher, browsers) change the game's screens; the standard screen shows each of these four rows only when the string tables have its text: `settings.gameplay.textScale`, `settings.gameplay.reducedMotion`, `settings.gameplay.highContrast`, `settings.gameplay.screenReader`.

**Menus read aloud**: the voice says the title of a screen that opens, then the widget the focus is on with its value, then what changes by itself. Android speaks too. `settings.gameplay.speechRate` adds a row for the speed of the voice, shown while reading aloud is on. On a player's first start reading aloud is already on when the system's own screen reader runs (Windows, macOS, Android), as long as the game has the row to turn it off. What your screens should say: {doc}`ui`, "Reading a screen aloud".

**Bad words**: `settings.gameplay.chatFilter` adds the row that hides them in chat and names ({doc}`multiplayer`, "Players who misbehave").

**HDR**: with `settings.display.hdr` in the string tables, the Display tab has a switch for it while the screen under the window has HDR on in the system (DirectX 12 and Vulkan; HDR10 or scRGB, whichever the screen takes). It is off until the player turns it on. Three more rows then set the brightness of white in nits (`settings.display.hdrPaperWhite`), the brightest highlights (`settings.display.hdrPeak`; 0 takes what the screen reports, with the text `settings.display.hdrPeak.auto`) and the brightness of the interface (`settings.display.hdrUi`). A scene needs no changes: up to white it looks as it does without HDR, and what is brighter than white shines. Screenshots stay normal pictures.

Fullscreen is a borderless window the size of the monitor. Brightness multiplies the scene's exposure. Bloom, anti-aliasing, film grain and chromatic aberration turn those post effects off even when the scene uses them. Render scale and graphics quality are stored now and used by later graphics features of stage 2.
When the resolution or window mode changes, a box asks to keep it and reverts after 15 seconds without an answer.

The values are saved in the user folder (`%LOCALAPPDATA%\<game>\settings.ini` on Windows), next to the player's key bindings. They are not part of the content hash, and the simulation never reads them: sensitivity and invert are applied to the input actions before the game turns them into its tick input.

## Using it from the game

- Any button in a `.ui` file with `button settings.open` opens the settings screen. In code: `ctx.settings.open()`.
- `ctx.settings.values()` reads the settings on the view side, for example `values().display.fov` for the camera.
- The look of the screen is `assets/ui/settings.ui`. Change it freely, but keep its bindings (`tabs`, `rows` and the row fields) and its `settings.*` actions. The text comes from the string table keys `settings.*`, `action.<id>` and `language.<code>`.

Automated runs (`--exit-tick`) use the default settings and do not save, so the settings on one PC do not change test results. Giving `--size`, `--vsync` or `--fps` makes that run use the command line instead of the display settings. `--settings` starts with the screen open.

## Save data

Progress that lives outside a match (unlocks, statistics, inventory) is one `MEALKIT_STRUCT` of the game, saved as text in the user folder:

```cpp
mealkit::game::readSave(m_save, ctx.userFolder, "progress", kSaveVersion);   // when the game starts
mealkit::game::writeSave(m_save, ctx.userFolder, "progress", kSaveVersion);  // when something worth keeping happens
```

The file `saves/progress.save` starts with its format version. Reading drops fields the game no longer has and gives new fields their default, so adding and removing fields needs nothing. When the meaning of a field changes, raise the version and pass a migrate function that rewrites the old lines. Writing keeps the previous file as `.bak`.
`ctx.userFolder` is empty in automated runs and in the editor's extra player windows, and then nothing is saved. The simulation never reads save data; values that matter in a match go to the match start data.
For Steam, Auto-Cloud (set the `saves` folder in Steamworks) synchronizes the files without code.
