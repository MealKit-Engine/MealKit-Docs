# Blender add-on

The MealKit add-on checks a Blender scene against what the engine can read and exports it into the project with the right settings in one click. It lives in the engine repository, in {engine}`tools/blender-addon/mealkit`.

The add-on follows one Blender version: **Blender 5.2 LTS** (supported until July 2028). Other versions may work but are not tested.

## Installing

1. Build the extension file once:

   ```bat
   "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" --command extension build --source-dir D:\MealKit\tools\blender-addon\mealkit --output-dir D:\MealKit\build
   ```

2. In Blender: **Edit > Preferences > Get Extensions**, the menu at the top right, **Install from Disk**, and pick `build\mealkit-0.1.0.zip`.

When the engine is updated, build and install the file again.

## Exporting a model

Keep the `.blend` files inside the project, usually in `art/` (sources are not shipped). Then open the **MealKit** tab in the 3D view sidebar (`N`):

| Field | Meaning |
|---|---|
| Project | Found by walking up from the `.blend` file to the folder with `mealkit.project`. Set it by hand to export somewhere else. |
| Name | The path under `assets/models/` without `.glb`, such as `props/crate`. The first folder sets the model kind ({doc}`assets`). Empty means the `.blend` name (a prop). |
| Selected only | Export only the selected objects; otherwise every visible object. |

**Check** lists what the engine will not show the way Blender does, and shows the number of triangles as information. **Export to MealKit** runs the same check and, if there is no error, writes `assets/models/<name>.glb`. With the editor open, the model changes in the scene right away ({doc}`assets`).

All exported objects become **one model**: the engine merges the meshes and bakes their transforms.

## Exporting a whole scene

**Export Scene** in the same panel writes the open Blender scene to `assets/scenes/<name>.scene`. Name collections and objects by prefix:

| Prefix | Becomes |
|---|---|
| `col_*` | Solid boxes from the object bounds. |
| `obj_*` | Game objects. The kind comes from the custom property `mealkit_kind`, the object name, or `obj_<Kind>`. Other custom properties are the object's fields, typed by `build/editor/kinds.txt`; an unknown property is a warning. Area kinds use the object bounds as their box. |
| `art_*` | Decoration: the model named by `mealkit_model`, or the instanced collection's `models/<name>.glb`. |
| `scatter_*` | A mesh whose evaluated vertices are the instances. The float attributes `yaw` and `scale` are read per vertex. |
| `terrain_*` | A mesh sampled into a heightmap. |

Blender (x, y, z) becomes engine (x, z, y): the same place a model's vertices end up after the glTF export and the importer's z flip (the engine is left-handed).

- **Terrain:** rays are cast down onto the mesh in world space, so a rotated terrain is sampled as seen from above. `mealkit_resolution` sets the samples per side (default 129). The result is the 16-bit PNG `assets/terrain/<scene>_<object>.png`; the box is the mesh bounds, so the height range is the mesh's own. Scatter writes `assets/terrain/<scene>_<object>.scatter`.
- **Lights and cameras in `obj_*`:** a Blender point light becomes `point_light` (color converted to sRGB, watts divided by **Watts per intensity** in the panel, default 200, gives the intensity; a custom distance is the range). A spot light becomes a `point_light` with a cone: half the spot size, the blend as softness, **Shadow** and the radius. A custom property `cookie` names the picture it shines through. Sun and area lights are skipped with a warning. A camera becomes `virtual_camera` (body Fixed, vertical field of view from the render aspect, rotation rebuilt from the view and up directions because engine cameras look along +Z).
- **Parents:** a Blender parent that is exported too becomes the entity `parent`, with a transform relative to it. A rotated child under a non-uniformly scaled parent can't be stored: the export warns and drops the shear.
- **Re-export:** only what the previous Blender export wrote is replaced (name to id in `art/<scene>.export.json`). Environment lines and entities added in the editor stay, and ids are reused so references hold. Unknown kinds or bad field values block the export.

Not checked yet: the engine loading a Blender-written scene (terrain, scatter, parent and camera facing included), and the light watts factor against real scenes.

## Models from FBX (Mixamo, Cascadeur, 3ds Max)

The engine reads glTF only. Convert an `.fbx` with Blender, without a window:

```bat
tools\fbx_to_glb.ps1 -Path art\characters\hero.fbx -Out assets\models\characters
```

`-Path` can be a folder (every `.fbx` inside is converted). Blender is found through `MEALKIT_BLENDER`, the usual install folder or `PATH`. Skeleton and animation clips are kept (each clip becomes one engine clip). Keep the `.fbx` in `art/`: an `.fbx` inside `assets/` is a layout error whose message names this step. Open the converted model in Blender and use **Check** to see what the engine will not show, or import the `.fbx` into Blender, fix it and use **Export to MealKit** when the converted file needs changes.

## What the engine reads

