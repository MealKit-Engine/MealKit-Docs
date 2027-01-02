# Surface shader cookbook

Two complete surface shaders from the sandbox sample, the shared helpers, and the VS Code setup. {doc}`blender` covers putting a shader on a material and declaring its parameters.

## Helpers

Add `#include "SurfaceLib.hlsli"` to a shader that wants them.

| Function | Gives |
| --- | --- |
| `mkNoise(p)`, `mkFbm(p, octaves)` | Smooth noise, and several layers of it (0 to 1) |
| `mkVoronoi(p)` | Cells: distance to the nearest point, and that cell's random value |
| `mkHash(p)`, `mkHash2(p)` | One or two fixed random values per point |
| `mkPanUv`, `mkRotateUv`, `mkPolarUv` | Scrolled, rotated and polar coordinates |
| `mkLuminance`, `mkSaturation`, `mkHueShift`, `mkRemap` | Color and range adjustments |
| `mkFresnel(normal, viewDir, power)` | 0 facing the camera, 1 at grazing angles |

## Water

```hlsl
// Water: three sine ripples tilt the normal, and the color lightens toward grazing angles
#include "SurfaceLib.hlsli"

//@param color crestColor 0.55 0.75 0.8
//@param float speed 1 range(0, 4)

Surface surf(SurfaceInput input)
{
    Surface s = input.base;
    float2 p = input.worldPos.xz;
    float time = input.time * input.params.speed;
    p += 0.7 * sin(p.yx * 0.9 + time * 0.35) + 0.35 * sin(p.yx * 2.3 - time * 0.5); // bend the waves off their lattice
    float a = dot(p, float2(1.7, 0.9)) + time * 1.6;
    float b = dot(p, float2(-1.1, 2.3)) + time * 2.1;
    float2 slope = float2(1.7, 0.9) * cos(a) * 0.05 + float2(-1.1, 2.3) * cos(b) * 0.035;
    float c = dot(p, float2(3.1, -1.3)) + 2.0 * sin(a * 0.37) + time * 2.7; // bent, so the pattern doesn't repeat as a grid
    slope += float2(3.1, -1.3) * cos(c) * 0.018;
    s.normal = normalize(float3(-slope.x, 1.0, -slope.y));
    float grazing = mkFresnel(s.normal, input.viewDir, 3.0);
    // Crests where both ripples line up read as lighter water
    float crest = smoothstep(1.2, 2.6, sin(a) + sin(b) + sin(c));
    s.albedo = lerp(lerp(input.base.albedo, float3(0.25, 0.5, 0.6), grazing), input.params.crestColor, crest * 0.25);
    s.roughness = 0.12;
    return s;
}
```

The ripples only tilt the normal; lighting and sky reflection do the rest.

## Lava

```hlsl
// Lava: drifting value noise splits a dark crust from glowing cracks
#include "SurfaceLib.hlsli"

//@param color glowColor 1 0.26 0.016
//@param float glow 5 range(0, 20)
//@param float speed 1 range(0, 4)
//@param data crust textures/lava_crust.png

Surface surf(SurfaceInput input)
{
    Surface s = input.base;
    float2 p = input.worldPos.xz * 0.9;
    float time = input.time * input.params.speed;
    float n = mkNoise(mkPanUv(p, float2(0.12, 0.07), time)) * 0.65 + mkNoise(p * 2.7 - time * 0.2) * 0.35;
    float crack = 1.0 - smoothstep(0.02, 0.16, abs(n - 0.5));
    float3 rock = input.base.albedo * (0.4 + 1.6 * sampleParam(input.params.crust, input.worldPos.xz * 0.25).r);
    s.albedo = lerp(rock, float3(0.6, 0.12, 0.01), crack);
    s.emissive = input.params.glowColor * input.params.glow * crack * (0.85 + 0.15 * sin(time * 2.0 + n * 12.0));
    s.roughness = lerp(0.9, 0.5, crack);
    return s;
}
```

Two layers of noise drift in different directions, and the thin band where their sum crosses the middle glows. `crust` is a texture parameter for the rock between the cracks.

## Moving vertices

A surface shader can also move the vertices of the mesh, for swells, flags or anything that breathes. Add a `//@vertex` line with the farthest a vertex moves, in meters, and write `surfOffset`, which returns the movement in world space:

```hlsl
//@vertex 0.2

float3 surfOffset(VertexInput input)
{
    float a = dot(input.worldPos.xz, float2(1.7, 0.9)) + input.time * 1.6;
    return float3(0.0, 0.1 * sin(a), 0.0);
}
```

