# Particle effects (MkFx)

A particle effect is one file, `assets/effects/<name>.fx`, with one or more **emitters**: an explosion can be smoke, fire and sparks, each with its own start time, movement and look.

Edit effects in the **MkFx** tool ({doc}`tools`). It plays them with the same particle code as the game and starts a new effect from a preset such as sparks, smoke or an explosion. The `...` button of a value makes it change over the particle's life (a curve or a color ramp), lets each particle take its own value between two, or multiplies it by a **parameter**, a named number or color of the effect. Renaming an effect in MkFx also changes the reactions that use it. Its status bar shows how much one play draws: above 2 screens, use fewer or smaller particles.

## The preview

MkFx draws the effect with the game's renderer, so fog, tone mapping and light look as in the game. The `...` button of the preview puts a floor, a model or a scene of the project behind it, and **Overdraw** colors how often each pixel is drawn. **Count graph** in the preview's options shows how many particles there are over time. While a game or the editor runs with the same project, it shows your edits before you save them (**Preview > Show edits in the game**). **File > Import pictures** packs the frames of an animation into one flipbook.

**New effect** also offers finished templates (muzzle flash, hit impact, fireball, campfire, rain, snow, portal, tornado, firework and more), sorted into categories and found by a search; the one under the mouse plays. In an emitter's settings, the groups **Emission**, **Motion** and **Look** fold, **Search settings** finds one by name, and a dot marks a value that differs from the default (or from the effect it starts from): click the dot to set it back. A curve has its values at the side and the share of the particle's life below; **Curve shape** starts it from a common one and **Larger** makes the graph bigger.

In the preview, drag to turn the camera, drag with the middle button or Shift to slide it, and press F to frame the selected emitter. Ctrl and drag moves the effect, and Home puts camera and effect back. Where the game's renderer can't be used, the corner of the preview says that it is a simple one, and why.

The button beside **Picture** has built-in pictures: soft dot, ring, spark, star, smoke, flame and others, two of them flipbooks. The ones an effect uses are written into `assets/textures/mkfx/`. **Edit > Resize or retime** makes the whole effect larger or smaller, faster or slower. (Numbers in a node graph stay as they are.) **File > Bake to flipbook** draws it from the front into one picture with transparency, a cell per moment, for far away or for many copies at once.

**Assets > Data > Effects** in the editor (or the **Effects** command) shows the fields of an effect's emitters, with curves as text, and saves edits automatically. **Preview Effect** plays the effect at the camera focus. Put the effect name in a reaction's `effect` field to play it on that event. View code can also play one directly with `ctx.feedback.playEffect(name, position)`; an effect that loops then plays one round. Particles are view side only and freeze during hit stop.

## Several emitters at once

Ctrl+click selects more emitters in the list, and Shift+click a run of them. A setting you change then changes in all of them; of a setting with three numbers, such as **Offset**, only the numbers you moved. **Differs among the selected** marks a setting whose values are not the same. **Duplicate**, **Remove** and **Copy emitter** work on all of them.

## The file

The file is text, and only values that differ from the defaults are in it:

```text
@format effect 2
param power 1 0 3

emitter smoke
  count 14
  delay 0.1
  blend alpha

emitter sparks
  count 40 * power
  gravity 4 | 9
  size 0 0.1, 0.3 0.4 smooth, 1 0
```

An emitter starts from these fields. Their tooltips in MkFx say the rest.

