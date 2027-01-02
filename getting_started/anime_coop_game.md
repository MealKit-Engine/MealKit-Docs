# Tutorial: an anime co-op game

You will make **Star Shrine**, a small game for one to eight players: a keeper asks you to light three lanterns on a hill while shadows chase you, and you win when one of you comes back to the shrine gate with all three lit. You write no C++. Everything is done in the editors and in a few short text files. Plan an afternoon.

![The title screen of the finished game](../_static/tutorial/title.jpg)

You need:

- MealKit **0.9.123 or newer** ({doc}`installing`; if MkManager does not list it yet, tick **Settings > Get preview versions**).
- The tool **MkRender**, 0.74.1 or newer (MkManager, **Tools** tab).
- A text editor. Visual Studio Code is a good one ({doc}`workflow`).

The character is **Seed-san** by VirtualCast, Inc., the sample avatar of the VRM format. Its [license](https://vrm.dev/licenses/1.0/) lets you use and change it if you give credit, so name VirtualCast, Inc. in your game. The pictures on this page show it.

## 1. Make the project

1. In MkManager, open **Projects** and choose **New Project**.
2. Pick **Co-op third person**, name it `StarShrine` and create it.
3. Double-click the project. The editor opens and builds the game code, which takes several minutes the first time. Wait until **Game code build** in the status bar at the bottom is gone.
4. Press **F5** to play what you start with: a hill, grass, chasers and a goal. On the title screen press any key, then choose **Play solo** and **Start**. Walk with `W` `A` `S` `D`, jump with `Space`, and hold the right mouse button to turn the camera. Press **F5** again to stop.

The folder of your project is where all the files below go. Paths such as `assets/game.compose` are inside it; MkManager shows the folder under the project's name. Make any folder in a path that is not there yet. The game's default language is the `language` line in `mealkit.project`: `language en` is English, `language ko` Korean. A new project says `en`; set it to the language you write your game's text in.

## 2. Put in your anime character

Download [Seed-san.vrm](https://github.com/vrm-c/vrm-specification/raw/master/samples/Seed-san/vrm/Seed-san.vrm). A character made in VRoid Studio works the same way.

1. In the editor, open **Tools > MkRender** and drop the file from your file manager onto the **models** heading in the **Assets** window at the bottom. The file goes into the folder you drop it on, and the steps below expect `assets/models/Seed-san.vrm`.
2. The window **Character Setup** opens. **In the game it is** says **Player model**, so leave everything as it is and press **Set up**.
3. Press `Ctrl+S`, because the scene's light has changed too.

An avatar has a body but no movements. Character Setup has given it those of the sample's figures, fitted to its skeleton, and it keeps the toon look and the swinging hair its author made. The list in the window says what was done. Under **Needs your hand** it mentions that Seed-san is a little shorter than the sample's hero, which doesn't matter here ({ref}`Character Setup <character-setup>`).

Your enemies are the sample's grey figures. Make them purple so they look like shadows: in `assets/view.tuning`, replace the line that starts with `pawn.aiColor`:

```text
pawn.aiColor #6A4A9C
```

The editor takes the change as soon as you save the file. Press **F5** and start a solo game as before: you are playing as Seed-san.

## 3. Build the shrine

MkRender still shows the level, `assets/scenes/hills.scene`.

![The finished level in MkRender](../_static/tutorial/level.jpg)

**Clear the old goal.** In the list on the left, select **Goal**, the six **Goal Plank** objects and **Chasers Goal** (hold `Ctrl` while you click) and press `Delete`. Select **Chasers Middle** and, in the **Inspector** on the right, set **Position** to `12`, `4.5`, `14` (double-click a number to type it).

**Make the first zone.** A zone is an invisible box that notices when a player walks in.

1. Press **+** above the list and choose **Zone**, at the bottom under **Game**.
2. In the Inspector, set **Name** to `Lantern 1`, **Position** to `-18`, `-0.5`, `-18`, **Scale** to `4`, `3`, `4` and **tag** (under **Fields**) to `lantern_1`. The middle number of **Position** is the height, and `-0.5` puts the box on the ground at this spot.
3. Press `Ctrl+S` to save.

![A zone and its tag in the Inspector](../_static/tutorial/zone.jpg)

**Add everything else.** A lantern is a zone, a post (**Solid box**), a lamp (**Decoration**) and a **Point light**. You can add the other objects the same way, or paste them: close MkRender, open `assets/scenes/hills.scene` in the text editor, and add this at the end of the file. It holds the rest of the first lantern, two more lanterns, the shrine's zone and the red gate.

```text
entity
id 102
name Lantern 1 post
kind solid
position -18 -1.30 -18
rotation 0 0 0 1
scale 0.3 1.8 0.3
color FF30308A
flags 0
end

entity
id 103
name Lantern 1 lamp
kind decoration
position -18 -0.15 -18
rotation 0 0 0 1
scale 0.6 0.5 0.6
color FF66D8FF
flags 0
end

entity
id 104
name Lantern 1 light
kind point_light
position -18 0.40 -18
rotation 0 0 0 1
scale 1 1 1
color FFFFFFFF
flags 0
field color #FFB050
field intensity 6
field range 12
end

entity
id 105
name Lantern 2
kind Zone
position -30 -0.70 6
rotation 0 0 0 1
scale 4 3 4
color FFC8C8C8
flags 0
field tag lantern_2
end

entity
id 106
name Lantern 2 post
kind solid
position -30 -1.30 6
rotation 0 0 0 1
scale 0.3 1.8 0.3
color FF30308A
flags 0
end

entity
id 107
name Lantern 2 lamp
kind decoration
position -30 -0.15 6
rotation 0 0 0 1
scale 0.6 0.5 0.6
color FF66D8FF
flags 0
end

entity
id 108
name Lantern 2 light
kind point_light
position -30 0.40 6
rotation 0 0 0 1
scale 1 1 1
color FFFFFFFF
flags 0
field color #FFB050
field intensity 6
field range 12
end

entity
id 109
name Lantern 3
kind Zone
position 4 0.90 -26
rotation 0 0 0 1
scale 4 3 4
color FFC8C8C8
flags 0
field tag lantern_3
end

entity
id 110
name Lantern 3 post
kind solid
position 4 0.30 -26
rotation 0 0 0 1
scale 0.3 1.8 0.3
color FF30308A
flags 0
end

entity
id 111
name Lantern 3 lamp
kind decoration
position 4 1.45 -26
rotation 0 0 0 1
scale 0.6 0.5 0.6
color FF66D8FF
flags 0
end

entity
id 112
name Lantern 3 light
kind point_light
position 4 2.00 -26
rotation 0 0 0 1
scale 1 1 1
color FFFFFFFF
flags 0
field color #FFB050
field intensity 6
field range 12
end

entity
id 113
name Shrine
kind Zone
position -8 1.27 -4
rotation 0 0 0 1
scale 5 3 5
color FFC8C8C8
flags 0
field tag shrine
end

entity
id 114
name Torii left
kind solid
position -10 1.77 -4
rotation 0 0 0 1
scale 0.4 4.4 0.4
color FF2040C8
flags 0
end

entity
id 115
name Torii right
kind solid
position -6 1.77 -4
rotation 0 0 0 1
scale 0.4 4.4 0.4
color FF2040C8
flags 0
end

entity
id 116
name Torii beam
kind decoration
position -8 4.17 -4
rotation 0 0 0 1
scale 6 0.4 0.6
color FF2040C8
flags 0
end

entity
id 117
name Torii crossbar
kind decoration
position -8 3.17 -4
rotation 0 0 0 1
scale 4.4 0.25 0.3
color FF2040C8
flags 0
end
```

Open MkRender again, look around, and move anything you like. Then choose **View > Bake navmesh**, so the chasers know the way around what you built. The log may list zones and spawns as missing and suggest building the Release game; this game needs neither.

## 4. Write the story

The parts of a game that are not built into the sample are switched on in one file. Replace the text of `assets/game.compose` with this:

```text
@format compose 1

kind Match
  use matchflow
    minPlayers 1
    countdown 3
    roundLength 300
    roundEndDelay 4
    rounds 1
    elimination true
    coop true
  use screens
    resultsSeconds 20
    chatShowSeconds 8
  use camrig
    sensitivity 0.005
    zoomStep 2
  use dialogue
    lineTime 6
    choiceTime 12
  use quest

kind Zone
  use objects.trigger

order
  objects.trigger
  matchflow
  dialogue
  quest
  flow
```

`matchflow` runs the rounds, `dialogue` the conversations, `quest` the list of things to do, and `objects.trigger` the zones. {doc}`../manual/composing_a_game` explains the file.

**The keeper.** Save a picture of the keeper, such as {download}`this one <../_static/tutorial/keeper.png>` (Seed-san by VirtualCast, Inc.), as `assets/textures/portraits/keeper.png`. From engine 0.9.117 the editor can also make such a picture from your own character, from a terminal: `MkEditor --project <folder> --portrait models/Seed-san.vrm <folder>/assets/textures/portraits/keeper.png`. `MkEditor` is in `build/<system>/Editor/bin/` inside the engine's folder, which the `engine` line of `mealkit.project` names; `<folder>` is your project's folder. Make the file `assets/dialogue/shrine.dialogue`:

```text
@format dialogue 1
portrait Keeper = textures/portraits/keeper.png

=== shrine.intro
Keeper: Welcome to the star shrine. Tonight its three lanterns went dark.
Keeper: Shadows are walking on the hill. Stay together, and shove them away if they come close.
-> We will light the lanterns.
    Keeper: Thank you. Come back here when all three are burning.
-> What if one of us falls?
    Keeper: Stand beside your friend and wait. They will get up.

=== shrine.one
Keeper: A lantern is burning again. I can see it from here.

=== shrine.home
Keeper: All three are lit! Come back to the gate.

=== shrine.done
Keeper: The stars are out. Thank you, all of you.
```

**The quests.** Make the file `assets/quest/lanterns.quest`:

```text
@format quest 1
quest lanterns
  title The three lanterns
  about Light the lanterns on the hill, then come back to the gate.
  objective[0].text Lantern by the start
  objective[0].count 1
  objective[1].text Lantern on the west slope
  objective[1].count 1
  objective[2].text Lantern to the south
  objective[2].count 1

quest return_home
  title Back to the gate
  about All three lanterns are burning.
  objective[0].text Stand under the red gate
  objective[0].count 1
```

**The rules.** Each `row` says: **when** something happens, **run** an action. Replace the text of `assets/tables/flow.table` with this:

```text
@format table 1

row intro
when matchflow.roundStart
run dialogue.start
with shrine.intro

row quest_begin
when matchflow.roundStart
run quest.start
with lanterns

row lantern_1
when objects.trigger.enter
from lantern_1
run quest.count
with lanterns.1

row lantern_2
when objects.trigger.enter
from lantern_2
run quest.count
with lanterns.2

row lantern_3
when objects.trigger.enter
from lantern_3
run quest.count
with lanterns.3

row lit
when quest.objectiveDone
from lanterns
run dialogue.start
with shrine.one

row all_lit
when quest.completed
from lanterns
run quest.start
with return_home

row all_lit_talk
when quest.completed
from lanterns
run dialogue.start
with shrine.home

row at_gate
when objects.trigger.enter
from shrine
run quest.count
with return_home

row home
when quest.completed
from return_home
run matchflow.finishRound
amount 0

row thanks
when quest.completed
from return_home
run dialogue.start
with shrine.done
```

Read one: `row lantern_2` says that when a player walks into the zone tagged `lantern_2`, the second thing on the list `lanterns` counts. The last two rows win the round and let the keeper say goodbye.

Finally, give the game its name: in `assets/strings/en.txt`, change the line `game.title` to `game.title = Star Shrine`.

## 5. Play it

Press **F5** and start a solo game as before. The keeper greets you, and the list of lanterns is on the right. Click to shove the shadows away. Playing alone, the round is lost as soon as you go down, because nobody is there to lift you up.

![A lantern, the quest list and a choice](../_static/tutorial/lantern.jpg)

You can change the tables, `game.compose`, the dialogue, the quests and `view.tuning` while you play alone: save, and the running game takes them. If a file has a mistake, a message names the line and the game keeps the old one. After a change to `view.tuning`, the editor asks about **Play Changes** when you stop: choose **Keep**.

The console warns that the scene has no goal area, and that some of Seed-san's expressions also change materials. Both are fine: your rules end the round, and the faces still move.

Bring all three lanterns to light and go back to the gate.

![Back under the gate](../_static/tutorial/gate.jpg)

![The results](../_static/tutorial/results.jpg)

Too hard or too easy? **Data > Tuning > Game** in the editor has the chasers' speed (**Chaser move speed (times the hero's)**), and `roundLength` in `assets/game.compose` is the time limit in seconds.

