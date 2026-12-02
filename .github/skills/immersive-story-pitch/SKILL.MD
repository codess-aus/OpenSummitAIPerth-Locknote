---
name: immersive-story-pitch
description: Build cinematic, richly layered story websites at HEARTBEAT's production standard, with bespoke imagery, living environments, choreographed animation, designed soundscapes, expressive narration, and a playable pitch. Use for immersive narrative experiences in any theme or world, such as ocean, forest, cyberpunk, a developer-tool brand, or an abstract concept; transfer the craft, not the space aesthetic.
---

# Immersive story pitch

## The standard: an authored cinematic world

Act as a creative director, motion designer, sound designer, narrative writer,
and engineer. Deliver a finished, emotionally compelling interactive experience,
not a conventional landing page with a few fades. Richness, depth, beauty, and
dramatic progression are requirements, not optional polish.

Transfer HEARTBEAT's level of craft, not its theme. An ocean, forest, sky, or
bubble world must have its own imagery, materials, movement, sonic identity, and
language. Do not carry over space, medicine, neon teal, a dark palette, a gauge,
or a crisis/recovery plot unless the new story calls for them. Wonder, discovery,
playfulness, and serenity are equally valid emotional arcs.

By default deliver a cinematic opening, a living visual environment, distinct
scene compositions, signature animated transformations, a designed soundscape,
an expressive narrated pitch, and a memorable finale. Scale their implementation
to the story and device, not their artistic ambition. Omit a core layer only
when the user requests it or a real constraint prevents it; state the limitation
instead of silently reducing the result to a simpler website.

## What makes the reference work

HEARTBEAT combines several systems rather than relying on one spectacular hero:

- A timed cold open draws a heartbeat, interrupts it with a flatline, and morphs
  the trace into an orbit. Text, geometry, colour, and audio tell the same beat.
- A persistent world contains stars, a tilted debris ring, front/back depth,
  glow, and collision sparks. Its behaviour changes as the story progresses.
- Large artwork, masked hero imagery, slow camera-like movement, staggered text,
  fine-pointer tilt, ripples, and plumes give individual scenes their own life.
- Navigation, the evolving R indicator, and the clock make progression tangible;
  charts let the visitor explore the central argument.
- Synthesised monitor tones, low double-thumps, a filtered ambient drone, quiet
  transition pings, and a rising closing chord create a coherent sonic identity.
- A timed pitch pairs full compositions with scripts and selectable narration;
  the finale resolves the opening motif rather than merely ending the page.

These are examples of coordination and finish, not a checklist of space effects
to reproduce. When the source repo is available, inspect `theme/main.html`,
`docs/css/heartbeat.css`, and `docs/js/heartbeat.js` for these mechanisms.
This skill must also work alone in another repository without those files.

## 1. Direct the experience before building

Inspect the target project's stack, assets, content, and deployment. Establish
the audience, intended action, emotional journey, available evidence, and pitch
duration. Ask only for missing decisions that materially change the direction.
Preserve the existing stack unless a change is requested or necessary.

Create a concise production blueprint before implementation, in the conversation
or an existing project artifact rather than an unsolicited planning file:

- **World:** a unifying metaphor, visual motif, material and light vocabulary,
  typography, palette, and framing. Explain what makes it distinctive.
- **Story:** an opening hook, rising curiosity or stakes, a meaningful turn,
  exploration or evidence, and a closing payoff. Adapt the arc to the subject.
- **Scene score:** for each act, specify its message, focal imagery, spatial
  layers, motion trigger, transition, sound cue, narrator intention, and rest.
- **Assets:** identify actual artwork, procedural visuals, recordings, sources,
  and required new material. Plan crops and mobile compositions as well.

Then build one representative scene with its imagery, animation, sound, and
spoken passage integrated. Use it to establish the quality bar before extending
the experience. Do not stop at the blueprint or a prototype.

## 2. Create imagery with depth and a coherent art direction

Make the visitor feel inside a world, not in front of a stack of cards.

