# Requirements

## Running

- Windows 10 1803 or later, or Linux (X11 and Vulkan; the editor and game both run there).
- Experimental: games on Android (Vulkan, arm64), in a WebGPU browser, on iOS and on macOS. These may have faults that Windows and Linux do not.
- **A GPU with Direct3D 12 Shader Model 6.6 and resource binding tier 3** (or, on the Vulkan backend, Vulkan 1.1 with descriptor indexing) (Intel 11th generation (Xe) integrated graphics and newer have it). This is what the renderer's bindless design needs, not a performance target: there is no minimum spec beyond it. The game checks this at startup and, if the GPU falls short, exits with the reason and the driver version. Bindless resources (Shader Model 6.6) are used from the texture work onward.
- On x64, a CPU with SSE4.2.

How fast a game must run is the game developer's choice: the default settings stay light, and heavier features are turned on per project (reasons in the {engine}`decision log <docs/DECISIONS.md>`, 2026-11-25). `sandbox.exe --system-info` prints the CPU and GPU features and exits with code 2 when the GPU or CPU lacks a requirement above.

## Building

- Visual Studio 2022 or Build Tools 2022 with the "Desktop development with C++" workload (includes CMake).
- Python 3, only to regenerate the sample models.
- For the `ClangCL` comparison build: the Visual Studio component "C++ Clang tools for Windows".
- An internet connection for the first build, which downloads the DXC shader compiler (about 32 MB) once.
- On Linux: a C++20 clang, CMake 3.25 or later, Ninja and PowerShell 7 (`pwsh`), because the build script `tools/build.ps1` runs there too (`pwsh -NoProfile -File build.ps1 Editor`). Android export needs the NDK, and the browser export needs Emscripten, both on Linux ({doc}`../manual/building_and_shipping`).
- For the `Vulkan` and `VulkanEditor` builds (and every Linux build): a GPU driver with Vulkan 1.1 and descriptor indexing. The Vulkan SDK is only needed for the validation layer (`--debug`).