| Supported | Not yet |
|---|---|
| Triangles (faces are triangulated on export), normals, the first UV map | A second UV map |
| Principled BSDF: Base Color, Metallic, Roughness, Normal (through a Normal Map node) and Emission, as values or image textures | Base color from other nodes, other BSDF inputs |
| Alpha clip | Alpha blend |
| The active color attribute (multiplied with the base color) | More than 256 bones in one model |
| Armatures with up to 256 bones together, and their actions (each action becomes a clip) | Animated objects without an armature |
| Shape keys with their names, and their values in the actions | Shape keys on an object with other modifiers (see below) |

The check warns about the parts in the right column. They are exported without them (a model with more than 256 bones is drawn in its bind pose).
The list comes from the engine itself: the add-on's `schema.json` is checked against the engine's model loader by the engine's unit tests, so the add-on and the engine cannot disagree.

**Things that break**: select an object, set the number of **Pieces** in the MealKit panel (2 to 64) and press **Cut into Pieces**. The object stays as it is, and its pieces come beside it in the collection **`<name> pieces`**; cutting again replaces them. Another **Seed** cuts in other places, and **Inside** is the material of the faces that only show after it breaks. The object should be closed, without holes. You can also model the pieces yourself, for example the parts of a clock: give each one the custom property `mealkit_piece` with the value 1. Pieces are best closed and roundish, because the game collides with their outer hull. Whole object and pieces are exported together in one `.glb`; the game shows the pieces only after it breaks ({doc}`game_code`). A model with an armature can't break.

**Shape keys** (faces, lip sync) come with the model, up to 256 of them. Blender's exporter applies no modifiers in a model that has shape keys, so **Check** names the ones to apply yourself first. Keep the parts that move small: every vertex a shape key moves costs a little time in each frame, and the engine warns above about 16,000 of them in one model. {doc}`assets` tells how the game uses them.

## Material panel

**Properties > Material > MealKit** shows the engine's material features. **Add** saves a feature as a custom property of the material (`mealkit_<name>`), which goes into the glTF file as `extras`; the **X** removes it. You set the look here instead of writing shaders ({doc}`assets`).

| Feature | Value | Notes |
|---|---|---|
| Outline | width in metres (default 0.02), and a color | A line of the outline color around the object. Use smooth normals: hard edges leave gaps in the line. |
| Wind | sway in metres (default 0.1) | Paint the amount into the **alpha of the color attribute**: 0 at the root, 1 at the tip. Without alpha the whole object sways. |
| Rim light | strength (default 0.5), and a color | The edges facing away from the camera get brighter. |
| Dissolve | edge width (default 0.05), and a glow color | The object disappears in a noisy pattern as the game raises its dissolve value; the edge glows. Without the game setting the value, nothing happens. |
| Cloth reach | how far it may swing in metres (default 1) | Capes, flags, banners. Paint the **alpha of the color attribute**: 0 where the cloth hangs, 1 where it swings freely. Without paint the top edge is held. Cloth stiffness (0 silk to 1 leather), Cloth damping and Cloth wind tune it. |

**Surface shader.** A project can draw a material with its own pixel shader, `assets/shaders/<name>.surface.hlsl`. **Add Surface shader** lists the files in the project and saves the choice as `mealkit_surface`. The file has one function, `Surface surf(SurfaceInput input)`: `input.base` is what the material gives without a shader, and lighting, shadows and fog stay the engine's. Saved changes are reloaded in a running editor or development build, and Export compiles the shaders into the game (not in web builds).

**Surface shader parameters.** A line such as `//@param float glow 5 range(0, 20)` or `//@param color tint 1 0.5 0` in the shader file declares a value that `surf()` reads as `input.params.glow`. The panel shows a field per parameter. In the editor, [Look Dev] > [Materials] has sliders to try values out; they are not saved, so press [Copy values] there and [Paste values from Look Dev] in Blender to keep them.

A shader that does not compile shows a notice in the editor and an entry in the problems list at the top of the [Console] window; click it to open the line in your code editor. The material keeps the last version that compiled.

A surface shader can also take textures: `//@param texture foam textures/foam.png` for a color picture, `data` for masks and noise, `normal` for normal maps. The path is under `assets` and is the default; the file button in the Blender panel picks another one for a material. Read it with `sampleParam(input.params.foam, uv)`, or `sampleNormal` for a normal map. A texture that is not set reads as white, or as a flat normal.

The {doc}`surface_cookbook` has two complete shaders, the shared helper functions and the VS Code setup.

The [Cost] page lists every surface shader with the instructions and texture samples it adds, its pipeline count and the models using it. Above 300 instructions or 4 samples the editor and the Blender panel warn; `surfaceInstructionBudget` and `surfaceSampleBudget` in `mealkit.project` change the limits (0 turns one off). The numbers are the net change from the plain material and are an estimate.

The color of a feature appears after its main value is added. Colors are linear; values above 1 make the glow brighter. The engine warns when it finds a `mealkit_` property it does not know.