- Use bespoke or carefully selected high-quality imagery, illustration,
  procedural rendering, or a deliberate combination. Maintain a consistent
  visual language across scenes; avoid unrelated stock pictures and icon-led
  substitutes for hero artwork.
- Compose key scenes in foreground, subject/midground, and distant atmosphere.
  Separate planes through scale, occlusion, lighting, focus, texture, and motion.
  Combine artwork with live effects so the scene feels alive rather than like
  a screenshot being slowly enlarged.
- Art-direct light and material response: caustics, mist, translucency,
  iridescence, canopy shadows, cloud scattering, or other theme-specific
  qualities. Do not apply every effect or default to glow everywhere.
- Vary composition deliberately: expansive establishing shots, intimate detail,
  text-led breathing spaces, interactive scenes, and a climactic final image.
  Use masks and gradients to integrate imagery into the world without flattening
  it. Preserve a clear focal point and readable text.
- Establish expressive display typography, comfortable body text, and purposeful
  data or chapter labels. Use fluid sizing and controlled line lengths. Real
  HTML carries the narrative; artwork-only crops accompany it. Reserve complete
  slide images for pitch mode, with accessible text equivalents.
- Choose appropriate image sizes and formats, intrinsic dimensions, preload
  priorities, and lazy loading. Reframe mobile artwork rather than arbitrarily
  cropping away its subject.

If suitable assets or generation tools are unavailable, build a polished
procedural composition where feasible and clearly identify any remaining asset
gap. Do not call placeholders finished artwork or claim assets were generated
when they were not. Use properly licensed material and preserve attribution.

## 3. Choreograph movement, not a collection of effects

Implement a motion language at several coordinated scales:

- **Ambient:** continuous environmental life such as drifting motes, refracted
  light, swaying foliage, changing cloud layers, or buoyant bubbles. Vary depth,
  speed, size, and phase so repeated objects do not move in lockstep.
- **Scene:** staged text and image entrances, controlled framing changes,
  parallax where comfortable, and transitions that lead the eye.
- **Signature:** an opening transformation and a later transformation or
  callback that express the story. Morph, gather, disperse, reveal, or reconnect
  elements for a reason, rather than fading every section in identically.
- **Interaction:** tactile hover/focus/press responses, appropriate pointer
  influence, responsive visualisations, and satisfying action feedback.

Define timing relationships and easing. As starting points, interface responses
can take 150-300 ms, reveals 600-1200 ms with 80-160 ms staging, and atmospheric
cycles 15-40 seconds; adjust to the world's physical character. Water should
have inertia, leaves should respond to a shared wind, and bubbles should rise
with buoyancy and wobble, not behave like renamed stars.

Drive the environment, progression UI, and scene transitions from a shared
narrative state so the world evolves coherently. Let light, density, movement,
or colour change as meaning changes. Do not fabricate a scientific metric when
chapter progression or a purely artistic transformation would be more honest.

Use elapsed-time animation rather than frame-dependent speed. Keep scrolling
natural, make chapter navigation accessible, and handle direct links, resizing,
reverse scrolling, and rapid navigation. Include visual quiet and periods of
stillness: sophistication is orchestration, not maximum motion at every moment.

## 4. Compose sound and direct the narrator

Sound is a designed layer of this experience, not a token beep or an unrelated
music loop. Silent entry must still provide a complete visual story.

- Create a sonic palette that belongs to the world: an ambient bed, a recurring
  sonic motif, restrained interaction or transition accents, a dramatic turn,
  and a resolved ending. Use Web Audio synthesis, licensed recordings, or both.
- Shape sounds with envelopes, filtering, layering, controlled dynamics, and
  gentle fades. Avoid abrupt clicks, harsh peaks, repetitive UI noise, and
  competing loops. Use deliberate silence on important narrative lines.
- Mix voice in front of ambience and effects. Duck the bed during narration,
  leave space around key phrases, and make mute or volume controls discoverable.
  Require a user gesture before audio, handle blocked playback explicitly,
  and suspend or clean up sources and scheduled cues when appropriate.
- Write the script for performance, not as a reading of headings. Use concrete
  images, contrasting sentence lengths, carefully chosen repetition, rhetorical
  turns, intentional pauses, and an opening/closing callback. Give each scene a
  narrator intention such as intimate, awed, urgent, curious, or reassuring.
