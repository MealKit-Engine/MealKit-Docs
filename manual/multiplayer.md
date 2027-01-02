# Multiplayer and determinism

MealKit multiplayer is **deterministic input lockstep**. Peers send only their inputs (8 bytes per player per tick), every PC runs the same simulation, and state hashes detect desyncs.
The host is both a player and the relay, or, in a headless server run with `--dedicated`, only the relay (see "Dedicated server" below).
Several people can also play on one PC, with or without others online: {doc}`split_screen`.

## Playing together

Started without options, the example opens its title screen. From the main menu you can play solo, host a room, join a room (rooms on the same network are listed by themselves, or type an address), or play with Steam friends when the build has the Steamworks SDK.
In the lobby every player picks a body, marks themself ready and can chat; the host starts when everyone is ready. A match counts down, runs for two minutes and shows the results; then the host takes everyone back to the lobby for the next match.

The same rooms can be opened from the command line, which skips the menus:

```bat
sandbox.exe                          :: title screen and menus
sandbox.exe --host                   :: host a room (UDP 27015) and wait in the lobby
sandbox.exe --join 192.168.0.10      :: join
sandbox.exe --steam                  :: create a Steam friends lobby (needs the Steamworks SDK)
sandbox.exe --scene my.scene         :: play another scene
sandbox.exe --system-info            :: print CPU and GPU features (exit code 2 when the GPU or CPU lacks a requirement)
sandbox.exe --help                   :: all options
```

- Every player must run **the same game version** (the same simulation code, built for the same kind of platform) **with the same data** (scene, models, tuning, project settings, tables). Otherwise joining is refused and the player is told why: for example "Your game version differs from the host (yours 1.2 / host 1.3)" or "Your game data differs from the host: tuning". The version is shown on the title screen and in the lobby, and rooms of another version are marked in the join list.
- To connect from another PC over UDP, allow `sandbox.exe` in the host's firewall. Across the internet, see "Playing over the internet" below.
- To test with several windows on one PC, use `--host --local` so the firewall prompt does not appear. Rooms hosted with `--local` are announced on 127.0.0.1 only, so other windows on the same PC still list them.
- To make the input delay less noticeable, the example draws your own character ahead by the inputs it has sent but not yet run (only on your screen; the simulation is unchanged). Set `prediction.enabled` in `assets/view.tuning` to compare.
- The **input delay** (time between pressing a key and the character moving, which hides the network round trip) is chosen by the host from the players' ping, between `inputDelayMinMs` (60) and `inputDelayMaxMs` (270) in `mealkit.project`, and follows the connection during the match. The lobby warns about players whose ping is above the maximum. `--delay <ms>` fixes it.
- To try a match as it feels over the internet without a second PC, add `--net-lag 120 --net-jitter 30 --net-loss 2` to each window (added round trip time, extra random delay, dropped packets). In the editor, pick it under **Simulated network** in the play options ({doc}`editor`).
- Rooms announce themselves on the local network every second while they wait in the lobby (UDP port 27199). The join screen lists rooms of the same game; a room with a different version or different game data is grayed out.

Game controls in the example: `WASD` or a gamepad's left stick move, `Space` jump, left click push, right drag or right stick camera, wheel zoom, `F8` debug shockwave (development builds only), `Enter` chat, `Esc` or `Start` pause menu, `V` vsync, `F12` screenshot. The bindings are in `assets/input.bindings` (see {doc}`input`).

## Playing over the internet

Players in different homes each sit behind a router that lets nobody in. Three ways lead past it:

| Way | What players do | What you need |
|---|---|---|
| Epic Online Services ({ref}`eos`) | The host picks **Play online** and tells the others the six-digit **room code** | A free product in Epic's developer portal, and its SDK in your build. Players need no account |
| Your own relay server ({ref}`browser-multiplayer`) | The host picks **Host a room** and tells the others the room code | A server that runs `tools/relay.py`. It also carries browser games |
| Steam ({ref}`steamworks`) | The host invites friends in the Steam window | The Steamworks SDK, and for a release your own Steam app |

With none of them a room is reached by address: that works on the same network, in a virtual network (VPN), or when the host forwards the game's UDP port in their router.

