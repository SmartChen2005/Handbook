# Exploration 24 — Persistent pixel Mocha

## Question

Can every outside-world interference read as an action performed by the same living Mocha, rather than an unrelated image or limb appearing when an event starts?

## Experiment

- Rebuild Mocha from the player's two reference photographs as high-detail pixel art. Her dark seal mask, blue eyes, long body, warm taupe back, dark limbs, and alert ears are identity constraints.
- Use a four-frame walking strip and a four-pose ambient sheet: loaf, watch, play, and stretch.
- Keep one `WorldCatController` alive throughout Route Playtest. It schedules ambient states when no event is active and temporarily yields to approach, reach, block, walk, and return states.
- Paw, screen-block, and screen-walk events request actions from this controller. They no longer create separate full-cat actors.
- Paw interference waits for Mocha to approach. A real cat has only two front paws, so at most two animated limbs are shown even if the authored event affects more keys; every key effect remains active and visible on its keycap.
- All poses share one clamped body height. Pose changes may alter the silhouette width, but never animate the cat growing or shrinking.
- Before reaching, Mocha moves above the midpoint of the visible target keys. This keeps both forelegs short and lets her body cover their shoulder ends.
- Pose changes use a 380ms single-silhouette handoff: the old pose anticipates for 140ms, the sprite cell changes at reduced opacity, and the new pose settles for 240ms. This avoids both hard cuts and double-cat crossfade silhouettes, while never tweening whole-body size.
- Idle life now uses a dedicated 4×4 / 16-frame transparent atlas generated from Mocha's approved pixel identity. `sleep` loops through open eyes, blinking, closed eyes, and breathing; `groom` begins and ends in `sit`; `stretch` begins and ends in `sleep`.
- The ambient controller chooses a complete action rather than a disconnected pose. Grooming raises a paw, licks it, wipes the face, lowers the paw, and returns to sitting. Stretching rises from a loaf, reaches a deep forward stretch, recovers, and returns to sleep.
- Interference always preempts the ambient timer. Once interference ends, Mocha returns to `sleep` before choosing another daily action.
- Anchor poses have different dwell ranges: `sleep` lasts 12–21 seconds before another voluntary action, while `sit` lasts 6–11 seconds. Sleep is intentionally the dominant idle state.
- Keep the Editor and gallery prototypes on their existing white-box art.

## Temporary boundaries

- Ambient poses transition through movement and procedural bobbing rather than full in-between animation.
- Pose handoffs reuse the existing key drawings; they do not yet contain hand-drawn anticipation or contact frames between every pair of poses.
- The daily atlas contains authored key frames with discrete sprite stepping, not full 24fps in-betweens. Timing and hold lengths remain open to player feedback.
- The walk cycle has four frames.
- The two reach limbs still rotate and scale toward arbitrary keys, but their range is shortened by moving the full actor to the target cluster first.
- There is no navigation or collision AI in the outside world. The controller chooses authored screen-space states, not physical paths around objects.

## Validation target

- Mocha remains visible beside the monitor while no interference is active.
- Ambient activity changes without affecting gameplay.
- Each interference begins with movement and ends by returning to ambient behavior.
- Mocha's body, walk, and paws share one pixel-art language and recognizable coloration.
- More than two affected keys never produces an anatomically impossible number of visible legs.