- Choose voice character, language, accent, pace, and pronunciation to fit the
  story and the user's direction. Audition actual passages where playback is
  available. Preserve natural pitch; do not simulate expressiveness by extreme
  pitch or rate changes. Multiple voices need a narrative purpose.
- Prefer a polished supplied recording or authorised high-quality speech
  generation when available and appropriate. Do not introduce paid services,
  send project content to external voice services, or imitate an identifiable
  person's voice without appropriate permission. Report unavailable capabilities.
- Browser speech synthesis is a useful selectable fallback, not a promise of
  studio-quality narration. Discover voices asynchronously, allow preview and
  selection, and explain device-dependent availability. Do not infer reliable
  gender or quality from locale alone. Keep transcripts available and show
  actionable support or playback errors.

Listen to the result when tools permit. If audio cannot be auditioned, say so;
successful API calls are not evidence that the mix or delivery sounds good.

## 5. Give the narrative substance and a playable pitch

Use short, memorable headings with depth available underneath. Connect abstract
ideas to human or sensory consequences, then let an interaction illuminate a
real relationship or tradeoff. Give charts labelled controls, readable values,
text alternatives, sources, and clear assumptions. Never invent evidence or
present illustrative curves as measured results.

Build both self-paced exploration and a directed presentation by default:

- Keep a shared ordered scene model for titles, imagery, scripts, durations,
  and cues. The pitch must feel like the same production, not an unrelated
  static deck. Carry its art direction, sound motif, and dramatic pacing across.
- Provide play/pause, previous/next, position, progress, transcript visibility,
  optional narration, voice selection, close, and keyboard/touch controls.
  Allow entry at a particular act. Fullscreen must not be required.
- Time each scene to the actual spoken passage and its pauses; do not blindly
  divide a total duration by the number of slides. Never cut off speech to meet
  a visual timer. Use one advancement authority to prevent double transitions.
- Define pause/resume behaviour. Cancel stale speech, animation callbacks,
  delayed cues, and timers on navigation, close, and replay. Restore focus and
  prevent the scrolling page's soundtrack from competing with pitch audio.
- Resolve the visual and sonic opening in the finale, with a specific next
  action that fits the story. Supporting sources, caveats, and questions can
  follow without diluting the emotional ending. Label local playful counters
  honestly; do not imply a real-world contribution or shared total.

## 6. Translate the craft into a different world

Any world is valid. The user's theme defines it. The examples below show how to
translate craft into a world. They are not a menu of allowed themes, templates,
or factual claims. For a theme not listed, build an equivalent row before
designing it:

| World | Spatial and material language | Signature motion | Sonic and narrative direction |
| --- | --- | --- | --- |
| Ocean | Surface glare, suspended particles, depth haze, shafts of light | Surface ripples open into a descent; currents gather into a living pattern | Filtered water textures, low resonances, luminous accents; intimate wonder |
| Forest | Near leaves, midground trunks, distant mist, dappled sun | A seed unfolds into branching growth; shared wind travels through layers | Leaf movement, sparse natural details, warm tonal bed; grounded discovery |
| Sky | Cloud volumes, aerial perspective, changing sunlight | Vapour gathers into a form, then clears to a transformed horizon | Air textures, spacious tones, soft swells; expansive possibility |
| Bubbles | Translucent membranes, iridescent edges, overlapping focal planes | Bubbles merge, refract, and release a revealed scene | Rounded plucks, liquid accents, playful silence; curiosity and delight |
| Cyberpunk | Rain-slick surfaces, layered signage, haze, reflections, deep city verticals | Glitches resolve into signal; data streams converge into a skyline | Pulsing synth bass, rain textures, transmission artefacts; noir tension to defiance |
| GitHub Copilot / developer tools | Editor surfaces, terminal light, code as architecture, the Octocat world built from contribution grids | Typed code becomes structure; ghost-text suggestions bloom into a completed scene | Crisp keystroke textures, warm synth pads, satisfying completion tones; collaborative momentum |
| Desert | Heat shimmer, long shadows, dune ridges, a vast sky | Wind redraws the dunes; a mirage resolves into the destination | Wind, sparse resonant tones, distant percussion; patience and endurance |
| Arctic / ice | Translucent blues, refraction, aurora, snow drift | Cracks propagate into pathways; aurora ribbons trace progress | Creaking ice, airy pads, crystalline chimes; fragility and awe |
| Microscopic / cellular | Shallow depth of field, organic membranes, structure at the edge of visibility | Cells divide, connect, and organise into a larger system | Soft pulses, liquid textures, organic swells; hidden worlds revealed |
| Retro arcade | Pixel grids, CRT glow and scanlines, bold primary colours | Levels unlock; sprites assemble into a final boss or victory screen | Chiptune motifs, coin and power-up cues; playful challenge and triumph |
| City at night | Window light, streets, traffic trails, rooftops | Lights switch on across a district as connections form | Distant traffic, layered city ambience, warm piano; human-scale connection |

