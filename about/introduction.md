# Introduction

MealKit Engine is a **3D multiplayer game engine** with a light default that stays fast even on integrated graphics, and heavier features you turn on per project.
It runs on Windows (DirectX 12 or Vulkan) and Linux (Vulkan or WebGPU).
macOS, browser, Android and iOS support is **experimental**: it may have faults that Windows and Linux do not. Consoles are planned for stage 5 of the {engine}`roadmap <docs/ROADMAP.md>`.

## Principles

- **Must have**: 3D and multiplayer.
- A light, fast engine comes before any one game. Games built on the engine may change.
- Many platforms, with DirectX 12 as the reference. OS APIs are called only behind the platform layer (`mealkit/platform/`) and graphics APIs only behind the thin RHI (`mkrhi` in MkRender, with `modules/rhi` as the engine's glue). Features are not lowered to fit another API.
- Goals: release on PC, mobile, web and consoles, editors on Windows, macOS and Linux, and crossplay between all platforms (roadmap stage 5). Simulation code has no platform branches. 2D games run on the 3D engine, seen from the side by an orthographic camera (the `empty2d` template).
- No game is built in the engine repository. Engine features are proven by using them in the reference samples under `samples/`.
- The engine repository builds only deterministic simulation, lockstep networking, the renderer and the editor, and takes everything else from finished external tools and libraries. Authoring tools (Blender, Penpot, Effekseer, VS Code) are used freely.
  Where no free tool fits a role's workflow, MealKit builds a small tool of its own (the first is audio) in a separate repository under the MIT license, opened from the editor. MealKit is this family: the engine and editor in the middle, a tool for each role around it.
  Libraries that ship inside the game are copied into `third_party/` at a fixed version. Libraries that touch the simulation must be verified as deterministic.
- One answer per problem. Design questions such as global access, object composition, pooling and asynchronous work have a single answer in the {engine}`coding model <docs/CODING_MODEL.md>`, and only that answer is used.

## Current state

| Module | Contents |
|---|---|
| Core | Logging, high-resolution clock, frame limiter, math (Vec3/Quat/Mat4, reversed-Z), deterministic math (DetMath), PCG32 random numbers, FNV hash, field declarations (`MEALKIT_FIELD`), Tracy markers |
| Platform | The layer that holds all OS calls (`platform/win32/`, `linux/` (X11), `macos/`, `android/`, `web/` and the shared `posix/`): window, DPI, input and gamepads, paths and user data folders, child processes, DLLs and file dialogs (editor), images, sockets and WebSockets. CI also compiles the headless build on Linux and macOS. `tools\check_platform.ps1` blocks OS calls outside the layer |
| Online | `online::Service`: accounts, friend lobbies, invites, platform relay transport, achievements, stats and leaderboards. One backend per build (Steam or EOS: game builds with the SDK present; none: everything else, including the Editor build) |
| Render | The renderer of MkRender (separate repository, copied into `third_party/mkrender`; backends Direct3D 12, Vulkan and WebGPU): bindless instanced forward rendering, PBR, toon and unlit lighting, sun shadows, point lights (Forward+), reflection probes and sky HDRI, post processing, skinned models, sprites and particle effects. Shaders are compiled at build time (DXC, to DXIL and SPIR-V). PNG screenshots, Tracy GPU timing |
| Physics | Jolt Physics wrapper: boxes, spheres, capsules, convex hulls, ray casts, state hash. Deterministic build |
| Asset | glTF loading (cgltf) + optimization and LOD (meshoptimizer) + model cache |
| Net | Host–client deterministic input lockstep (the host is a player and the relay; an optional headless dedicated server): only 8 bytes of input per player per tick, desync detection by state hash, up to 8 players, encrypted UDP connections. Transport: UDP (redundant sends, no TCP), the Steam or EOS relay, or a WebSocket relay for the browser. Peers with a different build, scene, models or tuning are refused |
| Scene | Object kinds and fields declared by the game, parent–child hierarchy, environment. Human-readable `.scene` text |
| Game / Sim | `GameInstance` and `GameContext` (the boundary to game code), `Simulation<World>` (fixed ticks, interpolation, shadow simulation, recording and rewind), tuning (`.tuning`), project settings, `Pool<T>`, `TickTimer`, `TickEvents` |
| Editor | The general-purpose editor `MkEditor` (Dear ImGui, Korean and English): game DLL hot reload, docking windows (Assets, Inspector, Modules, Console, Profiler, Simulation State), read-only scene view, tuning, tables, feedback, effects and project settings, play mode (several players, pause, rewind), game code builds and build profiles. Projects are listed and created by MkManager |
| Scene editor | MkRender (separate program on the engine's renderer): hierarchy, inspector, gizmos, prefabs, terrain and scatter brushes, environment, probe baking; plays through the editor |

Measurements (Intel Core Ultra 5 125U integrated graphics, Linux with Vulkan, 1280×720, vsync off, the sandbox sample with 2,000 moving bodies):

| Item | Value |
|---|---|
| Frame | about 350 fps (2.8 ms), 30 draw calls |
| Simulation (Jolt, per tick) | about 0.6 ms on average |
| 4-player network | about 8 to 10 KB/s sent by the host, independent of the number of objects |
| Executables | shipped game under 10 MB for each reference sample (one static executable, no redistributable needed) |

The performance budget of the default settings is in {doc}`../manual/performance`.

## Voice chat

Voice chat is the opt-in engine module `voice`: a game that does not add it pays nothing in size or bandwidth. Players talk with push-to-talk or voice activation, in an everyone channel or a team channel, optionally heard from where each talker stands. Voice is off until the player turns it on, never touches the simulation or the match hashes, and runs over the same encrypted connection as the match. One active talker costs about 3.1 KB/s of voice packets, about 5.8 KB/s on the wire with the headers (measured, `--benchmark` prints it). Windows and Linux are supported; Android and the browser are not yet. {doc}`../manual/multiplayer` explains how a game uses it.

## What's next

The plan and its order are in the {engine}`roadmap <docs/ROADMAP.md>` ("Next, in order"), decisions and postponed features in the {engine}`decision log <docs/DECISIONS.md>`, and details of finished items in the {engine}`changelog <docs/CHANGELOG.md>`.
Stages 0 to 4 (up to the gameplay framework and tools) are finished; the open work is mostly stage 5 (more platforms) and the proposals listed in the roadmap.