- The lobby of the `screens` module shows the room code with a **Copy** button. In the join screen, the text field takes a code (`123456` or `123 456`) or an address.
- A game with its own screens reads `ctx.match.roomCode()` (0: this room has no code) and passes what the player typed to `ctx.match.join(text)`. `joinsByCode()` says whether codes work in this build. When a room can't be opened or entered, `phase()` is `Ended` and `openFailure()` says which of the two it was.
- When a relay is configured, codes are those of the relay, also in a build with Epic Online Services.

## Screen flow

The screens from the title to the results belong to the game. The example uses the `screens` module (`modules/screens/`, `screens::Flow` and one `.ui` file per screen: `title`, `menu`, `join`, `lobby`, `loading`, `pause`, `results`, `message`); to change a screen, copy its `.ui` file into your `assets/ui/` and edit the copy. A game with other menus writes its own.
Opening and closing rooms is engine work, and the game only calls `ctx.match` (`mealkit/game/MatchService.h`):

| Call | When |
|---|---|
| `playOffline()`, `host()`, `hostOnline()`, `join(address)` | From the menu. Each goes to the lobby; `join` also takes the address of a room from `rooms()` (fill the list while the join screen is open with `setBrowsing(true)`) |
| `start()` | Host, in the lobby |
| `setRoomTag(tag)` | Any time: your own word for the room, such as its mode. Others see it as `RoomEntry::tag` in `rooms()`. Set it on guests too, because the room is announced by whoever is its host |
| `returnToLobby()` | Host, after the results. Every player goes back to the lobby; one session hosts any number of matches |
| `leave()` | Anywhere: closes the session and goes back to the menu |
| `phase()`, `error()` | Which screen to show: menu, connecting, lobby, match or ended (with the reason) |

During a match the example shows each player's ping next to their name and, when the match waits for someone's inputs for more than 0.15 seconds, "Waiting for P3..." at the top. `ctx.session.pingMs(player)` is the round trip time the host measured to each player (the lobby list has it too, `LobbyMember::pingMs`), and `ctx.session.waitingFor()` is the set of players the match waits for. Players can turn the display off in the settings (Game, network status).

In the lobby, `ctx.session` has the players (`lobbyMembers()`: name, ready, host, the loadout they picked), `setLocalName`, `setLocalReady` and the chat (`sendChat`, `chatLog`). Chat lines go through the host, so everyone sees them in the same order; they are not part of the match and are not recorded.
The host manages the room through `ctx.session`: `kickPlayer(player)` removes a player (also during a match), `passHost(player)` makes someone else the host, and `movePlayer(player, to)` changes places; the last two work in the lobby. A removed player is told so and can't come back while that host keeps the room, not even after restarting the game (each installation has a random number, `install.id` in the user folder; deleting that file gets around it). The host can sit in any place, so look for `LobbyMember::host` instead of player 0.
When the match must end is decided by the simulation (the match flow: waiting, countdown, playing, round end, results; {doc}`game_code`, "Match flow"), so every peer shows the results on the same tick.
The engine calls `GameInstance::start` one frame after the session starts the match (so the loading screen is drawn) and `GameInstance::stop` when the match is over.
A game that draws these screens returns `true` from `GameInstance::menus()`; the engine then leaves `Esc` and `Enter` to the game.

## Commands

Inputs are only 8 bytes per player per tick. Things that happen now and then and change the simulation, such as debug cheats, votes or changing a setting during a match, are sent as **commands**.
Never change the simulation state directly from the view side: the other peers and the shadow simulation would not see the change, and the game would desync.

```cpp
// sim/Commands.h: a command type (no strings or containers, it is copied as bytes)
MEALKIT_STRUCT(DebugShockwave) { MEALKIT_FIELD(u32, pushes, 1, "Pushes"); };

// view side: send it
mealkit::sim::sendCommand(ctx.session, DebugShockwave{});

// World::step(), first thing: handle the commands of this tick
mealkit::sim::forEachCommand(tickInputs, [&](const mealkit::sim::Command& c) {
    if (DebugShockwave d; c.read(d)) shockwave(world, c.player, d);
});
```

