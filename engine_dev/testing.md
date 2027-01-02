# Testing

## Full check

```powershell
powershell -ExecutionPolicy Bypass -File tools\check.ps1                     # everything, about 5 minutes; close the editor first
powershell -ExecutionPolicy Bypass -File tools\check.ps1 -Changed            # only the groups the changed files need; the default
powershell -ExecutionPolicy Bypass -File tools\check.ps1 -Quick              # build + unit tests + determinism tests
powershell -ExecutionPolicy Bypass -File tools\check.ps1 -Only render,editor # only these groups
```

The steps are sorted into groups: `static` (check scripts), `unit`, `det` (determinism and multiplayer), `game`, `tools`, `render` (reference images and Vulkan), `editor`, `project`, `upgrade` (projects made with published releases, upgraded and built: `tools\upgrade_test.ps1`, needs the network) and `export`. `-Changed` reads the git working tree (with `-Base <commit>` also the commits after it) and picks the groups from the changed paths with the rules at the top of `tools\check.ps1`. Documentation changes pick nothing, and an audio change does not run the multiplayer tests. `-DryRun` only prints the groups. Run the full check only when you want every group, for example before a release.

The determinism group always runs in the full check and with `-Only det`. Otherwise it runs only when the determinism key changed since its last pass: the simulation version of the Release build (a hash of the sources that reach the simulation) plus the tuning, scene, model, table and replay files. The key of the last pass is kept in `build\check-state\det.key`.

Unit tests alone are `build\windows\Release\bin\mealkit_tests.exe` (`build/linux/Release/bin/mealkit_tests` on Linux; also in the Editor build; the `detmath-bits` hash must be the same in both builds). `mealkit_tests.exe --only net,physics` runs only the tests of those areas, which are engine module names (the first argument of `TEST_CASE(area, name)`); `-Changed` uses it for the changed engine folders.

The full check also tests the Vulkan graphics backend: it builds `VulkanEditor`, captures the same edit-mode view with the Direct3D 12 and the Vulkan editor, and compares them with `tools\compare_images.ps1` (at most 0.1 % of pixels may differ by more than 2 per channel, the status bar is left out). The edit-mode view is the same on every run; game screens change with time and are not compared.
A last Vulkan step plays a match with `--debug` and fails on any `[Vulkan]` validation message. Without the Vulkan SDK the validation layer is missing and the step shows `SKIP` (a skip does not fail the check).

## Graphics regression test

The full check draws a few fixed views with the MkRender scene editor (sibling repository `MkRender`, its `build/<os>` and `build/windows-vulkan` folders; the step shows `SKIP` when it is not built) and compares them with reference images in {engine}`engine/tests/golden`, so a shader change that breaks the picture fails the check before anyone looks.

- The views are listed in `engine/tests/golden/shots.txt`, one per line: name, scene (under `assets/`), camera position and yaw and pitch in degrees, and optionally a lighting model (`pbr`, `toon` or `unlit`; without it the project setting). Wind is drawn at screen time 0, so the pictures do not change between runs. `MkRender --project samples\sandbox --render-golden <shots.txt> <folder>` draws each one at 1600 x 900 for a few frames and saves `<name>.png`.
- Both the Direct3D 12 and the Vulkan MkRender builds are compared with the same images: at most 0.5 % of pixels may differ by more than 8 per channel. The limit allows small differences between GPUs and drivers.
- When an image differs, `build\check\golden\<name>-diff.png` (or `golden-vulkan`) shows the different pixels in red over a darkened reference.
- When you change the picture on purpose (a new shader feature, lighting), run `tools\check.ps1 -UpdateGolden`: it replaces the reference images with the Direct3D 12 ones, and the step shows `SKIP`. Look at the new images before committing them.
- When lighting models or post processing arrive, add views with them on and off.

## Performance baseline

- The `game` group runs `sandbox.exe --benchmark 10` (fixed seed, bots, vsync off) and compares average frame, 1 % worst frame, simulation per tick, GPU frame time and peak process/GPU memory with `engine/tests/perf/baseline.txt`.
- A value is flagged when it is more than the baseline's tolerance (20 %) over the baseline and also more than 0.5 ms (times) or 32 MB (memory) over it. The step then shows `WARN` with the values; it never fails the check, because other work on the PC easily slows a run down.
- The baseline belongs to one GPU (its `adapter` line). On a PC with another GPU the step shows `SKIP`, so CI machines and other developers' PCs do not compare against it.
- After a change that makes the engine faster or slower on purpose, run `tools\check.ps1 -UpdatePerf` on the measuring PC: it writes this run's numbers as the new baseline and shows `WARN: baseline updated`. Run it with nothing else busy, and commit the file. Each run's full report is `build\check\benchmark.txt`.

## Determinism test

```powershell
powershell -ExecutionPolicy Bypass -File tools\mp_test.ps1 -Clients 3 -Ticks 1800
```

This starts one host and N clients with bot input and checks that every peer produces the same state hash on the same tick.
Client i uses i physics threads, so it also checks that **the result does not depend on the thread count**.

```powershell
powershell -ExecutionPolicy Bypass -File tools\mp_test.ps1 -Clients 3 -Ticks 900 -ClientExe build\windows\ClangCL\bin\sandbox.exe
```

This connects clang-cl clients to an MSVC host to see that **the result does not depend on the compiler** (swap with `-Exe` for the other direction).
Normally a different executable is refused, so for this test the host accepts other builds with `--any-build`.

