# Rounds, countdown and match end

**Goal**: a match with a start countdown, timed rounds, a round winner and a match winner.
**From**: the sandbox sample's match (`samples/sandbox/sim/Match.cpp`).

The `matchflow` module keeps the phase (waiting, countdown, playing, round end, results) in the state and moves it forward every tick. The rules are data; the game only says who is playing and reacts when the phase changes. It is a module, not part of every project: `tools\module.ps1 add -Project <your project> matchflow`, or the `match` kit ({doc}`../manual/composing_a_game`).

## 1. Rules in game.compose

The match itself is the kind `Match`. Times are in seconds, and 0 turns a rule off:

% from: samples/sandbox/assets/game.compose
```
  use matchflow
    minPlayers 1
    countdown 3
    roundLength 120
    roundEndDelay 3
    rounds 1
```

## 2. Say who is playing and step it

The module sees only its own part, so once per tick the game writes the scoreboard into it and steps it at the place in its rules where the match belongs:

% from: samples/sandbox/sim/Match.cpp
```cpp
    for (u32 i = 0; i < s.playerCount; ++i) {
        if (s.slots[i].connected) match->present |= 1u << i;
        if (!slotOut(world, i)) match->alive |= 1u << i;
        match->score[i] = s.slots[i].score;
    }
    const MatchPhase before = match->flow.phase;
    world.systems.stepSystem(s.parts, s.tick, "matchflow");
    onPhaseChange(world, before);
```

`World::reset` names the systems the game steps itself, before `setup`:

% from: samples/sandbox/sim/World.cpp
```cpp
    systems.stepByGame({"matchflow"}); // updateMatch steps it where the match rule sits among the others
```

## 3. React to a new phase

For example resetting players at a round start and sending tick events for the view:

% from: samples/sandbox/sim/Match.cpp
```cpp
    switch (phase) {
    case MatchPhase::Playing: onRoundStart(world); break;
    case MatchPhase::RoundEnd: onRoundEnd(world); break;
    case MatchPhase::Results: onMatchEnd(world); break;
```

## 4. Show the countdown

The view shouldn't guess when a number changes, so the simulation sends a tick event once per second of the countdown:

% from: samples/sandbox/sim/Match.cpp
```cpp
    if (flow.phase == MatchPhase::Countdown) { // 3, 2, 1
        const u32 left = flow.phaseEnd.remaining(s.tick);
        if (left > 0 && left % world.tickRate == 0)
            world.events.push(makeEvent(EventKind::Countdown, kNoPlayer, {}, static_cast<f32>(left / world.tickRate)));
    }
```

Scores live in the player slots in the state, and the module compares them with `scoreLimit`. The results screen reads the same state.