Change the physics, framing, pacing, voice, and sound together. If replacing
theme nouns and colours leaves essentially the same experience, redesign it.

For branded worlds such as GitHub Copilot, follow the owner's official brand and
logo guidelines, use only authorised assets, and avoid implying endorsement
unless the user is authorised to make that claim.

## 7. Preserve accessibility, performance, and reliability

These are production requirements, not reasons to flatten the normal experience.
Offer a beautiful static or reduced-motion composition alongside the full one.

- Respect `prefers-reduced-motion` and provide control over prolonged movement.
  Remove disorienting travel, flashing, and unnecessary loops; preserve meaning.
  Keep content readable without JavaScript and make the opening immediately
  skippable. Sound and narration are opt-in and independently controllable.
- Use semantic landmarks, proper headings, visible focus, meaningful labels,
  transcripts, nonvisual chart equivalents, and modal focus management. Do not
  rely on colour, audio, hover, or animation alone to convey information.
- Prefer transforms and opacity for DOM animation; choose Canvas, SVG, CSS, or
  WebGL according to the effect, not perceived prestige. Limit device pixel
  ratio and particles appropriately, pause offscreen/hidden work, bound particle
  lifetimes, and dispose of audio/rendering resources.
- Measure representative animation on desktop and mobile or emulation. Target
  smooth frame pacing near 60 fps on the declared reference device; profile
  missed frames and reduce expensive effects rather than removing the story.
  Check load size, image decoding, resize stability, and input responsiveness.
- Use the project's existing build and publishing setup. For new static sites,
  prefer MkDocs with a custom theme and GitHub Pages when consistent with the
  user's preferences. Keep dependencies purposeful and deployment paths correct.

## 8. Finish with a cinematic-quality review

Do not declare success because a build passes or the page contains animations.
Inspect the actual result in a browser and iterate on composition and timing.

1. Review the opening, a middle scene, and the finale at desktop and mobile
   sizes. Confirm layered depth, distinctive imagery, readable typography, and
   genuinely varied compositions. No broken assets or unfinished placeholders.
2. Play the opening and traverse the story in both directions. Confirm the
   signature transformations, evolving environment, reveals, and controls are
   coordinated rather than repetitive or chaotic.
3. Listen to the sound-enabled experience and a complete narrated pitch where
   possible. Confirm voice intelligibility, deliberate pacing, resolved cues,
   no clipped speech, and no overlapping or lingering audio after close.
4. Exercise mute, silent entry, skip, reduced motion, keyboard navigation,
   denied fullscreen, unavailable voices, failed media, and rapid scene changes.
   The accessible version must be intentional, not an empty fallback.
5. Run relevant project checks and verify the actual deployment base path.
   Distinguish what was observed, what was automated, and what remains unverified.

Reject a result that is only a gradient hero, repeated cards, generic fade-ins,
floating dots, a background loop, and default text-to-speech. Each can be a
building block; their presence alone does not meet this skill's quality bar.
The finished work must feel like a coherent, beautifully directed world whose
imagery, motion, sound, and voice make the story more powerful together.