`-Lag <ms> -Jitter <ms> -Loss <%>` gives every peer a slow, uneven and lossy connection (`--net-lag`, `--net-jitter`, `--net-loss`), so the resend paths run as they would over the internet. The result must still be identical; only the speed changes (when the round trip is longer than the input delay, the match waits for inputs).

With `-Headless`, every peer runs without a window (`--headless`). It runs as fast as inputs allow: 900 ticks take about 5 seconds (about 30 seconds with windows).

Inside one process: `sandbox.exe --bot --exit-tick 900 --shadow --rewind-test --vsync 0` must print `SHADOW ok` and `REWIND ok`.

## Long sessions

`tools/soak_test.ps1` plays each sample for a long time without a window, alone and with several players, and looks for memory that keeps growing and for players whose state drifts apart:

```powershell
pwsh -NoProfile -File tools/soak_test.ps1                 # 10 minutes of play per match, in about a minute
pwsh -NoProfile -File tools/soak_test.ps1 -Minutes 240    # four hours of play per match
```

It needs the Headless build. `-Exe` runs your own game's `<name>_headless` instead. A process fails when its memory in the last quarter of the run is more than `-LimitKB` (512) above the second quarter.

## Build times

```powershell
powershell -ExecutionPolicy Bypass -File tools\build_times.ps1
```

This adds a line to one file at a time (a game `.cpp`, a game header, an engine module, a core header), times the Editor build, and puts the file back. Close the editor first and leave the PC alone while it runs. Use it before and after a change to headers or build settings.

- On Linux and macOS the build uses ccache when it is installed.
- On Windows, install [sccache](https://github.com/mozilla/sccache) and set `MEALKIT_SCCACHE=1` before the build tree is made. It helps with full rebuilds and branch switches, not with the build after one edited file. It is off by default because it has not been measured on Windows yet.
- The `Build times` workflow on GitHub (Actions > Build times > Run workflow) runs the same script on Windows with and without sccache.

## CI (GitHub Actions)

`.github/workflows/ci.yml` runs on every pull request and on `main`, unless only text changed (`*.md`, `docs/`). The result table appears in the summary of each Actions run. macOS runs apart in `macos.yml`, after the Linux job passes: a pull request doesn't wait for it, a release does.

| Build | Runner | What it builds |
|---|---|---|
| `checks` | ubuntu-24.04 | `check_strings`, `check_platform`, `check_modules` and `gen_notices -Check` |
| `windows-msvc` (reference) | windows-2022 | `build.bat` (Release) + `check_layout`; without link-time optimization in pull requests (`MEALKIT_LTO=0`) |
| `windows-clang-cl` | windows-2022 | `build.bat ClangCL` |
| `windows-msvc-editor` | windows-2022 | `build.bat Editor` (unit tests only) |
| `windows-export` | windows-2022 | `build.bat Export`, always with link-time optimization |
| `presets` | windows-2022 | `tools\build.ps1 -Config Presets`: `sandbox_solo`, `sandbox_noaudio` |
| `linux-x64-clang` | ubuntu-24.04 | headless: `sandbox_headless`, `coop_headless`, `mealkit_tests` |
| `macos-arm64-clang` | macos-15 (Apple Silicon) | headless: `sandbox_headless`, `coop_headless`, `mealkit_tests` |
| `linux-frontend` | ubuntu-24.04 | the X11 + Vulkan game exe, the Editor build, `mp_test` between Linux peers, `Export` |
| `macos-frontend` | macos-15 | the Cocoa + MoltenVK game exe, and a menu screenshot run |
| `compare` | ubuntu-24.04 | `tools/ci_compare.ps1` across the builds |

- **Before every push**, `pwsh -NoProfile -File tools/prepush.ps1` on Linux runs the static checks, the headless build and its tests in about three minutes (`-Repo <folder>` for a suite repository, `-Windows` also builds with clang-cl and runs the tests under Wine). `bash tools/prepush_setup.sh` installs what it needs.
- Every build except `presets` and `windows-export` runs `tools/ci_test.ps1`: unit tests (`detmath-bits`), a replay of the fixed input recordings `samples/*/replays/*.rec` with `--replay-inputs --hash-log` (`REPLAY ok`), and a headless `mp_test` (1+3, 900 ticks).
- The final `compare` job runs `tools/ci_compare.ps1`, which compares `detmath-bits` and the per-tick hash logs of every build with `windows-msvc` (the macOS builds with `linux-x64-clang`). When they differ, it shows the first tick that differs and fails.
- The `windows-export` and Linux front end jobs also build `Export` for both samples (the sample repos are fetched at the commits in `samples.lock`). `tools/size_report.ps1` prints the size per library and module in the run summary and the artifact (`size-report.txt`).
- To run the same locally: `powershell -ExecutionPolicy Bypass -File tools\ci_test.ps1 -Bin build\windows\Release\bin -Name windows-msvc`, then `tools\ci_compare.ps1 -Dir build\ci`.
  The Linux and macOS headless build is `./build.ps1 Headless -Target sandbox_headless, coop_headless, mealkit_tests` (the same build script as Windows).
- **When you change the simulation result on purpose** (physics, game rules, tuning, scenes, bot input), the recordings no longer match and CI and the "Committed replays" step of `check.ps1` fail.
  Run `build.bat`, then `powershell -ExecutionPolicy Bypass -File tools\record_replay.ps1` (4 headless players, seed 7, 900 ticks) to remake them, and commit them together. If it fails without such a change, it is a desync.
- `.rec` files are binary in `.gitattributes`, so line endings are never converted. The runners have no GPU, so screen captures and the shadow/rewind checks run only in the local `check.ps1`. Steam and EOS SDKs are absent, so the "none" backend is built.
