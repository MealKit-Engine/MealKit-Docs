# Assets

## 3D models (glTF)

- Put `.glb` (recommended) or `.gltf` files under `assets/models/`. In Blender: File → Export → glTF 2.0, format glTF Binary.
- Scenes store model paths **relative to `assets/`**, like `models/tree.glb`.
- On load, meshoptimizer optimizes the vertex cache, overdraw and fetch order, and builds **two more LOD levels** for models with many triangles. Distant objects use the lighter LODs automatically.
- Materials are glTF PBR metallic-roughness, which is what Blender's Principled BSDF exports: base color, normal, metallic-roughness and emissive **textures and factors**, the vertex color (multiplied with the base color), **alpha clip** (glTF alpha mode `MASK`), **alpha blend** (`BLEND`) and **double-sided**. **Unlit** materials (`KHR_materials_unlit`) show their base color whatever the light. Other material features (clearcoat, transmission, sheen, occlusion) are ignored with a warning in the log.
- A material may use the second UV set or a texture transform (moved, scaled or turned). All its textures have to use the same one: a texture that stands elsewhere than the base color is left out with a warning.
- See-through (`BLEND`) parts are lit like the rest and drawn after everything solid, far to near. Inside one model the layers are drawn in material order, so put the top layer (eyelashes over a brow) last. A `BLEND` material with an emissive color on a model without a skeleton keeps the glowing magic look.
- Textures inside the model (PNG or JPEG) are compressed once with mipmaps, to BC7 for color and BC5 for normal maps, and kept in `build/cache/textures` of the project. The first load of a new texture takes a moment; later loads read the cache. Delete the folder to rebuild it. The release build puts the compressed textures into the pack file (see {ref}`pack-files`).
- A solid box with a model collides as the **convex hull of the model's vertices** (concave parts are filled in). Hull points are taken from the original vertices before optimization, so they are the same on every PC.
- The sample models (tree, rock, ring, the textured `props/crate` and alpha-clipped `props/fence` used by `scenes/materials.scene`, and the `props/style_*` models of `scenes/styles.scene`) can be regenerated with `python tools/make_sample_models.py`.

(vrm-avatars)=
## VRM avatars

Put a `.vrm` file (VRM 0.x or 1.0, for example from VRoid Studio) under `assets/models/` and use it like a `.glb`, in scenes and in code. To get a character that is ready to play, drop the file into MkRender: {ref}`Character Setup <character-setup>` gives it animations, collision and its place in the game. The engine reads more from it than from other models:

