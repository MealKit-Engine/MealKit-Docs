# What stays the same between versions

A game can update the engine without rewriting code or files, as long as the new version belongs to the same **line**. The full list, with each format's version, is {engine}`docs/CONTRACTS.md`.

## Which versions are one line

MealKit is a 0.x beta until 1.0.

| | One line | May break in |
|---|---|---|
| Now (0.x) | the PATCH releases of one MINOR: 0.9.x to 0.9.y | the next MINOR (0.10); the upgrade tool moves your project forward |
| From 1.0 (not released yet) | every 1.x release | 2.0 |

From 1.0:

- A PATCH release fixes things and a MINOR release adds things.
- What is to be removed in 2.0 keeps working in every 1.x. It is marked deprecated in the changelog at least one MINOR release and six months before 2.0.
- `tools\upgrade_project.ps1` takes a project of any earlier 1.x release, or of 0.9 from 0.9.72 on, to the newer version. You may have to merge code you changed yourself.
- Fixes go into the newest release only. No support period is promised for 1.x once 2.0 is out.
- A Windows or Linux game doesn't come to need better hardware or a newer operating system. The tools you build with may need newer versions.
- A security hole, or a fault that desyncs, crashes or loses data, may be fixed in a way that breaks one of these. The changelog then says what to change.

## Game code

- The engine headers a game may include are listed in {engine}`engine/public_headers.txt`. A game that builds on one version builds on later versions of the same line after a rebuild.
- Other engine headers are internal and may change. `tools\check_public_headers.ps1 -Path <your project>\source` tells you if your game includes one.
- Game libraries are always rebuilt for a new engine version; only the source is kept compatible.

## Files

- Project files (`mealkit.project`, tuning, tables, scenes, prefabs, `.ui`, string tables, effects, scatter layers, scenarios and the others listed in {engine}`docs/CONTRACTS.md`) keep reading in every later version of the line. A newer engine may add keys; an older engine reading a newer file skips the keys it doesn't know and warns.
- Files on players' PCs stay readable too: saves, `settings.ini`, the keys a player changed and the list of blocked players.

## Rules in Luau

The functions and options of rules in Luau ({doc}`../manual/rules_in_luau`) are only added to, and a rules file that runs on one version runs on later versions of the line.

## Mods

A mod folder keeps packing, and a built mod keeps loading. The exception is converted models, textures, camera clips and HDR images: an engine update can change their format, and the mod's author then converts and packs them again ({doc}`../manual/making_mods`).

## Simulation rules

- The determinism rules and SimCheck's errors stay as they are. A rule added later only warns, so an update within a line never stops your game from building.
- The same inputs give the same results only within one simulation version. An engine update may change the results (a physics fix, for example), so replays play back only on the version that recorded them, and players can only join each other on the same version.

## Not covered

macOS, browser, Android and iOS, which are labeled experimental in 1.0; gameplay modules, kits and the tools, which have versions of their own; engine internals and the command line options of tools.
