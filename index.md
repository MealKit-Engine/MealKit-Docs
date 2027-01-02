# MealKit Engine documentation

MealKit Engine is a lightweight **3D multiplayer game engine** with a light default that runs fast even on integrated graphics, and heavier features you turn on per project.
It runs on Windows (DirectX 12 or Vulkan) and Linux (Vulkan or WebGPU).
macOS, browser, Android and iOS support is **experimental**: it may have faults that Windows and Linux do not. Consoles are planned.

This documentation is written in English and translated into Korean. Rules that change together with engine code
(the coding model, the determinism rules, the external library table) live in the engine repository, and these pages link to them.

The documentation has two parts:

- **Game developer guide**: making a game with MealKit. Start with {doc}`getting_started/index`, then look up topics in the {doc}`manual/index`.
- **Engine developer guide**: working on the engine and the editor themselves. Start with {doc}`engine_dev/index`, then read {doc}`engine_dev/internals/index` folder by folder.

```{toctree}
:maxdepth: 2
:caption: About

about/introduction
about/requirements
about/license
```

```{toctree}
:maxdepth: 2
:caption: Game developer guide

getting_started/index
manual/index
cookbook/index
reference/index
```

```{toctree}
:maxdepth: 2
:caption: Engine developer guide

engine_dev/index
engine_dev/internals/index
```