## 6. Play together

At the top of the editor, open the play options (the list next to the play button, which says **Solo**), choose **2 players** and press **F5** to try the game with two at once on your PC. A second window opens, played by a bot: it walks around on its own, so a lantern may light without you. Untick **Bots in player windows** in the same list if you want to play the second window yourself. The editor checks that both stay the same and says **In sync**.

![Two players in the editor](../_static/tutorial/two-players.jpg)

A new room takes up to four players. For eight, change the line in `mealkit.project` to `game.defaultMaxPlayers 8`.

To play with friends, make the game to give them: press `Ctrl+B` in the editor. The first export compiles the whole engine and can take a quarter of an hour or more. The folder `export/<system>/StarShrine/` is the whole game; zip it and send it. One player chooses **Host a room**, the others **Join a room**. Each guest then presses **Ready**, and the host presses **Start**. On the same network the room is listed by itself. Over the internet, friends type the host's address, and the host's router has to forward UDP port 27016 ({doc}`../manual/multiplayer`).

## Where to go next

- Give the keeper faces with `<<face ...>>`, and quests rewards ({doc}`../manual/composing_a_game`).
- Make your own hill in MkRender ({doc}`../manual/scene_editor`), your own screens in MkUI ({doc}`../manual/ui`), and music in MkAudio ({doc}`../manual/sound`).
- Add a rule of your own in code ({doc}`first_gameplay`).