| Fields | What they do |
|---|---|
| `count`, `delay`, `rate`, `bursts`, `distance` | How many particles, and when: at the start, per second, at given moments, or per meter the effect moves |
| `duration`, `loop`, `prewarm` | How long `rate` and `bursts` run, whether they start again, and how many seconds the effect seems to have run at its start |
| `rateOverTime` | A curve over the emitter's `duration` that `rate` is multiplied by (below) |
| `shape`, `radius`, `shapeSize`, `shapeMesh` | Where particles start: `sphere`, `cone`, `box`, `ring`, `edge`, or on the surface of a model (`mesh`) |
| `from`, `when` | Plays the emitter at the `birth`, `death` or `collision` of each particle of another emitter, like sparks where a shard lands |
| `offset`, `arc`, `shell` | Where the emitter is from the effect's place, the degrees of a `sphere`, `cone` or `ring` that particles start in, and whether only on the surface or rim of a `sphere` or `cone` |
| `speedScale`, `orbit`, `radial` | Over a particle's life: the share of its speed that moves it, turns per second around `direction`, and speed away from the emitter (or toward it) |
| `sizeBySpeed`, `colorBySpeed`, `speedRange` | Size and color multiplied by a curve over the particle's speed, from standing still to `speedRange` (m/s) |
| `space`, `inherit` | Whether particles move along with the effect (`local`), and the share of its speed they start with |
| `gravity`, `drag`, `wind`, `vortex`, `attract`, `noise` | What moves them. Wind works through `drag` |
| `collide`, `bounce`, `friction`, `hitLoss` | Bouncing off a `floor` under the effect or the `world`, the game's physics |
| `draw` | `sprite`, `stretched` along the way, a `ribbon` through the particles, a `beam` to a point, a `mesh`, or a `distortion` of the picture behind |
| `aspect` | For a `sprite`: its height is `size` (its width) times this, also over the particle's life |
| `orient`, `meshAngle` | For a `mesh`: how it is turned (below) |
| `colliders` | Planes, spheres and boxes in the way (below) |
| `facing` | For a `sprite`: `camera` turns it to the viewer, `flat` lays it across `direction`, on the ground when that points up |
| `upright`, `angle` | Whether particles start the way their picture is drawn instead of turned by chance, and how many degrees an upright one is turned |
| `texture`, `columns`, `rows`, `fps`, `frameBlend` | A PNG under `assets/`, or a flipbook of that many cells |
| `blend`, `lit`, `light`, `sort` | Glowing (`add`), covering (`alpha`) or darkening (`multiply`), lit by the scene, giving light themselves, and what is in front |
| `shader` | A particle shader of the project (below) |
| `gpu` | `yes`: moved by the graphics card, for thousands of particles |
| `graph` | A node graph: behavior of your own (below) |

Particles can also come unevenly over the duration. `rateOverTime` is a curve from its start (0) to its end (1), and a burst can come again and again or only by chance:

```text
emitter embers
  rate 40
  rateOverTime 0 0, 0.2 1, 1 0               # swells up, then dies away
  bursts 0 8 every 0.25 x4, 1.2 20 50%       # 8 particles four times, then 20 in half of the plays
  duration 1.5
```

A burst is `<seconds> <count>`, then optionally `every <seconds>` (with `x<times>`, else to the end of the duration) and `<percent>%`. The chance is thrown each time the burst comes. In MkFx these are **Rate over time** and the second row of each burst, and the timeline marks where a burst comes again. Chances only change what is seen: they take nothing from the game's simulation, so replays and networked play are as before. An engine before 0.9.110 skips `rateOverTime` and the whole `bursts` line that uses `every` or `%`.

## Width and height of a sprite

`size` is a sprite's width, and its height too unless `aspect` says otherwise: `aspect 3` makes it three times as high as wide, and `aspect 0.2` a flat streak. As a curve (**Height** in MkFx) it changes over the particle's life, for a flame that stretches as it rises. It works on sprites that face the camera and on flat ones, not on stretched particles, ribbons or beams. The processor moves such particles, also with `gpu yes`.

## Orientation of mesh particles

With `draw mesh`, `orient` (**Orientation**) says how each model is turned:

| `orient` | How |
|---|---|
| `tumble` | Each turns about an axis of its own, as `spin` says. The default |
| `fixed` | The model stands as `meshAngle` says, and turns with the effect. `spin` turns it about the effect's up |
| `velocity` | The model's up points the way the particle moves, like an arrow or a shard. `spin` rolls it. One that stands still points up |

`meshAngle 90 0 0` (**Model angle**) turns the model itself, by degrees about X, then Y, then Z: use it when a model's tip is not its up. With `upright yes` no particle is turned by chance; `angle` then turns all of them the same.

## Colliders

