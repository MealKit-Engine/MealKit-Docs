# Several players on one PC

Up to four people can play on one PC, with a view for each (split screen) or all in one picture (a shared camera). They can also join online rooms together: the others see that many more players.

To try it, open the co-op sample, go to the lobby and set **On this PC** to 2 or more. Or start the game with `--local-players 2`.

## Who plays with what

- The first player has the keyboard and mouse. Each further player needs a gamepad.
- The first player gets a gamepad too when one is left over. When only one is connected, it goes to the second player.
- A gamepad that is unplugged and plugged in again goes back to a player without one.
- Everyone uses the same button layout and settings: those of the PC. Two players on one keyboard are not supported.
- Menus listen to everyone. What a view shows on its own, such as an inventory, listens to its player only.

## How the screen is divided

| Players | Views |
|---|---|
| 1 | The whole window |
| 2 | Left and right halves |
| 3 | Quarters, the last one stays empty |
| 4 | Quarters |

Every view is a whole picture of its own, so two views cost the graphics card nearly as much as two frames of half the size, plus shadows and preparation for each. Lower the quality preset if it gets slow ({doc}`performance`).

Sounds are heard from all views: each sound uses the nearest listener. The headphone mode (sounds from above and behind) is off while there are several.

## Adding it to your game

One PC with three players takes three places in the match, each with its own 8 bytes of input per tick. The simulation doesn't know who sits where, so nothing in `sim/` changes, and recordings and online play work as before.

1. **Say how many can play.** With the `screens` module set `flow.localPlayers = session::kMaxLocalPlayers;` where you fill in `FlowGame`. The lobby then shows the choice. A game with its own menus calls `ctx.match.setLocalPlayers(count)` in the menu or the lobby. It returns `false` when the room has no space for them.
2. **Give an input for each player.** The function you pass to `updateSim` takes a second number, the player on this PC:

   ```cpp
   auto sample = [&](u32 tick, u32 i) {
       return m_locals[i].input.sample(ctx.actionsOf(i), m_locals[i].camera);
   };
   ```

   `ctx.actionsOf(0)` is `ctx.actions`. With the old form, `sample(tick)`, only the first player moves.
3. **Keep what belongs to one player per player**: camera, latched buttons, prediction, HUD. The co-op sample has a `struct Local` for it in `app/GameSession.h`.
4. **Ask for the views.** `buildFrame` is then called once for each, with `ctx.view` and `ctx.viewport` set:

   ```cpp
   u32 GameSession::viewCount(const game::GameContext& ctx) const {
       return sim().started() ? ctx.session.localPlayerCount() : 1u;
   }
   ```

   In `buildFrame`, `ctx.session.localPlayerAt(ctx.view)` is the player to follow. Clocks that move in `buildFrame` have to move for view 0 only.
5. **Place each HUD in its view** with `ctx.ui.setPlayer(screen, i, &part)`, where `part` is `game::splitArea(ctx.viewport, i, count)`. The screen is laid out inside that part and listens to that player's gamepad.

For a **shared camera**, leave out step 4: with one view, aim the camera so that all of `localPlayerAt(0)` to `localPlayerAt(localPlayerCount() - 1)` are in the picture. To divide the window in another way, override `GameInstance::viewArea`.

## Good to know

- Everyone on a PC leaves together, and removing one of them from a room removes the PC. A further player can't join in the middle of a match.
- A freeze frame on a hit and a full screen tint are for all views, not for one player's.
- What is picked in the lobby, such as the body in the co-op sample, is for everyone on the PC.
- Photo mode uses the whole window.
- In the editor, **Play** starts with one player. Pause, go back to the lobby and choose the number there.
- To test without gamepads, add `--bot`: every player on the PC is moved by the bot. `tools\mp_test.ps1 -LocalPlayers 2` runs such a match over the network and compares the results.
