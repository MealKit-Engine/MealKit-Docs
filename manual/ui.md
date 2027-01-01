# Game UI

The game's screens (HUD, menus, settings) are `.ui` files in `assets/ui/`. The engine lays them out and draws them in one 2D pass after the 3D scene.
Screens are placed in the MkUI Designer (see [Editing screens in MkUI](#editing-screens-in-mkui)), designed in Penpot and exported by the MealKit plugin (see [Designing in Penpot](#designing-in-penpot)), or written by hand in the same format. An exported file starts with `# MealKit UI exported from Penpot`; change those in Penpot, not by hand.

## A screen file

```text
# assets/ui/hud.ui
board hud 1920 1080
  frame scoreboard
    pos 32 32
    size 320 hug
    layout column
    padding 16 20
    gap 8
    fill $panel
    radius 12
    shadow 0 6 24 0 #00000066
    text title
      key hud.players
      fontSize 22
      color $textDim
    end
  end
end
```

One property per line. `board <name> <width> <height>` is the root, in logical units of the reference resolution. Nodes are `frame`, `text`, `image` and `use <name> <component.ui>` (another `.ui` reused as a component, with `set <child> <property> <value>` overrides), each closed with `end`.
The scale is `min(width / board width, height / board height) × UI scale`. The root stretches to the whole screen, and children stay attached through their constraints.

| Group | Properties |
|---|---|
| Position and size | `pos x y`, `size <w> <h>` (a number, `hug` to fit the content, `fill` to take the free space), `min`, `max`, `margin`, `absolute`, `constraints left\|right\|leftright\|center\|scale top\|bottom\|topbottom\|center\|scale`, `rotation`, `opacity`, `hidden`, `clip [round]`, `safeArea`, `bleed`, `at <shape> <property line>` (see [Screen shapes and safe areas](#screen-shapes-and-safe-areas)) |
| Flex layout | `layout row\|column [reverse] [wrap]`, `gap`, `padding`, `justify start\|center\|end\|space-between\|space-around\|space-evenly`, `align`, `alignContent`, `alignSelf` |
| Grid layout | `layout grid [row\|column]` (the order that fills free cells), `columns` and `rows` with tracks `200` (fixed), `1fr` (a share of the free space), `auto` (fits the content) and `25%` (of the inner size), `gap <row> <column>`, `padding`, `justify` (columns, also `stretch`: auto tracks take the free space), `alignContent` (rows), `justifyItems`, `align`; on a child `cell <row> <column> [<row span> <column span>]` (from 1), `justifySelf`, `alignSelf` |
| Look | `fill <color>` or `fill linear\|radial x0 y0 x1 y1 <color> <color>`, `stroke <width> <color>`, `radius` (one value or one per corner), `shadow <dx> <dy> <blur> <spread> <color>` (several allowed) |
| Rings and masks | `sweep`, `sweepField`, `sweepFrom`, `mask` (see [Rings and masks](#rings-and-masks)) |
| Images | `src ui/icon.png`, `slice <left> <top> <right> <bottom>` (9-slice), `tint <color>` |
| Text | `key <strings key>` or `content <text>`, `font`, `fontSize`, `color`, `letterSpacing`, `lineHeight`, `textAlign`, `verticalAlign`, `underline`, `strike`, `transform`, `wrap word\|syllable\|none`, `overflow ellipsis`, `maxLines`, `squeeze` (a line wider than the box is squeezed sideways to fit), `outline <width> [color]` (an outline outside the glyphs; without a color the text's own, which makes it bolder), `skew <degrees>` (slanted like italics, -60 to 60, positive leans the tops right; for fonts without an italic face), `span <tag> <property> <value> ...` |
| States | `on hover\|pressed\|focus\|disabled\|checked <property line>`, `transition ...` (see [State transitions](#state-transitions)) |
| Styles | `style <name> [name...]` (see [Styles](#styles)) |
| Board lines | `navigation` (keyboard and gamepad focus, for menus), `firstFocus <node>`, `back <action>` |
| Other | `id <Penpot shape id>` (written by the plugin; the layout check finds nodes by it) |

Colors are `#RRGGBB[AA]` or `$token` from the theme `assets/ui/theme.ui` (`color <name> #...`, `number <name> <value>`, [resources](#resources) and [styles](#styles)). Text with several styles uses numbered tags from the string table, `<1>...</1>`, styled by `span 1 ...`.
Korean text breaks between syllables (`wrap syllable`, the default); `wrap word` breaks only at spaces. Characters missing from one font are taken from another font in `assets/fonts`.
Files are reloaded within a quarter second when they change, also during play. Errors are logged as `file(line): ...`.

Indic scripts, Thai, Lao, Tibetan, Burmese and Khmer are shaped by HarfBuzz. MkUI and its preview always do; a game does when the engine is configured with `-DMKUI_HARFBUZZ=ON`, and then ships HarfBuzz's license. Put a font with those letters in `assets/fonts`. Thai wraps between letter clusters, not between words.

## Styles

A style is a named group of property lines, so a look that repeats is written once. Styles shared by every screen go in `assets/ui/theme.ui`; a style for one screen or component goes in its file, above the `board` line. A node takes styles with `style <name> [name...]`:

```text
style button
  radius $radius
  fill $button
  on hover fill $buttonHover
end
style danger
  style button
  fill #802020
end

board menu 1920 1080
  frame quit
    style danger
    size 260 56
    button menu.quit
  end
end
```

- A style can hold any property line of a node, state lines and widgets included, but not `id`, `set` or child nodes. A `style` line inside it builds on other styles.
- Precedence, lowest first: the styles a style builds on, the style itself, later names on the line, the node's own lines. Where the node writes its own line does not matter.
- A later one replaces the earlier lines of the same property: `shadow` lines as a set, `span` per tag, `on` lines per state and property, `key` and `content` together, and one widget. A style used twice applies once.
- A state line still wins over the plain property while the state is on: a style's `on hover fill` replaces the node's own `fill` under the mouse.
- `hidden`, `clip`, `absolute`, `underline` and `strike` can be set by a style but not unset.
- A screen's style hides a theme style of the same name in that file. A theme style builds only on theme styles. A component sees its own styles and the theme's; `set <child> style <name>` uses the styles of the screen that writes it.
- Styles apply only where they are named. An unknown name, or a style that builds on itself, is reported with the file and line.

## Resources

Besides `color` and `number`, `assets/ui/theme.ui` holds named looks that are too long to repeat in every node: a gradient, a stack of shadows, a font, an image. A node uses one with `$name` in the line that takes it:

```text
color accent #FFC83D
paint sky linear 0 0 0 1 $accent #000000
shadow glow 0 0 8 2 $accent
shadow glow 0 4 4 0 #000000
font body Pretendard-Medium.ttf
image logo ui/logo.png
```

```text
frame banner
  fill $sky
  shadow $glow
end
text title
  font $body
end
image mark
  src $logo
end
```

| Theme line | Used as | Holds |
|---|---|---|
| `paint <name> <fill arguments>` | `fill $name` | what `fill` takes: `#color`, `$color` or `linear`/`radial` with numbers and two colors |
| `shadow <name> <dx> <dy> <blur> <spread> <color>` | `shadow $name` | one shadow; a name written again adds another, and all of them apply |
| `font <name> <file>` | `font $name` | a file name in `assets/fonts` |
| `image <name> <assets path>` | `src $name` | an image file |
| `map <name> <value> <result>` | `{field:map name}` in a text | the strings key (or plain text) shown for that value; a `*` value takes any other; one line per value |

- A `map` turns a view model value into text without a field of its own for it: `map rank 1 rank.gold`, `map rank 2 rank.silver`, `map rank * rank.other` and `{rank:map rank}` in a text show the strings text of `rank.gold`, `rank.silver` or `rank.other`. A number matches as it is written (`1`, not `1.0`); a bool is `1` or `0`; a text or enum name matches as it is. A value no line holds shows as it is, and a map the theme does not have is reported. For a look instead of a text, use [`when`](#conditions-on-values), which compares the same values.
- A `$name` that is not a resource of that kind keeps its old meaning, so `fill $accent` is still the color `accent`. A paint cannot share a name with a color; a paint, font or image defined twice is reported with the theme file and line.
- Resources work wherever the line works: in [styles](#styles) and in `on <state>` lines. They are replaced when the file is read, so they cost nothing while playing.
- Resources are only in the theme for now, not in a screen file. A different look for the whole game is a different `theme.ui`.

## State transitions

`on <state>` lines change a node while the state is on (under the mouse, focused, pressed ...). `transition` says how the change blends in and out:

```text
frame card
  fill $button
  on hover fill $buttonHover
  on hover opacity 1
  opacity 0.8
  transition 0.15 easeOut
  transition opacity 0.4 delay 0.1
end
```

| Line | Meaning |
|---|---|
| `transition <seconds> [ease] [delay <seconds>]` | every property blends in this time; without a line it is 0.1 seconds, linear |
| `transition <property> <seconds> [ease] [delay <seconds>]` | one property of its own: `fill`, `stroke`, `radius`, `shadow`, `opacity`, `brightness`, `color` or `tint` |

- `ease` is `linear` (the default), `easeIn` (slow first), `easeOut` (slow at the end) or `easeInOut`. The curves are fixed; there is no custom curve.
- `delay` holds the start for that long; the time runs after it. It applies in both directions, going into the state and out of it.
- A property line wins over the general line for that property; the same property written again replaces the earlier line. Both work in [styles](#styles) (a style's property line is merged by property).
- A node with no per-property line blends exactly as before; a node with one keeps a little more state while it is on screen.
- Shadows do not fade: the shadow list of the state replaces the plain one half way through its time.

### Showing and hiding

Two more states are not input: `on show` is the look a node starts from when it appears, `on hide` the look it ends in when it goes.

```text
frame toast
  visible hasToast
  transition 0.25 easeOut
  on show opacity 0
  on hide opacity 0
end
```

- A node appears when its screen opens, when `visible` turns on, or when a list adds a row. It blends from the `on show` look to its normal look with the node's `transition`.
- When `visible` turns off, a node with an `on hide` look stays and takes its place until it has blended to that look, then it is gone. If `visible` turns on again meanwhile, it blends back without showing again.
- Closing a screen with `ui.close` does the same for every node with an `on hide` look: the screen is closed for the game at once (`isOpen` says no), but it is drawn until the looks are done, and it takes no mouse, keyboard or actions meanwhile. A screen with no `on hide` line closes immediately, as before.
- Only drawing values blend (fill, stroke, radius, shadow, opacity, brightness, color, tint), as for the other states.

### Conditions on values

`when` applies a property line while a view model field holds a condition. It blends in and out with the node's `transition`, like a state:

```text
frame bar
  fill $accent
  transition 0.2
  when {hp} < 0.25 fill #C03030
  when {hp} < 0.25 opacity 0.8
  when {mode} == ranked tint $accent
  when {online} opacity 1
end
```

- The form is `when {field} <op> <value> <property line>`, with `<op>` one of `==`, `!=`, `<`, `<=`, `>`, `>=`. A field alone (`when {online} ...`) asks whether it is true: not zero, not empty.
- The value is a number, `true` or `false`, or a word. A word compares with `==` and `!=` only and has no spaces; quotes around it are allowed.
- There is one field and one value. There is no `and`, `or`, arithmetic or comparison of two fields: the game puts such a result in a bool field of the view model and the screen asks for that.
- A node can hold four different conditions. Lines with the same condition share one; when more than one condition holds, the one that appeared later in the node wins for a property both set. A field the view model lacks does not hold, and is reported like other binding errors.
- The line is any property line a state can hold, but not `on`, `when`, `style` or `id`. In a [style](#styles), `when` lines merge with the node's by condition and property.

### Animations

An animation moves some drawing values between two numbers or colors over time, again and again if it should. It goes in `assets/ui/theme.ui` (for every screen) or above a file's `board`, like a style, and a node starts it with `play`:

```text
animate pulse
  opacity 0.6 1
  fill #C03030 #FF6060
  duration 0.8
  easing easeInOut
  loop pingpong
end

board hud 1920 1080
  frame alert
    play pulse
    when {paused} play none
  end
end
```

| Line in `animate` | Meaning |
|---|---|
| `opacity <from> <to>`, `brightness <from> <to>`, `radius <from> <to>` | a number runs between the two values (`radius` sets all four corners) |
| `fill <from> <to>`, `color <from> <to>`, `tint <from> <to>` | a color runs between two colors (`fill` makes a solid fill) |
| `duration <seconds>` | the time from one value to the other (default 1) |
| `easing linear\|easeIn\|easeOut\|easeInOut` | the curve of each run (default linear) |
| `loop once\|loop\|pingpong` | stop at the end, start again, or run back and forth (default `loop`) |

- `play <name>` runs while the node is on screen. `play none` stops it. A `play` line also works in an `on <state>` line or a `when` line, so the animation runs only while that state or condition holds; the last one that holds wins over the node's own `play`. When the animation changes, the new one starts from its beginning.
- An animation sets the values it names over the node's look (after the states have blended), and a field binding such as `colorField` or `opacityField` still comes after it. It doesn't change the layout. A click lands where the node is drawn while an animation, a state such as `on checked` or `moveTransition` moves it; only what `hover`, `pressed`, `focus`, `dragged` and `drop` do doesn't move the click area, as the node would slip away from under the pointer.
- A file's own animation hides a theme animation of the same name. A component brings its own animations with it, unless the screen using it defines one with that name. An unknown name plays nothing.
- A line in the `animate` block that is wrong (a missing value, an unknown line, a duration of 0) and an animation that animates nothing are reported with the file and line.

An animation with more than two values uses keys, `key <seconds> <property> <value> [easing]`:

```text
animate pop
  loop once
  key 0 scale 0.6
  key 0.25 scale 1.15 easeOut
  key 0.4 scale 1 easeInOut
  key 0 opacity 0
  key 0.2 opacity 1
end
```

- A property has either keys or a from and to line. The easing is how the value gets to that key from the one before, and the value stays at the last key.
- Besides the properties above, `x`, `y` (moves the node, in logical units), `scale` (about its center), `rotation` (degrees) and `sweep` can be animated, with keys or with a from and to line. `x`, `y` and `scale` take the children along; `rotation` turns only the node's own shape or picture.
- A node with `play pop` and `loop once` plays it each time it appears. With `on hide play <name>` it stays until that animation has ended.

More lines in `animate`, and on the node that plays it:

| Line | Meaning |
|---|---|
| `delay <seconds>` in `animate` | it stands at its start that long, wherever it is played |
| `event <seconds> <action>` in `animate` | the action is sent when the animation gets there: a sound, the next step |
| `onEnd <action>` in `animate` | the action is sent when it is over; one that goes on forever never sends it |
| `path <x0> <y0> <x1> <y1> ... [turn]` in `animate` | moves the node along a smooth line through these points, counted from where the layout puts it; `turn` also turns it the way it goes |
| `playDelay <seconds> [<more>]` on a node | this node waits that long; `<more>` is added for each row or sibling before it |

An animation in `assets/ui/theme.ui` is shared: every screen can play it, and changing it there changes it everywhere.

The **Timeline** in the MkUI Designer edits all of this with the mouse.

## Components with parameters, slots and parts

A widget in MkUI is a behaviour line on an ordinary node, so a "control template" is just a [component](#a-screen-file) that you write once and use many times. Three small pieces let one component serve many places. There is no separate template language, and no template is attached to a widget kind on its own.

### Parameters

A component declares parameters above its `board`, with an optional default, and uses them as `@name` in its text:

```text
# assets/ui/components/slider.ui
param field value01
param color #3B6FE0
param label
board slider 320 28
  size 320 28
  fill #FFFFFF26
  slider @field 0 1 0.01
  frame sliderFill
    size fill fill
    widthRatio @field
    fill @color
  end
  text caption
    content @label
  end
end
```

The screen that uses it gives values with `with` lines right after the `use` line:

```text
use volume ui/components/slider.ui
  with field volume
  with color #E0A23B
  with label Sound level
end
```

- A `param` with no default is required: a `use` without its `with` line is an error with the file and line. Opened by itself, a component shows a required parameter by its name.
- `@name` is replaced only when it is a whole word, in any line of the component, including `style`, `when` and `animate` lines. It happens when the file is read, so it costs nothing while playing. An `@name` that no `param` declares, a `with` for a parameter the component does not have, and a `param` below the board are errors.
- `with` takes the rest of its line as the value (`with label Sound level`). Blank lines and comments may sit between `with` lines. After them come `set` lines and child nodes.

### Slots

A `slot` line marks the node of a component that the children of a `use` block go into:

```text
# assets/ui/components/card.ui
param title
board card 400 hug
  layout column
  text head
    content @title
  end
  frame body
    slot
    layout column
    gap 8
  end
end
```

```text
use settings ui/components/card.ui
  with title Settings
  text note
    content Volume
  end
end
```

- A component with more than one place for children gives them names: `slot header` and `slot buttons` in the component, and `into header` or `into buttons` on a child in the `use` block. A child without `into` goes to the slot without a name. A name the component doesn't have is an error.
- The children are added after what the slot node already holds. A component without a slot keeps the older behaviour: the children go at the end of the component's root.
- A component that uses another component cannot pass its own slot on; give the inner component's `use` block the children instead.

### Slider and scroll bar thumbs

The runtime does not draw a slider's handle or a scroll bar for you. A `thumb` line marks a node that does:

```text
frame sliderThumb
  size 28 28
  radius 14
  fill #FFFFFF
  thumb
end
```

- Inside a slider, `thumb` moves the node along the inner width of its parent to the slider's value. Inside a scroll area's bar (a node next to the scroll area, or inside it), `thumb scrollArea` names the scroll area: the thumb takes the share of the bar that the view is of the content, sits at the scroll position, and is hidden while the content fits.
- `thumb` with no name follows the nearest slider or scroll area around the node. Give a name when the thumb lives elsewhere, such as a bar placed beside the scroll area. A name that is no slider or scroll area is reported on the screen's error list.
- Thumbs are only drawn: a click on the slider track still sets the value, and the scroll area scrolls with the wheel, touch and gamepad. Dragging the bar's thumb is not supported yet.

The MkUI Designer's Library has a Slider with a thumb and a Scroll area with a bar.

## Prompts, screen shapes and dragging

These need an engine with MkUI 0.27 or newer.

### Key and button prompts

`<action:name>` in a text shows the key or gamepad button the player has bound to that action of `assets/input.bindings`, for the device used last: `content Press <action:jump> to jump`. It works in the string table too and follows changed bindings at once.

It is drawn as a small keycap. A `prompt` line in `theme.ui` replaces it with a picture or another text: `prompt pad.A ui/prompts/a.png`, `prompt key.Escape Esc`. Inputs are named `key.E`, `mouse.Left` and `pad.A`. An action without a binding shows `-`.

### Screen shapes and safe areas

| Line | Meaning |
|---|---|
| `safeArea` | The children stay out of what a notch, system bars or the edge of a TV cover. The node itself still fills the screen, so a background on it has no gap. Also works on the board |
| `bleed` | On a child of a `safeArea` node: goes to the edges all the same |
| `at width <op> <n> ...`, `at height <op> <n> ...` | By how large the screen is in the hand: pixels at 96 dots an inch, so 1080 pixels at 480 dpi count as 216 |
| `at dpi <op> <n> ...`, `at device <name> ...` | By how fine the screen is, and by what it is: `desktop`, `phone`, `tablet`, `handheld`, `tv` or `headset` |
| `aspectRatio <w> [<h>]` | Keeps a frame or picture in that shape. The height follows the width; with `size hug <h>` the width follows the height, and with `size fill fill` it is the largest that fits |
| `at portrait <property line>` | The line applies only on a screen of that shape: `portrait`, `landscape`, `ultrawide` (from 2.3 to 1) or a comparison such as `at aspect < 1.5 ...` (width divided by height) |

`at portrait layout column` stacks a row on a phone held upright, and `at portrait size 1080 1920` on the board changes the reference size. The game tells the engine what is covered, in pixels, with `ctx.ui.setSafeArea(top, right, bottom, left)`, and `ctx.ui.setSafeMargin(0.05f)` keeps 5% free on every side for a TV. The engine does not read the notch from the device yet.

Several conditions in a row must all hold: `at device phone at portrait gap 8`. The window tells the dpi and the device: phone, tablet or television on Android, phone or tablet in a browser with a touch screen, `handheld` on a Steam Deck, `desktop` otherwise. A browser reports the scale of the page instead of a real dpi. A game that knows better, for example in a headset, says so with `ctx.ui.setDisplay(dpi, mkui::DeviceClass::Headset)`.

### Rings and masks

| Line | Meaning |
|---|---|
| `sweep <0 to 1>` | Draws only that share of the node's shape or picture around its center: a cooldown, a round progress bar. The children stay whole |
| `sweepField <field> [range <min> <max>]` | Takes the share from a number field |
| `sweepFrom <degrees> [back]` | Where it starts, clockwise from the top; `back` runs counterclockwise |
| `clip round` | Cuts the children to the node's rounded corners: round portraits |
| `mask <picture>` | Shows the node and its children only where the picture is opaque |
| `backdropBlur <radius>` | Blurs what lies behind the node, the game included: glass panels. Give the node a fill that lets it through |
| `blur <radius>` | Blurs the node with everything in it. It works in `on <state>` and `when` lines, `transition` and `animate`, so a menu can go out of focus behind a dialog |
| `blend invert` | The node's own shape, picture or text turns what is behind it to its negative: white all of it, black nothing, by its opacity. A white frame over the whole screen with an `opacityField` is a flash |

A blur costs some passes over its box each frame, so use few and keep them small. At 0 it costs nothing.

### Long lists

`virtual` on a `list` inside a `scroll` area makes only the rows in view, so a list of a thousand rows costs as much as one of twenty. In a column the rows may have different heights, for example a chat with messages of one or five lines: a row is measured when it first comes into view, and what is on the screen stays where it is. Focus, clicks and `listIndex` work as in any list.

### Trees and tables

```text
frame tree
  size 420 hug
  layout column
  list nodes
  foldBy depth
  rowKey id
  frame treeRow
    size fill 40
    layout row
    indent depth 24
    frame arrow
      size 24 24
      shape path 24 24 M4 8L20 8L12 18Z
      fill $text
      folds
      visible {row.parent}
      when {row.folded} turn -90
    end
    text treeName
      content {name}
    end
  end
end
```

- A tree is a flat list whose rows have their depth in a number field. `foldBy <field> [closed]` lets a row fold away the deeper ones behind it, and `folds` marks the node of the row that does it when pressed. `closed` starts with all of them folded.
- `{row.folded}` and `{row.parent}` tell whether a row is folded and whether it has rows below it. With `rowKey` a row stays folded when the game changes the array.
- `sameWidth <group>` makes the cells of a column as wide as the widest. `resizes <group> [<min> <max> [<field>]]` on a node beside a heading is the line the player drags to set that width; left and right move it with the focus on it, a double click goes back. The field, a number of the view model, keeps the width.

### Minimaps

```text
frame minimap
  size 240 240
  clip round
  radius 120
  layout map playerX playerY 0.5 turn playerYaw
  list markers
  frame marker
    size 12 12
    fill $accent
    mapAt x y edgeCircle
  end
end
```

`layout map <x> <y> <units> [turn <degrees>] [yUp]` puts the world point x, y in the middle and makes one unit of the world that many units large. Each value is a field or a number; `yUp` is for worlds whose y goes up. `mapAt <x> <y>` says where a child lies in the world. `edge` or `edgeCircle` behind it holds the child at the border while it is out of view. `mapSize <w> <h>` gives its size in the world and turns it with the map, for the picture of the ground.

### Focus groups and several fingers

`focusGroup` on a frame keeps the directions of the keyboard and gamepad among the widgets in it while there is one that way. Coming back to the group goes to the widget that had the focus last, and Tab passes the group as one stop.

On a touch screen each finger presses a button or drags a slider of its own. `ctx.ui.wantsFinger(id)` tells the game which fingers of `Input::fingers()` are on a widget.

### Tooltips

```text
frame sword
  tooltip tip item.sword.help
end
frame tip
  size hug hug
  padding 10 16
  fill #101114F2
  text tipText
    content {tooltip}
  end
end
```

`tooltip <frame> [strings key or text]` shows that frame beside the node after the pointer or the focus has rested on it for 0.4 seconds. `{tooltip}` in the frame is the text; other fields are looked up in the row of the node it belongs to. One frame can serve every node of the screen.

### Drag and drop

```text
frame slot
  drag item hasItem
  drop item inventory.move
  on dragged opacity 0.3
  on drop stroke 4 $accent
end
```

- `drag <group> [field]` lets the player carry the node, while the field is true. `drop <group> <action>` takes nodes of that group and sends the action. `on dragged` is the look of the place it came from, `on drop` that of the place it would go to.
- The game moves the item itself: in the action, `dragNode` and `dragIndex` say what was dropped, `node` and `listIndex` where.
- With the mouse, press and drag. On a touch screen inside a scroll area, hold for a moment first. With a gamepad, `ui.confirm` picks up and puts down and `ui.back` cancels; if the node is a button too, add an action `ui.pick` to `assets/input.bindings` to pick it up.

### Sounds, languages and stand-in texts

`sound <moment> <event>` plays a sound event of `assets/*.events`. The moments are `press`, `focus`, `change`, `open`, `close` and `refuse` (pressed while disabled). On a node it is that node's sound; in a style or in `ui/theme.ui` it is every widget's, and `sound press none` keeps one quiet. The game plays them for you.

`fonts <language> <file> ...` in `ui/theme.ui` says which fonts a language uses first, for texts without a `font` line and for letters another font doesn't have.

## Reading a screen aloud

With the player setting "Read menus aloud" ({doc}`settings`) the system's voice reads the game's screens. Most of it needs no work: a button says the text in it, a slider its percentage. These lines say the rest:

| Line | What it does |
|---|---|
| `role heading` | On the title: said first when the screen opens |
| `label <key or text>` | What a widget is called, when the text in it doesn't say it: a slider beside its name, an input field, a button with only a picture. `label {label}` takes a field, as anywhere |
| `value <key or text>` | What it is worth, instead of the number of the widget: `value {quality}` on the arrows that choose the quality. Said again when it changes |
| `hint <key or text>` | Said last, for what isn't obvious |
| `live`, `live now` | On a text that changes by itself: errors, "Waiting for the host". `now` cuts off what is being said. On a countdown add a `label` without the number, or it is read every second |
| `unread` | On decoration such as the `<` and `>` of a choice: never read |

For what no widget shows, call `ctx.ui.say("Mina joined")`; it does nothing while reading aloud is off. Try a screen with your eyes closed: that finds what is missing fastest.

## Designing in Penpot

[Penpot](https://penpot.app) is the source of the game's screens: a designer draws them there, and the MealKit plugin turns each screen board into a `.ui` file. The plugin comes with the MkUI Designer (see [Editing screens in MkUI](#editing-screens-in-mkui)), which serves it, so nothing is installed besides Penpot and the Designer.

### Installing the plugin

1. Open the project in the MkUI Designer and choose **File > Copy the Penpot plugin address**. That copies the plugin address, for example `http://127.0.0.1:27240/<token>/penpot/manifest.json`. The Designer only listens on this computer, and the address stays the same for this project between runs.
2. In a Penpot file press `Ctrl+Alt+P` (plugin manager), paste the address and press **Install**. Open the plugin from the same list after that.
3. The panel says `MkUI Designer: <project>` when it reaches the Designer. If the Designer is closed, **Export** downloads a zip to unpack in the project folder instead.

The plugin works with Penpot in the cloud (`design.penpot.app`) and with a self-hosted Penpot on this computer. Some browsers block pages from reaching `127.0.0.1`; use a browser that allows it (Chrome, Brave, Edge, Firefox).

### Fonts

Text must use the fonts in the project's `assets/fonts`. Upload the same fonts to Penpot (**Dashboard > Fonts**; TTF, OTF or WOFF). The plugin maps a Penpot font to a file name as `<family>-<weight>`, for example Pretendard weight 500 → `Pretendard-Medium` (`Regular` for 400, `Bold` for 700, `Italic` added for italic). A font the project does not have stops the export of that screen with an error.

### Screens, layers and names

- Every top-level board on the page is one screen. Select it to see the panel's **File** (default `ui/<board name>.ui`) and the board options: keyboard and gamepad navigation, the first focused layer and the back action.
- Layer names become node names (spaces become `_`). Buttons, focus targets and `--ui-press` tests use these names.
- A text layer whose name looks like a string key (`menu.start`, with a dot) gets that key; the export adds missing keys with Penpot's text to the project language's string table (`assets/strings/<language>.txt`). Keys that already exist keep the table's text, and a different text in Penpot is reported. Other text layers keep their text as it is and are reported as not translatable.
- In flex and grid layouts the order is Penpot's: the top layer in the layer list comes first.

### Bindings and widgets

Select a layer to set what the game connects to it. The action list holds the actions already used in `assets/ui`; view-model field names (`MEALKIT_VIEWMODEL`) are typed in.

| Panel field | `.ui` line |
|---|---|
| Widget: button, toggle, slider, select, text input, scroll, list | `button`, `toggle`, `slider`, `select`, `textInput`, `scroll`, `list` |
| Action, View model field, Min/Max/Step, Options, Placeholder, Max characters | the arguments of the widget line |
| Visible when, Disabled when, Width ratio, Color from field | `visible`, `disabled`, `widthRatio`, `colorField` |
| Focus up/down/left/right, State change time | `focusUp` ..., `transition` |
| String key, Overflow, Max lines, Line breaks (text) | `key`, `overflow`, `maxLines`, `wrap` |
| 9-slice margins (baked images) | `slice` |
| Always bake to PNG | the layer is exported as an image |

The values are stored in the Penpot file (plugin data), so the next export writes them again. Exported `.ui` files are never edited by hand.

### What the export keeps

| Penpot | In the game |
|---|---|
| Boards, rectangles, circles, flex and grid layouts (fixed, `fr`, auto and % tracks, merged cells), constraints, sizing (fixed, hug, fill), min and max size, margins, absolute children | drawn by the engine with the same layout |
| One solid or two-stop gradient fill, one solid stroke, corner radius, drop shadows, opacity, rotation, clipping | drawn by the engine |
| Text: font, size, color, letter spacing, line height, alignment, underline, strike, upper and lower case, several styles in one text | text with `span` styles |
| Color and number design tokens (active sets) | `assets/ui/theme.ui` (`$token` in the screen). Hand-written theme lines with other names stay |
| Component variants with a `State` property (`Hover`, `Pressed`, `Focus`, `Disabled`, `Checked`) | `on <state>` lines for the look of the top layer |
| Paths, boolean shapes, icons, masks, image fills, several fills, gradients with more stops, dashed strokes, inner shadows, blend modes | baked to PNG at twice the size in `assets/ui/<screen>/` |
| Layer blur and background blur, `capitalize`, justified text | not supported: reported, then ignored |

Groups without effects are flattened. The export warns when a screen has more than 500 nodes.

### Exporting

Tick the screens and press **Export**. The MkUI Designer writes `assets/ui/<screen>.ui` and its images, removes images that the screen no longer uses, adds string keys, updates the theme, and the Designer and running games reload the screens at once. The plugin also writes `art/ui/boxes/<screen>.boxes` and `art/ui/preview/<screen>.png` for the checks below; keep them in version control with the screen.
A hand-written `.ui` with the same name is not replaced unless **Replace hand-written .ui files** is ticked. Keep the Penpot file itself in `art/ui/` as well: the plugin tries to save it, and with Penpot versions where that fails it asks you to use Penpot's own **Export** (`.penpot`).

The panel's **Add an example screen** draws a small pause menu (flex and grid layouts, two buttons, a baked icon and a color token) to see how a screen is set up.

### Checking that the game matches Penpot

- `MkEditor.exe --project <folder> --ui-check [--lang <code>]` lays out every exported screen at its board size and compares each node's box with the box Penpot computed. Boxes may differ by 0.5 logical pixels, text by 2 pixels or 4 % of its width (font shaping differs a little). Text is compared only when the game draws the same characters as Penpot (pick the language of the Penpot text with `--lang`); text with `{fields}`, list items and nodes hidden by a binding are skipped.
- `MkEditor.exe --project <folder> --ui-render ui/<screen>.ui out.png` draws one screen at half its board size, the size of the preview the plugin exports, for a loose pixel comparison.

The engine's own `tools\check.ps1` runs both on the sample screen `assets/ui/penpot_example.ui`.

## Connecting the game

The game declares a **view model**, fills it every frame and handles the actions of buttons. The UI never changes the simulation: a button that should change it makes the game send a command (see {doc}`multiplayer`).

```cpp
MEALKIT_STRUCT(PlayerRowVm) { MEALKIT_FIELD(std::string, name, {}, "Name"); MEALKIT_FIELD(u32, falls, 0, "Falls"); };
MEALKIT_VIEWMODEL(HudVm) {
    MEALKIT_FIELD(f32, time, 0.0f, "Match time");
    MEALKIT_LIST(PlayerRowVm, players, 8, "Players"); // array plus playersCount
};

m_hud = ctx.ui.open("ui/hud.ui");     // once
ctx.ui.bind(m_hud, m_hudVm);
fillHud(world, m_hudVm);              // every frame
for (const mealkit::ui::Action& a : ctx.ui.actions())
    if (a.name == "debug.shockwave") mealkit::sim::sendCommand(ctx.session, DebugShockwave{});
```

| In the `.ui` | Meaning |
|---|---|
| `{field}`, `{field:n0}`, `{field:f1}`, `{field:time}`, `{field:pct}` | A value inside text: as is, thousands separators, decimals, minutes:seconds, percent |
| `{field\|text}` | In text: `text` is shown when the view model has no such field (no error is reported); `{score:n0\|0}` also works |
| `widthRatio field range <min> <max>`, `opacityField field range <min> <max>` | The number is mapped from that range to 0 to 1 first (cut at both ends), so a health of 0 to 100 can drive a bar or a fade without a second field |
| `visible [!]field`, `disabled field`, `widthRatio field`, `colorField field` | Show or hide, disable a widget, scale the width by 0 to 1 (health bars), take the color from a field |
| `src {field}` | On an image: the PNG path comes from a string field (portraits, card art that change at runtime); an empty string draws nothing. With `size hug` the image keeps its own size |
| `scaleField field` | Scales the node's box about its centre by a number (1 = as laid out); world UI templates use it for per-instance sizes |
| `offsetField xField yField`, `opacityField field` | Moves the node and its children by two numbers (logical units, after layout), multiplies their opacity by a number from 0 to 1: slides and fades driven from code |
| `brightness b`, `brightnessField field` | On an image: mixes the picture toward white (b > 0) or black (b < 0), from -1 to 1; also per state (`on hover brightness 0.15`), and the field adds to it |
| `gradientField field` | On an image: multiplies the picture (after its tint) by a horizontal gradient from a string field, `"<position> <color> <position> <color> ..."`: positions are fractions of the drawn width from the left edge (stops outside 0 to 1 set the color at the edge), colors are `#rrggbb` or `#rrggbbaa`, any number of stops. Draw a white picture to get exactly the gradient (a name band in each character's colors); an empty string draws the picture as is |
| `fontSizeField field` | On text: the font size comes from a number field (logical units) instead of `fontSize` |
| `outlineField field`, `outlineColorField field` | On text: the outline width (logical units) and color come from fields |
| `squeezeField field` | On text: every line is drawn narrower sideways by a number field (0 to 1, 1 = unchanged), for example long numbers at 0.9; with `squeeze`, a line still wider than the box is then fitted to it |
| `skewField field` | On text: the `skew` angle (degrees) comes from a number field |
| `flip horizontal`, `flip vertical` | On an image: mirrors the picture |
| `button <action>` | Sends the action when clicked or confirmed |
| `toggle <field>`, `slider <field> <min> <max> <step>`, `select <field> <key1,key2>` | Input widgets write their own field and send `changed` (or the action given after the field). Text inside a select shows the choice with `{option}` |
| `textInput <field> [action]` | On a text node: typing writes the string field (keyboard text, including Korean input), `Enter` sends the action (default `submit`), `Esc` stops typing. It has a caret, a selection (Shift with the arrows, `Home` and `End`, the mouse), whole words with `Ctrl` (`Option` on macOS), copy, cut and paste, and undo (`Ctrl+Z`). `Tab` goes to the next widget. `placeholder <key>` shows dimmed text while it is empty, `maxLength <n>` limits the characters. While typing, the game gets no keyboard input. `ctx.ui.focusText(screen, node)` starts typing from code (a chat key) |
| `scroll [horizontal]` | Scrolls its content with the wheel |
| `list <field>` | Repeats its first child for each item; inside, fields are looked up in the item first. Other children are only examples |

Mouse input over a widget or a filled panel does not reach the game. On screens with `navigation`, the input actions `ui.up`, `ui.down`, `ui.left`, `ui.right`, `ui.confirm` and `ui.back` move the focus to the nearest widget in that direction, change sliders and selects, and press buttons. The HUD has no `navigation`, so it never takes the movement keys. While such a screen would use `ui.confirm`, the keys and gamepad buttons of that action do not reach the game's other actions until they are let go: pressing `A` to go on in a dialogue does not also jump (gamepad buttons from engine 0.9.117).

**World UI**: a screen opened with `ctx.ui.openWorld("ui/nametag.ui")` is a template. In `buildFrame` the game calls `ctx.ui.drawAt(template, worldPosition, viewModel)` for each name tag; the engine places it on the screen with the frame's camera and hides it behind the camera.

### Pictures that load while the game runs

In the game, PNG pictures of a screen are read and decoded in the background, so opening a screen with many of them doesn't stop the game. Opening a screen asks for all the pictures its file names, also those on parts that are hidden for now. Until a picture is there its place stays empty, with the right size, so nothing jumps when it appears. An image with `src {field}` keeps the picture before it until the new one is ready (not in list rows and world tags).

When a screen must be complete the moment it opens, ask for its pictures earlier and wait on your loading screen:

```cpp
ctx.ui.preload("ui/shop.ui");                    // every picture the file names
ctx.ui.preloadImage("textures/portraits/a.png"); // one that only the code knows
if (ctx.ui.imagesLoading() == 0) openShop();     // checked every frame
```

The project setting `uiImageStreaming` turns this off: the first frame that shows a picture then waits for it, as in the editor. `modelStreamBudgetMs` is the time per frame for pictures that are ready. SVG pictures and letters are still made at the moment they are first drawn.

### Video, portraits and minimaps the game draws

`src live:<name>` shows a picture the game makes itself, such as a video's frames, a character portrait or a minimap. Give it each time it changes:

```cpp
ctx.ui.setPicture("portrait", width, height, rgba); // straight alpha RGBA8, copied; 0 x 0 takes it away
```

Until the game gives it, the place stays empty; MkUI shows a box there.

### Confetti and sparkles

A node with `particles` or `particleBurst` throws small pieces from its box. They are round, or the frame's `src` picture.

```text
frame confetti
  size 320 24
  particleBurst 120          # at once, when it shows
  particles 0 2.5            # a second, and how long each lives (a second number: at most that long)
  particleSpeed 200 560      # least and most
  particleDirection 0 90     # degrees clockwise from up, and the spread about it
  particleGravity 0 520
  particleSize 18 10         # at birth and at death
  particleSpin -360 360
  particleColor #FFD24D #FF4D6D00
end
```

A node has at most 500 at a time, and none with reduced motion. **Library** in MkUI has **Confetti** and **Sparkles** ready.

## Editing screens in MkUI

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

### Working across screens

- **Find** (`Ctrl+Shift+F`) finds a name, text, action or color in every screen and the theme, and replaces the ticked places at once, as one undo step.
- **Back** and **Forward** (`Alt+Left`, `Alt+Right`) go through the screens that were open. **Assets** shows pictures, screens and fonts with small pictures; drag one onto the preview.
- **Paste look** (`Ctrl+Shift+V`) gives the selected nodes only the look of the copied one.
- The eye and lock in a **Tree** row hide a node from the preview or keep the mouse off it. **View > Rulers and guides** adds your own guides. Neither changes the `.ui` file.
- Screens that came with modules are listed under each module's name. Saving a change makes your own copy in `assets/ui`, and the module stays as it was.
- **Show unsaved edits in the game** draws them in a running game before you save. When a file changed on disk while you have edits, **Put both together** merges them.

### Click tests

In **Tests**, press the record button, use the screen in the preview and stop: what you pressed and the actions it sent are a test in `art/ui/tests`. `MkUI.exe --ui-test --project <folder>` runs them without a window and fails when one fails. `MkUI.exe --diff` and `--merge` compare and merge `.ui` files by nodes and properties.

### Checking how a screen looks

The **Checks** tab beside **Preview** shows the open screen in every resolution, language and value set at once. It marks texts that are cut or run over the edge of the screen, and at 1920 x 1080 texts that are small (under 18 pixels) or have too little contrast (WCAG AA: 4.5, or 3 from 24 pixels). Contrast is measured on the drawn screen; where the game shows through behind a text, the list gives the range it depends on instead of a problem. A panel or an outline makes such a text readable on any picture. Click a picture to see that view in **Preview**, or a problem to select its node. Right-click a problem and pick **Allow this** when it is meant to be like that. The limits are behind the button above the pictures; `art/ui/checks.txt` keeps them and what is allowed.

**Changed pictures** compares the screen with its approved pictures (`art/ui/approved`, committed with the project, not shipped). **Compare** shows the approved picture, the screen now and the difference, and **Approve** accepts the screen as it is now. Each value set should have one picture in the game's language at 1920 x 1080; right-click another view to approve it too.

The same checks run without a window, for example in CI, and fail when they find something:

```
MkUI.exe --layout-check --text-check --image-check --project <folder>
MkUI.exe --image-check --approve --project <folder>
```

The second line approves every screen as it looks now. Changed pictures and their differences go to `build/ui-check`; a view without an approved picture is only listed.

### Opening a screen from the command line

`MkUI.exe --project <folder> --file ui/menu.ui` opens a screen directly.

## Checking screens while playing

The editor has no UI window. To see a running game's screens with their live view model values, use MkUI's **Values > From a running game** (above). Binding errors (fields the view model doesn't have) are written to the editor's console as warnings.
