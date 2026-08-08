# Exploration 23 — Mocha outside the monitor

## Question

Can the existing authored Paw Storm, Screen Block, and Screen Walk events feel like one physical Siamese cat interfering with the player's real desk rather than UI shapes appearing inside the game screen?

## Implemented experiment

- Generate one polished semi-realistic Mocha character cutout: normal adult cat proportions, cream Siamese body, seal-brown points, blue eye, raised tail, and a readable walking pose.
- Save the transparent artwork at `assets/game2/art/mocha-world.png` and use it only in Editor Route Playtest.
- Move Screen Block and Screen Walk from the clipped monitor layer into the outside desk world.
- Position the stationary cat from the authored side and coverage percentage so her body enters from beside the computer and occludes the requested portion of the game screen.
- Animate the same cat asset across the complete desk width for Screen Walk, flipping it for the reverse direction.
- Move dynamic paws out of the keyboard shell; draw full Siamese-colored forelegs from behind the monitor to the exact affected key. Authored directions fan their emergence point left, center, or right without breaking the physical connection to the monitor.
- Keep all input blocking, forced key holds, event timing, and editor data unchanged.

## Temporary boundaries

- The full cat uses one static walking pose; leg-cycle animation is currently a gentle body motion rather than multiple frames.
- Paws use a separate painted Siamese foreleg asset that rotates and stretches from the monitor to arbitrary keyboard targets.
- No full idle, sleeping, hand-resting, or keyboard-sitting Mocha state is included yet.
- The generated full-cat and foreleg art is intentionally smoother and more realistic than the pixel game inside the monitor.

## Validation target

- Mocha is unmistakably a Siamese cat and exists outside the monitor.
- A screen-block cat can extend beyond the bezel while still covering the authored side and approximate percentage.
- A walking cat crosses in front of the computer rather than inside the game canvas.
- Each paw visibly connects an outside origin to its exact blocked or held key.
- Existing gameplay effects remain unchanged.
