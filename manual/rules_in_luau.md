# Game rules in Luau

Write what happens in a game as one text file, without C++: who scores, what hurts, when a round ends. The language is [Luau](https://luau.org), a small language that came from Lua. Save the file while the game runs and the change shows at once.

Multiplayer works without anything to do. Every player's PC runs the same rules and gets the same numbers, people can join late, and replays play back.

## Start

Make a project with the template **Rules in Luau**, in the Manager or with

```bash
pwsh tools/new_project.ps1 -Name MyGame -Template rules
```

It is a small co-op game. Its rules are in `assets/rules/main.luau`. Build it, press Play and change a number in that file.

## A first game

```luau
local rules = {}

rules.state = { time = 60 }        -- the match's own values
rules.player = { coins = 0 }       -- one of each per player
rules.things = {                   -- what the rules put into the world
    coin = { max = 20, size = 0.5, color = "#FFD040" },
}
rules.events = { "Pickup" }        -- names for sounds and effects

function rules.start()
    for i = 1, 10 do spawn("coin", { x = random(-15, 15), z = random(-15, 15) }) end
end

function rules.tick(dt)
    state.time = math.max(state.time - dt, 0)
    for p in players() do
        for coin in things("coin") do
            if p.alive and distance(p, coin) < 1 then
                remove(coin)
                p.coins += 1
                emit("Pickup", p)
            end
        end
    end
end

function rules.hud(p)
    return `{math.ceil(state.time)} s   Coins {p.coins}`
end

return rules
```

`start` runs once when the match begins, `tick` at every step of the game (30 times a second by default), and `hud` gives the line of text on a player's screen.

## What lasts

Only what is in `rules.state`, in `rules.player` and in the fields of a thing is kept from one tick to the next. The engine shares, saves and replays these values. Everything else in the file is fixed while playing, and a script that tries to change it is refused with a message that names the line.

## Bodies, sounds and effects

- A thing with `body = "box"` (or `"ball"`, `"capsule"`) is moved by the physics. `push` gives it speed, `hits()` lists what touched in this tick, and `ray` looks for what is in the way.
- `emit("Pickup", p)` plays the reaction with the name `Pickup`, which you make in the editor's **Data > Feedback** page: a sound, particles, light, camera shake.
- `places("Crate")` gives the objects of the scene with that name, so a level designer decides where things appear.

## Characters and animation

The players are drawn with a character model, and so is a thing whose `model` has a skeleton. They stand, run and turn to where they go, without code.

1. Put a character in `assets/models/characters`, for example a `.vrm` avatar.
2. In the editor, open the **Tuning** window and choose it under **Character > Character model**. Leave it empty to draw boxes.
3. If the model has no animations of its own, as a VRM avatar, select it in MkRender and add a file that has some under **Animation files** in the Inspector. `models/characters/rig_figure.glb` in the template has `idle`, `run` and `wave`.
4. For a weapon, choose a model under **Weapon model**. It is held at the attach point `grip`, or in the right hand when the character has none. To show it only during some animations, press **Hold it in the game** in MkRender instead ({doc}`scene_editor`).

`assets/animation/character.anim` says which clip plays when ({doc}`assets`). The rules reach it in two ways:

```text
state idle
  clip idle
  -> wave on Deliver
  -> down if down
```

- `on Deliver` waits for `emit("Deliver", p)` in the rules, for that player or thing.
- `if down` asks for a field from `rules.player` or the thing's `fields`. `speed` and `grounded` are always there.

A kind of thing can have states of its own: `animation = "slime"` in `rules.things` reads `assets/animation/slime.anim`. All of this is only drawn and never changes the game.

## When something is wrong

- A mistake is shown on the game's screen and in the log with its line. While you play alone, the rules before it go on.
- Double-click a rules file in the editor's asset browser to open it. Saving there lists the mistakes of all rules files.
- Players whose rules files differ can't play together: joining is refused.

## Limits

Rules in Luau are about a hundred times slower than C++. That is enough for the rules of a game and for about a thousand enemies that each look for the nearest player. Thousands of things that think at every tick belong in C++.

A script can't read files, open connections or see the clock of the PC it runs on.

Every function and option, and how to add rules to a C++ game: {engine}`docs/RULES.md`. To let players change the look of a game with scripts, see {doc}`making_mods`.