The host puts each command on the next tick it confirms and sends it to every peer together with that tick's inputs, so every peer handles it on the same tick, in the order player number, then send order. A tick carries up to 256 bytes of commands; the rest moves to the next tick.
Commands are part of the tick inputs, so input recordings, rewind and the shadow simulation include them.

## Match start data

Values each player brings into the match, such as a chosen character or equipment, are a **loadout**: a `MEALKIT_STRUCT` of up to 128 bytes without strings.
Before the match, `GameInstance::lobby` sends it with `mealkit::game::setLoadout(session, loadout)`. The host collects every player's loadout from the lobby and sends them all when it starts the match.
The match start (`startWorld`) reads them with `mealkit::game::readLoadout(match, player, loadout)` and copies them into the players' state, which is hashed like any other state. Input recordings keep the loadouts, so replays rebuild the same match.

## Replays

Because the match is deterministic, the match start values and every tick's inputs are enough to play it again. The game and editor play (alone) record every match to the user folder's `replays/current.rec` and keep it as `replays/<date>_<time>.rec` when the match ends (back to the lobby, leaving, or closing the window). A recording left by a crash is kept the next time the game starts.
Project Settings `keepReplays` sets how many are kept (default 20, oldest are deleted, 0 turns recording off). Automated runs and `--record-inputs` do not keep replays.

- Game: `sandbox.exe --replay <file>` plays it in the window. Your own input is ignored.
- Editor: **Scene > Open Replay...** (or `--replay <file>`) plays it as solo play, so pause, step one tick, rewind and the **Simulation State** window work as usual.
- A replay recorded with different game data (scene, models, tuning, project settings) or another build shows a warning and plays anyway. When a tick's state hash differs from the recording, it pauses at that tick.

### Bug reports

Press **F9** in the game to save the current match for a developer: the user folder's `bugreports/<date>_<time>.zip` holds the input recording so far (`replay.rec`), the build and data versions (`info.txt`), the recent log, a screenshot and one line the player writes (development builds ask for it; shipped builds save without a note).
Open the zip with **Scene > Open Replay...** in the editor (or `--replay <file.zip>`): it replays to the tick where F9 was pressed and pauses there. Project Settings `bugReports` turns the key off.

If the game crashes, it leaves the same kind of zip by itself: on the next start the game says so, offers to open the folder, and saves `crash/<date>_<time>.zip` in the user folder with the input recording up to the crash, `info.txt`, the recent log, `crash.txt` (exception code, address and call stack) and `crash.dmp` (a minidump to open in Visual Studio with the matching `.pdb`). **Scene > Open Replay...** plays it to the tick where the game crashed. The same `bugReports` setting turns it off.

MkQA shows the crash's functions and lines. For that, every export keeps the symbols of its build in `build/symbols/`; the game you ship doesn't have them. Keep that folder, or copy it to a share and name it with `symbols <folder>` in the project's `qa/settings.txt`, for as long as people play the build. A crash that came several times is one row, also when it comes from different builds.

(reports-as-a-team)=
**Working on reports as a team.** In MkQA a report has a status, an owner, a note, an issue and attached files such as a video. When a crash that was marked as fixed comes from a version that has the fix, MkQA says that it came back. **File > Shared Report Folder...** names a folder on a share where the reports of several PCs come together, and **Send to Shared Folder** puts one there. **Report as Issue...** fills in a new issue on GitHub; read the text before you send it, because everybody can read the issues of a public repository.

(host-leaves)=
## When the host leaves

The match also goes on when the host leaves. The host sends everyone a succession list every second, and the first connected player on it takes over: immediately when the host quits, or after 3 seconds of silence during a match when the host crashes (10 seconds in the lobby and while the match loads).
The new host first collects any confirmed ticks other players received and it did not, then continues; the old host's slot gets empty input like any dropped player, and they get it back if they rejoin. On Steam the lobby ownership follows the new host.
With direct IP connections (`--host`/`--join`) this works on a LAN; over the internet the players may not reach each other, and the match ends as before. Check it with `tools\mp_test.ps1 -Headless -Clients 3 -Ticks 3000 -HostLeave`.