`colliders` puts shapes in the way of an emitter's particles, from the effect's place and turning with it (they don't move with `offset`):

```text
emitter rain
  colliders plane 0 0 0 0 1 0, sphere 0 1.5 0 0.5, box 2 1 0 1 2 1 kill
```

| Shape | Numbers |
|---|---|
| `plane` | A point of it, then its normal: particles stay on the side the normal points to |
| `sphere` | Its middle, then its radius |
| `box` | Its middle, then its three sides |

Particles bounce off them with the emitter's `bounce`, `friction` and `hitLoss`. With `kill` a particle is gone where it touches one, also one that is born inside; a solid one lets a particle born inside leave. An emitter `from` this one with `when collision` plays at each hit, so rain can splash on a roof. Colliders work together with `collide`. The processor moves such particles, also with `gpu yes`. MkFx draws them in the preview while **Guides** are on, red for the ones that kill.

An engine before this one skips the `aspect`, `orient`, `meshAngle` and `colliders` lines.

## Node graphs: behavior of your own

Where the settings of an emitter end, a **node graph** goes on: a tornado, particles that gather and then burst, a color that follows the speed. It needs no C++. Select an emitter and open the **Graph** tab beside the timeline, then pick one of the eight examples or start empty. The preview plays every edit at once, and so does a running game.

Right-click the canvas to add a node, and pull a line from one node's dot to another's to connect them. Delete removes what is selected, Ctrl+C and Ctrl+V copy nodes, and Ctrl+Z undoes. Three nodes are the results, each at most once in a graph:

| Node | When it runs | What it can set |
|---|---|---|
| **At birth** | Once for each particle | Position, velocity, lifetime, angle |
| **Every step** | While the particle lives | A force that adds to its motion, a velocity or a position that takes its place, and `kill`: above 0 the particle is gone |
| **Look** | Whenever it is drawn | Size, color, alpha, angle |

A result that nothing is connected to stays as the emitter's settings say, so a graph can change one thing and leave the rest. Positions and directions are seen from the effect, with y up. **At birth** and **Every step** also have `a` to `d`, four numbers a particle keeps; the **Memory** node reads them.

The other nodes give a particle's position, velocity, age, random number and birth number, the effect's place and **parameters**, curves and color ramps, math, noise and swirls, a pull to a point and the directions around an axis. **Formula** is often shorter than many nodes: it calculates with its inputs `a` to `d`, for example `a * 4 + vec(0, 1.2, 0)`. It knows `life`, `sin`, `cos`, `abs`, `floor`, `frac`, `mod`, `min`, `max`, `clamp`, `mix`, `smoothstep`, `pow`, `sqrt`, `length`, `normalize`, `dot`, `cross`, `vec`, `noise` and `swirl`.

In the file, the graph is text below its emitter. This one makes particles circle around the middle while they rise:

```text
emitter spiral
  rate 60
  loop yes
  gravity 0
  graph
    node 1 step 33 0
    node 2 axis 0 0
    node 3 formula 13 0
    set 3 text a * 4 + vec(0, 1.2, 0)
    link 2.around 3.a
    link 3.result 1.velocity
```

A `node` line has its number, its kind and its place on the canvas, `set` a value of a node, and `link` goes from an output to an input.

What to know before you build on one:

- The processor runs graphs. With `gpu yes` the graphics card runs the same graph, for many more particles. In a browser it is always the processor.
- A graph costs more than settings that do the same: use it for what they can't do. An emitter without one costs nothing extra.
- A lifetime from a graph can be shorter than the emitter's setting, not longer.
- A graph can't read pictures, the camera or other particles.
- Like all particles, graphs are only seen: they take nothing from the game's simulation.

## Effects that start from another

An effect can also start from another one: `base fire` has all of `fire`, and the file keeps only what is different.

## Effects that stay

For a torch, an engine's smoke or a charging beam, hold on to the effect with `startEffect` and move it every frame:

```cpp
m_torch = ctx.feedback.startEffect("torch", hand);      // when it is lit (feedback::EffectHandle)
ctx.feedback.moveEffect(m_torch, hand);                 // every frame
ctx.feedback.setEffectParam(m_torch, "power", 0.5f);    // a `param` line of the effect, for this one only
ctx.feedback.stopEffect(m_torch);                       // no new particles, the ones there fade out
```

`placeEffect` jumps to a place without a trail of particles, `aimEffect` sets where beams end, `setEffectStrength` changes the strength and `removeEffect` takes the effect away at once. The calls do nothing once the effect is over.

## Many particles

- `reach 20 40` in an effect keeps all particles up to 20 m from the camera and none beyond 40 m. The Low and Medium graphics presets leave 40% and 70% of the particles.
- A frame draws at most 16,384 particles that the processor moves. When there are more, effects with a lower `priority` lose theirs first, and the log says so. `cap 500` limits one effect, all its plays together.
- An emitter with `gpu yes` may have up to 262,144. With `collide world` they bounce off what the camera sees, not off the physics, and they can't play other emitters.

## Particle shaders

`shader rings` uses `assets/shaders/rings.particle.hlsl`. The file has one function that changes the color and opacity of each pixel; a running game picks up edits.

```hlsl
// Rings that open over the particle's life
void surfParticle(inout ParticleSurface s)
{
    float d = length(s.uv - 0.5) * 2.0;
    s.alpha *= step(abs(d - 0.2 - s.life * 0.6), 0.1);
    s.color *= 1.0 + s.random;
}
```

It can read `uv`, `worldPos` (meters), `life` (0 at birth, 1 at the end), `random` (each particle has its own) and `time` (seconds). A color above 1 blooms.

## Checking effects

- `MkFx --check <file.fx>` lists problems and values the game would change.
- `MkFx --golden --project <folder>` draws every effect and compares it with the pictures in the project's `tests/effects/`. Add `--update` to record them. A picture that looks different goes to `build/effects/` with the difference in red.

## Older files

Files from before engine 0.9.64 (`@format effect 1`) still work and look the same. MkFx and the editor write the new format when they save one, and `upgrade_project.ps1` converts all of them.
