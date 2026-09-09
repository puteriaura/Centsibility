# Adapting the six pillars beyond Unity

The reasoning in `SKILL.md` is engine-agnostic — every pillar applies no matter what's rendering the game. This file translates the concrete implementation patterns (especially the Animator Functions and squash-and-stretch patterns, which are the most Unity-specific parts of the skill) into Godot, Unreal, and plain web/canvas equivalents. Read the section for the relevant engine, then go back to `SKILL.md` for the "why" behind each technique.

## Godot (GDScript)

- **Measurement/sizing.** Same idea: fix the character's `CharacterBody2D`/`CharacterBody3D` size and jump height before building the level. For a physics-driven jump, derive the initial jump velocity from a target height with `velocity.y = sqrt(2 * gravity * desired_height)`. Snap level geometry to a `TileMap`/`GridMap` sized in matching units — Godot's editor grid/snap settings live in the 2D/3D viewport toolbar.
- **Color theory/lighting.** A `WorldEnvironment` node's `Environment` resource holds fog color, ambient light, and Glow (Godot's bloom equivalent). Use `CanvasModulate` for a global 2D color grade. Lower `roughness`/`metallic` on a `StandardMaterial3D` for the same flat, "velvety" look described in the skill.
- **Reactive sound.** Use `AudioStreamPlayer` / `AudioStreamPlayer2D` / `AudioStreamPlayer3D`. Recreate `RandomAudioPlayer.cs` with an exported `Array[AudioStream]`, `pick_random()` (Godot 4), and a bit of jitter on `pitch_scale`.
- **Animation.** `AnimationPlayer` has "Call Method Tracks" — the direct equivalent of Unity's Animation Events. Add a track, right-click it, choose "Add Call Method Track," and point it at a function on a node (e.g. `_on_footstep()`) to play sound/particles at an exact frame, the same role `AnimatorFunctions.cs` plays in Unity. Use a `Tween` with easing (`set_trans()` / `set_ease()`, e.g. `TRANS_BACK` for a bit of overshoot) animating `scale` for squash-and-stretch.
- **Particles.** `GPUParticles2D` / `GPUParticles3D` with `one_shot = true`; trigger with `.restart()` or by setting `.emitting = true`.
- **Music/ambience.** Route music and ambience through separate audio buses (Godot's Audio panel) so they can be mixed or ducked independently, matching the two-layer approach in the skill.

## Unreal (Blueprints / C++)

- **Measurement/sizing.** The Character Movement Component exposes `JumpZVelocity` and the capsule's half-height directly — fix these first, then build geometry on a matching grid (Unreal's default grid snapping; the bracket keys change grid size in the editor).
- **Color theory/lighting.** A Post Process Volume actor handles bloom and color grading; a Sky Atmosphere or Sky Sphere gives the gradient skybox; an Exponential Height Fog actor's color should match the horizon, same as the Unity fog note in the skill.
- **Reactive sound.** MetaSounds or simple Sound Cues with a "Random" node wired to an array of variations, played with `Play Sound at Location` / `Spawn Sound Attached`.
- **Animation.** Anim Notifies, added on the AnimSequence/AnimMontage timeline, are the direct equivalent of Unity's Animation Events — a Notify can fire a Blueprint event (e.g. `PlayFootstepSound`) at an exact frame. A `UCurveFloat` plus a Timeline node in Blueprint gives the same eased-curve control as Unity's `AnimationCurve`, useful for driving squash-and-stretch on a SceneComponent's scale.
- **Particles.** Niagara systems, triggered with `Spawn System at Location` or `Activate`.
- **Music/ambience.** Sound Classes/Submixes give the same separate Music vs. Ambience bus split described in the skill.

## Web / HTML5 canvas / JS (Phaser, PixiJS, or raw canvas)

- **Measurement/sizing.** Same principle in pixel or tile units: decide the character's hitbox size and jump arc (initial velocity + gravity constants) before laying out tile-based levels as multiples of that unit.
- **Color theory/lighting.** Same principle, applied through fill colors plus a bloom-like glow — Phaser has a built-in glow/bloom FX pipeline, PixiJS has filters like `BloomFilter`; for raw canvas, a blurred additive draw of bright elements approximates it.
- **Reactive sound.** Web Audio API. Keep small pools of `AudioBuffer` variations per action and pick randomly, same as `RandomAudioPlayer.cs`; jittering `playbackRate` is the pitch-jitter equivalent.
- **Animation.** There's no built-in "Animation Event" system in raw canvas work, so replicate it by keying squash/stretch/sound triggers directly off the game loop's own timer (e.g. "at frame 4 of the walk-cycle, call playFootstep()"). A tweening library like GSAP gives eased motion equivalent to Unity's `AnimationCurve`, e.g. `gsap.to(sprite.scale, { x: 1.2, y: 0.8, ease: "back.out" })`.
- **Particles.** A small custom particle pool (spawn N sprites with randomized velocity/lifetime/fade) or a library/engine built-in emitter (Phaser ships one).
- **Music/ambience.** Two separate `AudioBufferSourceNode` chains with independent `GainNode`s so music and ambience can be mixed or faded independently.