## Joining a running match

A match does not end when a client drops. The host stops waiting for that player, their slot gets empty input, and the game is told on the same tick on every peer (the sample removes their character). The match only ends if the host leaves.

- **Coming back**: joining the same host again gives the player their old slot. The host matches them by the session's token (same running game) or by the same lobby name.
- **Joining late**: a new player can join a running match while there is a free slot (up to the room's maximum players).

The joining player stays on the connecting screen while the host sends a snapshot of the world at the current tick (compressed, about 0.5 MB in the sample). Then they fast-forward through the ticks played since, and then play normally. Nobody else waits.

In game code, joins and leaves arrive as an engine command in `World::step` (`sim::readPresence`). A new slot also carries that player's match start data (`p.readLoadout`). See `applyCommands` and `setPresence` in the sample. Try it with `tools\mp_test.ps1 -Headless -Clients 2 -Ticks 3000 -LateJoin`.

(leaving-the-app)=
## Leaving the app in a match

A phone stops an app that goes to the background, for a call or a look at a message. The game tells the others just before, and the match waits for that player for `awayPauseSeconds` in `mealkit.project` (5 seconds unless you change it, 60 at most). The host's value counts.

- **Back in time**: the match goes on where it stopped.
- **Away for longer**: the others play on, and the player's slot gets empty input. If it was the host, the next player takes over as in {ref}`host-leaves`.
- **Coming back later**: the player joins the running match again by themselves, in their old slot, also when another player is the host by then. The screen shows the connecting phase for a moment.

With `awayPauseSeconds 0` nobody waits. The way back also works without a notice: after a connection that was gone for more than 10 seconds, a program that hung, or a broken line to the relay server. Game code needs nothing for it: `phase()` goes from `Running` to `Connecting` and back, as for anyone who joins late. Try it with the headless option `--away-at 300:12`, which stops a player at tick 300 for 12 seconds.

## Finding a desync

When peers compute different results, the host sees a different tick hash and everyone shows "Desync!" (the match keeps running). In a multiplayer match every peer keeps a few snapshots, so it can replay to **the tick where the hashes first differed** and write that state to a text dump: the project's `build/desync/` while developing, or the user folder's `desync/` in a shipped game.
Each dump holds the tick hashes, every declared state field and every physics body (position, rotation, velocity). Compare two peers' dumps:

```bat
powershell -File tools\desync_diff.ps1 -A build\desync\desync_..._p1.txt -B build\desync\desync_..._p2.txt
powershell -File tools\desync_diff.ps1 -Folder build\desync   :: every peer of the same match against the first
```

It prints the first diverging tick, the state fields that differ and the bodies that differ, which usually points at the system that broke a determinism rule. `--desync-test <tick>` deliberately nudges one body on that peer to try this out (`tools\mp_test.ps1 -Headless -Clients 1 -DesyncTest 200`).

MkQA does this comparison for you: the dumps of one desync are one entry in its report list, named after the first thing that differs. The entry shows each player's value beside the others, and who is alone with theirs when there are three or more. **Open in Editor** plays the recording of that match at that tick. Dumps of a shipped game are on each player's PC, so **Send to Shared Folder** brings them together.

## Determinism rules

Lockstep works only if every PC computes bit-for-bit the same result. The game's simulation code lives in `sim/`, and `World::step()` calls the system functions in a fixed order.
Before every build, **SimCheck** checks the `sim/` files. When a rule is broken, it prints `file(line,col): error SIMnnn` with what to use instead, and stops the build.

The rules themselves (math functions, floating-point options, random numbers, iteration order, state declarations) change together with engine code, so their canonical text is in the engine's {engine}`coding model <docs/CODING_MODEL.md>` ("Determinism rules"). In short:

- Use only arithmetic and `sqrt`. For angles, use `detSin`, `detCos` and `detAtan2` from `mealkit/core/DetMath.h`.
- Use only `Pcg32` for random numbers.
- Keep iteration and creation order fixed. Do not iterate hash maps or depend on pointer addresses.
- The simulation never reads real time, the camera, the frame rate or rendering LOD.
- State that lives across ticks is declared with `MEALKIT_FIELD` inside `WorldState`.

## Running without a window (headless)

```bat
sandbox_headless.exe --seed 7 --exit-tick 900 --hash-log a.txt --record-inputs match.rec
sandbox.exe --headless --replay-inputs match.rec --hash-log b.txt   :: rerun the same inputs and compare the recorded hash every tick
sandbox_headless.exe --host --local --players 2 --exit-tick 900      :: networking works as usual (windowed peers can connect too)
sandbox_headless.exe --help
```

- No window, renderer or audio is created. Only `World` runs. Input is always bot input, and alone it runs as fast as it can (900 ticks in about 1–2 seconds).
- `sandbox_headless.exe` links only `sim/` + `app/Headless.cpp` with the engine core (`mealkit_core`, no renderer or window). On Linux (x64) and macOS (ARM64) with Clang, only this is built. The shipped exe's `--headless` runs the same code.
- `--hash-log`: one `<tick> <hash>` line per tick. The windowed game (`sandbox.exe --bot --hash-log`) writes the same file.
- `--record-inputs` (also in the windowed game) saves the confirmed inputs and the hash of every tick. `--replay-inputs` reruns them without a network and prints `REPLAY ok` or the first tick that differs.
  To compare builds, compilers or operating systems, do not run bots separately: replay **the same recording** in each build (for example `build\windows\ClangCL\bin\sandbox_headless.exe --replay-inputs match.rec`).
- A game project gets `<name>_headless` by putting `MEALKIT_HEADLESS_GAME(class)` in `source/app/Headless.cpp` (`mealkit/game/Headless.h`, coding model "Headless entry point").

(steamworks)=
## Encrypted connections

Direct UDP connections (LAN, IP and port) are encrypted and authenticated by default: each connection runs an X25519 key exchange, then every packet is sealed with XChaCha20-Poly1305. Tampered, forged and replayed packets are dropped, and the lockstep packets inside don't change, so the match and its hashes are the same with or without it. Each packet grows by 21 bytes. Steam and EOS relays already protect their traffic and are not wrapped.

- Set `netEncrypt` to `false` in `mealkit.project` to turn it off. Every player must use the same setting: a peer with it off can't connect to one with it on.
- `LockstepSession::setRoomSecret(code)` (before `host` or `join`) mixes an invite code or password into the key exchange. Only people who know it can join or pose as the host. Without a secret the connection is encrypted but a man in the middle isn't ruled out.

## Voice chat

Voice chat is the opt-in engine module `voice` (view side only: nothing in it enters the simulation, the state hash or a tick, and a lost voice packet never affects the match). Audio is captured at 48 kHz, passed through a noise gate, encoded with Opus at 24 kbps with in-band error correction and silence suppression, and sent over the match's own connection, so direct UDP voice is encrypted like everything else and Steam and EOS use their own transports. Clients send one stream to the host and the host forwards it to the others.

To use it in a game, add `voice` to the project's modules and hold one `voice::Service` in the game session. Call `update` every frame with the network session, the audio engine, `settings.values().voice`, the push-to-talk action state and the user folder. `speaking(player)` and `localSpeaking()` drive a speaking icon (the coop sample draws a green dot on the name tag), and `debugText()` prints levels, loss and jitter for a debug window.

Players choose in the Audio tab of the settings screen: **Voice chat** (Off, Push to talk, Voice activation), **Microphone** and **Microphone volume**. Voice is **off by default**: nothing is captured or sent until the player turns it on. Add an input action named `voice_talk` to `assets/input.bindings` for push-to-talk; a player without a microphone can still listen.

**Team channel**: send with `update(..., teamHeld)` on a second action. The game sets each player's group on the host with `LockstepSession::setVoiceGroup(player, group)`, and the host forwards team packets only to the sender's group, so a client cannot listen in.

**Proximity**: `setProximity(true, maxDistance)` plays every talker from their own place in the world, panned and quieter with distance, silent beyond `maxDistance`. Give each speaker's position every frame with `setSpeakerPosition`; the listener is the camera, as for every 3D sound.

**Mute and block**: `setPlayerVolume` and `muteSlot` act on one talker. `block(name)` keeps a name in `voice_blocked.txt` in the user folder (one name per line). The host can silence a player with `LockstepSession::setVoiceMuted(player, true)`: that player's voice is neither forwarded nor heard, and their client is told. This is a net control message, never a simulation command.

**Cost**: one active talker is about 3.1 KB/s of voice packets (63 bytes, 50 per second), about 5.8 KB/s on the wire with the session header, encryption and IP/UDP. The host's upload is that times the talkers times (players - 1), and it is separate from the 10 KB/s input budget. `--benchmark` prints the row. Silence costs almost nothing. Nothing is recorded or stored.

Not done yet: Android (the `RECORD_AUDIO` permission and capture) and the browser. Steam and EOS voice paths use the same packets but have not been tried with real accounts.

## Players who misbehave

Chat and names are written by strangers. `ctx.moderation` (`mealkit/game/Moderation.h`) keeps them bearable, for each player by themselves: nothing of it reaches the match or the other players. The source module `screens` uses it in the lobby, the chat and the results, and has a **Players** button in the lobby and the pause menu with block, report and, for the host, remove.

**Bad words** are shown as `***`. The list is yours: `assets/strings/words/<language>.txt`, a text file with one entry per line. The lists of all languages count at once, also those of source modules (`screens` brings a short start in English and Korean).

| Line | Hides |
|---|---|
| `word` | This word alone; `sword` stays |
| `word*`, `*word` | Words that begin or end with it |
| `*word*` | It anywhere. Korean needs this one, because words take endings |
| `!word` | Nothing: this word is never hidden, also when an entry above is in it |
| `# text` | A comment |

Capitals, accents, repeated letters, signs or single spaces between the letters (`w.o.r.d`, `w o r d`) and digits for letters (`w0rd`) don't get around it. Players can switch it off in the settings. What is sent and recorded in a report stays as typed.

**Blocking** hides someone's chat and voice for the player who blocked them. It lasts after a restart, under another name and in other rooms, because people are known by `LobbyMember::person`: the platform's user id in an online lobby, otherwise a number made from the random id of their installation. The list is `blocked_players.txt` in the user folder.

**Reports** go to the first of these that takes them: your own function (`setReportTo`, for a game with a server), then Epic's player reports in a lobby over Epic Online Services. A copy with the reason and the person's last chat lines is always kept in `reports/` in the user folder, and the player is told whether it was sent or only saved. Steam has no call for reports.

In a game that draws names and chat itself:

```cpp
line.text = ctx.moderation.text(message.text);                              // what others wrote, before it is shown
if (ctx.moderation.blocked(message)) continue;                              // a line of ctx.session.chatLog()
m_voice.setBlockedPlayers(ctx.moderation.blockedMask(ctx.session));         // voice::Service, every frame
ctx.moderation.setBlocked(ctx.session, player, true);
ctx.moderation.report(ctx.match, player, mealkit::game::ReportReason::Spam);
```

## Steamworks

Valve's terms do not allow the Steamworks SDK in the repository. Download it yourself and CMake detects it.

1. Sign in to https://partner.steamgames.com/ with a Steam account → **download the SDK** (`steamworks_sdk_xxx.zip`).
2. Unzip it and put the whole `sdk` folder at `third_party/steamworks/sdk`. These two files must exist:
   - `third_party/steamworks/sdk/public/steam/steam_api.h`
   - `third_party/steamworks/sdk/redistributable_bin/win64/steam_api64.lib`
3. Run `build.bat` again. If the build log shows `Steamworks SDK found`, it is on. `steam_api64.dll` and `steam_appid.txt` are placed next to the executable automatically. The app ID is `mealkit_add_game(... STEAM_APP_ID <id>)` (default 480).
4. With the Steam client running, `sandbox.exe --steam` creates a lobby and opens the friend invite window (`I` opens it again). When a friend accepts, the game starts with `+connect_lobby` and joins automatically.

- During development, use Valve's test app ID **480 (Spacewar)**. For release, change `STEAM_APP_ID` in the project's `CMakeLists.txt` to your own app ID from Steam. If it is not 480, `steam_appid.txt` is not put in the release folder (Steam launches the game).
- The Steam backend (`modules/online-steam/src/mealkit/online/OnlineSteam.cpp`; games use only `online::Service`) **has been compiled and linked** against SDK v1.65. Connecting through real Steam lobbies and relays has not been verified yet.
- `third_party/steamworks/` is in `.gitignore`.
- Online features (accounts, lobbies, invites, relay) go only through `online::Service`. Game code never calls a platform SDK directly. The Editor build always uses the "none" backend.

(eos)=
## Epic Online Services (cross-play)

Epic's terms do not allow the EOS SDK in the repository either. EOS lobbies and P2P work on every platform, so cross-play matches use EOS.

1. Download the EOS SDK (the C SDK) from https://dev.epicgames.com/portal and put the contents of its `SDK` folder (`Include`, `Lib`, `Bin`) at `third_party/eos/sdk` in your game project. Windows and Linux (x64) builds use it.
2. In the developer portal, create a product. Under **Product Settings** > **Clients**, add a client with a new client policy of the type **Peer2Peer**. Write the five values shown under the SDK credentials of the product settings into the project's `third_party/eos/credentials.txt`, one per line:
   ```
   ProductId: ...
   SandboxId: ...
   DeploymentId: ...
   ClientId: ...
   ClientSecret: ...
   ```
3. Build the project as usual (`build.bat Export`, or **Build > Shipping Build** in the editor). The build log shows `online backend EOS`, and the SDK's library (`EOSSDK-Win64-Shipping.dll`, `libEOSSDK-Linux-Shipping.so`) is placed next to the executable. If a file is missing, the build goes on without Epic and a warning names the file.
4. Start the exported game. In the menu, **Play online** creates a room, and the lobby shows its six-digit **room code**. On another PC, type the code in the join screen. Players need no Epic account: the game logs in with a device ID. From the command line, `<game>.exe --steam` opens such a room and `<game>.exe --steam-join <code>` enters it.

- `third_party/eos/` is in the `.gitignore` of new projects, so the client secret never goes into the repository. In a project made before engine 0.9.121, add the line `third_party/eos/` yourself. The secret is built into the game exe, as EOS expects for game clients.
- The same two places in the engine folder (`third_party/eos/sdk`, `third_party/eos/credentials.txt`) count for every project that has no own copy, and for the engine's samples (`build.bat EOS`). The project's copy comes first. A project with its own `credentials.txt` uses Epic even when a Steamworks SDK is there.
- The game starts without waiting for the login, so **Play online** appears a moment after the menu. Without internet it keeps trying and the button appears once the login works.
- Two game processes on one PC are the same EOS user. Test joining with two PCs.
- When the Steamworks SDK is also in `third_party/steamworks/sdk`, the EOS build logs in with the **Steam account** (a Steam web API ticket) and `I` opens the Steam invite window. A friend who accepts joins the EOS lobby by its code. The match itself always goes over EOS. This needs Steam under **Identity Providers** in the Epic developer portal (your Steam app ID and its publisher Web API key, so your own Steam app, not 480). Without it the log says `Steam login failed` and the game logs in with the device ID instead.
- Login and lobby creation have been verified with SDK 1.19.2 on Windows. Joining from a second PC and the Linux build have only run against a stand-in for the SDK so far, not against Epic's service.

### Crossplay settings

- The lobby shows each player's input device (keyboard/mouse, gamepad or touch), taken from the device they used last.
- Set `mixInputKinds` to `false` in `mealkit.project` to keep a room to one kind of input: the host then refuses joiners whose device differs from its own ("This room only takes players using gamepad"). Players already in the room are not removed when they switch devices.
- Players can turn **Crossplay** off in the gameplay settings. They then only meet players on the same operating system: LAN rooms on other systems are hidden, and joining one is refused. Either side turning it off is enough.
- Joining a match only needs the simulation data to match. Model files count only by their physics hulls, so textures, materials and per-platform cooking don't split players.

(browser-multiplayer)=
## Achievements, stats and leaderboards

Game code (view and app code, never the simulation) unlocks achievements, keeps stats and posts scores through `online::Service`, which it finds with `services::find<online::Service>()`:

```cpp
if (auto* online = services::find<online::Service>()) {
    online->unlockAchievement("first_win");   // true only the first time
    online->setStat("kills", totalKills);     // call it when the value changes
    online->submitScore("arena", bestScore);  // only a better score counts
    online->requestLeaderboard("arena", 10);  // then read online->leaderboard("arena") each frame until state is Ready
}
```

- The names are single words (no spaces): the achievement id, the stat name and the leaderboard name your platform knows. A Steam achievement is its API name; an EOS achievement is its id.
- Every call also works without a platform. Unlocks, stats and best scores are kept in `online.progress` in the user folder, and a leaderboard then shows this PC's best score. With Steam or EOS the same calls are sent to the platform too, and unlocks made offline are sent the next time the player logs in.
- Condition logic stays in your game: watch the simulation's events from view code and call `unlockAchievement` there. Nothing is unlocked while a replay is watched, in `--shadow` runs and in the rewind test.
- Steam: create the achievements, stats and leaderboards in the Steamworks partner site. A leaderboard that does not exist yet is created, sorted high to low.
- EOS: create the achievements and stats in the Epic Developer Portal. Set each stat to **Sum** (only increases are sent), and for a leaderboard make a stat with the same name as the board, aggregated as **Max**. The loaded entries may lack names, and the own rank is found only when the player is in the loaded entries.
- Stats are 32-bit integers. Console trophies are not part of the engine (they are in private repositories because of their SDK terms).

## Browser multiplayer

A browser has no UDP, so players of a web build meet on a **relay server**: `tools/relay.py` in the engine folder (Python 3.8 or later, nothing to install). The relay passes the packets of one room's players to each other; the host is still one of the players.

```bash
python3 tools/relay.py                                                        # this PC only, ws://127.0.0.1:27020
python3 tools/relay.py --bind 0.0.0.0 --cert fullchain.pem --key privkey.pem  # public, wss://
```

- Set `game.relayUrl` in `mealkit.project` to the relay's address (`wss://host:27020`) before exporting. A page served from `localhost` uses `ws://127.0.0.1:27020` when it is empty; any other page has no multiplayer without it. A page served over https can only reach a `wss://` relay.
- The relay speaks TLS itself with `--cert`/`--key`, or runs without them behind a reverse proxy that does. `--origin https://your.page` limits which pages may connect. Hosting it is up to the game developer.
- In the game, **host a room** opens one and the page shows its six-digit **room code** in the top right corner while in the lobby; clicking it copies a link. Others type the code into the join screen's address field, or open the link.
- Page address options: `?host` opens a room, `?room=<code>` joins one, `?autostart=<players>` starts the match when that many are in.
- Web builds play with web builds and with Linux builds (see the next list). Windows and macOS builds are refused until their simulation has been compared with the browser's.
- Desktop games use the relay when `game.relayNativeUrl` (a `ws://host:port` address, without TLS) is set, or when started with `--relay <address>`. With `--cert`, add `--plain-port 27021` to the relay for them; both ports share the rooms.
- With that set, the desktop menu's **host a room** also opens a relay room: its code is in the lobby, the window title and the host's first chat line. The join screen takes a six-digit code or an IP address as before, and `--host` without `--relay` still opens a direct room.
- A background tab keeps running (on a Web Worker's timer). A browser may still suspend or close background tabs to save memory or power, so the host keeps the tab in front when it can.

## Dedicated server

A game developer who wants a host that nobody plays on runs the headless exe as a server and keeps it reachable themself (the engine ships no hosting or matchmaking):

```bat
sandbox_headless.exe --dedicated --host 27015 --players 6 --auto-start 2 --match-data 2000
```

The server keeps slot 0 and plays nobody, so clients are players 1 to 7 (`--players` is at most 7) and the game must treat slot 0 as a player who is not connected. It is not listed in the lobby and starts the match by itself once `--auto-start` clients have joined. One process runs one match and exits when the last client leaves. There is no host migration: when the server closes or dies, the match ends for everyone. All clients still run the whole simulation, so a dedicated server removes the host's input-delay advantage and the NAT problem but does not stop cheating or hide information.
