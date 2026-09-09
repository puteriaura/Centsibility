---
name: game-juice
description: "Apply the six pillars of 'game juice' — player-based measurement and level sizing, color theory plus lighting and post-processing, reactive sound design, squash-and-stretch animation synced to animation events, reactive particles, and music/ambience — to turn a technically-working-but-flat game into one that feels fun, punchy, and alive. Use this whenever building or prototyping a game in Unity, Godot, Unreal, or a custom/web engine and the user says it feels boring, flat, stiff, 'not fun', or needs 'juice', 'polish', or 'game feel' — or asks to improve jump feel, add screen shake, make actions feel punchy or satisfying, choose a color palette, add sound effects or particles to player actions, or do a general polish pass on a prototype, even one built from placeholder boxes and capsules. Also trigger when the user shares gameplay code or a project and asks how to make it more fun or satisfying to play."
compatibility: "Engine-agnostic guidance. Ships ready-to-use Unity (C#) MonoBehaviour scripts in assets/ and adaptation notes for Godot, Unreal, and web/canvas engines in references/other-engines.md."
---

# Game Juice: Making Games Feel Fun

Most prototypes that feel "boring" don't actually have a bad core loop — the mechanics are usually fine. What's missing is juice: the layer of feedback (sound, motion, color, particles) that makes an action feel like it landed. A capsule collider jumping over gray boxes can feel better than a fully-textured game with none of this, because juice comes from reaction, not fidelity. This skill packages six concrete pillars for adding it, roughly in the order they're cheapest to apply, plus ready-to-use Unity scripts for the most reusable patterns.

## The throughline: reactivity

Every technique below is the same idea applied to a different sense: when the player does something, make sure they feel it immediately, and stack more than one channel of feedback on the same moment. A jump lands better with a sound *and* a particle puff *and* a squash animation than with just one of the three. When polishing a specific moment, ask "what are all the systems that could react to this?" rather than picking a single fix.

## Get oriented before changing anything

- **Identify the engine.** Unity ships ready-made scripts in `assets/` in this skill. Anything else (Godot, Unreal, a custom or web engine), read `references/other-engines.md` for the same six pillars translated into that engine's idioms.
- **Check what already exists.** Juice is layered on top of movement that already works, not a replacement for it — don't rebuild core mechanics that are already fine.
- **Find the weakest pillar before touching anything.** Play the current build (or have the user describe it) for a minute. In practice, sound and particles are usually the first things missing entirely — most unfinished prototypes are completely silent — so check for silence and static objects before repainting anything.

## The six pillars

### 1. Measurement and sizing

Build the world to match the player's own numbers instead of eyeballing level geometry — this is a particularly common problem with terrain tools, since precise placement is hard by design there.

1. Decide the player's own dimensions first: collider height, and a jump height that feels good as a clean, round number of world units.
2. Pick those two numbers so they share a simple ratio. In a reference build that felt good, the player's capsule was 2 units tall and the jump height was also 2 units, with a standard 1×1×1 cube reading as "half a jump." Once there's a base unit like that, every other measurement in the level can be defined relative to it.
3. Turn on grid/vertex snapping while placing geometry (in Unity, hold V while dragging to snap the nearest vertex to another vertex, and set the move-snap increment to the base unit) so platforms land exactly where intended.
4. Build platforms and gaps as clean multiples of the base unit (4×4 platforms, gaps of 1–2 units, ledges 2 units up) so a gap's jumpability is obvious at a glance — this is a level-design payoff as much as a physics one.

If the controller uses physics for jumping (a Rigidbody impulse rather than a fixed kinematic hop), translate the chosen jump height into an actual launch velocity with `v = sqrt(2 * g * h)` (g = gravity magnitude, h = desired peak height), so the number picked on paper is the number the game actually uses.

This pillar comes first for a reason: every other pillar (particle position, camera framing, animation timing) gets tuned against the world's geometry, so resizing later invalidates that work.

### 2. Color theory, lighting, and post-processing

The highest payoff-to-effort pillar — a full pass here touches zero gameplay code.