`VertexInput` has `worldPos`, `objectPos`, `normal`, `uv`, `color`, `time` and `params`. Shadows, outlines, reflections and motion blur follow the moved shape.

- A longer movement than `//@vertex` says is cut to that length: the engine keeps the object on screen by it.
- Only vertices move. A box with eight corners cannot wave: the mesh needs enough vertices.
- Lighting uses the mesh's normal. Set `s.normal` in `surf()` when the new shape should catch the light.
- It is only drawing. Collision and the simulation see the mesh where it was.

## Material graph

You can also build a surface shader from nodes. In MkRender, choose **View > Material Graph**, type a name and press **+** (**New graph**).

In the graph, drag a box or `Ctrl` + click to select nodes, then press `Ctrl+C`, `X` or `V` to copy, cut or paste them, or `Ctrl+D` to duplicate. The links between them come along, and you can paste into another graph. Right-click the canvas and choose **Comment** to add a note, and type its text beside the canvas. `Ctrl+G` groups the selection (`Ctrl+Shift+G` ungroups). Click a group's title to select and name it, or drag the title to move everything in it.

Right-click the canvas to add a node, drag from a pin to another to connect them, and press Delete to remove what is selected. Connect only the outputs you want to change: the rest keep what the material gives.

The window shows the graph on a sphere or a plane while you edit, lit as a plain white material, with each parameter at its default. It needs no running editor. If the code does not compile, the last picture stays and the error is shown under it.

Each node also shows what it puts out: numbers in grey, two numbers as red and green. Fold a preview away with the arrow above it.

Below the preview the window counts what the graph adds to the plain material, against the project's surface shader budgets, and each node shows the figure for itself and everything feeding it. The total is a net change: a graph that replaces the material's color also drops the work of reading it, so one node can show more than the total.

For bumps, add **Normal map** (under Value): give it a name and a normal map under `assets/`, and connect it to `normal`. **strength** makes the bumps stronger or weaker. The maps follow the glTF convention, the same as model textures.

For what the nodes cannot express, add **Custom HLSL** (under Math). Click the node and write its code beside the canvas: `a` to `d` are its inputs and `input` is the surface input. Write one expression, or a body that ends in `return`.

The same list has the surface shaders you wrote by hand. Choose one to see its code beside the preview; edit the file in a code editor, and the preview follows each save.

To move vertices from the graph, connect three numbers to `offset` on the Surface node and set **max m** beside it. View direction, Material, Fresnel and the textures cannot feed it, as they are only known per pixel. **World normal** gives the direction to push outward.

**Save** writes `assets/shaders/<name>.matgraph` and, from it, `<name>.surface.hlsl`. Put that name on a material as you would any surface shader. A running MkEditor reloads it, shows its errors and counts its cost. Edit the graph, not the generated file. A surface shader you wrote by hand is never overwritten.

### Subgraphs

A subgraph is a group of nodes that you reuse as a single node in other material graphs. Select some nodes, right-click and choose **Make subgraph**, or start an empty one with the button next to **New graph**. Inside a subgraph, each **Subgraph input** node adds a named input to the node (a number, two numbers, three numbers such as a color, or the mesh's UV, with a default value), and each **Subgraph output** node adds a named output. This needs MkRender 0.79.0 or newer.

Add the subgraph to any graph from the right-click **Subgraph** menu, and double-click the node to edit it. When you save a subgraph, MkRender rewrites the shaders of all materials that use it. Subgraphs are stored as `assets/shaders/<name>.sub.matgraph`. They can contain other subgraphs, but not themselves. If a subgraph file is missing, the material shows an error and keeps its last shader. A file changed outside MkRender, for example by an update from version control, rewrites nothing by itself: open the materials that use it and save them.

## VS Code

Install the extension **Shader validator** (`antaalt.shader-validator`) and open the project folder in VS Code, not a single file. When the project has surface shaders, MkEditor writes:

- `.vscode/settings.json`: where the engine's shader includes are, and the preamble below.
- `build/editor/surface_preamble.hlsl`: what the engine puts before a surface shader, so `Surface`, `SurfaceInput` and your parameters are known.

Both hold paths on your PC, and git ignores them. A settings file you already had is left alone: delete it to let the editor write one. Open MkEditor again after adding a parameter. The preamble has the parameters of every shader together, so VS Code does not report a parameter that only another shader declares; MkEditor does.
