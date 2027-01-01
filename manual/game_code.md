# Game code

This page shows how a game's code is put together, using the example game (`samples/sandbox` in the engine repository, `source/` in a project made from it).
The folders are described in {doc}`projects` ("Game code folders"), and the rules that keep multiplayer in sync in {doc}`multiplayer` ("Determinism rules").

## The three folders

| Folder | Runs | Reads | Writes |
|---|---|---|---|
| `sim/` | Once per confirmed tick, the same on every PC | Tick inputs, tuning, tables, the scene at match start | `WorldState`, the physics world, tick events |
| `view/` | Every frame, only on this PC | `WorldState` (two ticks, interpolated), tick events, view tuning, input actions | Camera, draw list, effects, the local input it sends |
| `app/` | Every frame | Everything | Connects the two: starts the match, runs ticks, hands events to the view |

The direction never reverses: `sim/` does not include `view/` or `app/` headers, never reads the camera, the frame time or the settings, and the view never changes the state.
When the view must change the simulation (a cheat button, a vote), it sends a **command** ({doc}`multiplayer`, "Commands").

## World and its state

The simulation is one `World` (`sim/World.h`). It holds the data fixed at match start (tuning, tables, spawn points, areas read from the scene), the **state** that changes every tick, the physics world and this tick's events.

```cpp
MEALKIT_STRUCT(WorldState) {
    MEALKIT_FIELD(u32, tick, 0, "Tick");
    MEALKIT_FIELD(matchflow::MatchFlow, flow, {}, "Match flow"); // matchflow module
    MEALKIT_ARRAY(PlayerSlot, mealkit::session::kMaxPlayers, slots, "Player slots");
    MEALKIT_FIELD(mealkit::sim::Pool<Pawn>, pawns, {}, "Pawns");
    MEALKIT_FIELD(mealkit::Pcg32, aiRng, {}, "AI random numbers");
    MEALKIT_FIELD(mealkit::systems::ComponentStore, parts, {}, "Module components"); // game.compose systems
    // ...
};
```

Everything that lives from one tick to the next is a `MEALKIT_FIELD` inside `WorldState`. The declarations are used three ways:

- **Hash**: `World::hash()` hashes every declared field (`reflect::hashStruct`) plus the physics state. Peers compare it to detect a desync.
- **Snapshot**: rewind, the shadow simulation and the editor's pause and step copy the declared fields.
- **Simulation State**: the editor shows the declared fields, with the label text, while playing.

A member that is not declared is missing from all three, so a desync caused by it cannot be seen. Values fixed for the whole match (tuning, tables, areas) stay as plain members of `World`.
State must be plain data: no pointers and no strings. Objects refer to each other with `Id<T>` (see below).

## One tick: World::step

`World::step(inputs)` calls the system functions **in a fixed order**. There is no per-object `Update`: every system is a free function that takes only `World&` (declared in `sim/Systems.h`), and when one system needs another it calls it directly.

```cpp
void World::step(const mealkit::session::TickInputs& tickInputs) {
    // copy this tick's 8-byte inputs into world.inputs, clear last tick's events
    applyCommands(*this, tickInputs); // commands first
    updateMatch(*this);               // countdown → playing → finished (matchflow module)
    respawnPawns(*this);
    updateEffects(*this);
    controlPawns(*this);              // inputs and AI → velocity, jump, push
    usePads(*this);
    physics.step(tickDt, 2);
    removeFallenPawns(*this);
    recoverFallenProps(*this);
    sensePawns(*this);                // physics result → state
    senseProps(*this);
    systems.step(state.parts, state.tick); // module systems, in the order of assets/game.compose
    state.pawns.endTick([this](Pawn& p) { mealkit::sim::destroyMover(physics, p.mover); });
    // ... the other pools' endTick, then ++state.tick
}
```

A new rule is usually a new system function in a new or existing `sim/` file, plus one line in `step()` at the place it belongs. `mealkit_add_game()` collects the files by pattern, so no CMake change is needed.

