# Photo mode

Photo mode lets players stop the game, fly a camera of their own around and save pictures larger than the window. It is built into the engine: a project turns it on, gives it keys and a panel, and has nothing to do in code. It works in the finished game and while playing in the editor. The co-op sample has it on the P key (Back on a gamepad).

## Turning it on

1. Set `photoMode true` in `mealkit.project`, or tick it under Project > Settings.
2. Copy the `photo.*` actions from the co-op sample's `assets/input.bindings` into yours. `photo.toggle` opens and closes it; the others work only inside it, so they may use the same keys as your game.
3. Copy `assets/ui/photo.ui` and the `photo.*` texts of `assets/strings/`. Without the panel photo mode works too, just with nothing on the screen.

| Project setting | Meaning |
|---|---|
| `photoMode` | On or off (off by default). |
| `photoModeDistance` | How far the camera may leave the place where it started, in metres (default 10, 0 for no limit). |
| `photoModeScale` | The size of a picture, times the window's (1 to 4, default 2). A side is at most 8192 pixels. |
| `photoModeOnline` | Also in matches with other players (off by default). |

## What it does

- **Time**: in solo play and in replays the game stands still. `photo.step` goes on by one tick, so the player can wait for the right moment.
- **With other players** the match cannot wait for one of them. With `photoModeOnline` it goes on while the player takes pictures, and the character stands still. A free camera also sees behind walls, so leave it off in games where that is an advantage.
- **Camera**: move, look, zoom, tilt, depth of field with a focus distance, and exposure. It flies through walls. A game with an orthographic camera (2D) keeps its own camera and only gets the still time, the hidden UI and the pictures.
- **UI**: only the panel `ui/photo.ui` is drawn, and `photo.hide` hides that too. Nothing of it is on a picture.
- **Pictures** are PNG files, `photo_0001.png` and on, in the folder `photos` of the user folder (where the saves are). The game stops for a moment while a large one is drawn.
- Browser games have no photo mode, because a page has no folder to put the pictures in.

## The panel

`photo.ui` is an ordinary screen ({doc}`ui`) that reads these values:

| Field | Meaning |
|---|---|
| `fov`, `roll`, `exposure` | The field of view and the tilt in degrees, and the exposure in stops (0 is the game's own). |
| `blur`, `focus` | Whether depth of field is on, and its distance in metres. |
| `width`, `height` | The size of a picture in pixels. |
| `frozen` | The game stands still (show the step key only then). |
| `atLimit` | The camera is as far away as `photoModeDistance` allows. |
| `saving`, `saved`, `failed`, `file` | The last picture: being written, done, or not written, and its file name. |

## For game code

The game gets no input and no time while it stands still: `GameSession::update` is not called, and `buildFrame` gets the same `now` every frame. View code that keeps to the time it is given stops with it. If something still moves in photo mode, it reads a clock of its own.