- **Expressions** are shape keys with the names of VRM 1.0: `happy`, `angry`, `sad`, `relaxed`, `surprised`, `blink`, and `aa`, `ih`, `ou`, `ee`, `oh` for the mouth. So `asset::setMorph(model.morphs, weights, "happy", 1.0f)` works, and [mouth shapes](#mouth-shapes) fit without setup. Names of VRM 0.x are translated (`joy` becomes `happy`). Rules the author set, such as a smile that stops the blinking, apply when the character is drawn. Try the expressions with the sliders under **Shape keys** in MkRender's **Look Dev** window; the rules don't apply there.
- **Bones** have their standard names: `asset::humanJoint(model.vrm, "head")` gives the joint, whatever the author called it.
- **Eyes**: `asset::lookAt(model, target, pose, weights)` turns them to a place, by as much as the author allows. Call it on the pose before drawing, like IK. The target is in the model's skeleton space.
- **Direction**: every avatar faces forward (+z). A VRM 1.0 looks the other way in its file and is turned while loading, and so are the animation files you add to it.
- **Spring bones**: hair, tails and skirts swing as the author set them up, and stay out of the body's spheres and capsules ([swinging hair and skirts](#swinging-hair-and-skirts)).

If hair looks flat black or colors look dull, press **Anime look** in MkRender's **Environment** window ({doc}`scene_editor`). New projects from the templates **Empty** and **Rules in Luau** start with that look.

Not read yet: expressions that change colors or move textures, and the author's license (an exported game's notices list it, {doc}`building_and_shipping`). MToon materials keep their toon shading, outlines, rim light and matcap (see [material features](#material-features)), but not their moving textures.

:::{note}
A VRM file names its author and license. The engine doesn't check them. Read them in the program the avatar comes from or on the page you got it from before you put an avatar in a game: some forbid sharing the file, violent scenes or commercial use.
:::

## Art style: lighting model and material features

The look of a game is mostly chosen, not programmed, and a game needs no shaders of its own. A project can add surface shaders, written by hand or built from a material graph ({doc}`surface_cookbook`). The built-in choices have three parts.

**Lighting model** (Project > Settings, `lightingModel`) sets the shading of the whole game:

| Value | Look |
|---|---|
| `Pbr` (default) | Physically based: soft diffuse light, glossy highlights that follow metallic and roughness |
| `Toon` | Flat bands of light and a hard highlight. The bands come from the **toon ramp** image (`toonRamp`, a path under `assets/`, like `textures/ramp.png`): its first row is read from left (the side away from the sun) to right (the lit side). Empty uses 3 grey steps. |
| `Unlit` | The colors as they are, with no light or shadow (fog still applies) |

The editor shows a new lighting model or a changed ramp image at once. Every lighting model is built into the game, so switching does not make the game stutter.

**Sky HDRI**: in MkRender's **Environment** window ({doc}`scene_editor`), **Sky HDRI** picks a `.hdr` image (an equirectangular HDR sky, for example a free CC0 one from Poly Haven) from anywhere under `assets/textures/`. The sky is drawn behind the scene, and the ambient light and the reflections on glossy and metal surfaces come from it. **HDRI intensity** scales all three and **HDRI rotation** turns the sky (degrees). The sun is still the scene's sun: point it where the sun is in the image. The first use of an image takes about a second to bake; the result is kept in `build/cache/environments`; the release build puts it into the pack file. Without an HDRI the sky and ground colors are used as before. `scenes/hdri.scene` uses the sample sky `textures/hdri/kloofendal_partly_cloudy_1k.hdr`.

**Reflection probes**: indoors or in shade, glossy surfaces should not reflect the open sky. Add a **Reflection probe** object (**Add** in MkRender) where the reflections should be seen from; its size is the box it affects (its edges in the viewport). Press **Bake this probe** in its inspector (or **Bake probes** in **Environment**): MkRender draws the scene in six directions from that point and writes `assets/probes/<scene>_<id>.mkprobe`, which you commit with the scene. Each object uses the probe whose box contains the object's position and whose center is nearest; objects outside every box reflect the sky HDRI. Probes do not blend and do not update while the game runs: bake again after changing the room. The project settings limit the probes per scene (**Reflection probes per scene**, default 8) and their size (**Reflection probe size**, default 128). Light brighter than white is clipped in a probe, because it is captured like the screen. `scenes/probes.scene` shows a mirror ball inside and outside a probe box; `MkRender --project <folder> --file <scene> --bake-probes` bakes from the command line.

**Point lights**: add a **Point light** object (**Add** in MkRender) for torches, lamps and other local light. Its fields are **Light color**, **Intensity** and **Range (m)** (the light fades to nothing at that distance); the editor shows it as a small box in its color. Each object takes the strongest lights that reach it, 4 by default (**Point lights per object** in the project settings, up to 8). A cone angle makes it a spot light, and lights can cast shadows ({doc}`scene_editor`). Game view code can also add short lights, such as an explosion flash, to `FrameParams::lights` for a few frames (the sandbox lights up every push). `scenes/lights.scene` shows three colored lights at night.

**Sun shadows**: the scene's sun casts soft shadows up to **Shadow distance** (40 m) from the camera, fading out at the end. The project settings choose **Shadow cascades** (2: a sharp map near the camera and a coarser one further away, 1 for the cheapest, 3 or 4 to stay sharp over a longer distance) and **Shadow map size** (1024 px per cascade); **Sun shadows** turns them off. **Shadow cascades: crossfade between them** (about 0.15) hides the line where one map takes over from the next, and **Smoother hard shadow edges** makes edges crawl less at the cost of more reads per pixel. **Virtual sun shadows** keeps shadows sharp both near the camera and far away: it draws a very fine map in small pieces, only where something is on screen, and keeps the pieces while nothing in them moves. It uses more video memory (at most about 1 MB for each of **most pages kept**) and does not work in browsers or at the Low quality level. Every visible object casts and receives them, including alpha-masked holes; point lights do not cast shadows. On the reference PC the shadow pass should stay under 1.5 ms (`--benchmark` reports it as `shadow`).

**Higher quality graphics**: these project settings are off by default, so a game looks the same until you turn them on.

- **Physically based shading** (PBR lighting model only): metal and rough surfaces keep their true brightness, highlights stop sparkling on detailed normal maps, and each material's glTF ambient occlusion map and clear coat are used. The shaded side of objects gets darker.
- **Automatic exposure**: the picture adapts to bright and dark places the way an eye does. The scene's **Exposure** still applies on top, and the darkest and brightest correction and the two speeds are settings too. Browsers do not have it.
- **Procedural sky**: in a scene without a sky HDRI, the sky is worked out from the sun. It is blue by day and red at sunrise and sunset, and it lights the scene and its reflections, so changing the sun needs nothing baked. **Haze**, **brightness** and the size of the sun disk are settings.
- **Upscaling**: how a reduced 3D picture (dynamic resolution, or the player's render scale) is brought back to full size. **Bilinear**, the default, stretches and sharpens it. **Edge** follows edges and is meant to go with temporal anti-aliasing. **Temporal** builds the full-size picture from several frames, which looks closest to full resolution; it also smooths edges at full size, and falls back to Bilinear in browsers without a depth texture.
- **Reflection probe blending**: with a distance above 0, probes fade into each other and into the sky over that many meters inside their boxes, instead of each object switching from one probe to the next.

**Skeletal animation**: a model with an armature (exported from Blender with its actions, {doc}`blender`) is a skinned model: up to 256 bones over all its skins, four bones per vertex, and every action becomes a clip baked at 30 frames per second. MkRender's inspector **Clip** box lists the clips; choosing one stores it in the object's `anim` field and MkRender, the editor and the game loop it (the field is view-only and not part of the content hash; `anim run 0.2` starts 0.2 s into the clip). Game view code picks clips through the animation states (below), or plays them itself: `asset::samplePose` for a time, `asset::blendPoses` for cross-fades, `asset::skinPalette`, then `DrawList::addSkinned`. Animation is only drawn: hit boxes and game rules use the simulation's shapes. Code under `sim/` that needs a pose (for example an active ragdoll's target) uses `asset::samplePoseTick`, which gives the same bits on every machine. `scenes/anim.scene` shows the sample figure `models/characters/rig_figure.glb` in its rest pose and three clips.

**Sharing clips between characters**: several characters can play clips from one file, also when their skeletons differ. Export the armature with its actions and no meshes, for example to `models/moves.glb`, select an object with the character's model in MkRender and add the file under **Animation files** in the inspector. Its clips are then in the **Clip** box, and animation states and game code find them by name like the model's own. On the same skeleton, bones are matched by name; a bone the file does not move keeps the character's rest pose, so a character may have extra hair or skirt bones. If two files have a clip of the same name, the model's own clip wins, then the file added first. The poses are in memory once for all characters with the same skeleton. Only bones are shared, not the values of shape keys. The choice is saved as an `animations` line in the model's `.import` file.

Every 3D project has `models/animations/starter_clips.glb`: a plain figure with elbows and knees and the clips `idle`, `walk`, `run`, `jump`, `fall`, `land`, `sit`, `clap`, `nod` and `cheer`. {ref}`Character Setup <character-setup>` adds it to a character that has no animations. By hand, add it under **Animation files** to give them to a character. A clip whose name the character already has is left out, and a character without elbows or knees shows less of `sit` and `clap`.

**Characters with different skeletons**: when the file's skeleton has other bone names or proportions, its clips are fitted to the character while the model loads. For example, a VRM avatar can play the sample figure's clips. MealKit recognizes the bones from the avatar's own list (VRM) or from common names: Blender and Rigify, Mixamo, Unreal, VRoid, 3ds Max and MMD. Bones keep the character's lengths, the movement of the hips is scaled by leg length, and a T-pose and hanging arms work together. Changes in the size of a bone are left out. Feet may slide a little, and hands may not touch exactly where they did on the original character.

To see what was recognized, select the character, open **View > Animation** in MkRender and open **Bones**. Each row shows a bone, the joint of this model and the joint of the animation file. If a row is wrong or says **(none)**, pick the right joint. The choice is saved as a `bone` line in the `.import` file of that model, for example `bone leftUpperArm Arm_L_01`, or `bone jaw none` to leave a bone out. **Recognize again** removes these lines. Masks, root motion and IK in animation state files also find a bone under the other skeleton's name, so one state file can serve both characters.

**Animation states**: one file per character kind, `assets/animation/<set>.anim` (the set is the file name, for example `pawn.anim`), says which clip a character plays and when to switch, so idle/run/jump/attack switching is data instead of code. Double-click it in the **Assets** panel to edit it in the **Text** window, which checks it when you save. Each `state` block is one state, and the first one is where the set starts:

```text
@format anim 1

state idle
  clip idle
  -> move if speed > 0.6 and grounded
  -> attack on attack

state move
  blend speed
    idle 0
    walk 1.5
    run 4
  blendIn 0.2
  event 0.25 Footstep
  event 0.75 Footstep
  -> idle if speed < 0.4
```

`clip` plays one clip; `blend <parameter>` followed by indented `clip value` lines blends clips by a parameter (for example `speed`). `->` lines are transitions, checked in order, and the first one that holds wins: compare a parameter with `> < >= <= == !=`, `grounded` / `!grounded` for on and off, `end` when a non-looping clip has finished, join conditions with `and`, or `on <trigger>` for one-off triggers. `blendIn` cross-fades into the state, `loop false` plays a clip once, `speed` changes the playback speed. `event <point> <reaction>` plays a feedback reaction at the character at that point of the clip's cycle (0 to below 1): the reaction's sound and effect. Game view code sets the parameters every frame and calls `asset::updateAnim` and `asset::animPose` (`AnimParams::set("speed", ...)`, `AnimParams::trigger("attack")`); the sandbox pawns use the `pawn` set with `speed`, `grounded` and a `push` trigger. Changes to the files apply while the game runs. Like clips, states are only drawn and never change the game's rules.

**Animation layers**: a layer plays on top of the states, for example an attack with the upper body while the legs keep running. Write it in the same `.anim` file, after the character's own states:

```text
layer upper
  mask spine
state none
  empty
  -> shoot on fire
state shoot
  clip shoot
  loop false
  -> none if end

layer breath
  additive
state breathe
  clip breathe
```

- The states after a `layer` line belong to that layer, up to the next one, and work like the others: clips, blends, transitions and events. The first is the layer's entry state. Transitions stay inside the layer. Layers apply from top to bottom.
- `mask <joint>` limits the layer to that joint and everything under it. `mask <joint> 0.5` does so by half. Write several lines to add joints or to leave some out (`mask head 0`); the nearest named joint above a bone counts. Without a mask the layer moves the whole body.
- `empty` in place of a clip: the state shows what is under the layer. `blendIn` fades the layer in and out.
- `weight <parameter>` sets how strongly the layer shows, from 0 to 1. A number works too. At 0 its events don't play.
- `additive` adds the clip's movement to the pose under it instead of replacing it, for breathing, recoil or a flinch. The movement is counted from the clip's first frame. `additive <clip>` counts from the first frame of another clip: for aiming up and down, use `additive aim_center` and a state that blends `aim_down`, `aim_center` and `aim_up` by a `pitch` parameter.
- Shape keys follow a layer whose clips move any, whatever its mask. `rootMotion` works only in the states before the first layer.

The game code stays the same: every layer sees the same parameters and triggers. In multiplayer, set both from the simulation (the pawn's state and tick events), as for the other states, so every player sees the attack. A trigger is missed by someone who joins late; for something that lasts, such as aiming, use a parameter (`-> aim if aiming`). Hit boxes don't follow layers.

**Blend spaces, IK and root motion**: `blend <x> <y>` with two parameters makes a 2D blend space: the indented lines are `clip x y` (`idle 0 0`, `walk 0 1`, `left -1 1`) and the clips are mixed by how close the two parameters are to each point. `rootMotion <joint>` names a root joint (`hips`) in a state: the clip's horizontal travel is taken out of the pose, so the character stays where the game put it, and `asset::animRootDelta` gives the travel of the last update. Add it to an `asset::RootOffset` (it eases back to zero) and draw the model displaced by it; the game's own movement never reads it. `asset::MotionWarp::make(clipTravel, wantedTravel)` turns and stretches that travel so a melee swing lands on its target. **Two-bone IK** (feet on terrain, hands on objects, aiming) is set up in `assets/tables/ik.table`: row id `<set>.<chain>` and the joint names **Root**, **Mid**, **Tip** (thigh, knee, ankle), an optional **Pole** direction the knee bends towards, a default **Weight** and the **Ankle** height above the sole. Game view code finds the chain with `asset::IkChains::find`, picks a target (`asset::groundTarget` for a foot, with the terrain height under it) and calls `asset::solveTwoBone` on the pose before drawing. All three are view side only and never change the game's rules.

When the game itself should move the character as far as the clip does, write `rootMotion <joint> sim`. The travel is taken out of the pose and nothing is added when drawing, because the simulation plays the same clip's movement from `assets/tables/motion.table` ({doc}`game_code`). `rootMotion <joint> sim y` takes the up and down travel out too, for rows with **Vertical**.

**Faces (shape keys)**: a model's shape keys ({doc}`blender`) move with the clips that have values for them, blended like the poses. Game view code sets some on top: `asset::animMorphs` gives the weights of the character's animation state, `asset::setMorph(model.morphs, weights, "smile", 0.7f)` changes one by name, and `render::addDeformed` draws the character with them. `asset::blinkWeight(seconds, seed)` blinks every few seconds, and `asset::talkWeight(seconds, seed)` opens and closes a mouth like speech while a line is spoken. For lips that follow a recording, see [Mouth shapes](#mouth-shapes). The co-op sample's `view/Draw.cpp` (`drawHero`) shows all of it with the hero model `models/characters/hero.glb`.

(mouth-shapes)=
**Mouth shapes**: for a sound event with `mouth true` ({doc}`sound`), `audio.mouthShapeOf("guard")` gives the shape of the lips while the character guard says a line: how much of **a, i, u, e, o** is heard in the recording. It works in any language, and there is nothing to prepare. `asset::setMouth(model.morphs, weights, shape)` puts it on the face. It finds the shape keys by the names that VRM, Oculus, VRChat, VRoid, MMD and ARKit faces use, or moves a single key called `mouthOpen`. `asset::talkShape(seconds, seed)` makes up a talking mouth when there is no recording. The `dialogue` module does this for the lines of its scripts.

**Cloth**: a material with the **Cloth reach** feature in Blender swings: a character's cape follows the body and slides over it, a flag on a scene object moves in the wind. For scene objects, keep one `asset::DeformStates` in the view, call `begin(viewTime, wind)` once per frame and pass it to `render::addModel` with the object's id. The scene view of the editor moves cloth too. Cloth touches the body it hangs on and the floor height you give it, not the walls or other characters.

(swinging-hair-and-skirts)=
**Swinging hair, tails and skirts**: bones of a model can swing after the character. A VRM avatar brings them along. For any other model with a skeleton, or to change an avatar's, write lines in the `.import` file next to the model (`models/hero.glb.import`, the file MkRender also keeps its import settings in):

```
@format import 1
spring 1.5 0.4 0.1 0.02 hair_root
spring 0.8 0.3 0.3 0.03 skirt front
springcollider 0 0 0  0 0.15 0.02  0.1 head
```

- `spring <stiffness> <drag> <gravity> <radius> <bone>`: this bone and all bones below it swing. Stiffness pulls them back to the animated pose (0.5 is loose, 4 is stiff), drag from 0 to 1 stops them sooner, gravity from 0 to about 1 makes them hang, and the radius in meters is how thick they are against the colliders. When two lines cover the same bone, the later one counts.
- `springcollider <x y z> <x y z> <radius> <bone>`: a capsule between two points that moves with the bone and keeps the swinging bones out. Give the same point twice for a sphere. The points are in meters from the bone, along its own axes.
- `springs off`: leaves out the spring bones of a VRM file.

The editor shows a changed file at once. The bones swing wherever a model is drawn with its `asset::DeformState`, as cloth does: `render::addDeformed`, `render::addModel` with `DeformStates`, or `SceneDraw` with `options.deforms`. Check `model.deforms()` to see whether a model needs that. Without it they keep the animated pose. A character that runs fast swings its hair less than the VRM specification says, so that it doesn't fly level behind it all the time. Wind does not move spring bones. Like cloth, they are only drawn: they never change the game's rules, replays or what other players' games compute, so each player may see a strand in a slightly different place. Don't use them for anything a rule depends on.

Both are only drawn: they are never part of the game's rules or the content hash, and two players may see a different fold.

(effects-at-attach-points)=
**Effects and weapon trails**: a sword that leaves an arc of light, a hand that sparks, a torch that burns. They stay at attach points of the model and need no game code. Add them in MkRender ([View] > Animation, **Effects and trails**) or write lines in the `.import` file next to the model:

```
@format import 1
attach blade_base 0 0.1 0 0 0 0 hand.R
attach blade_tip 0 1.1 0 0 0 0 hand.R
attach grip 0 0.05 0 0 0 0 hand.R
trail blade_base blade_tip 0.25 #9FE8FF add on SwordOn off SwordOff
effect sparks blade_tip on SwordOn off SwordOff
effect aura blade_base
hold models/weapons/sword.glb grip on Draw off Sheathe stay
```

- `attach <name> <x y z> <rotation x y z> <joint>`: a place on the model, in meters and degrees from the joint, which MkRender writes with **Save attach point**. For a model without a skeleton, such as a sword of its own, write `-` as the joint.
- `effect <effect> <attach point>`: plays `assets/effects/<effect>.fx` there, turning with the joint.
- `trail <attach point> <attach point> <seconds> <color>`: a ribbon between the two points that fades within that time (up to 10 seconds). Add a second color for its end, `add` to make it glow, and `picture <file>` for a picture under `assets`: its top is the blade as it is now, its bottom the end of the trail, and its left side lies at the first attach point.
- `hold <model> <attach point>`: keeps another model there, such as a sword in the hand, turned with the point and at the character's size. Its own effects and trails play with the character's events. What the held model itself holds is left out. MkRender writes the line with **Hold it in the game** ({doc}`scene_editor`), and an exported game packs the model.
- `on <event>` and `off <event>`: the `event` lines of the character's `.anim` file that start and end it. Without `on` it always plays. When the animation state that started it ends, it ends too, so an attack that is broken off leaves nothing behind; write `stay` at the end of the line to keep it until `off`.

```text
state slash
  clip slash
  loop false
  event 0.2 SwordOn
  event 0.6 SwordOff
  -> idle if end
```

An event at exactly 0 plays only when a clip repeats, not when the state starts: write `0.01` there. An event can switch a line and play a feedback reaction of the same name at once.

They play wherever a model is drawn with its `asset::DeformState`, like swinging hair, and on models in a scene. For lines with `on`, game code gives the character's animation to the draw call once: `render::addDeformed(..., floor, &anim.instance)`. A weapon drawn as a model of its own can have lines too: draw it with `addDeformed`, its own deform state and the character's animation. Effects and trails are only drawn: they never change the game's rules, replays or the content hash. The attach points themselves are part of the content hash. A mod's models must be cooked again after a change to these lines.

(material-features)=
**Material features** are set per material in Blender's MealKit material panel ({doc}`blender`): outline, toon shading, wind sway, rim light and dissolve. A model can mix materials with and without features. **View > View Mode > Material Features** in the editor shows which material uses which feature. Toon shading and outlines of a single material are set in MkRender ({doc}`scene_editor`).

**Per-object values** change while the game runs: a white flash (for example when a character is hit) and the dissolve progress. The game's view code sets them on the object it draws ({doc}`game_code`).

`scenes/styles.scene` in the engine folder shows all of it; the graphics tests draw it with each lighting model.

**Post processing and color grading**: the scene is drawn in HDR and one full-screen pass turns it into the picture: AgX tone mapping (the same family as Blender's default view, so colors match what you saw in Blender) or the neutral one (toon colors as painted, {doc}`scene_editor`), exposure, bloom around light brighter than **Bloom threshold**, a color LUT, vignette, film grain, chromatic aberration and FXAA anti-aliasing. The values belong to the scene: the **Post-processing** section of MkRender's **Environment** window edits them and the scene file keeps them as `post` lines (view-only, not part of the content hash). To grade colors, press **Grading capture**: MkRender saves the view without a LUT to `art/grading/<scene>.png` with a neutral `neutral.cube`. Grade the picture in DaVinci Resolve, Photoshop or another tool, export a 3D `.cube` LUT (32 points is best; other sizes are resampled) into `assets/lut/`, and pick it under **Color LUT**; a changed file is picked up again while the editor is open. Players can turn bloom, film grain, chromatic aberration and anti-aliasing off in the settings, and the color-blind modes are folded into the same LUT. The pass should stay under 1 ms on the reference PC (`--benchmark` reports it as `post`). `scenes/post.scene` uses every effect with the sample LUT `lut/warm.cube`.

## Cameras and cutscenes

**Virtual cameras**: add a **Virtual camera** object (**Add** in MkRender) for each way the game can be seen. The camera brain shows the active camera with the highest **Priority** and blends to a new one over its **Blend time** (`EaseInOut`, `Linear` or `Cut`). **Body kind** decides where it stands: `ThirdPerson` is a spring arm behind the target that the player turns and that pulls in when a wall is in between (pulled in closer than **closeDistance**, as with a character backed against a wall, it rises by up to **closeRise** and tips down by up to **closePitch**, so it looks over the character's head instead of from inside it; from engine 0.9.117, `closeDistance 0` switches that off), `FirstPerson` sits at the target's eyes, `TopDown` looks down at a fixed angle, `Orbit` circles the target (or its own position) at **Orbit speed**, `Rail` moves along the objects named in **Rail path** to the point closest to the target, `Fixed` stays where it is placed, and `Free` is a spectator camera. **Follow target** and **Look-at target** are object names; an empty follow target means the Pawn the player possesses. **Dead zone** and **Follow damping** keep the camera calm while the target moves a little. A **Field of view** of 0 uses the player's setting. Without any active camera the game's own default camera is used (the sandbox: a third-person camera from `view.tuning`).

Game code never moves the camera itself. Game view code keeps one `camera::Brain`, gives it the player's look and zoom input, the possessed Pawn's position, the feedback shake and a wall ray every frame (`BrainInput`), and only switches cameras with `setActive(name, on)` and `setPriority(name, value)`. The sandbox turns on the arena's `results` camera when the match reaches its results.

**Cutscenes** put a camera, characters, moving objects, sounds, voice, effects and subtitles on one timeline. Make them in MkRender's **Cutscene** window ({doc}`scene_editor`) without writing text. Each cutscene is one file, `assets/cutscenes/<name>.cutscene` (the name is the file name):

```text
@format cutscene 2
file models/cutscenes/intro.glb
blendOut 0.6
hidePlayers true
event 0 CutsceneStart
actor Mina models/characters/mina.vrm
  key 0 -3 0 2 turn 0 90 0
  key 2 0 0 2 turn 0 90 0
  anim 0 run
  anim 2 wave once blend 0.3
  face 2 happy 1
object Big Gate
  hide 3
  show 5
sound 2 door_open at Big Gate
voice 2.2 mina_hello at Mina
effect 2 spark for 3 at Mina
subtitle 2.2 2.5 Mina: cut.hello
```

| Line | Meaning |
|---|---|
| `file`, `clip` | The camera: a glTF with an animated camera, keyed in MkRender or made in Blender, and the animation's name (leave it out for the first). Without `file` the game's own camera goes on |
| `blendIn`, `blendOut` | Seconds from and back to the game camera |
| `blockInput false` | Players can keep moving |
| `hidePlayers true` | The players' characters aren't drawn, for a cutscene with characters of its own. The game's drawing code asks `Brain::hidesPlayers()` |
| `length <seconds>` | How long it takes. Left out: until the last thing on it is over |
| `event <seconds> <reaction>` | Plays a feedback reaction |
| `actor <name> <model>` | A character or model that only this cutscene shows |
| `object <name>` | An object of the scene, by its name. At the end it is back where it was |

The indented lines under an actor or object:

| Line | Meaning |
|---|---|
| `key <seconds> <x> <y> <z> [turn <x> <y> <z>] [scale <times>]` | Where it is, in meters and degrees. It moves from key to key on a curve; a line `straight` makes the way straight |
| `anim <seconds> <animation> [once] [blend <seconds>]` | The model's animation from then on. `once` stays on its last frame |
| `face <seconds> <shape key> <weight>` | An expression or shape key of the model, 0 to 1. Characters blink by themselves, and their mouth moves while a subtitle has their name |
| `show <seconds>`, `hide <seconds>` | From then on it is shown or hidden |

`sound`, `voice` and `effect` lines are `<seconds> <name> [for <seconds>] [at <object>]`: a sound event, a voice line or an effect of the project, where that actor or object is at the time. `subtitle <seconds> <how long> [<who>:] <text>` shows a line; write a key of the strings files instead of the text to have it in every language, and name the speaker with a key `speaker.<who>`. Players who turned subtitles off don't see them.

All this is only for the eye and the ear. A moved object's collision stays where it was, objects attached to a moved object don't come along, and an object that the game's own code draws can't be moved (MkRender says so beside it). To have players choose an answer, start a dialogue when the cutscene is over ({doc}`modules`).

Game view code calls `Brain::playCutscene(cutscenes, "intro")`; the sample games play one from a flow row without code ({doc}`scene_editor`). In multiplayer, start a shared cutscene from something the simulation decides (a tick event or a match phase), so every player sees it on the same tick; the simulation keeps running and only input is held back. The sandbox plays `intro` during the countdown. Solo staging, like a camera on your own death, can start at once on the view side.

Files of before (`@format cutscene 1`: a camera and events) play as they did.

**Previewing in the editor**: select a virtual camera in MkRender and choose **Editor > Look through selected camera** to see the editor's viewport through it (in edit mode there is no Pawn to follow, so a follow camera stands where it is placed). MkRender's **Preview cutscene** button (a cutscene name next to it) plays a cutscene in the editor's viewport, with its event sounds, and returns to the editor camera at the end. Esc, or looking around with the right mouse button, stops either preview.

## Model kinds

The kind of a model is the **first folder under `assets/models/`**: `characters/` (a character), `environment/` (a background) or anything else (a prop, for example `props/`). The kind only decides the draw settings. Triangle, texture size, bone and material limits per kind, and the load warnings that went with them, were removed on 2026-12-14: the graphics settings decide the real cost ({doc}`performance`).

- The one setting per kind is the small-object distance cull, **Cull below screen size** (`cullCharactersSize`, `cullPropsSize`, `cullEnvironmentSize` in **Project > Settings**): instances smaller on screen than this are not drawn. Characters and environment default to 0 (always drawn), props to 0.004 (about 2.5 pixels of radius at 720p).
- The Blender add-on's **Check** lists what the engine will not show the way Blender does, and shows the triangle count as information ({doc}`blender`).

## Changing assets while the editor is open

The editor reloads changed files by itself, so an artist can export from Blender and look at the result without restarting:

- **Models**: every half second the editor checks the model files the scene uses. A changed (or newly created) file is loaded again and every object using it shows the new model. The status bar says `Reloaded model: models/tree.glb`. If the new file cannot be loaded, the log says why and the old model stays.
- **Scene**: if the open scene file is changed outside the editor (for example by a merge or another tool) and you have no unsaved changes, the editor opens it again and keeps the selection. With unsaved changes it only warns; saving then writes over the file on disk.
- **During play** nothing is reloaded, because a model's collision hull is simulation data that every player must share. Files changed during play are picked up when you stop. The changed model then also changes the content hash, so it takes effect for multiplayer from the next play.

## Where numbers go

Numbers are not constants in code. Each kind of number has one place, chosen by what it affects (the engine's {engine}`coding model <docs/CODING_MODEL.md>`, "Where do numbers go"):

| Kind of value | Place | Edited in |
|---|---|---|
| Game rules (speed, mass, chance, cooldown) | `MEALKIT_STRUCT(Tuning)` → `assets/game.tuning`, read as `world.tuning` | Tuning panel, Game tab |
| Values that differ per map (areas, counts, heights) | Scene objects; ranges and heights are the position and size of an **area object** | Viewport and inspector |
| Many rows of the same shape (weapons, items, enemy kinds) | Definition table `assets/tables/*.table` | Tables panel, or a spreadsheet through CSV |
| Data with its own shape (animation states, cutscenes, input bindings, feedback, dialogue scripts) | Its own text file (`assets/animation/`, `assets/cutscenes/`, `assets/input.bindings`, `assets/game.feedback`, `assets/dialogue/`) | Text window (double-click in Assets), Feedback panel for feedback |
| Values that are only seen (camera, colors, effects) | `MEALKIT_STRUCT(ViewTuning)` → `assets/view.tuning`, read as `ctx.viewTuning<ViewTuning>()` | Tuning panel, Display tab |
| Whole-project settings | `mealkit.project` | Project > Settings |

Code keeps only unit conversions, algorithm constants and trivial values such as 0 and 1. SimCheck warns about other float literals in `sim/` (`SIM012`); an algorithm constant is marked with `// const-ok: <reason>` at the end of the line.

### Time values

Time values (cooldowns, respawn delays) are declared with the `Ticks` type: `MEALKIT_FIELD(Ticks, respawn, Ticks::seconds(1.5f), "...")`.
Files and the editor show seconds; on load the value is rounded once to whole ticks, and `sim/` code uses ticks only (`TickTimer::start(tick, world.tuning.respawn)`).

### View tuning

View tuning is not part of the content hash, so it can differ between players and changes apply at once, even during multiplayer play: the engine reloads `assets/view.tuning` when the file changes.
Colors use the `Color` field type (`#RRGGBB` in files, a color picker in the editor). `sim/` code cannot include `view/` headers, so the simulation never reads view tuning.

### Area objects

A scene object kind declared with `kObjectFlags = mealkit::reflect::kObjectArea` is an invisible box. The editor draws only its edges, and you pick it by clicking an edge. The game does not draw it; it reads the box with `scene::areaBounds()`.
In the example, the match area's floor is the fall height and its top is where fallen boxes are dropped again, and box spawn areas hold the number and kind of boxes to scatter.

### Definition tables

A table has a row type declared with `MEALKIT_STRUCT` and is registered with `MEALKIT_TABLE(Row, "tables/props.table", 0)`. The file has a `row <id>` line followed by that row's values.
Other data points at a row with a `RowRef<Row>` field (the row id in files, a dropdown in the editor). The game reads tables with `data::loadTable` when a match starts, and simulation code reads rows by number.
In a table tab (Assets > Data > Tables, `Ctrl+T`) you add, copy, delete and reorder rows, edit cells, and see every reference to a missing row id. **CSV import and export** let you balance a table in Google Sheets or Excel: the first column is `id` and the other columns are the field paths. Importing replaces the table, so choosing a file first opens a preview that lists the changed cells (the value now and the value in the file), the rows that would be added or removed, and what to check before accepting: columns the file lacks (their values go back to the default), ids or values a spreadsheet turned into dates, numbers it rounded to the cell's decimals, and a file saved in the local code page instead of UTF-8 (save it as "CSV UTF-8"). Nothing changes until you press **Import**; it is then one undo step. The table remembers the last CSV you imported or exported (in `build/editor/table_csv.txt` of the project, which stays out of git), and **Reimport** in the menu of the import button runs the same preview on that file again after you saved it from the spreadsheet.
A table registered with `reflect::kTableView` is display-only and stays out of the content hash.

**Copy and paste cells**: click a cell to pick it and shift+click another to extend the range (the `id` column counts as the first cell). `Ctrl+C` copies the range as tab-separated text, which Excel and Google Sheets paste as cells, and `Ctrl+V` pastes what they copied starting at the top-left cell of the range. One copied value fills the whole range. Cells that don't accept the text (a word in a number column, a duplicate id) are skipped and counted in the status line, and the rest of the paste still applies. Rows past the end of the table are not added.

**Change numbers by a percentage**: pick a cell range as above, type a percent next to the row filter (`+10` is 10 percent more, `-20` is 20 percent less) and press **Scale Selected**. Only number cells of the range change (integers round to the nearest whole number, times are scaled in seconds); the `id` column, text, choices and colours are left alone. The status line counts what changed, and one undo brings everything back.

### Tables a tool writes

Some games also read tab separated tables of their own (`content/<name>.txt`), often written by a tool, such as places measured from original art. When the project has a `content/tables.txt` that describes them, the Tables panel lists them after the definition tables, with the name, unit and meaning of each column.

- Changing a row of a table that a tool writes puts the corrected row in `content/hand/<name>.txt`, which no tool writes, so running the tool again keeps your change. Those rows are tinted, and one button gives the tool's row back.
- A table written by hand changes in place.
- These tables are not shared in a co-edit session.

Programmers read them in the game with `data::mergeHandRows` ({engine}`modules/data/include/mealkit/data/TextTable.h` describes both files).

### Rule rows

With the `objects` source module, designers build map gimmicks from table rows instead of new code. Programmers declare the list of effects (such as a speed multiplier) and a row type with four fields: when (`Enter`, `Inside`, `Exit`, `Timer`), effect, amount and duration. Each row goes in `tables/rules.table`, and a rule zone (an area) or a rule timer placed in the scene picks a row, for example "inside the mud: speed ×0.6". A duration of 0 means the effect lasts while the player is inside, or while the timer is on. The rows are table data in the content hash, so every peer runs them the same way. The module's docs ("Rule rows") show the code to add.

## Game text and languages

Text that players see is never written in code. Each language has a string table `assets/strings/<language>.txt` with one `key = text` per line:

```text
# assets/strings/ko.txt
menu.start = 시작
hud.score = 점수 <1>{score}</1>점
```

The view side uses only keys: `ctx.strings.get("menu.start")`, or `ctx.strings.format("hud.score", {{"score", "12"}})` to fill the `{name}` places.
`\n` is a line break. Numbered tags such as `<1>...</1>` mark text spans with their own style; the game UI reads them, and translators only move them.

- A game starts in the player's system language when `assets/strings` has it, otherwise in `language` from the project settings (`ko`). The language picked in the settings screen, or with `--lang en`, comes first.
- A key missing in the chosen language comes from the default language; a key missing everywhere shows the key name and logs one warning.
- The tables are reloaded when they change.
- A mod's folder can bring its own text and pictures: after `setAssetOverlays({folder})` (`mealkit/platform/Paths.h`), `<folder>/strings/<language>.txt` is read over the project's table and `<folder>/textures/` is searched before the project's.
- **Every character must be in a font.** Before the game builds, `mealkit_stringcheck` checks that each character of the tables is in one of the fonts in `assets/fonts` (`.ttf`, `.otf`, `.ttc`). A missing one stops the build with `error STR001` and the line. Put a font's license next to it as a `.txt` file; the release build adds it to the notices.

The example uses Pretendard (SIL Open Font License) for Korean and English.

### Drafts in other languages

Write the text in your project's language, then let an AI assistant or a translator make first drafts of the other languages. `tools/translate.ps1` in the engine folder keeps track of what needs a translation and what a person has reviewed. It translates nothing itself and sends your text nowhere.

With [MealKit-MCP](tools.md), ask the assistant for drafts, for example "draft the Japanese and French text". Without an assistant:

```bat
tools\translate.ps1 status  -Project D:\Games\MyGame
tools\translate.ps1 todo    -Project D:\Games\MyGame -Language ja -Out ja.json
tools\translate.ps1 write   -Project D:\Games\MyGame -Language ja -From drafts.json
tools\translate.ps1 approve -Project D:\Games\MyGame -Language ja -Keys menu.start,hud.score
```

`todo` lists the lines that are new or whose source text changed, with the comment above each one, so a short comment helps the translator. `drafts.json` is one object of keys and translated text: `{"menu.start": "..."}`. `status` also accepts `-Languages all` to count what every language lacks.

The rules:

- `write` adds lines as **drafts** and records them in `art/translations/<language>.txt`. Keep that folder in version control. The game doesn't ship it.
- A line you wrote by hand, approved, or edited is **reviewed** and is never overwritten. When its source text changes, a new draft is kept beside it as a suggestion. `approve -Keys ... -UseSuggestion` takes the suggestion, and `approve -Keys ...` keeps your line.
- `approve -All` marks every up-to-date draft as reviewed.
- Run `track` once on a project that already has translations, so that later changes of their source show.
- A line is refused when its `{name}` places or `<1>` tags differ from the source, or when it has a character that none of your fonts has. For Japanese or Chinese, first add a font that has those characters to `assets/fonts`. A translation much longer than its source gets a warning.
- MkUI's `--layout-check --game-lang ja` lists text that doesn't fit its screen.

`check` goes through every translated line and fails on a mistake.

### Names of your fields in the editor

The names that [Tuning], [Simulation State] and the inspector show for your own data come from the code: the label of a `MEALKIT_FIELD`, its `group=`, and a scene object's `kObjectLabel`. Write them in English. For an editor in another language add `assets/strings/editor.<language>.txt` with one `English = translation` per line:

```text
# assets/strings/editor.ko.txt
Jump pad = 점프대
Jump power (m/s) = 점프 힘 (m/s)
```

A name without a line stays English. The file is read when the project opens. It isn't a language of the game, so players never see it.

## Content hash

When the scene's collision data, model files, tuning values, simulation tables or dialogue scripts (`assets/dialogue/`) change, the content hash changes. Peers using different data are refused when they connect. View tuning and display-only tables are not included.