`World::reset()` starts a match: it reads the scene (static colliders, spawn points, the game's scene objects), sets the capacity of every pool, creates the controllers and pawns, and scatters the boxes. Bodies are always created in the same order (scene → pawns → boxes).

## Objects that come and go: Pool

Objects created and destroyed during a match (characters, projectiles, boxes) live in a `sim::Pool<T>` (`mealkit/sim/Pool.h`).

```cpp
state.pawns.init(controllers * 2);        // at match start: the capacity, never grows later
Id<Pawn> id = state.pawns.create(pawn);   // usable with get() at once
if (Pawn* p = state.pawns.get(id)) { ... } // nullptr once destroyed, even if the slot is reused
state.pawns.destroy(id);                  // only marks it
for (auto [id, pawn] : state.pawns) { ... } // slot order
state.pawns.endTick([&](Pawn& p) { mealkit::sim::destroyMover(physics, p.mover); }); // last thing in step()
```

- Creating and destroying while iterating is safe: an object created this tick is not iterated until the next tick, and destroyed objects are removed by `endTick()` in slot order.
- An `Id<T>` carries a generation number, so an id kept after its object was destroyed returns `nullptr` instead of another object.
- When a pool is full, `create()` returns an invalid id on every peer alike (and asserts in development builds). Raise the capacity in `World::reset()`.

## "N ticks later": TickTimer

Cooldowns, respawn delays and countdowns are a `sim::TickTimer`: it stores the tick at which it becomes ready, not a decreasing float.

```cpp
MEALKIT_FIELD(TickTimer, pushReady, {}, "Next push");      // in a state struct
if (p.pushReady.ready(tick)) {
    p.pushReady.start(tick, world.tuning.pushCooldown);  // Ticks value from the tuning file (seconds there)
}
u32 left = flow.phaseEnd.remaining(tick);                // for a countdown display
```

## Match flow

Rounds, timers, teams and win conditions come from the `matchflow` module's `matchflow::MatchFlow` (`matchflow/sim/MatchFlow.h`), which the example game uses. A game without rounds (a card battle, a sandbox) leaves the module out and keeps its own phase, or none. The flow goes waiting → countdown → playing → round end → (countdown for the next round) → results. The rules are settings under `kind Match` in `assets/game.compose` ({doc}`composing_a_game`): `minPlayers`, `countdown`, `roundLength`, `roundEndDelay`, `rounds` (best of N), `scoreLimit`, `elimination` (with the tuning value `lives`) and `teamCount` (side = slot number % teams; 0 is free for all). A round ends when a side reaches the score limit, when at most one side has players left (with lives), or when time runs out (highest score wins, a tie is a draw).

Once per tick `sim/Match.cpp` writes each player's round score and whether they are still in into the module's part and steps it. When the phase changed, the game calls its own functions for it (`onRoundStart` resets scores and lives and puts everyone back at the spawn points). The scoreboard (`score`, `lives`, `falls`) lives in `PlayerSlot`. The screens only read `matchFlow(state)`: `phase`, `round`, `roundWinner` and `matchWinner`.

Durations come from `Ticks` fields in the tuning, scene objects or tables ({doc}`assets`, "Time values"), so the code has no seconds or tick numbers in it.

## Players, controllers and pawns

The example splits a player from the body they move, so that respawning, spectating and AI need no special cases:

| Type | What it is | Lifetime |
|---|---|---|
| `PlayerSlot` | A person who joined (score, chosen body, team) | The whole match, `state.slots[player]` |
| `Controller` | Who drives a pawn: a player slot or an AI | The whole match, a pool |
| `Pawn` | The body in the world (movement mode, position, timers) | From spawn until it falls, a pool |

Change who drives what only with `possess(world, controller, pawn)` and `unpossess(world, controller)` (`sim/Pawns.cpp`), which keep both sides' ids in agreement.
A controller without a pawn is waiting to respawn. Read-only helpers for the view are `playerPawn(state, slot)` and `pawnPlayer(state, pawn)`.

## Physics

`world.physics` is a `physics::PhysicsWorld`. Game code never includes Jolt headers.

- Create bodies with `createBox`, `createCapsule` or `createConvexHull` and a `BodyDesc` (motion, mass, friction, locked rotation). Keep the returned `BodyId` in the state and destroy it in the pool's `endTick` callback (a pawn's mover has `destroyMover`).
- Move bodies by setting velocities (`setLinearVelocity`), not positions, and read the result back after `physics.step()` (`position`, `linearVelocity`, `castRay`). The example copies positions into `WorldState` in `sensePawns`, so the view never reads the physics world.
- `setContactEvents(minSpeed, maxPerTick)` makes `physics.contacts()` list strong impacts each tick, strongest first and independent of the thread count. The example turns them into `Impact` events for sounds.
- The result does not depend on the number of physics threads, and `World::hash()` includes the physics state (`physics.hashState`).

