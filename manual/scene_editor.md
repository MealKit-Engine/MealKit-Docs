# Scene editor (MkRender)

Scenes are edited in **MkRender**, a separate program built on the engine's renderer, the way screens are edited in the MkUI Designer and sound events in MkAudio. It opens a project's `.scene` files with a hierarchy, a viewport and an inspector, and saves them for the engine. MkEditor plays them ({doc}`editor`).

## Opening a scene

- In MkEditor: **Tools > MkRender** opens the project. **Scene > Open in MkRender**, or double-clicking a scene in **Assets** (or right-click > **Open With > MkRender**), opens that scene. Install MkRender like other tools ({doc}`tools`); without it, the editor opens the scene itself in the viewport to look at and play.
- In MkRender: **File > Open project...** or **File > Project scenes**. A `.gltf`/`.glb` file opens in a new scene as one decoration, to look at a model.
- MkRender reads the project's object kinds from `build/editor/kinds.txt`, which the editor writes when it loads the game code (or `<game>_headless --write-kinds`). Field names, typed fields and the **Add** menu come from it; without it, game kinds' fields are edited as text.

## Controls

| Control | Action |
|---|---|
| Right drag / middle drag / wheel | Orbit / pan / zoom |
| Right drag + `WASD` / `Q` `E` | Fly the view (`Shift` for faster) |
| Left click | Select what is drawn under the mouse, also through gaps in a model (Shift or Ctrl adds or removes; drag on empty space for a box) |
| `W` `E` `R` | Move / rotate / scale gizmo (hold `Ctrl` to snap) |
| `F` | Frame the selection |
| `Ctrl+D` / `Delete` | Duplicate / delete |
| `Ctrl+C` / `Ctrl+X` / `Ctrl+V` | Copy / cut / paste, also into another scene or window |
| Hold `V` and drag | Put a corner of the object on a corner of another one |
| Hold `N` and drag | Put the object on the surface under the mouse |
| `Insert` | Move the pivot, the point that objects turn and scale about |
| `M` | Measure between two points |
| `Ctrl+Z` / `Ctrl+Y` | Undo / redo |
| `Ctrl+S` / `Ctrl+O` / `Ctrl+N` | Save / open / new scene |
| `H` / `Shift+H` | Hide the selection / show everything |
| `G` | Floor grid |
| `B` | Brush of the selected terrain or scatter layer (`Esc` puts it down) |
| `F2` / `Ctrl+G` | Rename the selected object / group the selection into a folder |
| `End` | Drop the selection to the floor |
| `Ctrl+1` to `Ctrl+9` / `1` to `9` | Save / go to a camera bookmark (shared with MkEditor) |
| `F5` / `Shift+F5` | Play in MkEditor / play from here (below) |

## Objects

The object kinds come from the game (`MEALKIT_OBJECT` declarations) and appear in the **Add** menu. The example game has these:

- **Solid box**: visible and collides.
- **Decoration (no collision)**: only visible. With a model it is called **Character** or **Model** in the hierarchy and the inspector, which is what a model dropped into the view becomes. To make it collide, pick **Solid model (collides)** under **Kind**.
- **Spawn point**: where players start. Not visible in the game.
- **Match area** and **Box spawn area**: invisible area boxes. Their edges are drawn in the viewport.
- **Water volume**: a box whose top face is the water surface. **Buoyancy** above 1 floats bodies, below 1 sinks them; the two drag values slow them. **Flow** is a current: the water's velocity along x and z, which carries bodies and swimmers. Rotation is ignored. **Draw the water surface** (on in a new object) draws it, see **Water surface**. See {doc}`game_code` for swimming and floating.

**Blockout.** To try a level's shape before there are models, **Add > Stairs**, **Room**, **Ramp** and **Cylinder** make them out of solid boxes: set the sizes, then press the button that adds the shape. The boxes are ordinary objects. **View > Collision shapes** shows what the game collides with: a box for a solid object, or the shape of its model if it has one.

Objects can carry a **model** (glTF): drag one from **Assets** into the viewport, or set the **Model** field. See {doc}`assets`. A skinned model plays the clip chosen in the inspector's **Clip** box (the object's `anim` field) in a loop; **View > Play animations** stops them.

