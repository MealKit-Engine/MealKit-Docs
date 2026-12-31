# A map gimmick with scene objects

**Goal**: a thing a level designer places on the map (a jump pad, a trap, a pickup spot) and tunes by its position, size and a few fields, with no code change per map.
**From**: the sandbox sample's jump pad (`samples/sandbox`).

A map gimmick has three parts: an **object kind** the editor can place, a **state struct** that lives in the simulation state, and a **system** that runs every tick. The scene file only holds the placed objects; the simulation turns them into state once when the match starts.

## 1. Declare the object kind

`MEALKIT_OBJECT` makes the kind appear in the editor's [Add] menu. Its fields show in the inspector and are saved in the scene file. The object's own position and scale are free fields too, so the pad's area is the placed box, not a number:

% from: samples/sandbox/sim/Objects.h
```cpp
MEALKIT_OBJECT(JumpPad) {
    static constexpr const char* kObjectLabel = "Jump pad";
    MEALKIT_FIELD(mealkit::f32, power, 14.0f, "Jump power (m/s)");
    MEALKIT_FIELD(mealkit::Ticks, cooldown, mealkit::Ticks::seconds(0.6667f), "Cooldown (s)");
};
```

`Ticks` is written in seconds in the file and read as ticks in `sim/`, so a designer never sees the tick rate.

## 2. Declare the state

What changes during the match (here, when the pad can be used again) must be a field of the state, so it goes into the hash and snapshots. What never changes (position, power) is stored in the same struct for convenience:

% from: samples/sandbox/sim/World.h
```cpp
MEALKIT_STRUCT(Pad) {
    MEALKIT_FIELD(Vec3, center, {}, "Center");
    MEALKIT_FIELD(Vec3, halfExtents, {}, "Half size");
    MEALKIT_FIELD(f32, power, 0.0f, "Jump power");
    MEALKIT_FIELD(u32, cooldownTicks, 0, "Cooldown");
    MEALKIT_FIELD(mealkit::sim::TickTimer, ready, {}, "Ready again");
};
```

The cooldown is a `TickTimer`, never a wall-clock time ({doc}`cooldowns`).

## 3. Create the state from the scene once

When the match starts, read each placed object and create its state. Objects are read in scene order, so every peer creates them in the same order:

% from: samples/sandbox/sim/World.cpp
```cpp
        } else if (e.is<JumpPad>()) {
            const JumpPad def = scene::readObject<JumpPad>(e);
            Pad pad;
            pad.center = e.position;
            pad.halfExtents = e.scale * 0.5f;
            pad.power = def.power;
            pad.cooldownTicks = def.cooldown;
            world.state.pads.create(pad);
```

## 4. Run it every tick

The system walks the pads and the players in slot order, applies the effect and starts the cooldown. It also sends an event, so the sound and the effect come from a feedback row ({doc}`event_feedback`) and the simulation stays free of view code:

% from: samples/sandbox/sim/Pawns.cpp
```cpp
            pad.ready.start(tick, pad.cooldownTicks);
            world.events.push(makeEvent(EventKind::Bounce, pawnPlayer(s, p), {pad.center.x, top, pad.center.z}, 0.0f));
```

Call the system from the world's tick, next to the others. Then place the object in MkRender: a second pad is one more box in the scene, with its own `power` and `cooldown`.