- Lock one cohesive palette before assigning any material colors (a palette tool like Adobe's Color makes this fast). Assigning colors object-by-object as you go almost never reads as cohesive.
- Give each palette color a *role*, not just a hue: environment geometry gets one or two dominant colors, ground/background gets something quiet and desaturated so it recedes, the player gets a color that reads clearly against both, and collectibles/interactive objects get a color that pops — pair it with emission so it visually signals "interact with me" before the player knows what it does.
- Turn off or lower material smoothness/specular unless the goal is photorealism. A flat, non-glossy look reads as deliberately stylized rather than "unfinished," and it's far cheaper than texturing.
- Build a simple gradient skybox (a warm color at the horizon, something cooler above) instead of a default skybox, and set the fog color to match the horizon color so the transition blends instead of showing a hard seam.
- Layer in post-processing once the palette is locked: bloom (a Volume with a Bloom override on URP/HDRP, or Post Processing Stack v2 on the Built-in render pipeline) makes emissive collectibles and lights actually glow; a subtle Lens Flare (SRP) on the main light adds polish almost for free; try a few rotations of the main directional light before settling, since angle alone changes the whole mood.
- For isometric/top-down styles specifically, depth reads through elevation rather than distance, since the camera never looks into open sky the way a first- or third-person camera does — build height into the level and drop the skybox horizon down rather than relying on atmospheric perspective.

### 3. Reactive sound

The rule: if the player presses a button or triggers an event, they hear something in the same frame. Silence reads as "nothing happened," even when something did.

- Cover the minimum verb set for the genre first — a platformer needs at least jump, land, footstep, and collect/pickup — and extend as the game's verbs grow.
- Never ship a single clip per action. Repetition is obvious almost immediately, especially on footsteps. Source 3–4 variations of anything that repeats often and rotate between them — `assets/RandomAudioPlayer.cs` in this skill does this, and adds a small pitch jitter on top so a small clip pool stretches further.
- Shape sounds instead of using them raw; a free editor like Audacity is enough. A jump usually wants a short, low "whoosh" tail so takeoff doesn't feel abrupt; a landing sound usually reads better a bit quieter and lower than the jump sound.
- Give key moments two layered sounds instead of one — a pickup often reads better as a "magic"/sparkle sound plus a physical "clink" sound glued together than as either alone.
- Sync footstep-style sounds to the exact animation frame the foot contacts the ground (an Animation Event calling into `assets/AnimatorFunctions.cs`, see the Animation pillar below) rather than approximating timing from a velocity check in code — it's the difference between a footstep sound and a sound that happens to play near a footstep.
- freesound.org is a good source for individual free sound effects; a licensed library like artlist.io is worth it for higher-production SFX and music if there's a budget.

### 4. Animation: sell weight, even with placeholder art

No final art is needed to animate — a colored capsule with a simple procedural bounce already reads as alive. Juice comes from motion, not fidelity.

- Never animate the physics/collider object directly. Animate a child visual object and keep the collider clean, so gameplay logic never has to fight the animation.
- Use eased curves, not linear motion, for anything that should feel physical. Motion that "follows gravity" (fast in, slow through the middle, or vice versa depending on the beat) is what separates something alive from something robotic — this one change matters more than almost anything else in this pillar.
- Classic squash-and-stretch sells impact cheaply: briefly scale wide-and-short on landing, tall-and-thin on takeoff, then settle back to normal. `assets/SquashAndStretch.cs` implements this with a tunable `AnimationCurve`, so the timing lives in the Inspector, not in code.
- A minimal walk/idle setup is enough to start: an Idle state, a Walk state, and one bool parameter (e.g. `walking`), transitioning to Walk immediately (no exit time) and back to Idle with a short blend. Drive the bool from actual state, not just raw input, e.g.:
  ```csharp
  animator.SetBool("walking", isGrounded && velocity.sqrMagnitude > 0f);
  ```
- The single most reusable idea in this pillar: put a small "Animator Functions" component on the animated character with public methods like `PlaySound(AudioClip clip)` or `PlayParticle(ParticleSystem ps)`, then call those methods directly from Animation Events at exact frames. This ties sound and particle feedback precisely to animation timing instead of approximating it from code — one component, reusable across every character and every project. `assets/AnimatorFunctions.cs` is ready to drop in; wire a call from the Animation window (select the clip → scrub to the frame → right-click the timeline → Add Animation Event → pick the method).

### 5. Reactive particles

- Give every core action a burst effect, at minimum jump (a small puff at the feet) and land (a slightly bigger one) — extend to hits, deaths, and pickups as the game's verbs grow.
- Emit from the base/feet of the character, not its center, so the effect reads as touching the ground.
- Keep the shape tight. Most particle system defaults (a wide cone or sphere) read as a blob rather than a plume for an accent effect this small — shrink the radius/angle until it looks like dust kicked up, not an explosion.
- Fade color/alpha and shrink scale over the particle's lifetime so a burst reads as dissipating rather than cutting off abruptly.
- Match particle color to context (dust the color of the ground the character is standing on, not generic white) so it feels grounded in the world's palette instead of pasted on top of it.
- For pickups specifically, briefly flashing the player's own material toward the picked-up item's color, then fading it back down, sells the object being "absorbed." `assets/PickupFlash.cs` implements this via a `MaterialPropertyBlock`, so it doesn't create a material instance per call.

### 6. Music and ambience

The most commonly skipped pillar — a large share of prototypes (and plenty of shipped small games) have no ambience at all, and often no music, or music that sounds obviously placeholder. That makes it one of the cheapest ways to differentiate a game from "generic prototype."

- Treat music and ambience as two independent layers, ideally on separate mix buses: music sets mood and energy; ambience (wind, room tone, distant birds, a machinery hum) sells the sense that the space is a real place, independent of whether music is even playing.
- When browsing a music library, the waveform is a fast filter: a flat, uniform waveform usually means a static, low-variation loop, while one with visible peaks and valleys usually has more dynamic range and holds up better under several minutes of actual play.
- Treat genre/instrumentation as a palette decision, chosen deliberately to match tone (a lighthearted platformer wants something like a bright "adventure" or acoustic track, not a generic synth loop) rather than picked at random.

## Running a juice pass, in order

1. **Find the weakest pillar first.** Play (or have the user describe) what exists before changing anything — usually sound and particles are entirely missing before color or animation is actually broken.
2. **Fix sizing issues before anything else, if any exist.** Every other pillar tunes itself against the world's geometry, so a resize later invalidates particle positions, camera framing, and animation timing that were tuned against the old layout.
3. **Work verb-by-verb, not pillar-by-pillar.** For each core action (jump, land, move, collect, hit...), stack sound + particle + animation together in one pass so the feedback compounds, rather than doing "all sound across the whole game" and then "all particles across the whole game" separately.
4. **Do the color/lighting/post-processing pass once the core loop feels reactive.** It's the cheapest pillar to redo, so it's fine to leave for last, or revisit more than once.
5. **Add music and ambience last**, once moment-to-moment feel is solid — a soundtrack is easy to swap later, so don't let the choice of music block gameplay iteration.
6. **Re-play after every pass.** Juice is judged by feel, not a checklist — cut anything that didn't actually make the moment more satisfying, even if it technically works.

## Unity scripts included with this skill

Copy these into the project's `Assets/Scripts/` folder (or wherever the project keeps scripts). Each file's comments explain its parameters and how to wire it up.

| File | What it does | Attach to |
|---|---|---|
| `assets/AnimatorFunctions.cs` | Exposes methods callable from Animation Events (play a sound, play a particle system) so audio/VFX line up exactly with animation frames. | The animated character (needs an `AudioSource`) |
| `assets/SquashAndStretch.cs` | Procedural squash-and-stretch on a transform's scale, shaped by an `AnimationCurve`, triggered by `Squash()` / `Stretch()`. | The visual child mesh/sprite — never the collider |
| `assets/RandomAudioPlayer.cs` | Plays a random clip from a pool with slight pitch jitter so a handful of recorded variations doesn't feel repetitive. | Anything with a repeating sound (footsteps, hits) |
| `assets/PickupFlash.cs` | Briefly bumps a renderer's emission color toward a given color, then fades it back — sells an item being "absorbed" on pickup. | The player (or any object that should flash) |
| `assets/CameraShake.cs` | Short procedural camera shake, triggered by `Shake()`. Not from the source material, but a standard, very cheap complement to the pillars above for hard landings, damage, or explosions. | The main camera |

## Not using Unity?

Every one of the six pillars applies regardless of engine — only the concrete implementation changes. Read `references/other-engines.md` for the same techniques translated into Godot (GDScript, `AnimationPlayer` Call Method tracks), Unreal (Blueprints/C++, Anim Notifies, Niagara), and plain web/canvas games (Web Audio API, eased tweening).

## Quick audit checklist

- [ ] Level geometry is built in clean multiples of a measured player unit, not eyeballed
- [ ] One locked color palette; ground/background desaturated, player and collectibles stand out
- [ ] Every core verb (move, jump, land, collect, hit...) has an immediate sound
- [ ] Sounds have 3+ variations wherever they repeat often (footsteps especially)
- [ ] Motion uses eased curves, not linear/instant snaps; landing/impact has squash-and-stretch
- [ ] Every core verb has a matching burst particle effect
- [ ] Post-processing pass done: bloom, fog matched to skybox, directional light angle chosen deliberately
- [ ] Music is in and matches tone; an ambience layer exists even if subtle
- [ ] Re-played the game after each pass and cut anything that didn't actually feel better

## Sources mentioned in the reference material

- **freesound.org** — free individual sound effects
- **artlist.io** — licensed music and SFX library
- **Adobe Color** — palette generation
- **Audacity** — free audio editor for shaping and trimming clips