**Materials.** To give one object a different material, select it, choose a model file under **Material** in the Inspector, then pick the **Material name**; **(the model's own)** puts the original back.

**Material Library.** **View > Material Library** lists every named material of every model file of the project, with a picture and a search box. Double-click a material to put it on the selected objects, or drag it onto an object in the view or the hierarchy; each is one undo step. **Select objects using this** selects the objects of the open scene that use the picked material, and **Use the model's own material** takes it off the selected ones. This needs MkRender 0.53.0 or newer.

**Material instances.** To change a material's values without going back to Blender, pick it in the Material Library and press **New instance...**. This makes `assets/materials/<name>.material`: the same material with its own **Base color**, **Metallic**, **Roughness** and **Emissive** (tick a value to set it; unticked values follow the original). The view follows while you edit, the window has its own **Undo** and **Redo**, and **Save** writes the file. An instance is put on objects like any material, and renaming it or its model keeps the references. It only changes how things look. This needs MkRender 0.55.0 or newer, and the game needs an engine with asset module 0.27.0 or newer.

**Toon look and outline of a material.** The same window turns on toon shading for one material, in a game with `Pbr` lighting too, so an anime-style character can stand in a realistic scene. Values are close to VRM's MToon, and a VRM avatar comes with its own already set. Tick **Toon shading** and set:

| Value | What it does |
|---|---|
| **Shade color**, **Shade picture** | The color away from the light and in shadow, and a picture multiplied with it |
| **Shade shift** | Where the shade starts: above 0 more of the surface is lit |
| **Edge hardness** | 1 is a sharp edge between light and shade, 0 a gradual one |
| **Shift picture**, **Shift picture strength** | The red channel is added to the shift, for spots that stay lit or in shade, such as under the chin |
| **Ramp picture** | The steps from shade (left) to light (right): how much of the lit color shows, per channel. Without one the two colors blend evenly |
| **Received shadows** | 0 keeps shadows off it, for example the hair's shadow on a face |
| **Even ambient light** | 1 makes the ambient light the same from every side, so the face stays flat |
| **Face shadow picture**, **Middle of the face** | The shade of a face, painted by hand (see below) |
| **Matcap picture**, **Matcap color** | A picture of a shiny ball as seen from the camera, whose light is added: for hair, metal and eyes |
| **Rim light color**, **Rim narrowness**, **Rim reach** | Light on the edges of the shape; black is none. A higher reach brings it further into the middle |
| **Rim mask picture** | Multiplied with matcap and rim light: no light where it is black |
| **Rim takes the light** | 1 makes matcap and rim as bright as the light that falls there, 0 lets them shine in the dark too |
| **Highlight color**, **Height**, **Width**, **Soft edge** | A ring of light around the hair that turns with the head; black is none. Height 1 is the top of the head, 0 is where the hair hangs straight |
| **Highlight picture** | Multiplied with the highlight color |
| **Strand picture**, **Strand picture strength** | The red channel moves the ring up, so its line is jagged from strand to strand |

**A face shadow picture** replaces the shade that the shape of the nose and cheeks would give with one you paint. Each gray value says how far the sun may turn from the front of the face before that spot goes dark: white stays lit, black is always dark, middle gray goes dark when the sun is at the side. Paint it over the face's UVs for a sun on the right of the picture. For a sun on the left it is mirrored around **Middle of the face**, which is 0.5 when the face is in the middle of the picture. The model has to look forward (+z) at rest; the shade follows when the head turns. Only the sun uses the picture, other lights shade the face by its shape.

**One material of a model.** A material instance put on an object replaces every material of its model. To change only one, such as the face of a VRM avatar that is a single file, select an object with the model and open **Single materials** in the inspector. It lists the materials of the model. Next to the one to change, pick a `.material` file, or **New instance...** to make one that starts from this material. The button beside it opens the file for editing, and the view follows while you edit. **(the model's own)** takes it off again. In the **Material Instance** window, **Put on its base material only** does the same for the material the file was made from.

The choice belongs to the model, so every object that uses it changes. It is saved as a line in the `.import` file next to the model, and the game follows it:

```text
@format import 1
material materials/face.material Face
```

After the file comes the name of the material in the model, which may have spaces. The path of the file may not. An object with a material of its own (**Material** in the inspector) is still drawn with that one everywhere. If a face and a body share one material, both change; split them in Blender or VRoid Studio first. This needs MkRender 0.68.0 and, in the game, asset module 0.35.0.

Toon materials have no reflections and no highlight besides matcap and the hair highlight; emissive still works. The `Unlit` lighting model ignores the toon values.

Under **Outline**, **Line** chooses a **Width in meters**, or the **Same width on screen** however far the object is (a part of the picture's height: 0.002 is about 2 pixels at 1080). The green channel of **Width picture** thins the line or removes it where it is black, for example around the mouth. **Closed corners** keeps the line whole at hard edges. **Takes the surface's light** tints the line with the lit surface's color (toon materials only).

Pictures are `.png` files under `assets`. This needs MkRender 0.62.0 or newer, and the game needs an engine with asset module 0.29.0 or newer: an older one reports the `.material` file as broken and doesn't use it. Face shadow, matcap, rim light and hair highlight need MkRender 0.64.0 and asset module 0.31.0.

**Collision shapes.** Select an object with a model and choose **Collision** in the inspector: convex hull (the default), box, sphere, capsule, triangle mesh, none, or shapes you place by hand with numbers. The choice is saved in `<model file>.import` next to the model and applies to every object that uses it, and **View > Collision shapes** shows the result. The game follows it where its code creates bodies with `asset::createModelBody`, as projects made from the current templates do.

**Several objects at once.** Select them with `Ctrl` or `Shift` + click, or with a rectangle. The inspector then shows what they share: name, folder, transform, color and the fields all of them have. A dash means the values differ. A new value goes to all of them and is one undo step. The arrow at the end of a row puts the default back.

Scenes are saved as human-readable `.scene` text: each object is its kind name plus field text. Values of child objects are relative to their parent. Drag an object onto another in the hierarchy to make it a child, and give objects a folder to group them.

**Order and folders.** Drag a row onto the upper or lower edge of another to put it beside that object instead of inside it. `F2` (or **Rename** in the row's menu) changes a name in place. `Ctrl+G` (**Group into a folder**) puts the selected top-level objects into a new folder and lets you name it; right-click a folder to rename it or to **Ungroup** it. A folder only groups objects in the list: to move several objects together as one, make them children of one of them.

After a crash, the next start with the project asks whether to recover the unsaved work ({doc}`projects`): the scene, and painted terrain, splat maps and scatter layers. It comes back unsaved. `Ctrl+Z` then returns the scene to the saved file, but not the painted files.

**Edit > Arrange** lines up several selected objects (minimum, center or maximum on an axis) or spaces them evenly. Hidden and locked objects and camera bookmarks are kept per project in `build/editor`, not in the scene file.

**Snapping.** While you hold `N` and drag, the object lies on the surface under the mouse. With **View > Align to surface normal** its up axis also turns to that surface.

**Pivot.** `Insert` turns pivot moving on and off: the gizmo then moves the point that the selection turns and scales about, not the objects. Hold `V` to put it on a corner. Another selection has its own pivot.

**Measuring.** Press `M` and click two points. The view shows the distance. Hold `V` to catch corners, and press `Esc` to stop.

**GPU time and pictures.** Open **Stats** (**View > Panels > Stats**) and expand **GPU time graph** to see the times of the frame and of each pass over recent frames; click a pass name to hide its line. **File > Capture pictures...** saves the current view at twice or four times its size, or at a width you type (up to four times). To make a turntable, select objects, frame the shot, set the number of frames and press **Save turntable**: MkRender circles the selection and writes numbered PNGs. Pictures are taken in the lit view and saved in the project's `art/captures` folder.

**Replacing.** Select objects, then right-click a model or prefab in **Assets** and choose **Replace the selection with this**. The new objects take their places.

**Import settings.** The same inspector part has **Import scale**, **Far-away versions** and **Texture size** for the object's model. A picture in the **Assets** panel has **Texture size in models** in its menu, for pictures a `.gltf` refers to by file. **Animation files** adds the clips of other models, fitted to this one if its skeleton differs ({doc}`assets`). The list only offers files with animations, and under each added file you see how many clips were taken and how many bones matched, or why nothing was. **Single materials** changes one material of the model (see above). They are saved in the same `.import` file, and the game follows them.

## Comparing objects

**Pin** in the inspector, or **View > Compare Objects**, shows up to four pinned objects side by side with the selected one. Values that differ are highlighted and can be typed over, and a value's menu copies it to the selected object. The inspector's sections fold with a click on their titles and stay that way.

## Layers

The **Layers** panel puts objects into named layers, such as "Props" or "Collision". One click hides a layer or locks it, so its objects can't be picked in the view. An object is in one layer at most. The layer's name is saved in the scene. What is hidden or locked is your own and not saved with it.

The hierarchy draws lines from folders and parents to their children and shades every other row. Point at a row to outline its object in the view, or point at an object in the view to outline its row.

**Navigation mesh.** **View > Bake navmesh** works out where characters can walk in the saved scene, and **View > Navigation mesh** shows the result. While it bakes, click the message in the status bar to cancel.

The game doesn't have to be built for this. Without a Release build, MkRender bakes the scene's solid objects, tilemaps and terrains. It can't know what the game's code adds, such as walls that can break, so the message names the objects of the game's own kinds. If some of them block the way, build the game's Release and bake again: with a Release build there, MkRender bakes with the game itself.

## The view

The buttons at the top left of the view pick the view mode, snapping, **Move**, **Rotate** or **Scale**, world or local axes, the pivot, and the snap step of the tool in hand. A new layout has **Assets** and the **Log** under the view; **View > Reset layout** brings an older saved layout up to it.

The view shows what the game shows: shadows, ambient occlusion, reflections, fog, outlines and draw distances come from the project settings, and models change their detail level with distance. **View > Game look** switches this off for a plain and faster view. **Depth of field and motion blur** has a switch of its own, because its focus is meant for the game's camera. Decals and playing particles are not drawn.

**View > Panels > Side Views** shows the scene from the top, front and side beside the 3D view.

**View > Icons by kind** shows or hides the icons and lines of one kind, such as spawn points, cameras or paths. A hidden kind can't be clicked in the view. A selected object is always drawn.

Select a virtual camera to see its picture in a small window in the corner of the view. It shows the start of the game, without player input, walls or blending. A camera that follows the player is shown with the player at the first spawn point. **View > Camera preview** switches the window off.

## Prefabs

A prefab is a group of objects saved to a file so you can place it many times, like a lamp post with its light or a furnished room.

- **Save**: select the objects and choose **Edit > Save selection as prefab**. Their children are saved too. The file goes in `assets/prefabs/` as a `.prefab` text file.
- **Place**: drag a prefab from **Assets** into the viewport, or double-click it to place it at the view center.
- **Instances follow the prefab**: a placed prefab keeps a link to its file. When the file changes, its instances in the open scene change too.
- **Changed values stay**: a value you change on an instance is marked in the inspector and is kept when the prefab changes. **Apply to the prefab** gives it to every instance. **Revert to the prefab's value** takes it back. **Apply all** and **Revert all** do this for the whole instance. Applying writes the prefab file at once, and undo doesn't change the file back.
- **Prefabs in prefabs**: a prefab can hold instances of other prefabs. If you save one whole instance with your changes as a new prefab, you get a **variant**: it follows its base except where you changed it.
- **Unpack prefab** in the **Edit** menu ends the link. The objects stay as they are.

The objects in the scene are always complete, so the game never reads prefab files. Scenes you haven't opened since a prefab changed are behind it. `MkRender --check-prefabs <project>` lists them, and `--update-prefabs` brings them up to date.

In a co-edit session only the window that hosts changes prefabs.

Objects placed by MkRender versions before 0.26 are plain copies without a link.

## Scenes in scenes

Build a large level from smaller scenes: a town from houses, a house from rooms. Several people can then work on one level, each in a file of their own.

- **Place**: in **Assets > Scenes**, drag a scene into the viewport. To place one exactly where it was built, right-click it and choose **Place at the origin**. The placed scene is one **group** object with the scene's objects under it, so you move, turn, copy or delete it as one thing.
- **Select**: a click in the viewport selects the whole placed scene. Click again to select the object under the mouse.
- **Change the smaller scene**: select the placed scene and press **Open the placed scene** in the inspector, or double-click the file in **Assets**. When you save it, every scene that holds it is updated, also through another scene. In version control those files change too.
- **Change one place only**: a value you change in the larger scene stays there, as with prefabs. **Apply to the placed scene** writes it to the smaller file, and **Revert to the scene's value** takes it back.
- **Unpack scene** ends the link. The objects stay.

The larger scene's file holds every object, so the game loads one file and needs no code for this. The smaller scene's environment (sky, fog, post processing) isn't used in the larger one. Its spawn points and cameras come along; delete those you don't want in the larger scene, and they stay deleted.

Some things to know:

- A scene can't hold itself, straight or through another scene.
- Painted scatter layers stay where they were painted when you move the placed scene. Terrain and water boxes don't turn with it.
- Joints, cameras and other fields that name an object find the first one with that name. If you place the same scene twice, rename the objects they use.
- After a change made outside MkRender, such as a Git pull, run `--update-prefabs`. It updates placed scenes too.

This needs MkRender 0.59.0 or newer, and the game needs an engine with scene module 0.11.0 or newer. An older engine draws a box where the group is.

## Terrain

A terrain is a heightmap stretched over its object's box: black is the bottom of the box, white the top. Players stand and collide on it, and it goes into the multiplayer content check like models.

- **Add**: **Add > Terrain**, then **New flat heightmap** in the inspector. The heightmap is saved to `assets/terrain/<scene>_<id>.png` when you save the scene.
- **Import**: make a heightmap in an external terrain tool (Gaea, World Machine, etc.), export a square 16-bit grayscale PNG into `assets/terrain/` and set it as the **Heightmap** field. The top of the image is the +z side.
- **Size**: the object's scale is the terrain size: x and z are the width and depth, y the height range. Rotation is ignored.
- **Brushes**: select the terrain, click a tool under **Terrain brush** in the inspector (or press `B` for the last one) and drag with the left mouse button. Click the tool again or press `Esc` to put it down. While you brush, the ground is shown without the selection tint and the grid. **Raise** and **Lower** push the ground, **Flatten** levels it to the height where the stroke started, **Smooth** softens it. **Radius** and **Strength** set the size and speed. Each stroke is one undo step; saving the scene writes the heightmap file.

- **Erode** and **Stamp**: drag with **Erode** to let rain cut gullies into slopes. With **Stamp**, choose Hill, Mountain, Mesa or Crater with its height and radius and click to place it (Shift turns it upside down).
- **Holes**: pick the **Hole** brush on a terrain and drag to cut through the ground; hold Shift to fill it again. Holes cannot be cut during a co-edit session.

**Up to eight ground layers**: the materials of the glTF file in the **Layer material** field are the ground layers, painted with the **Paint** brush, which shows each layer as a picture with its material's name. A file with more than four materials can use up to eight: pick **Paint**, then **New weights for layers 5 to 8**, which adds a second weight image (the **splatmap2** field, the same size as the first). The fields **tiling4** to **tiling7** set how many meters one repeat of layers 5 to 8 covers. The steep-slope and wet-ground rules still use layers 4 and 3. A terrain without the second image looks as before. This needs MkRender 0.52.0 or newer and an engine that has the matching asset and scene modules.

### Scatter layers

A scatter layer paints thousands of copies of one model, such as grass, rocks or small props, onto terrain and floors. They are only for looks: players walk through them, and they are not part of the multiplayer content check.

- **Add**: **Add > Scatter layer**, then **New instance file** in the inspector. Set its **Model**, **Density** and size range.
- **Paint**: with the layer selected, click **Paint** in the inspector and drag with the left mouse button. Copies land on whatever is below. Hold Shift (or click **Erase**) to remove them. Each stroke is one undo step.
- The copies are saved to `assets/terrain/<scene>_<id>.scatter` when you save the scene. Use a layer of its own for a model you want to paint by itself.
- **Limit slope** and **Limit height** keep new copies on ground within those ranges; the readout beside the cursor shows what is under the brush. **Sink** pushes new copies a little into the ground so they don't float on slopes. The brush itself places them upright (see **Lean with ground** below).

**Several models and leaning.** Under **Models** in the inspector, **Add model** mixes more models into the layer (16 at most), and **Share** sets how many of each there are: 3 and 1 give three of the first for each of the second. Which model stands where follows from its place, so the mix also applies to what is painted already, and changing the list or the shares deals the models out again. **Lean with ground** tips each copy with the slope of the terrain under it (0 upright, 1 all the way), for grass, pebbles and rocks. On floors and other objects the copies stay upright. Objects placed by rules get their models and lean the same way. This needs MkRender 0.78.0 or newer, and a game needs the engine modules scene 0.15.0, asset 0.39.0 and render 0.32.0 or newer: an older game draws every copy upright with the first model.

### Placement rules

Placement rules fill a level for you: "trees on gentle slopes, none near paths". They belong to a scatter layer and use its **Model**, **Density** and size range.

1. Add a scatter layer (**Add > Scatter layer**) and choose its **Model** under **Models**.
2. Click **Fill by rules** in the inspector. The usual rules are already on: terrain only, slopes up to 30 degrees, and some distance to paths, objects, water and spawn points.
3. Click **Place**. From then on, every change of a rule places again at once (**Update live**), as one undo step. The line below the buttons says how many were placed and which rules turned spots down.

**Place as** decides what the copies are:

- **Looks only**: copies in the scatter layer, for grass and flowers. Players walk through them. Up to 100,000 in a layer.
- **Solid objects (collide)** or **Decoration objects**: each one is an object of the scene, in the folder `Placed by rules/<layer>`, for trees and rocks. You can select and move them. Up to 2,000 in a layer.

| Rule | What it does |
|---|---|
| **Only on terrain** | Off: also on floors, roofs and other objects |
| **Only inside** | Only inside a closed path or an area box. Draw a path around a wood and choose it |
| **Slope**, **Height** | Only on ground this steep, or between these world heights |
| **Only on layer**, **Not on layer** | Where a ground layer is painted on the terrain, or where it isn't, such as a painted dirt road |
| **Path distance**, **Object distance**, **Spawn distance** | This far from every path object, from walls and other objects, and from spawn points |
| **Near paths** | Only this close to a path, for bushes and lamps along a road |
| **Above water** | Inside a water box, only on ground this much higher than the surface |
| **Layer distance** | This far from what the scatter layers above this one in the Hierarchy hold |
| **In groups** | Groups with open ground between them |
| **Variation** | Another number gives another arrangement |

**Your own changes stay.** When the rules run again, whatever you painted, moved, turned or colored stays as it is, and spots you erased or moved something away from stay empty. **Fill emptied spots** lets the rules use those again. **Take away** removes only what the rules placed.

**The same rules give the same result.** Where things go depends only on the rules and the scene, so after you move a road, only the things near it change. After you changed the terrain or moved paths and buildings, run **Edit > Run all placement rules**.

What the rules placed last is kept in `assets/terrain/<scene>_<id>_placed.scatter`. Commit it together with the scene: without it, everything counts as placed by hand. During a co-edit session a layer's rules can run again, but not for the first time, and **Update live** is off.

This needs MkRender 0.72.0 or newer. A game with a scene module older than 0.13.0 plays such a scene the same, but logs a warning about the unknown fields `rules` and `placed`.

## Sprites

A sprite is an image placed in the world, the way 2D games draw characters, backgrounds and props. Sprites are only for looks: they don't collide and are not part of the multiplayer content check.

- **Add**: drag a PNG from **Assets** into the viewport, or **Add > Sprite** and choose the **Image**.
- **Size**: the object's x and y scale are the width and height in meters. Set **Pixels per meter** instead to size it from the image.
- **Pivot**: the point of the image that sits at the object's position, from 0 to 1 (0.5, 0.5 is the centre; y 0 puts the feet on the position).
- **Sheets**: for an image with several frames in a grid, set **Columns, rows** in the inspector. The inspector shows the whole image with the grid; click a cell to show it (cells are counted from the top left, row by row).
- **Flipbook clips**: to play frames of a sheet, add a row to `assets/tables/sprite_clips.table` in the **Tables** panel (the row name is the clip name; columns: sheet image, columns, rows, first cell, frame count, frames per second, loop) and pick the name in the sprite's **Flipbook clip** list (or write it in the **Clip** field). The clip replaces the object's own image, sheet and cell. A game's view code can also pick the clip and its start time. The animation follows the view clock, not the simulation, so it is the same on every machine in a match and never changes the content check. The 2D template plays clips in its game view, and MkRender plays the clip on the sprite too (the whole **Play animations** switch pauses it on the first frame).
- **Pivot buttons**: the 3 × 3 buttons under the sheet set the pivot to a corner, an edge or the centre, placed like the point they pick on the image.
- **2D projects**: a project made from the 2D template (`view2d true` in `mealkit.project`) opens in a flat front view of the x/y plane. The view doesn't turn: right drag pans, `W`/`S` move up and down, and the wheel zooms. The grid lies on the plane, the move gizmo has only x and y, and the rotate gizmo turns only around z.
- **Pixel snapping**: for pixel art, set `camera.pixelsPerUnit` in `assets/view.tuning` (the **Tuning** panel) to the art's pixels per meter. The 2D template's camera then zooms in whole steps, so every art pixel covers the same whole number of screen pixels (the half height you set is rounded to the nearest such zoom), and it moves on the screen-pixel grid. Sprite positions are not snapped. 0 (the default) turns it off; the 2D template sets 16. Game code of your own calls `render::snapPixelView`.

## Paths

A path is an ordered list of points that an AI character patrols. It is invisible in the game and only the simulation reads it.

- **Add**: **Add > Path**. A path with three points appears at the view's pivot; edit it in the inspector.
- **Points**: each point has its own x, y and z in the object's space, so moving, turning or scaling the path object moves the whole path. **+** adds a point after that one, **-** removes it. The inspector shows the length in meters.
- **In the viewport**: the selected path is drawn as a line with an arrow on every segment and numbered points. Drag a point to move it on the ground (hold `Ctrl` to snap, or the opposite of your snap setting). `Shift` + click on the ground adds a point at the end. `Delete` removes the point under the cursor.
- **Closed loop**: the last point joins the first. An open path is walked there and back.
- **In game code**: `scene::readPath(entity)` gives the points in world space and the length in whole millimeters; the `ai` module's `ai::patrolTarget` walks it (see the module's own docs).

**Along a path.** Select a path, choose a model or prefab under **Place along path** in the Inspector, set the spacing (or **End to end**), the offsets and the collision, then press **Place along path** to build a road or fence. After you move the path or change a setting, **Place again** replaces the objects in its `Along path` folder; one undo brings the previous set back.

## Joints

A joint links two solid objects with a physics constraint. It is invisible in the game and the simulation reads it.

- **Add**: **Add > Joint**. Its position is the anchor, and its local up (+Y) is the hinge or slider axis.
- **Kind**: hinge (turns about the axis), slider (slides along it), spring (a soft distance), fixed (welds the bodies) or rope (may not get farther apart than its length). Spring and rope run from the anchor to body B's own position; their length 0 means "as placed".
- **Bodies**: `bodyA` and `bodyB` are names of `solid` objects; an empty name is the world. **Body A is dynamic** (off by default) and **Body B is dynamic** (on by default) say which of the linked solids start to move; the other stays fixed.
- **Limits**: lower and upper limit from the placed pose, in degrees for a hinge and meters for a slider. 0 and 0 means free.
- **Break force**: in newtons; over it the joint breaks for good. 0 means it never breaks.
- **In game code**: `scene::readJoint(entity)` gives the anchor, the axis and the limits (radians for a hinge); the sandbox sample's `createJoints` creates the links in scene order.

## Hierarchy marks and handles

- **Kind icons**: each row in the hierarchy starts with an icon for its kind (box, model, spawn point, area, light, camera, probe, sprite, other game kinds) drawn in the object's color.
- **Problems**: a `!` after a name marks something MkRender can see is wrong: a model or image file that doesn't load, a sprite without an image, a kind the project doesn't have, a reflection probe that isn't baked. Red is an error, orange a warning; hover over the row for the reason. Field values (missing rows, required fields) are checked by MkEditor, which knows the game's types, and reported in its **Console**.
- **Search words**: besides a name, the search field takes `t:<kind>` (for example `t:spawn`), `is:hidden`, `is:locked`, `is:favorite` and `has:problem`, alone or together. Enter selects everything found.
- **Color tags and favorites**: right-click objects for a color tag, shown as a bar at the row's left edge, or **Favorite**, which lists them at the top of the hierarchy. Both are your own and are not saved in the scene.
- **Selecting**: **Edit > Select all of this kind** selects every object of the selected object's kind that isn't hidden or locked. `Alt+Left` and `Alt+Right` go back and forward through what you selected before.
- **Radius handles**: fields the game marks with `gizmo=radius` (for example a point light's **Range**) show as rings around the selected object with a round handle. Drag the handle to change the value (`Ctrl` snaps to the move step).

## Look Dev

The **Look Dev** tab beside the inspector shows one model on a turning stand under fixed lighting, apart from the scene's lighting: the model clicked in **Assets > Models**, or else the selected object's. Pick a light (Neutral studio, Daylight, Sunset, Night or a `.hdr` from the project) and a lighting model, and try the material's flash and dissolve. Drag the picture to turn the stand and tilt the camera; the wheel zooms.

If the model has **shape keys**, there is a slider for each one, to see a face smile or say a vowel. **Reset** sets them back, and **Copy as code** copies the lines that give the game the same face. The sliders don't change the model. For a model that was cut into pieces, **Pieces** pulls them apart, so you see what it breaks into.

**Reference objects** puts a grey ball, a chrome ball and a color chart beside the model, to judge exposure, reflections and color against something known. **LUT** tries a color grade from `assets/lut/`. **Compare** splits the picture: **A** on the left has its own light, lighting model and LUT, and the settings above show on the right. Drag the white line to move the split. **Hold picture** keeps A as it looks now, so you can change a texture, material or shader and see before and after side by side; **Copy current to A** takes the right side's settings.

The **Materials** page of the Look Dev tab lists the shown model's materials, read only. Click a material to tint its triangles in the picture (click again to clear) and see its factors, the size and format of each texture, its style features (outline, wind, rim, dissolve), the glTF meshes that use it, and what loading ignored (for example clearcoat or a second UV set, marked with `!` in the list). Values are changed in Blender, not here.

## Environment

The **Environment** window edits the open scene's sun, sky, fog, sky HDRI and post processing ({doc}`assets`).

- **Anime look** is for toon and VRM models. It sets **Tone mapping** to **Neutral** and a sun and sky that add up to about full light, so a lit surface shows its texture's own color, and lets only light over white glow (**Bloom threshold** 1.5). The scene's sun direction, fog and sky picture stay. A toon or VRM model put into a new scene that isn't saved yet gets this look by itself, if the scene has no other model and you haven't changed its light; one undo takes back both. Scenes that are saved already change only when you press the button.
- **Tone mapping** has three settings. **AgX** is the default, with soft highlights and calmer colors. **Neutral** leaves colors up to white as they are painted; brighter ones keep their hue and go to white. **Off** shows the same colors, but also turns off exposure, bloom, vignette, grain, the color LUT, the FXAA edge smoothing, the player's brightness and color-blind settings, and HDR highlights. Scenes saved with tone mapping off stay that way: pick **Neutral** to get these back. An engine from before Neutral shows such a scene as if it were **Off**.
- **Smooth edges**, shown with **Off** while the project has no temporal anti-aliasing, turns that on for the whole project.
- **Sky HDRI**: pick a `.hdr` under `assets/textures/`. The first use bakes it into `build/cache/environments`, the same file the engine reads.
- **Reflection probes**: **Bake probes** (or **Bake this probe** in a probe's inspector) draws the scene in six directions from each probe and writes `assets/probes/<scene>_<id>.mkprobe`.
- **Color LUT** and **Grading capture**: the capture saves the view without the LUT to `art/grading/<scene>.png` with a neutral `neutral.cube`; grade both in an external tool and export a `.cube` into `assets/lut/`.

- **Time of day**: choose the hour, the latitude and which way is north. MkRender sets the sun's direction, and with **Colors too** also the sun, sky, ground and fog colors. The scene keeps those values, not the hour.

## Decals

**Add > Decal** places a box that projects a picture onto every surface inside it, along the box's green axis: signs on a wall, dirt, road markings, scorch marks. Pick the picture (a PNG with transparency) in the inspector. The box's width and depth are the picture's size, and its height is how far it reaches through surfaces; turn the box to put the picture on a wall. **Order** decides which decal is on top where two overlap, and **Fades out at this distance** saves work in big levels. Decals are drawn without lighting, and the game shows them with no code or project setting.

## Particle effects

**Add > Particle effect** places an effect in the level: the flames of a brazier, mist over a waterfall, falling petals. Pick the effect in the inspector. The list has the files of the project's `assets/effects`, which you make in MkFx. The object's position says where it plays and turning it turns the effect; its size doesn't matter.

The view plays the effect as the game does, with its light, while you move the object or save the file in MkFx. **View > Play particle effects** switches this off. An effect that doesn't loop plays again after a second in the view, so that you can look at it; in the game it plays once when the level starts. Three things only show in the game: particles that bounce off the level (they pass through it in the view), effects that start on the surface of a model (the view starts them in a ball) and particle shaders of your own.

The game plays the effects with no code. An engine from before placed effects draws a box where the object is; MkRender says so on the object.

## Lights

- **Spot lights**: **Add > Spot light** places a lamp that shines along its blue axis. Drag the handle on the cone's edge to change the angle. **Cookie** is a picture the light shines through, such as window bars or leaves.
- **Area lights**: **Add > Area light** places a glowing rectangle, such as a window, a lit panel or a screen. It shines along its blue axis, and its width runs along the red one. Set **Width** and **Height** in the **Lights** panel or the inspector. **Light type** in the inspector turns a light into a point, spot or area light, and only the settings of that type are shown. While both are above 0, the cone angle and the cookie are ignored. The rectangle itself is not drawn: put a glowing object there if players should see it.
- **Shadows**: tick **Shadow** on a light. The project setting `shadowLocalSlots` says how many shadow tiles there are. A spot light needs one, a point light or an area light six, and the nearest lights get them.
- **Lights panel**: every light of the scene in one list, with its color, intensity, range, cone, shadow and cookie. It says when there are more lights or shadows than the project draws.

## Global illumination

Light bounces: a red wall tints the floor beside it, and a corner the sun does not reach still gets some light. Without the features on this page, shaded surfaces only get the light of the sky, also inside a closed room.

**Everywhere, without placing anything**: turn on **View > Project Settings > Dynamic global illumination**. It works around the camera wherever it goes, with the Pbr and Toon lighting models.

- It follows lamps, the sun, doors and other moving objects with a short delay. Characters, water and see-through things are lit by it but do not pass light on.
- **Dynamic light reach (m)**: how far from the camera it works. Shorter is finer. 48 fits most levels, 24 suits small rooms. Beyond it, surfaces get the light of the sky.
- Give rooms walls and a ceiling with some thickness, 20 cm or more. Light can come through thinner ones.
- It costs graphics card time while something moves, little in a still scene, and works only at the **High** quality level, not in browsers.

**In one box**: for a single room or yard, a volume is enough and costs less. The dynamic one takes its place when both are on.

- **Add > Global illumination volume**, then scale the box over the room or yard that needs it. Turning the box has no effect.
- **Strength**: how strong the bounced light is. 1 is natural.
- The box holds a fixed grid of 8 x 6 x 8 measuring points, so a small box is more exact than a large one.
- One volume is lit at a time: the smallest one the camera is inside, or else the nearest. On entering another one, its light fades in over about half a second.
- It follows moving objects and lights with a short delay. It costs graphics card time while something moves and works only at the **High** quality level.

**From the picture itself**: **View > Project Settings > Screen space global illumination** lets everything lit on screen color its surroundings. Nothing has to be placed and small details bounce light too, but only what is in the picture counts: turn the camera away from a red wall and its tint goes. It works with the Pbr lighting model at the **High** quality level, not in browsers, and is one of the most costly effects. It can be on together with either of the others.

The scene view shows it while the game look is on. Games that call `render::applyPostAreas` (see **Post areas**) need no other code.

## Water surface

**Add > Water volume** places water with waves, reflections, foam at the shore and a view from below. Its top face is the surface. One object is enough for a pond or for a sea that reaches the horizon: make the box as wide as you need, a few kilometers cost no more than a few meters.

- **Color of shallow water**, **Color of deep water**, **How far you see into it**: the water goes from the first color to the second over about that depth. With the camera under water, the view turns murky at the same rate.
- **Wave height**, **Length of the longest waves**: 0 gives a flat surface with small ripples. The waves are only a picture, bodies float on the flat top of the box.
- **Foam**, **Moving sunlight on the ground under water**, **Wet look of the shore**: 0 turns each off.
- **Mirrors the scene**: the surface shows what stands around it instead of only the sky. This draws the scene once more, works at the **High** quality level, and only for the nearest water that has it on.

Scenes from before keep their look: there **Draw the water surface** is off, and a decoration with a water material is the surface. Switch it on and delete the decoration to change over. Games need no code for it.

## Occluders

An **Occluder** is an invisible box that tells the game what blocks the view. Objects completely hidden behind it are not drawn, which saves time in towns and buildings.

- **Add > Occluder**, then place and scale the box inside a thick wall, a building or a hill. Keep it a little smaller than what it stands for. If it sticks out, things behind it disappear while they should be visible.
- Leave openings free: use several boxes around a door or a window.
- A few large boxes work best. Small ones cost time and hide little.
- The scene view leaves hidden objects out as well, so mistakes show up while you work. Occluders do not collide, and they do not change shadows or reflections in water.

New projects from the **empty** template use occluders. In an older project a programmer adds `render::addSceneOccluders(scene, list)` where the view code draws the scene ({doc}`game_code`). Area lights need no code.

**Without boxes**: **View > Project Settings > Cull on the graphics card** with **Skip hidden objects** finds hidden objects by itself, every frame, from what is really drawn. It is meant for scenes with thousands of objects; in a small open scene it costs more than it saves. Animated characters and translucent objects are not covered, and it does not work in browsers. The picture is the same with and without it.

## Post areas

A **Post area** is a box that changes the picture while the camera is inside it: a dark cave, fog in a valley, a bright desert. Tick the groups it sets (exposure, bloom, lens effects, fog, height fog); the others stay as in the **Environment** window.

- **Blend distance**: how many meters outside the box the change fades in.
- **Priority**: where areas overlap, the higher one wins. Among equal ones the smaller box wins.
- A color LUT belongs to the whole scene. An area can't change it.

New projects from the **empty** and **empty2d** templates draw cookies and post areas. In an older project a programmer adds them to the view code ({doc}`game_code`): `render::addSceneLights(scene, lights, &sprites)` with a `render::SpriteTextures`, and `render::applyPostAreas(scene, frame)` after the environment is set.

## Animation

**View > Animation**, or **Animation window** under **Clip** in the inspector, opens a window for the selected object, if its model has animations. A model without clips, such as most VRM avatars, gets them from other files under **Animation files**. Pick a clip, press **Play**, step a frame at a time with `<` and `>`, or drag along the ruler. The window only poses the view; the object's `anim` field stays as it is.

Under the ruler are the events that the animation state files (`assets/animation/<set>.anim`) play along this clip. Pick the state in **State**, then:

- double-click the track, or press **Add here**, to add an event. **Event** is the name of the feedback reaction it plays;
- drag an event to move it;
- pick an event to rename it or **Remove** it.

A change is written to the file at once, and **Undo file change** takes it back. During a shared editing session events are read only.

To see how a state plays, choose **State preview**, then a state file and a state. For a blend state, drag the parameter sliders (or the point in the square) to see how the clips mix. The transition buttons fade to the next state as the game would, whatever their conditions say; with **Follow conditions** ticked, a playing preview also takes a transition by itself when its condition holds. Each layer of the file ({doc}`assets`) has its own state box and sliders below; choose the same state again to replay it. A line in the warning color names a clip or joint this model doesn't have. Tick **Joints** to see the name and position of each joint on the posed character.

Open **Bones** to see which joint of the model is its hips, left upper arm and so on, and which joint of an animation file moves it. Pick another joint if one was not recognized ({doc}`assets`).

To see a character holding something, open **Hold a model at a joint** below the timeline, then pick a joint (a humanoid's are also listed by body part, such as `rightHand`) and a model, and play or drag along the ruler. Drag the handle in the view to place it, with **Move** or **Rotate** (or the W and E keys), or type numbers under **Offset** and **Rotation**. Type a name and press **Save attach point** to keep the joint, offset and rotation in the model's `.import` file. Changes to a saved point are then saved at once, and **Undo import change** takes the last one back. Game code asks for the point by name and places things there with `asset::attachPlace`. The model held in the window is only a preview until you press **Hold it in the game**.

**Hold it in the game** makes the character hold the model in the game and in scenes too, without game code. It saves the attach point if you haven't, and a `hold` line in the model's `.import` file. Each held model is listed below, where you can change the model and its attach point, and choose the events that show and hide it under **Starts on event** and **Ends on event**: without them it is always held. Take out the line with **Remove**.

**Weapon trails.** With the weapon held, press **Add weapon trail**. It saves an attach point at the weapon's base and one at its tip, along its longest side, and adds a trail between them. Where they don't fit, pick one under **Attach point** and drag it in the view: **Keep the held model in place** is on then, so the weapon stays while the point moves.

**Effects and trails** puts particle effects and weapon trails at the saved attach points, without game code. Press **Add effect** or **Add trail**, pick the attach points, and choose the events that start and end it under **Starts on event** and **Ends on event**. A trail runs between two attach points, usually the grip and the tip of the weapon. It shows on the character while you play or drag along the ruler. A particle effect is only marked where it plays. The lines are kept in the model's `.import` file and explained under {ref}`Effects and weapon trails <effects-at-attach-points>`.
### Animation Graph

**View > Animation Graph** (or **Graph** beside **State preview**'s state file) shows a state file as a graph: a box for each state, an arrow for each transition with its condition, and a mark at the state a character starts in. Where a state has several transitions, their numbers are the order they are checked in. A file with layers has one graph for the states under them (**Base**) and one for each layer.

The graph and the Animation window play the same preview on the selected character, with **Follow conditions** on:

- set the **Parameters** on the left and press the **Triggers**. The preview takes the first transition that holds, as the game does: the box of the state it is in is filled, with a bar for its place in the cycle, and the arrow just taken lights up;
- double-click a state to play it; **Restart** goes back to the first state;
- drag a box to move it and the background to move the view; **Arrange** puts the boxes back. Where the boxes are is not saved.

To change the transitions, pick a state or one of its arrows. On the right, choose where each transition goes, type its condition (without the `if`: `speed > 0.5 and grounded`, `end`, or `on push`), move it up or down to change the order, or **Remove** it. **Add transition** adds one, as does dragging from one state to another with Shift held. A change is written to the file at once, and only that transition's line is rewritten; **Undo file change** takes it back. During a shared editing session the graph is read only. States, their clips and settings are written in the file itself ({doc}`assets`).

## Cutscenes

**View > Cutscene** is a timeline for everything in a cutscene: the camera, characters, objects of the scene, sounds, voice, effects, subtitles and events. It edits the project's cutscene files (`assets/cutscenes/<name>.cutscene`, all lines in {doc}`assets`), and the game plays them without code for what is on them.

![The Cutscene window](../_static/cutscene-timeline.png)

**New cutscene** makes one: give it a name and press **Create** to key the camera here. Or first pick **No camera** (the game's own camera goes on), or a glTF with an animated camera (best kept in `assets/models/cutscenes`) and, if the file has several, the animation. Press **Play** or drag along the ruler to see it in the view. Turn off **Look through the camera**, or fly the view with the mouse, to go back to your own camera.

**Adding something**: put the line where it should happen, then press **Add**. Or double-click a row at the time you want, or drag a model from **Assets** onto the timeline.

- **Character or model** puts a model in the middle of the view that only this cutscene shows. Move it with the usual arrows in the view: each move writes a key at the shown time. Go on in time and move it again, and it walks there; the line in the view shows its way.
- **Object of the scene** takes one that is already in the level, to move it, hide it or animate it. At the end it is back in its place.
- Under each one are its rows: **Animation** (from there until the next one; drag the border), **Face** (expressions and shape keys) and **Shown**. Double-click a name to fly to it.
- **Sound**, **Voice**, **Effect**, **Subtitle** and **Event** have a row each. A sound, voice line or effect can come from a character or object. A subtitle can have a speaker, whose mouth then moves.

Drag an item to another time, drag the end of one that has a length, press `Delete` to remove it and `Ctrl+D` to copy it to the shown time. Everything about the chosen item is on the right. Ctrl+wheel zooms the timeline and Shift+wheel moves along it. A change is written to the file at once; **Undo** or `Ctrl+Z` takes it back.

**Cutscene settings** on the right has **Clip**, **Blend in** and **Blend out** (how long the game takes to move to and from its own camera), the length, whether players can move meanwhile and whether their characters are hidden. The preview names sounds and effects at their places; press **Play in the editor** to hear and see them.

A camera made here has keys on its row. The first key is the view as it was when you created the cutscene. To add one, fly the view to where the camera should be, click the time on the ruler and press **Key from view**. A key at the same time is replaced. Click a key to look at it, drag it to another time, or remove it. **Smooth** moves the camera along curves through the keys instead of straight lines, and **Field of view** is the same for the whole cutscene. The keys are saved in `assets/models/cutscenes/<name>.gltf`.

A camera can also be animated in a 3D tool such as Blender and exported as glTF. Its keys are changed there.

A cutscene plays when the game asks for it. In the sample games and projects copied from them, a flow row does that without code: turn the system on in `assets/game.compose` (`use camrig.cutscene` under `kind Match`, and `camrig.cutscene` before `flow` in `order`), then add a row with `run camrig.cutscene.play` and `with <name>`. The empty project templates have no flow rows, so there the game's own code plays it. In multiplayer such a row starts it on the same tick for everyone.

## Project Settings

**View > Project Settings** changes the graphics settings of `mealkit.project`: materials and lighting, shadows, exposure, sky, upscaling and reflections. A change is written to the file at once and the view shows it (with **Game look** on). **Undo settings change** takes it back. During a shared editing session the settings are read only.

**3D resolution** at the bottom is not a project setting. It lowers the resolution of this view only, so you can see what upscaling and sharpening do.

## Shader Costs

**View > Shader Costs** lists what every surface shader of the project adds to the plain material, in instructions and texture samples. Figures over the project's budgets are red. Click a shader to open it in the Material Graph window, and press **Read again** after changing files.

## Assets

The **Assets** window lists models, prefabs, images and scenes, with pictures of models and images (**Pictures**). **Import** copies files from elsewhere into the project: press **+** (**Import assets...**, also in the **File** menu), or drop files from your file manager on the window. A `.gltf` brings the buffers and pictures it names. Files go into the folder they are dropped on, else into `models`, `textures`, `prefabs`, `sky` or `lut` by their type; a file dropped on the view is also placed there. If a name is taken you choose **Keep both**, **Replace** or **Skip**. To only look at a model, use **File > Open scene**. Pictures inside a `.gltf` as data URIs are shown here with a warning in the **Log**, but the game does not read them.

Drag a file into the viewport to place it on the surface under the mouse; right-click it for **Find uses in this scene**. Files are grouped by folder; a search shows one flat list.

Right-click a folder or the empty part of the list to make a new folder, and drag an asset onto a folder name to move it; every place that names it is updated. **Delete** lists the places that use the asset and then moves it to the project's `build/trash` folder without erasing it. **Edit > Undo asset delete** brings back the most recently deleted one.

(character-setup)=
## Character Setup

Drop a character into MkRender, for example a `.vrm` avatar from VRoid Studio, and the **Character Setup** window opens. It also opens by right-clicking a model with a skeleton in the **Assets** window and choosing **Set up as a character...**. Press **Set up** and the character gets:

- **Animations**: when the file has none of its own, those of the project's figures and of `models/animations/starter_clips.glb`, fitted to its skeleton ({doc}`assets`).
- **The toon look**: what an avatar brings is used as it is. Painted materials without one become toon materials, and the start scene gets the **Anime look** if it still has the light of a new project.
- **Hair and clothes that swing**, a face that blinks, and a standing capsule as its **collision** shape, without the spread arms.
- **A place in the game**: **In the game it is** lists the model settings of your project's `.tuning` files, such as **Player model**. Choose **Nobody yet (only for scenes)** to leave the game as it is.

**The height of the game's body** makes what the character bumps into things with as tall as the character. This changes the rules of the game, so recordings made before no longer play: switch it off to keep them. In a game where players and other characters share that height, such as **Co-op third person**, it stays as it is and the list tells you.

Afterwards the window lists what was done and, under **Needs your hand**, what you have to look at yourself, such as a bone that wasn't recognized, a missing texture or a body of another height. **Undo setup** puts the changed files back, except those you changed since.

The setup writes the model's `.import` file and your `.tuning` files, which you can go on editing. It writes no code, so a game whose code doesn't draw characters from a model setting needs that first. The templates **Empty** and **Rules in Luau** and the samples **Arena** and **Co-op third person** do. Racing has cars instead.

The window also says what a `.vrm` file states about its license: whom to credit, and whether it forbids commercial use or passing it on.

## Checking the whole project

**Check all scenes and prefabs** in the [View] menu lists what is wrong in any scene, prefab or cutscene of the project, not only in the open one: lines that would be dropped, missing files, broken prefab links, and cutscenes whose camera file or animation is missing. Click a line of a scene to open that scene and select the object it names. The check reads the files as saved, so save first.

## Playing

**Play** and **Stop** are at the top of the view. MkRender uses the play view of the project's running MkEditor; if none is running, **Play** starts the MkEditor of the project's engine and plays when it is ready, or says why it can't (the engine isn't found or its editor isn't built). **Play** (or **Editor > Play in editor**, `F5`) saves the scene and plays it there, **Play from here** (`Shift+F5`) starts a solo game from MkRender's camera (or at the selected spawn point), and **Stop** (`F5`) ends it. **Look through selected camera** shows a virtual camera's view in the editor, and **Preview** plays a cutscene there.

## Working together

Several MkRender windows can edit one scene at the same time. One window hosts with **File > Host co-edit...**, for this computer only or for the local network, and gives the others the address and the room token; they use **File > Join co-edit...**. All windows need the same MkRender version.

- **Joining late**: you get the scene and the painted terrain, splat maps and scatter layers as they are now, however long the session has been running.
- **Wrong token**: after five wrong tokens from one computer the session refuses that computer for a minute.
- **Saving**: the host saves the project's scene. A window that joined saves its copy under a name of its own.

`mkcoedit_server` (built by the MealKit-Contract repository) runs a session without a window, so nobody's MkRender has to stay open:

```text
mkcoedit_server assets/scenes/arena.scene --lan --token <text>
```

It saves the scene, the painted files and the changed tables into the project every few seconds and when you stop it with `Ctrl+C`. `--port <n>` sets the port, `--save <file>` saves the scene somewhere else, `--save-every <seconds>` sets how often, and `--assets <folder>` names the assets folder when the scene is not in one.

### Merging two people's changes

When two people changed the same scene separately, MkRender can merge the files object by object:

```text
MkRender --project <folder> --merge <base.scene> <ours.scene> <theirs.scene>
```

The result replaces the second file. Changes to different objects, or to different values of one object, are all kept, and so are objects both people added. Where both changed the same value differently, yours is kept, the place is listed, and the exit code is 1.

To have Git do this by itself, add this line to the project's `.gitattributes`:

```text
*.scene merge=mkscene
```

and run this once in each copy of the repository, with the full path to MkRender if it is not on `PATH`:

```text
git config merge.mkscene.driver "MkRender --merge %O %A %B"
```

In the Stats window, **RenderDoc capture** takes a frame when MkRender was started from RenderDoc.

## Comparing versions

**View > Compare Versions** lists what differs between the open scene, with its unsaved edits, and another version of the file. **Last commit** reads it from git (the project has to be a git repository with a commit that holds the scene), **Saved file** reads the file on disk and **Another file...** any scene file, such as a copy someone sent you. Each object is listed as added, removed or changed, with the values before and after; the environment comes first. A click on an object selects it. The list does not follow later edits: compare again to refresh it.

## Command line

| Option | Meaning |
|---|---|
| `--project <folder>` | Open a project |
| `--file <scene\|model>` | Open this file |
| `--select <id>[,<id>...]` | Select objects |
| `--frames <n>`, `--capture <png>` | Exit after n frames, saving a screenshot |
| `--hidden` | Never show the window; it still draws |
| `--check-scene <file>` | Read and write a scene in memory and report whether it comes back the same |
| `--check-prefabs <project>` | List broken links to prefabs and placed scenes, and scenes and prefabs that are behind. The exit code is 1 if there are any |
| `--update-prefabs <project>` | Bring those scenes and prefabs up to date without a window |
| `--merge <base> <ours> <theirs>` | Merge two people's changes to a scene into the second file (above) |
| `--setup-character <model>` | Character Setup without a window, for the project of `--project`. A file from outside is copied into it first. `--character-slot <setting>` names the place in the game (`none`: no place) and `--dry-run` only lists what would be done. The exit code is 1 if it failed |
| `--check-terrain <png\|scatter>` | The same for a heightmap or scatter file |
| `--bake-probes`, `--grading-capture` | Bake every probe / save the grading capture once the scene is open |
| `--editor-play` | Ask the running editor to play the scene once it is found |
| `--render-golden <shots.txt> <folder>` | Draw the graphics regression views ({doc}`../engine_dev/testing`) |
| `--view-mode <n>`, `--lighting <pbr\|toon\|unlit>`, `--pixel <x,y>` | Start in a view mode (0 lit to 16 light clusters, the order of the table in {doc}`editor`), with a lighting model, reading one pixel (automated captures) |
| `--window <name>`, `--window-rect <x,y,w,h>`, `--no-present` | Focus one window by name, window place and size, and running frames without drawing (tests) |
| `--coedit-host <port>`, `--coedit-lan <port>`, `--coedit-join <host:port>`, `--coedit-token <text>` | Start or join a co-edit session at launch (**File > Host co-edit...** and **Join co-edit...** do the same) |
| `--script <file>`, `--check-edits`, `--debug-layer`, `--version` | Test script (one line per frame), compare the scene with its recorded edit operations every frame, graphics debug layer, print the version |
