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
| Match system | One part for the whole match (`matchflow`: phases, rounds, winners; `dialogue`: conversations; `quest`: quests everyone shares) | `kind Match` |
| View system | Only settings for the screen and the camera (`screens`, `camrig`), nothing the simulation reads | `kind Match` |

`Match` is a kind the engine always has: it is the match itself. Your game's own kinds (`Pawn`, `Crate`) come from the game code.

## Putting parts on a kind

In MkRender, open the **Composition** window (**View > Panels > Composition**): pick a kind, **add** a system, set its numbers. The file `assets/game.compose` is written at once. Or add a ready-made set with a kit: press its button under **Kits** on the editor's **Data > Composition** page, or run

```bash
pwsh tools/kit.ps1 list
pwsh tools/kit.ps1 add combat -Project <folder> -Kind Pawn
pwsh tools/kit.ps1 add match -Project <folder>
pwsh tools/kit.ps1 add dialogue -Project <folder>
pwsh tools/kit.ps1 add quest -Project <folder>
```

**combat** adds status effects and health to a kind; **match** adds the match flow, the screens and the camera controls to `Match`; **dialogue** adds conversations to `Match`, with a first one to change; **quest** adds quests, with a first one that a guide gives in a conversation. Running a kit again changes nothing that is already there. The C++ developer has to run the composition for a new kind in the game code once; after that you only edit data.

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

Rows have no branches and no loops: if a row is not enough, ask for a new system instead of a longer row (below).

### The rows as a graph

**Assets > Data > Event Graph** shows the same rows as connected boxes. A blue box is an event, a green one an action (violet for conversations, amber for quests), and every line between them is one row of the table. A yellow box in between is a second event the row also needs.

- **Add**: right-click the empty area and choose an event. Pull a line from the dot at its right edge and choose what should happen.
- **Change**: click an action and edit its fields in the **Inspector**. Pull a line from another event to the action to make it wait for that one. Right-click a box for the rest: which conversation or quest it is about, which object or name the event must come from, a second event it needs.
- **Remove**: select a box or a line and press Delete. Ctrl+Z brings it back.
- **Dashed lines** lead from an action to the events it may cause, such as a quest that starts here and is completed there. They are found by name and can't be edited; **What may follow** hides them.
- **While you play**, events and actions light up as they happen, and `x3` beside the name of a row says how often it ran. An action that stays dark after its yellow box lit up is still missing the second event. In a solo match your edits go into the running game.

A red edge marks a row the match would refuse; hold the mouse on the box to read why. Moving boxes changes nothing in the game.

## Conversations

With `dialogue` under `kind Match`, a conversation is a text file in `assets/dialogue`, written like a play:

```
@format dialogue 1
=== host.hello
Host: Shall I make everyone a little tougher?
-> Yes, please.
    Host: There you go. <<event give_tough>>
-> No, thanks.
    Host: Brave!
```

One row starts it, and another acts on the choice:

```
row host_hello
when matchflow.roundStart
run dialogue.start
with host.hello

row host_tough
when dialogue.event
from give_tough
run effects.apply
target All
amount 4
```

`with` is the name after `===`. `from` is the name in `<<event ...>>`.

With several players everyone sees the same conversation. Any of them can go on or choose, and the first press counts. `lineTime` and `choiceTime` under `use dialogue` let it go on by itself, so a match never waits for a player who is away.

From module `dialogue` 0.7.0 the speakers can have pictures. Declare them before the first `===` (`portrait Guard = textures/portraits/guard.png`, another for a look: `portrait Guard [angry] = ...`) and pick one on a line with `<<face angry>>` or `<<pose wave>>`. The pictures stand above the box, and from `dialogue` 0.7.4 they leave the top corners of the screen to the HUD. A picture with a transparent background can be made from a 3D model with {doc}`MkEditor --portrait <../reference/command_line>` (engine 0.9.117). The box also has a **Log** of what was said and a **Skip** button that goes to the next choice. The module's own documentation has the rules.

## Quests

With `quest` under `kind Match`, a quest is a text file in `assets/quest`: a title, a line about it and its objectives, each with a number to reach.

```
@format quest 1
quest see_the_view
  title See the view
  about The lookout is the best place to see it all.
  objective[0].text Take the lift to the lookout
  objective[0].count 1
```

Rows connect it to the rest of the game. This one lets a conversation give the quest, this one counts when someone reaches a zone with the tag `lookout`, and this one opens the next conversation when it is done:

```
row view_given
when dialogue.event
from give_view
run quest.start
with see_the_view

row view_reached
when objects.trigger.enter
from lookout
run quest.count
with see_the_view

row view_thanks
when quest.completed
from see_the_view
run dialogue.start
with host.thanks
```

Any event can count for a quest. For the second objective, write `with see_the_view.2`. `dialogue.set` and `dialogue.clear` change a flag that a conversation asks about, so people talk differently once a quest is done. A wrong name of a quest or a conversation is reported when the match starts.

## Conversations and quests as a graph

Branches are hard to follow in a text file. **Window > Module Windows > dialogue: Story** (module `dialogue` 0.8.0, engine 0.9.122) draws all of them: a conversation is a box with its lines and choices, what is said after a choice is a box of its own, and the quests, the events that start something and the story flags are connected to them.

- Click a line, a choice, a quest or a connection to change it on the right. A text that is a key of `assets/strings` shows its words, in the language you pick above the graph.
- Pull from the dot at the right edge of a line or a choice to another conversation, to a quest or to a flag. Let go over the empty canvas to make a new conversation or quest there. To a quest, the line gets an event and the flow table gets a row that starts the quest.
- Right-click to add lines and choices, to delete, or to play the conversation from a line without starting the game. Ctrl+Z undoes.
- While the game runs, the line on screen and the active quests light up, with how far each objective is.

The text files stay what the game reads, and both ways of working mix: the window changes only the lines an edit is about and keeps your comments, and a file you save in a text editor shows up in the graph. The conversations are written at once. Changed rows of the flow table wait until you save the table.

## Lifts and moving platforms

An object with the system `objects.platform` follows a `path` drawn in the scene: there and back, around a closed line, or once each time it is called. A row calls it. `to` is the tag of the objects an action is for, here a lift with the tag `lift`:

```
row call_lift
when objects.trigger.enter
from lift_button
run objects.platform.go
to lift
```

`objects.platform.stop` and `turn` stop it and send it back, and it reports `arrived` and `left`. Characters standing on it travel along. Moving the object itself is game code: the `sandbox` sample has it in `sim/Platforms.cpp`, ready to copy.

## Cars and motorbikes

With the system `vehicle` on a car, rows can use what happens to it: `vehicle.landed` (with the seconds it was in the air), `vehicle.drift`, `vehicle.driftEnd` and `vehicle.recovered`. `vehicle.boost` gives the engine more power for a while. In the `sandbox` sample, landing a jump gives a boost:

```
row jump_boost
when vehicle.landed
run vehicle.boost
amount 50
duration 2
```

How a car drives is a set of numbers, the same for every kind of vehicle. `twoWheels` makes it a motorbike that leans into turns, and `rearGrip` above 1 keeps it from spinning around. The page of the module `vehicle` has a table of starting points.

## Changing things while you play

Press **Play** for a solo match, change a value and save. The running match goes on with the new rules: settings in `game.compose`, tables, flow rows, tuning and conversations. Health, positions and scores stay as they are. A system you add starts fresh.

With a mistake in the file nothing changes, and a notice says what is wrong. The match keeps the rules it had until you fix it.

In a match with several players the rules stay as they were at the start, because every player needs the same ones.

## Is it fair, is it too long?

**Window > More Diagnostics > Balance** plays many matches with bots and shows how long the rounds took, how often each side won and what never happened. Set **Players in a match**, start it, then pick another tuning to compare. For hundreds of matches overnight use {ref}`MkQA <mkqa-balance>`. Bots don't play like people: use it to see what a number changes, not to decide what is fun.

## When something is wrong

The editor checks the composition when you save and does not start **Play** while it is wrong. The messages are in the **Console** (**Window > Console**), and each says what to change. The **Data > Composition** page lists them too, with buttons that make the change: use the name you probably meant, remove the line, move it to `Match`, put a system earlier, take the default value. The buttons for a flow row work once the table is saved.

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
3. Keep playing, set another `roundLength` and save: the next round is as long as you wrote. No rebuild is needed.

## Asking for a new system

When no system does what you need, describe it with the form **New system** ([MealKit > New issue](https://github.com/MealKit-Engine/MealKit/issues/new/choose)), or give your developer the same answers:

- What happens, as a player would tell it.
- What it goes on: a kind of object, or the match.
- The numbers you want to change, with units and first values.
- What it reports (events) and what it can be told to do (actions).
- One or two flow rows you would like to write with it.
- What the player sees and hears.
- How to tell that it works. The developer turns this into tests.
