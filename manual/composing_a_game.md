# Composing a game from modules

This page is for designers who make a game without writing C++. A C++ developer builds the game code once (the modules and the rules only your game has), and you put them together with data: which parts each kind of object has, in what order they run, and what happens when one of them reports something.

You never touch determinism rules. Everything on this page is data the engine checks and hashes, so every player in a match runs the same thing.

## The parts

A **system** is one part: `health`, `cooldown`, `effects`, `matchflow`. Each one lists:

- **Numbers** you can change (maximum health, how long a cooldown lasts), in the [Tuning] window or on its line in `assets/game.compose`.
- **Events** it reports (`health.died`, `cooldown.ready`) and **actions** it can be told to do (`health.damage`, `effects.apply`).
- What it can **attach to**: most systems attach to any kind of object, a few to certain kinds.

There are three sorts of system:

| Sort | What it is | Written under |
|---|---|---|
| Object system | One part per object (health of each pawn) | `kind Pawn` |
| Match system | One part for the whole match (`matchflow`: phases, rounds, winners) | `kind Match` |
| View system | Only settings for the screen and the camera (`screens`, `camrig`), nothing the simulation reads | `kind Match` |

`Match` is a kind the engine always has: it is the match itself. Your game's own kinds (`Pawn`, `Crate`) come from the game code.

## Putting parts on a kind

In MkRender, open the **Composition** window: pick a kind, **add** a system, set its numbers. The file `assets/game.compose` is written at once. Or add a ready-made set with a kit: press its button under **Kits** on the editor's **Data > Composition** page, or run

```bash
pwsh tools/kit.ps1 list
pwsh tools/kit.ps1 add combat -Project <folder> -Kind Pawn
pwsh tools/kit.ps1 add match -Project <folder>
```

**combat** adds status effects and health to a kind; **match** adds the match flow, the screens and the camera controls to `Match`. Running a kit again changes nothing that is already there. The C++ developer has to run the composition for a new kind in the game code once; after that you only edit data.

In a project from the arena template the characters already have the combat kit: a push hurts and slows whoever it hits, and the name tag shows a health bar. Take `health` off `Pawn` (and out of the order, with the flow rows that use it) and the bar disappears and nobody can be hurt; change `effect[0].percent` under `effects` and a push slows more or less. None of this needs a rebuild.

## The order and the flow table

The editor's **Data > Composition** page shows the order the systems run in each tick. Drag a system up or down; a system that needs another one first (health after effects) warns you when the order is wrong.

Parts talk to each other through `assets/tables/flow.table`. One row is one event and one action:

```
row pawn_death
when health.died
run health.respawn
amount 3
```

Rows have no branches and no loops: if a row is not enough, ask the developer for a new system instead of a longer row.

## When something is wrong

The editor checks the composition when you save and does not start **Play** while it is wrong. The messages are in the **Console** (**Window > Console**), and each says what to change:

| Message | What to do |
|---|---|
| `no system 'x' with a component in this build` | The module is not installed, or the game code was not rebuilt after you got it. Add the module in **Window > Modules**, or ask the developer for a new game library. |
| `'x' is a match system: put it under 'kind Match'` | Move the `use` line under `kind Match`. |
| `'x' is a view system: put it under 'kind Match'` | The same. |
| `'a' must be before 'b' in the order` | Drag `a` above `b` on the Composition page. |
| `'x' is used but missing from the order` | Add it to the order (the Composition page has an **Add to the order** button). View systems are not in the order. |
| `'x' is in the order but no kind uses it` | Press **Remove from the order**, or put the system on a kind. |
| `the game has no object kind 'x'` | The kind does not exist in the game code: check the spelling or ask the developer. |

## Try it

1. Set `rounds 3` and `roundLength` for a round time under `matchflow` (projects from the arena template have it; in others add the `match` kit first).
2. Press **Play**: the match waits, counts down, plays three rounds and shows the results.
3. Change a number, save and press **Play** again. Settings are read when a match starts, so no rebuild is needed.
