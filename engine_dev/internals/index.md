# Internals

How each engine folder works inside, one page per folder. The groups are a reading order only. What a module may include is declared by `requires` in its `module.txt` (see {engine}`docs/ENGINE_MODULES.md` and "Dependencies between engine folders" in {engine}`docs/CODING_MODEL.md`). `rhi` is described on the `render` page; `camera`, `script`, `session` and `voice` have no page of their own yet.

## Foundation

```{toctree}
:maxdepth: 2

core
platform
```

## Simulation

```{toctree}
:maxdepth: 2

net
physics
sim
data
```

## Tool connection

```{toctree}
:maxdepth: 2

live
```

## Screen

```{toctree}
:maxdepth: 2

loc
scene
render
asset
online
debug
input
audio
ui
feedback
settings
```

## Game boundary

```{toctree}
:maxdepth: 2

game
editor
```