## Character movement modes

Pawns don't move their physics bodies themselves: each one has a `mealkit::sim::Mover` (`mealkit/sim/Movement.h`), and the body kind picks how it moves.

| Mode | How it moves | Good for |
|---|---|---|
| `Kinematic` | A swept capsule (Jolt CharacterVirtual): walks up steps, stops at steep slopes, sticks to the floor, rides moving platforms | Precise platforming and shooters |
| `Capsule` | A rigid capsule with locked rotation, steered by velocity | Shoving party games (the example's default) |
| `Floating` | A rigid capsule held above the ground by a spring | Physics interaction with smooth movement over bumps |
| `Ragdoll` | An active ragdoll: a hovering pelvis steers, motors swing the limbs in a walk, and `knockRagdoll` makes it go limp and get back up | Slapstick physics games |

- The mode is the `movement` column of `assets/tables/bodies.table` (in the example: `normal` Capsule, `light` Kinematic, `heavy` Floating, `ragdoll` Ragdoll), so players pick it with their body in the lobby.
- The numbers are `move.*` in the tuning: speed, accelerations, jump, and per mode the slope limit, step height and floor snap (Kinematic) or hover gap, spring and damping (Floating), or motor torque, stiffness, balance and stride (`ragdoll*`, Ragdoll).
- In the example, pushing knocks nearby ragdoll pawns down for `knockdown` seconds. The ragdoll's part positions are in `mover.ragdoll` for drawing.
- Each tick, `controlPawns` turns input or AI into a `MoveIntent` (direction and jump) and calls `move()`; after the physics step `sensePawns` calls `senseMover()` to read position, velocity and `mover.grounded`. Use `moverVelocity`/`setMoverVelocity` to launch a pawn (jump pads) in any mode.
- All modes are hashed, snapshotted and sent to late joiners, so switching modes needs no multiplayer work.

### Movement that comes from an animation

A lunge, a dodge or a climb looks right when the character moves exactly as far as its clip does. A row of `assets/tables/motion.table` turns a clip into a movement the simulation can play:

```text
@format table 1

row chaser.lunge
model models/characters/rig_figure.glb
clip lunge
joint hips
```

`joint` is the bone whose travel moves the character. `speed` and `scale` change how fast and how far, and `vertical true` moves it up and down too, instead of gravity. When a match starts, the engine turns every row into whole millimeters per tick, so all players get the same numbers.

1. Declare the table in `sim/Tables.h`: `MEALKIT_TABLE(RootMotionRow, "tables/motion.table", 0);` with `using mealkit::asset::RootMotionRow;`.
2. Keep an `asset::RootMotions motions` in the `World` and call `motions.load(models)` in `World::reset`.
3. Keep the tick of the movement and its direction in the pawn (they are state), and give each tick's velocity to the mover:

```cpp
const mealkit::asset::RootMotion* motion = world.motions.find("chaser.lunge");
if (motion && pawn.lunging) {
    intent.driven = true;
    intent.drive = motion->velocity(pawn.lungeTick, pawn.lungeDirection);
    if (++pawn.lungeTick >= motion->ticks()) pawn.lunging = false;
}
```

`driven` replaces the steering of `wish` for that tick. Walls, steps and slopes still work, so a lunge into a wall stops there. In the `.anim` state that shows the clip, write `rootMotion hips sim`: the travel is taken out of the picture, because the simulation already moves the character ({doc}`assets`). The co-op sample's chasers lunge this way (`samples/coop/sim/Pawns.cpp`).

## Finding a way: AI paths

An AI character needs to know where it can walk. There are two kinds of map, and both give the same paths on every PC:

| Map | Made | Good for |
|---|---|---|
| **Navigation mesh** (`sim::NavMesh`) | Baked in the editor into `assets/navmesh/<scene>.navmesh`, read when the match starts | Hills, large scenes, several floors |
| **Grid** (`sim::NavGrid`) | Made by `sim::bakeNavGrid` every time a match starts, with nothing to bake or store | Small flat arenas, scenes you change often |

To use a navigation mesh:

1. Open the scene in the editor and choose **Scene > Bake Navigation Mesh**. The editor starts a match in the background, takes the scene's static collision from it and writes the file. The first time, it builds the game's test program first, which takes a few minutes. The figures button in the viewport toolbar shows the result: yellow lines are the edges of the walkable floor. MkRender bakes too, without building the game ({doc}`scene_editor`).
2. Load it in `World::reset`, after the scene's static bodies are made: `asset::loadSceneNavMesh(scene, physics, navMesh)` returns false when the scene has no file, and the game can fall back to a grid.
3. Ask for a path with `sim::findNavPath(navMesh, search, fromFeet, toFeet, points, maxPoints, count)`. The `ai` module's `ai::follow` accepts both kinds of map.

Bake again after you change the scene's solid objects or terrain, and after you rename the scene file. A development build compares the file with the scene when a match starts and warns in the console when they differ. The file is part of the game's content, so players need the same one, and it ships with the scene.

The size of your characters and other settings are `navmesh.*` in the project settings: **agentRadius** is how far paths stay from walls, **agentHeight** the headroom, **stepHeight** the highest step and **maxSlope** the steepest floor. **maxHeightError** is how closely the mesh follows hills.

## Things that break

A model that was cut into pieces ({doc}`blender`) stands in the scene as one body. When it has been hit enough, it is swapped for one rigid body per piece (`mealkit/sim/Fracture.h`). The pieces are part of the game's state: all players see them in the same place and can stand on them and push them.

In the example, set an object's kind to **Breakable** and give it such a model; `assets/scenes/break.scene` has walls and crates to try. To add them to your own game:

1. Put a `Pool<sim::Breakable>` and a `Pool<sim::BreakPiece>` in `WorldState`, and a `sim::BreakTuning` in your tuning.
2. When a match starts, make a `BreakShape` for each model with `asset::breakShape(model)`, and call `createBreakable` for each object, in scene order.
3. After `physics.step()`, call `hitBreakables` (impacts), `stepBreakables` (breaks what has had enough, and ends old pieces) and `senseBreakables` (positions). For your own hits, such as a sword or an explosion, call `damageBreakable`.
4. Draw the model while the thing is whole, and `model.pieces[i].mesh` for each piece afterwards. `pieceScale` lets a piece shrink away at the end of its time.

`BreakTuning` sets how much a thing takes (**strength**, the speeds of the impacts added up), which hits are too soft to count (**softest**), how the pieces fly (**burst**, **spin**), how long they stay (**life**, 8 seconds) and how many there can be at a time (**maxPieces**, 192; the oldest go first). `mendBreakable` makes a thing whole again, for example in a new round.

Navigation grids and meshes keep the unbroken thing as an obstacle.

## Water

`water` objects in the scene are boxes with a flat surface on top (`mealkit/sim/Water.h`). The visible waves don't move the surface in the simulation.

- Read them once when a match starts: `readWaterVolumes(scene)`. They come from the scene, so they aren't state.
- Before `physics.step()`, call `applyWater(physics, waters, body, dt)` for each dynamic body, always in the same order (pool slot order). `liftScale` makes one kind float higher or sink.
- For characters, pass `waterDepth(waters, feet)` to `move()`. Wading slows every movement mode; `Kinematic` and `Ragdoll` characters swim. On the surface, a jump takes a `Kinematic` one out of the water.
- A box's `flow` is its current. `applyWater` drags bodies with it; pass `waterFlow(waters, feet)` to `move()` (after the `SwimTuning` argument) so characters drift too.
- **Diving**: set `MoveIntent::dive` to 1 while the player holds the button for down, and to -1 for up. Without either a swimmer rises by themselves. `underwater(mover, depth)` tells how far the head is below the surface; for a breath meter, run a `TickTimer` on it.
- A `Ragdoll` character that was knocked down floats when you call `floatRagdoll(physics, waters, mover, dt)` after `move()`.
- To tune it, add a `SwimTuning` field to your tuning and pass it to `move()`.

What you see and hear is view code. Fill `FrameParams::ripples` with the points where something recently touched a surface (at most 32, each with its age and strength), and the water draws rings there. The example's `view/Water.cpp` does this, plays the `Splash` row of the {doc}`feedback file <sound>` when a character or box falls in, and turns on water fog while the camera is below a surface (colors and strength in `view.tuning`, `water`).

The surface itself is drawn by the engine when the object's **Draw the water surface** is on ({doc}`scene_editor`), with its current, caustics, wet shore and mirroring. The next lines are for a game that draws its own.

The rest of the look is opt-in. `FrameParams::waterAreas` (each volume's box, flow, caustics and wet band) makes the surface travel with the current, puts moving light on what is under it and makes a band at the waterline look wet. `FrameParams::planarReflection` with `reflectionHeight` draws the scene a second time, mirrored, so the surface at that height reflects it; this costs one more scene pass and only runs at quality High. For sound, the example switches the `underwater` snapshot and loops an ambience while the camera is under (`sounds.events`).

The example's `assets/scenes/water.scene` is a pool with floating boxes, and `current.scene` the same pool with a circling current.

## From the simulation to the screen: tick events

The simulation tells the view what happened (a jump, a fall, a hit) through `world.events`, a `sim::TickEvents<GameEvent, N>`:

```cpp
world.events.push(makeEvent(EventKind::Jump, player, p.position, 0.0f)); // in sim/
```

`sim/` only writes events and never reads them, so they are not part of the state or the hash. `step()` clears them at the start of each tick.
The game declares its event type with `MEALKIT_STRUCT` and its kinds with `MEALKIT_ENUM` and names it as `EventType` in `GameSession`; the feedback file then picks sounds, shake and flashes by kind ({doc}`sound`, "Feedback file").

## Running the match: GameSession

`app/GameSession` derives from `game::SimulationGame<World>` (`mealkit/game/SimulationGame.h`): a `game::GameInstance`, the boundary between the engine and the game, that owns the match's simulation runner (`sim()`). The engine calls it the same way in the shipped exe, in editor play mode and in each player window:

| Call | When | The example |
|---|---|---|
| `lobby(session, options, userFolder)` | Every frame before a match | Sends the loadout (the chosen body) |
| `start(ctx, scene, options)` | Once when the match starts | `sim().start(...)` → `Headless::startWorld` → `World::reset` |
| `update(ctx, dt)` | Every frame | Screen flow, camera, local input, then `sim().update(...)` runs the confirmed ticks |
| `buildFrame(ctx, now, frame, out)` | Every frame | Camera and draw list from the two latest states |
| `stop(ctx)` | When the match ends | `sim().stop()` |
| `stateHash`, `stateView`, `setTuning`, `debug` and the other reports | When the engine or editor asks | Already implemented by `game::SimulationGame` from `World` and the runner |

`game::Simulation<World>` (`mealkit/game/Simulation.h`, `sim()`) does the lockstep part: it runs only confirmed ticks, sends the local input for each, keeps the previous state for interpolation, and runs the shadow simulation, recording and rewind. The game gives it two callbacks:

```cpp
auto sample = [&](u32 tick) { /* build this tick's 8-byte input from ctx.actions and the camera */ };
auto onTick = [&](const World& world) {
    for (const GameEvent& e : world.events) ctx.feedback.trigger(e, session.localPlayer());
};
sim().update(session, dt, sample, onTick);
```

`onTick` runs after every tick, so no event is lost when one frame runs several ticks.

## Drawing: interpolation

Ticks run at a fixed rate (30 or 60 per second, `tickRate` in the project settings), and frames run as fast as the screen. The view draws between the last two states:

```cpp
const WorldState& previous = sim().previous();
const WorldState& current = sim().world().state;
const f32 alpha = sim().alpha(); // 0..1 between the two ticks
Vec3 at = lerp(before->position, pawn.position, alpha);
```

Find the same object in both states by its `Id<T>` (`previous.pawns.get(id)`); an object created this tick has no previous position, so draw it where it is.

An object can also **flash** white or **dissolve** (when its material has the dissolve feature, {doc}`assets`). Both are values from 0 to 1 in the instance flags, set by the view when it draws. Keep the time in the view, started from a tick event, never in `sim/`:

```cpp
// in onTick: a push event marks the pawns it hit (view/Draw.cpp onWorldEvent)
view.hitTime[id.slot] = viewTime;
// when drawing: fade the flash out over hitFlashSeconds (view tuning)
const f32 flash = pl.hitFlash * (1.0f - static_cast<f32>(viewTime - view.hitTime[id.slot]) / pl.hitFlashSeconds);
out.add(box, {pos, color.value, facing, pl.bodySize, render::instanceFlash(0, flash)});
```

`render::instanceDissolve(flags, progress)` works the same way (progress 1 is fully gone).

`render::instanceEmissive(flags, strength)` makes one object shine in its own color however dark it is around it: a lit lantern, a window at night, a button that is on. 1 is as bright as the color itself, from about 1.5 bloom spreads it, and 7.75 is the most. It lights nothing around it, so add a point light for that.

## Input

The tick input is 8 bytes per player (`net::kInputBytes`). The example packs it as a `GameInput`: a movement direction already turned into world space and quantized to `i8` by the view (so `sim/` needs no camera or trigonometry), and a byte of buttons.
`view/LocalInput` reads only input actions (`ctx.actions.axis2("move")`, `pressed("jump")`, see {doc}`input`), and keeps a press until the next tick is sampled so a short tap is never lost between ticks.

## Checking your changes

After changing `sim/`, check that it stays deterministic:

```bat
build\windows\Release\bin\<name>.exe --bot --exit-tick 900 --shadow --rewind-test --vsync 0
```

It prints `SHADOW ok` (a second world with the same inputs got the same hash on every tick) and `REWIND ok` (rewinding and replaying reached the same state). Then run the multiplayer test from the engine folder:

```powershell
powershell -ExecutionPolicy Bypass -File tools\mp_test.ps1 -Exe <project>\build\windows\Release\bin\<name>.exe -Clients 3 -Ticks 900
```

When the shadow check fails, it stops and logs the first tick that differs and the state fields that differ. The usual causes are a member that is not declared with `MEALKIT_FIELD`, a value left uninitialized, iteration over a hash map or pointers, or code reading something outside the simulation.
For a step-by-step example, see {doc}`../getting_started/first_gameplay`.

## Scenario tests: checking your rules

The checks above find determinism bugs. To check that a rule does what you meant ("pushing makes the opponent fall", "respawn 3 seconds after falling"), write a scenario in the project's `tests/` folder. It runs a match without a window and compares state values at given ticks:

```text
# The bot pushes the dummy off the arena
seed 7
inputs push.rec
tick 300 slots[1].falls == 1
tick 10s phase == Playing
tick 900 pawns[0].position.y > -5
```

- `seed` is the world seed (default 1). Without `inputs`, the solo bot plays (`Headless::botInput`); with `inputs`, the input recording next to the file is replayed (made with `--record-inputs`, or by the editor).
- `scene` picks a scene in `assets` (default: the start scene) and `ticks` how long to run (default: up to the last check, or the whole recording).
- `tick <n> <path> <op> <value>` checks the state after that tick. A tick ending in `s` is in seconds. Paths are `WorldState` fields as the **Simulation State** window shows them: `a.b`, `array[2]`, `pool[slot]`.
- `==` and `!=` work on any value, written as in tuning files (enum names, `x y z`); `<`, `<=`, `>`, `>=` need numbers.

Run one with `build\windows\Release\bin\<name>_headless.exe --test tests\push.scenario`. It prints `SCENARIO ok` or a `SCENARIO FAIL` line per failed check, and exits with code 6 on failure.
When you change the results on purpose, `--update-expected` rewrites the `==` values with the current results; review the diff before committing.

During solo play in the editor, **Save Scenario** in the play bar saves the inputs so far as `tests/scenarioN.rec` plus a `tests/scenarioN.scenario` with the current top-level state values. Keep the checks that state your rule and delete the rest. Solo play must keep replays (`keepReplays` in project settings).

A scenario file with no `tick` lines is accepted only together with `--update-expected`, which then writes one `==` check per top-level state value at the last tick (the same checks Save Scenario writes).
MkQA uses this: in its report list, **Save as Scenario** turns a bug report's, crash report's or replay's recording into `tests/<kind>_<name>.scenario` that runs to the report's tick, so a reported bug becomes a test you can keep. A report that somebody packed again with another zip program opens like the original, and `MkQA --file <recording or report>` shows one file that is not in the game's folder.

(tests-in-mkqa)=
**Tests in MkQA.** The **Tests** page runs the project's scenarios, several at once in the background, and warns when code changed after the last build. A picked test can be edited there: scene, seed, recording, ticks and checks, with undo, and a list of the state's fields with their values at that tick. Four things go beyond a single run:

- **Tags and suites**: `#@ tags smoke` in a scenario, and `suite quick smoke` in `qa/settings.txt` of the project, run a part of the tests. `#@ param seed 1 2 3` runs a scenario once per value (seed, scene, ticks or inputs). For the engine these lines are comments.
- **Again and again**: a failed test that passes on another try is marked **flaky**. Repeated and soak runs look for a failure that only comes sometimes. All runs of one test are compared tick by tick, and the same input with another result is a failure, because in multiplayer it would be a desync.
- **Random input** presses random buttons for every player and fails when the game crashes, hangs or doesn't come out the same twice. The recording that failed is kept.
- **The multiplayer test** (`mp_test`) runs every combination of clients, lag, jitter and loss you type in.

**Build first, then test.** **Build first** in the run settings (or `--build` on the command line) builds the game with the engine's build script before the tests, so they never run an old game. A build that fails stops the run.

**Which change broke it.** On a failing test, **Find the Change** (or `MkQA --bisect <test>`) builds earlier commits in a copy of your repository and runs the test on each until it can name the commit that broke it. Your own files are not touched, and a commit that does not build is stepped over. It works for a game project in a git repository; **Search the Engine** (`--engine`) goes through the engine's commits instead, for a test that broke after an engine update; it needs the engine as a git checkout. The first build in the copy takes as long as a full build.

**Code coverage.** **Measure Coverage** in **Build History** (or `MkQA --run-tests --coverage --build`) shows which lines of your game's code the scenarios and random input ran, the least covered files first, with a page that marks every line. It works on Linux and macOS and needs LLVM's `llvm-cov`, `llvm-profdata` and clang's profile runtime.

**Known failures.** **Mute...** keeps a failure you already know about from failing the run while somebody works on it. The test still runs and shows what it found. The mute is written to `qa/muted.txt` for the whole team and ends after 14 days unless you choose otherwise.

Without a window: `MkQA --run-tests --project <folder>`, with `--suite quick`, `--retry 1`, `--random 50` or `--mp-test --clients 1,3 --lag 0,80`. `--junit <file.xml>` writes the results for a CI service, `--html <file>` a page to read. A nightly run is this line in a scheduled job of your CI. `--shard 2/4` runs the second quarter of the tests, to share them between four machines. `--notify <address>` (or the `MKQA_NOTIFY` environment variable) posts failures to a Slack, Discord or Teams channel through an incoming webhook; keep that address out of the repository.

**Performance tests.** `qa/performance.txt` of the project names matches to measure and what they may cost:

```
@format qa-performance 1
run arena scene scenes/arena.scene seconds 10
budget frame 16.6
budget arena memory 800
```

MkQA plays each one with `--benchmark` ({doc}`performance`) three times and takes the middle of every value. The test fails over a budget (`frame`, `p99`, `worst`, `tick`, `gpu` and `load` in milliseconds, `memory` and `gpumemory` in MB, `allocations`), or when a value is 20% more than in the last builds on the same PC. A chart shows each value over the builds. When the game does more on purpose, **Accept as Usual** starts from the new numbers. The last run is also drawn frame by frame, and **hitches** (frames over twice the usual one and 8 ms over it) are counted, so `budget hitches 3` can fail a run that stutters.

**Which part of the game stuttered.** For the hitches, MkQA also names what took the time, with its milliseconds beside what the same part takes in a normal frame (the middle value over all frames): in the test's detail under **What took the time in the hitches of all runs**, in the lines of `--run-tests` and in the `--html` page; a missed `hitches` budget names the worst one. Each hitch counts for the one part that took the most more than usual. The parts are your registered systems by their names in `game.compose`, every `MEALKIT_ZONE` in your code ({doc}`performance`) and parts of the engine such as `Physics step`, `Draw list` or `Present`; the time of a part does not include the parts inside it. Your game rules outside any of these show as `Simulation`. `Present` and `Wait for the graphics card` mean the frame waited for the graphics card or the screen, and **Not in a timed part** that nothing above explains it. This needs module game 0.2.115: build the game again after an update.

**Picture tests.** `tests/golden/shots.txt` names shots, and MkQA compares what is drawn now with the picture you approved:

```
arena scenes/arena.scene 0 6 -14 0 -20
game start tick 2s
game settings frame 120 press 60:settings
ignore settings 1040 680 240 40
```

The first line is a scene from a fixed camera (position, yaw, pitch), drawn by MkRender. A `game` line is the game itself: at a tick of a match the bot plays (or a recording, with `inputs goal.rec`), or its menus after a number of frames. A new shot fails until you have looked at it and pressed **Approve Picture**, which saves it as `tests/golden/<name>.png`. After that you see the two side by side, with a slider, or only the difference. `tolerance` lines say how much may differ, and `ignore` lines leave out a part that always changes, such as the version number on the title screen. Approve pictures on the PC that compares them, because graphics cards draw a little differently.

Both kinds need a screen, so `--run-tests` runs them only when asked: `--performance`, `--pictures`, or `--tag picture` for those alone. They need engine 0.9.75.

More for a terminal, all with `--project <folder>`:

| Command | What it does |
|---|---|
| `MkQA --fields --file tests/push.scenario --tick 180` | the state's fields with their values after that tick (`3s` works too) |
| `MkQA --write tests/push.scenario --from new.txt` | checks a scenario and saves it; `--dry-run` only shows the difference, `--undo-write tests/push.scenario` takes the last one back |
| `MkQA --open <report>` | opens a bug report or replay in the editor at its tick; `--tick 300` at another one |
| `MkQA --approve start` | the picture the last run drew is the right one (`all` for every one) |
| `MkQA --accept-performance arena` | the numbers of the last run are the usual ones |

**Results per build.** MkQA keeps the results of every build as text and says what broke since the build before, what was fixed and what got slower (**Build History**, or `MkQA --history`). Above the results, **Reports by game version** (or `MkQA --health`) counts crashes, bug reports and desyncs for each version and marks the crash places no older version had. They stay on your computer unless `results <folder>` in `qa/settings.txt` names another folder. **Checklists** are for what a person has to look at: text files in `qa/checklists/` with one `- item` per line, and MkQA notes who found what in which build.
