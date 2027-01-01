(mkui)=
# Screen tool (MkUI)

Screens are edited in the **MkUI Designer**, a separate tool from the MkUI repository (like the audio tool). Install it in `%LOCALAPPDATA%\MealKit\tools\ui\` or add its folder with a `toolPath` line ({doc}`tools`); it then appears in the **Tools** menu. In the editor, double-click a screen in **Assets** (or right-click it > **Open With > MkUI**) to open it, and the **Open MkUI** command opens the tool with the project. Saved screens reload in a running game at once.

- **Several screens** stay open as tabs above the preview, each with its own unsaved edits, undo steps and selection. `Ctrl+Page Up` and `Page Down` go between them, `Ctrl+W` closes one, **Save all** (`Ctrl+Alt+S`) writes them all.
- **Words**: double-click a text in the preview (or press `F2`) to type it in place; `Enter` keeps it, `Ctrl+Enter` starts a line, `Esc` leaves it. A text with a strings key is typed in the preview's language, and **Properties** has it in every language of the project. **Make translatable** gives a fixed text a key. Undo takes these back, the strings files too.
- **Files, Tree, Source**: pick a screen; the tree and the source text edit the same file, with comments and order kept. **New screen** writes `ui/<name>.ui` with a 1920×1080 board that starts blank or as a main menu, a HUD, a settings screen or a list. Opening a folder that has no `assets/ui` yet asks whether to start screens there.
- **Preview**: draws the screen as the game does, at a chosen resolution and language. The wheel zooms, the middle button pans, `F` fits. Click a box to select it, drag it to move it, drag its handles to resize it. A click takes a button, slider, component or bar as a whole; double-click to go into it (on a label: to type it), `Ctrl` + click takes the innermost node. A node that a layout places can be dragged too: a line shows where it goes, in the same layout or another one. The arrow keys move the selection by 1 (`Shift`: 10), and in a layout change its place in the order. Guides snap it to the edges, centers and gaps of its neighbors and to its parent (`Ctrl` skips them, `Shift` snaps to 10 units instead). `Shift` + click, or a rectangle dragged from an empty place, selects several nodes to move together. With **Interact** on, buttons, sliders and inputs work and their actions are listed under **Problems**; the arrow keys, Enter and Esc or a gamepad move the focus. The row above the picture shows the selected button, toggle, slider or input in its Hover, Pressed, Focus, Disabled or On state. While one of those is chosen, **Properties** edits that state's look: only what differs from Normal is written, and the **x** beside a row takes the difference away. **Transition** sets how long the change takes.
- **Properties**: **Styles** picks the node's styles, and the rows show the value the node ends up with; editing a row writes the node's own line (a screen's own style blocks are edited in **Source**, theme styles in **Theme**). With several nodes selected a new value goes to all of them, and the buttons at the top align them or make their gaps equal. There are rows for position, width and height (Fixed, Fit content or Fill), the anchor (the edge or center a node outside a layout keeps its distance to, with stretch and scale), how a frame places its children (free, row, column or grid, with wrap, justify, align, gap and padding), fill and text color, corner radius, opacity, text content, size, font and alignment, the image file, and **Behaviour** (button, toggle, slider, list, scroll area or text input, with its action and field). Below them every line of the node as text. Sections fold with a click on their title and stay that way; **Find a setting** shows only the rows with that word. **Source** is a tab beside **Properties**.
  - **Alt** + click on an anchor also moves the node there, or stretches it.
  - **Game data** binds a node to the view model without typing lines: when it shows or is disabled, how much of its width or shape is filled, its picture, its color, and values put into a text. The arrow beside a field lists the values the screen already has.
  - A **Button** has its label here, and a new one sends the action `<screen>.<node name>`.
  - **Make style from this node** moves the node's colors, corners, shadows and state looks into a style in `ui/theme.ui` that other nodes can use.
  - With the board selected, **Screen** has the size it is designed at, the background, gamepad and keyboard navigation, what the gamepad starts on and the action of Back.
- **Gradient fills** have a bar with their colors in **Properties**. Double-click the bar to add a color, drag a mark to move it, right-click a mark to remove it.
- **Timeline** (beside **Problems**): the animations of the screen, with a row for each property. Drag a key to move it, double-click a row to add one, press `Delete` to remove it; its time, value and easing are in the row above. Drag the time line to see that moment on the selected node, or press play. Rename an animation in **Source**.
  - Under the settings are how long it waits, the action at its end and its path; the points of the path can be dragged in the preview, and a double click on the line adds one. Actions on the way have a row of their own.
  - **Whole screen** (the first button) puts every node that plays something when the screen opens under the other, on one time line. Drag a bar to let that node wait, or click it to see its keys below it.
  - **Move to the theme** shares an animation with every screen; **Copy into this screen** makes one of the theme changeable here alone.
- **Screen shapes**: the resolution list has an ultrawide screen, a tablet, a television and phones with a notch, each with its dpi and device; **View > Show covered edges** tints what they cover. Moving or resizing a node changes the `at` line that is active on the chosen screen. **View > Gamepad prompts** shows `<action:name>` as on a gamepad.
- **Library**: Panel, Text, Image, Button, Toggle, Slider, Progress bar, Text input, List, Scroll area, Cooldown ring, Round picture, Item slots, Tooltip, Key prompt, Confetti, Sparkles, Minimap, Tree, Table and the project's components. Click one to add it to the selection, or drag it onto the preview. **Make component** moves a selected frame to `ui/components/<name>.ui` and leaves a `use` in its place.
- **Edit menu**: cut, copy, paste and duplicate (`Ctrl+X`, `C`, `V`, `D`) work in the tree and the preview, also from one screen to another; **Wrap in frame** (`Ctrl+G`) puts the selection in a new frame. Drag nodes in the tree to change their order or parent.
- **A project without fonts** shows no text: **Problems** then offers **Add a starter font and theme** (also in **File**), which copies the Designer's Pretendard font into `assets/fonts` and writes a `ui/theme.ui` if there is none. The first **New screen** in such a project adds them by itself. Fonts added while MkUI runs are read at once.
- **Theme**: the colors, numbers, shadows, styles, gradients, fonts and pictures of `ui/theme.ui`; the screen follows while you change them. The number at the end of a row shows how often it is used. Click it to see and open those places, to rename the entry in the theme and every screen, or to remove one nothing uses. Undoing a rename takes the old name back in all those files, until you open another screen. `Ctrl+S` saves the screen and the theme.
- **Values**: fake view model values so lists and bound texts show (`art/ui/samples/<screen>.values`, not shipped). Pictures without a value show a placeholder box. A **value set** keeps the screen in one situation, such as a HUD during a chase: **+** saves the values on screen under a name (`<screen>.<set>.values`), and the list above the preview switches between them. **Everything on** shows every part of the screen at once. **From a running game** lists the games and editors playing this project; **Take values** copies the view model that game has bound to the screen, with the lists inside its rows, and **Follow** keeps doing it while the game runs. Names the game translates itself can differ per language: while the preview shows another language than the project's, **Own values in <language>** in that list keeps what you change for that language alone (`<screen>.<set>@<language>.values`). **Take picture** puts the running game, without its UI, behind the screen in the preview (`<screen>.png` beside the values); **View > Show the game behind it** hides it.

**View > Show gamepad focus** draws an arrow from each widget to the one every direction leads to. On a screen without `navigation` it says so, with a button that turns it on. Widgets a gamepad can't get to or can't leave are red and listed under **Problems**; lead to them with `focusUp`, `focusDown`, `focusLeft` and `focusRight` lines. `MkUI.exe --focus-check --project <folder>` checks every screen without a window and fails when it finds one.

`MkUI.exe --theme-check --project <folder>` lists theme entries nothing uses and fails when a screen uses a name the theme doesn't have.

`MkUI.exe --convert --project <folder>` rewrites `.ui` files of an older format version, those of the project's modules too; `--dry-run` only lists them. There is only version 1 so far, so it finds nothing to do yet. A game reads older files either way.

## Working across screens

- **Find** (`Ctrl+Shift+F`) finds a name, text, action or color in every screen and the theme, and replaces the ticked places at once, as one undo step.
- **Back** and **Forward** (`Alt+Left`, `Alt+Right`) go through the screens that were open. **Assets** shows pictures, screens and fonts with small pictures; drag one onto the preview.
- **Paste look** (`Ctrl+Shift+V`) gives the selected nodes only the look of the copied one.
- The eye and lock in a **Tree** row hide a node from the preview or keep the mouse off it. **View > Rulers and guides** adds your own guides. Neither changes the `.ui` file.
- Screens that came with modules are listed under each module's name. Saving a change makes your own copy in `assets/ui`, and the module stays as it was.
- **Show unsaved edits in the game** draws them in a running game before you save. When a file changed on disk while you have edits, **Put both together** merges them.

## Click tests

In **Tests**, press the record button, use the screen in the preview and stop: what you pressed and the actions it sent are a test in `art/ui/tests`. `MkUI.exe --ui-test --project <folder>` runs them without a window and fails when one fails. `MkUI.exe --diff` and `--merge` compare and merge `.ui` files by nodes and properties.

## Checking how a screen looks

The **Checks** tab beside **Preview** shows the open screen in every resolution, language and value set at once. It marks texts that are cut or run over the edge of the screen, and at 1920 x 1080 texts that are small (under 18 pixels) or have too little contrast (WCAG AA: 4.5, or 3 from 24 pixels). Contrast is measured on the drawn screen; where the game shows through behind a text, the list gives the range it depends on instead of a problem. A panel or an outline makes such a text readable on any picture. Click a picture to see that view in **Preview**, or a problem to select its node. Right-click a problem and pick **Allow this** when it is meant to be like that. The limits are behind the button above the pictures; `art/ui/checks.txt` keeps them and what is allowed.

**Changed pictures** compares the screen with its approved pictures (`art/ui/approved`, committed with the project, not shipped). **Compare** shows the approved picture, the screen now and the difference, and **Approve** accepts the screen as it is now. Each value set should have one picture in the game's language at 1920 x 1080; right-click another view to approve it too.

The same checks run without a window, for example in CI, and fail when they find something:

```
MkUI.exe --layout-check --text-check --image-check --project <folder>
MkUI.exe --image-check --approve --project <folder>
```

The second line approves every screen as it looks now. Changed pictures and their differences go to `build/ui-check`; a view without an approved picture is only listed.

## Opening a screen from the command line

`MkUI.exe --project <folder> --file ui/menu.ui` opens a screen directly.
