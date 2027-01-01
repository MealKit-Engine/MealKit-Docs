# Performance

## Budget

There is no minimum spec. The budget below is what the default settings cost at 1280×720 and 60 fps on the reference PC (Intel Core Ultra 5 125U integrated graphics): a reference for choosing features, not a guarantee. Features beyond the default are turned on per project, cost nothing when off, and are turned off on devices that lack them.

| Item | Budget |
|---|---|
| Whole frame (GPU) | 8 ms or less (half of a 60 fps frame stays free) |
| Simulation tick (30 Hz) | 4 ms or less per tick |
| Draw calls | 200 or fewer |
| Network (4 players, host sending) | 10 KB/s or less |

The current values are in the engine {engine}`roadmap <docs/ROADMAP.md>` ("Performance budget") and in {doc}`../about/introduction`.

## Reading the numbers

The engine collects its performance numbers in one place, `game::FrameStats` (`mealkit/game/FrameStats.h`), and averages them over a quarter of a second. During a match the window title shows them as one line:

```text
60 fps 16.67 ms (worst 18.2) | cpu 1.10 ms | gpu 0.31 ms | sim 0.42 ms/tick | tick 812 | P1 of 3 | rtt 34 ms | net 1.2/2.4 KB/s | 41 draws 2318 inst (1210 culled) | mem 231 MB | vram 59/8318 MB | audio 6+12 voices 0.08 ms | in sync
```

| Item | Meaning | Budget |
|---|---|---|
| `fps`, `ms`, `worst` | Average frame rate and frame time, and the longest frame in the period | 16.7 ms at 60 fps; a high `worst` is a hitch |
| `cpu` | The main thread's work in a frame, without its waits for the graphics card, the screen and frame limits. Not shown in the browser | |
| `gpu` | GPU time of a frame (timestamp queries, two frames late) | 8 ms |
| `sim ms/tick` | CPU time of one `World::step()`, averaged | 4 ms |
| `tick` | The next tick to run | |
| `P1 of 3`, `rtt` | This player and the player count, round trip time to the host | |
| `net` | Kilobytes sent and received per second | 10 KB/s |
| `draws`, `inst`, `culled` | Draw calls, drawn instances, and instances left out because they were outside the view | 200 draw calls |
| `mem` | Memory of the process in RAM (Windows working set) | |
| `vram` | GPU memory used and the budget the driver gives the game. Integrated graphics share system memory, so the budget is part of RAM | |
| `audio` | Playing and virtual voices, mixing time | |
| `in sync`, `DESYNC` | Whether the state hashes of all peers agreed | |

The same numbers appear in other places:

- **`F1` overlay** in development builds: one item per line ({doc}`debug_ui`).
- **Log**: a `perf: ...` line every two seconds in automated runs (`--exit-tick` or `--frames`), so a bot run leaves its numbers in the log.
- **Editor status bar**: the frame rate at the right end (click it for the **Profiler**); in play mode also the players, tick, simulation time per tick, active physics bodies and sync state.

With vsync on, the frame rate stops at the monitor's rate and the frame time hides spare time. Measure with `--vsync 0` (or press `V` in the game).

## Benchmark mode

`--benchmark [seconds]` measures the game the same way every time, so builds, graphics features and PCs can be compared:

```bat
build\windows\Release\bin\sandbox.exe --benchmark
```

- It plays offline with a fixed seed (`--seed 1` unless given) and bot input, with vsync off (unless `--vsync` is given) and sound off. The camera follows the bot's character, so the same build and data take the same path.
- It skips the first 3 seconds of the match (warm-up), measures for 30 seconds (or the given number), writes `benchmark.txt` (`--benchmark-out <file>` for another path) and exits. Player settings are not read, as in other automated runs.
- The console gets one line for scripts: `BENCHMARK frames=... avg=...ms p99=...ms worst=...ms sim=...ms gpu=...ms ... load=...ms ... cpu=...ms`.
- Beside the report it writes `<report>.frames`, the time of every measured frame, and `<report>.zones`, what each part of the game took of each one. MkQA reads them to name the part a hitch went into ("Performance tests" in {doc}`game_code`).
- To check every build against budgets and against the builds before, let MkQA run it: "Performance tests" in {doc}`game_code`.

