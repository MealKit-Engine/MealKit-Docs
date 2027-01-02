# Installing MealKit Engine

MealKit comes ready-made for Windows x64 and Linux x64. You don't need to build the engine to make a game; {doc}`building_the_engine` is for working on the engine itself.

1. Get MkManager from the [download page](https://mealkit-engine.github.io/download/) and unzip it. The same files are on the [releases page](https://github.com/MealKit-Engine/MealKit-Releases/releases).
2. On Windows, run `MkManager.exe`. On Linux, install PowerShell 7 (`pwsh`) first, then run `./MkManager` from a terminal. It adds itself to the application menu.
3. In **Settings**, install an engine. It comes with the editor.
4. In the **Tools** tab, install the tools you want: MkRender for scenes, MkUI for screens, MkAudio for sound, MkFx for effects and MkQA for tests.
5. In the **Projects** tab, choose **New Project** and go on with {doc}`first_project`.

Game code is C++, so building your game needs a compiler. MkManager checks for one and can install it, on Windows and on Linux. The Linux builds are made on Ubuntu 24.04 and need its C library (glibc 2.39) or a newer one, and a graphics driver with Vulkan 1.1.

New versions show up in MkManager. **Settings > Get preview versions** also offers versions that are still being tried out.
