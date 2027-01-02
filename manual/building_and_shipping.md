# Building and shipping

```{note}
Windows and Linux are the supported platforms. macOS, browser, Android and iOS builds are **experimental**: they may have faults that Windows and Linux do not.
```

## Build configurations

| Command | Folder | What it is for |
|---|---|---|
| `build.bat Editor` | `build\windows\Editor` | The editor: engine `mealkit.dll` (dynamic CRT) + `MkEditor.exe`, and in a project only the game DLL `<game>_game.dll` |
| `build.bat` | `build\windows\Release` | The development game: one static `<game>.exe` (static CRT) with the debug UI, plus `<game>_headless.exe` |
| `build.bat Debug` | `build\windows\Debug` | Debugging, with the D3D12 debug layer |
| `build.bat Profile` | `build\windows\Profile` | Release with Tracy markers (see {doc}`performance`) |
| `build.bat Export` | `build\windows\Export` → `export\windows\<game>\` | The release folder, built without the debug UI |

Other configurations of the build script: `ClangCL`, `Vulkan`, `VulkanEditor`, `WebGPU`, `WebGPUEditor`, `EOS`, `VulkanExport`, `WebGPUExport`, `WebExport`, `WindowsExport` (cross-compiled on Linux), `Headless`, `AndroidExport`, `IosSimulator`, `IosExport` and `profile:<name>` ({ref}`build-profiles`); `build.ps1` lists them all in its header. On Linux every configuration builds the X11 front end with the Vulkan backend (`Export` writes to `export/linux/<game>/`), and the build folders are `build/<os>/<Config>`.

The Editor and Release builds use different CRTs and library kinds, so they live in separate folders.
The shipped exe stays a single static file and never links the editor. Dear ImGui is only in development builds and the editor (see {doc}`debug_ui`): the export builds the game again in its own folder with the debug UI turned off, so the first export takes longer.

### Built engine libraries

An engine installed by MkManager brings its libraries already built, so the Release, Export and (on Linux) Headless builds of a project compile only the game. The engine is compiled from source, which takes several minutes the first time, when its built libraries don't fit:

- The project leaves out an engine module, or its copy in `modules/` was edited or has another version than the engine's.
- The project uses Steam or Epic Online Services and their SDK is in the engine folder.
- The compiler is older than the one that built the engine, or, on Linux, not Clang.
- The build is for another configuration, such as Debug, Profile, the browser or Android.

The build output says which of these it was, in a line that starts with "Compiling the engine from source". The built libraries are not optimized together with the game's code. For the last bit of speed in a release, set `MEALKIT_PREBUILT=0` in the environment: the engine is then compiled from source and link-time optimization covers both.

(export)=
## Release build (export)

- In the editor: **Build > Build Active Profile** (`Ctrl+B`) builds the active build profile ({ref}`build-profiles`), or `Export` into `export/<os>/<game>` when the project has no profiles. **Build > Build and Run** (`Ctrl+F5`) also starts the result. It builds in the background while the editor stays open and shows the log (**Window > Build Output**). Unsaved scenes are saved first.
- From the command line: `build.bat Export` in the project folder.
- Result: `export\windows\<game>\` (or `export\windows\<game>-<version>\` when `exportVersionFolder` is on in `mealkit.project`) with `<game>.exe`, `<game>.pak`, `build.txt`, `steam_api64.dll` and `THIRD_PARTY_NOTICES.txt` (plus `steam_appid.txt` when the app ID is 480). Distribute the whole folder.
- `THIRD_PARTY_NOTICES.txt` names the libraries and fonts in the game, and the author and license that each VRM avatar in it says of itself. Read it before you share the game: it repeats what the file says and does not check that you may use the avatar that way.
- `build.txt` records the engine version, the project's git commit (with `+` when files were modified) and the content hash of the pack. `<game>.exe --help` prints it, and bug reports include it.

## Exporting from MkManager

A project's **More > Build & Export...** in MkManager ({doc}`manager`) runs the same configurations as the build script: this system, a web browser, Android, and on Linux also Windows. It checks first whether the tools for a target are there. The result is in the project's `export` folder.

(windows-export-on-linux)=
## Windows export on Linux

`pwsh build.ps1 -Config WindowsExport` in the project folder compiles the Windows game on Linux. It needs two things:

- LLVM with `clang-cl`, `lld-link`, `llvm-rc` and `llvm-lib` (your distribution's clang, lld and llvm packages).
- Microsoft's C++ libraries and the Windows SDK, unpacked by [xwin](https://github.com/Jake-Shadle/xwin): `xwin --accept-license splat --output ~/.local/share/MealKit/tools/xwin/sdk`. Read Microsoft's license first. For another folder, set `MEALKIT_XWIN` to it.

## Android export

Android builds are made on Linux with the Android NDK; the game runs as a full-screen landscape app on phones with Vulkan 1.1 (arm64).

- Tools: the NDK, Android SDK build-tools and a platform, and a JDK. Put them in `~/.local/share/MealKit/tools/android-sdk` and `~/.local/share/MealKit/tools/jdk`, or set `ANDROID_HOME` (or `ANDROID_NDK_HOME`) and `JAVA_HOME`. On Linux, MkManager installs them there for you: **Build & Export... > Android**.
- From the command line: `pwsh build.ps1 -Config AndroidExport` in the project folder. The Linux Release build cooks the pack first.
- Result: `export/android/<game>.apk`, signed with a debug key made on the first export. Install it with `adb install -r export/android/<game>.apk`.
- Touch works like a mouse: tapping clicks, dragging one finger moves the mouse, a second finger is the right button. The back button is Esc. On-screen controls for playing are a screen of your game ({doc}`input`).

(ios)=
## iPhone and iPad

iOS builds are made on a Mac with Apple silicon. The game runs full screen in landscape, on iOS 16.3 or newer, and draws with Vulkan through MoltenVK, which the build downloads and packs into the app. In the iOS Simulator it draws with WebGPU instead, as in a browser, because the Simulator can't do what the engine needs from Vulkan: some effects are missing there. Trying a game in the Simulator needs neither an iPhone nor an Apple account. The engine has not been tried on a real iPhone or iPad yet.

Install once:

- Xcode from the App Store. Start it once and add an iOS Simulator under **Xcode > Settings > Components**.
- The [Vulkan SDK](https://vulkan.lunarg.com/) for macOS.
- CMake, Ninja and PowerShell, with [Homebrew](https://brew.sh): `brew install cmake ninja powershell`.

### Run a game in the Simulator

In the engine folder:

```sh
pwsh tools/ios_simulator.ps1 -Project ~/MyGame
```

It builds the game, starts a simulated iPhone, installs the game there and shows its log. Without `-Project` it runs the sandbox sample. `-Device iPad` picks another simulated device, and `-NoBuild` starts the last build again. The first time takes longest, because the game is also built for the Mac to pack its assets, and a shader converter is built once.

The mouse is a finger: click to tap, hold and move to drag, and hold `Option` for two fingers. The Simulator runs on the Mac's processor and graphics, so its speed says nothing about a phone.

### Put a game on your device

- Get a signing identity and a provisioning profile for the app's ID from your Apple account. A free account is enough for your own devices; such an app stops starting after 7 days. TestFlight and the App Store need the paid Apple Developer Program.
- Set `MEALKIT_IOS_IDENTITY` (a name that `security find-identity -v -p codesigning` lists), `MEALKIT_IOS_PROFILE` (the `.mobileprovision` file) and `MEALKIT_IOS_BUNDLE_ID` (the app's ID).
- Run `pwsh build.ps1 -Config IosExport` in the project folder. The result is `export/ios/<game>.app`. Without the signing values it is built too, but a device doesn't take it.
- Install it from Xcode's **Window > Devices and Simulators**.

### For TestFlight and the App Store

These need the paid Apple Developer Program. None of this has been tried with a real account yet.

- Use an **Apple Distribution** identity and an App Store profile in the two values above. The build then also makes `export/ios/<game>.ipa`, the file that the store takes. Upload it with Apple's Transporter app.
- Give the project an icon of at least 1024 × 1024 pixels without transparency. Every size is made from it.
- The app says that it tracks nobody and collects nothing. If your game collects something, for example through an online service or an ads library, copy the engine's `cmake/ios/PrivacyInfo.xcprivacy` to `ios/PrivacyInfo.xcprivacy` in your project and list it there.
- The store asks whether the app uses encryption. Matches over the internet are encrypted, so answer for your game yourself.

### What is different on iOS

- The first finger moves the mouse and clicks, and a second finger is the right button. On-screen controls for playing are a screen of your game ({doc}`input`). Gamepads and Bluetooth keyboards work as on a Mac.
- Model, material and sprite textures are packed as ASTC, which takes a quarter of the memory of an unpacked texture on a phone. Android exports do the same. The first export for a phone takes longer, because the textures are made once more; later ones take them from the cache.
- Screens keep clear of the notch and the home bar. Game code reads those edges with `input.safeArea()`.
- iOS stops a game that is in the background, and so does Android. In a match the others wait a few seconds for that player and then play on ({ref}`leaving-the-app`).

(build-profiles)=
## Build profiles

A build profile is a small text file, `profiles/<id>.profile` in the project folder, that names a build configuration and, for an export, the folder it goes to. Commit the files so the whole team builds the same way.

```
@format profile 1
label Windows Vulkan
config VulkanExport
output export/windows-vulkan
```

- `config` is any configuration of the build script: `Export` (DirectX 12 on Windows), `VulkanExport` (the same with the Vulkan backend; on Linux it is the same as `Export`), `WebGPUExport`, `WebExport` (browser build, made on Linux with Emscripten), `Release`, `Debug`, `Profile`, `Vulkan` and so on.
- `platform` (optional) is `windows` or `linux`: the profile is built only on that OS.
- `output` is only for `Export`, `VulkanExport`, `WebGPUExport` and `WebExport`: a folder relative to the project (or an absolute one). Leave it out to use `export\windows\<game>`. With a project on its own, a profile's `output` replaces the folder that `exportVersionFolder` would pick.
- In the editor, **Build > Build Profiles...** opens the Build Profiles window: the profile list (double-click to make one the active profile), new, duplicate and delete buttons, and the selected profile's name, platform, configuration and output folder. If the project has no profiles yet, **Add Default Profiles** writes Windows DX12, Windows Vulkan, Linux Vulkan, Linux WebGPU, Web and Debug; edit the files to change them. **Open Release Folder** opens the selected export profile's output.
- From the command line: `build.bat profile:windows-vulkan` (Linux: `pwsh build.ps1 profile:linux-vulkan`).

(pack-files)=
## Pack files

The release folder has no `assets` folder. The export first builds the development game (`build.bat`), then runs it with `--cook`, which converts the assets the game uses into engine formats and puts them into one pack file, `<game>.pak`:

- Models become ready-to-draw meshes with their LODs and compressed textures, cutscene cameras become baked keys, and sky HDRIs become the baked sky. The shipped game doesn't read glTF or compress textures, so it starts faster and the exe is smaller.
- Everything else (scenes, tables, UI, sounds, fonts) goes in as it is, compressed.

**What goes in**: only what the game reaches. The cook starts from the start scene, the scenes listed in **Other scenes to ship** (`scenes` in `mealkit.project`) and the data the engine always reads (tables, tuning, input bindings, sound events, feedback, effects, UI screens, strings, fonts). From there it follows paths: a scene brings in its models, prefabs, terrain and sky, `sounds.events` its clips, a `.ui` screen its images, and so on. Assets nothing references are left out, so unused files in `assets/` don't ship.

An asset that only your code names (for example a default value of a tuning field) can't be followed. List it, or a whole folder, in **Always put in the pack** (`packInclude`) in **Project > Settings**. The cook warns about string literals in your code that name an asset it didn't pack:

```text
Cook: .../view/ViewTuning.h names assets/models/characters/rig_figure.glb, which nothing else references - not packed (add it to packInclude in Project Settings)
```

If your game reads its own data from a folder outside `assets/`, list that folder in **Project folders outside assets to pack as they are** (`packFolders`). Every file in it goes into the pack, and assets its text files name by path are included too. Read those files with the engine's file functions (`mealkit/platform/Paths.h`: `findAsset`, `readTextFile`, `listFiles`, `listDirectories`); `std::filesystem` doesn't see inside a pack. The folder must be inside the project and can't be `assets`, `build` or `export`.

To check the cooked game without exporting, cook and play it from a development build:

```bat
build\windows\Release\bin\<game>.exe --cook build\cook\<game>.pak
build\windows\Release\bin\<game>.exe --pack build\cook\<game>.pak
```

With a pack, the game sees only what's in it, so a missing asset shows up here the same way it would for players. The editor always uses the files in `assets/`.

There is no size limit for the executable; an export prints its size.

To see what takes the space, run `tools\size_report.ps1` of the engine after an export (`-Project <project folder>` for your game). It reads the linker map the export writes beside the executable and lists the size of each library and module (Windows and Linux).