The report lists the game version and commit, CPU, GPU and driver, the screen size, and then:

| Line | Meaning |
|---|---|
| `frame` | Average frame time and rate, **1% worst** (99th percentile: 1% of frames were slower) and the single worst frame |
| `processor` | The main thread's work per frame without its waits, and whether the processor or the graphics card limits this run |
| `simulation` | CPU time per tick |
| `load` | Time from the start of the program to the match |
| `draws` | Average draw calls and instances |
| `memory` | Peak process memory, peak GPU memory and the GPU memory budget |
| `gpu time` | GPU time per pass next to its budget, `OVER` when above it |

### GPU budget per pass

The 8 ms GPU frame is split into budgets per kind of work, so an artist knows how much room a feature has. The values are in `mealkit.project` (**Project > Settings**) and will be corrected from measurements on the reference PC:

| Pass | Setting | Default |
|---|---|---|
| `opaque` (opaque objects) | `gpuBudgetOpaqueMs` | 3 ms |
| `shadow` | `gpuBudgetShadowMs` | 1.5 ms |
| `post` (post processing) | `gpuBudgetPostMs` | 1 ms |
| `vfx` (effects, transparency) | `gpuBudgetVfxMs` | 1 ms |
| `ui` (game UI and debug UI) | `gpuBudgetUiMs` | 0.5 ms |
| `lightcull` (light culling, counted only with Forward+) | `gpuBudgetLightCullMs` | 0.5 ms |
| `other` (outside the passes: barriers, uploads) | `gpuBudgetSpareMs` | 1 ms |

A pass whose feature is off or not measured reads 0. The budgets do not change the simulation and are not part of the content hash.

## What the engine saves by itself

- **Drawing a scene**: the samples and the `empty` template draw the scene with `render::SceneDraw` (`mealkit/render/SceneDraw.h`). It sorts the objects once when the scene is loaded, so a scene with thousands of objects costs little per frame. Characters that are small on the screen or outside the view update their pose less often.
- **Shadows**: objects whose shadow cannot fall into the picture are not drawn into the shadow map.
- **Input delay**: the game waits for the graphics card before it reads the input, not after, so an action shows up sooner when the graphics card is the slower part.
- **In the background**: a game without focus runs at 30 frames per second at most, minimized at 15, and in a match with other players at 60 in both cases. The editor and the Mk tools slow down too: a tool whose picture stays the same draws 10 times a second until you touch it. Automated runs and benchmarks are never slowed down.

## A heavier scene

To see how the simulation and drawing scale, the example accepts a box count that replaces the one in the scene:

```bat
build\windows\Release\bin\sandbox.exe --bot --bodies 8000 --vsync 0 --exit-tick 900
```

`--bot` plays by itself and `--exit-tick` ends the run, so the `perf:` lines in the log can be compared between builds. The count is match data chosen by the host, so every peer uses the same value (`--match-data` in the headless game).

## Profiling (Tracy)

1. `build.bat Profile` → run `build\windows\Profile\bin\sandbox.exe`.
2. Start the Tracy profiler (v0.14.1, https://github.com/wolfpld/tracy/releases) and connect to `127.0.0.1`.
3. You see CPU zones per frame (`Simulation`, `Physics step`, `Network`, `Render`, `Editor UI`) and the **GPU frame time**.

- Add `MEALKIT_ZONE("name")` to any function you want to measure. In normal builds a marker only tests a flag; `--benchmark` turns the flag on and adds up each marker's time, so a slow function also shows up by its name among MkQA's hitches. No Tracy is needed for that.
- Profile builds collect data only while a profiler is connected (`TRACY_ON_DEMAND`) and accept connections only from 127.0.0.1.
- `MEALKIT_FRAME_MARK()` marks the end of a frame. Both macros are in `mealkit/core/Profile.h`.
