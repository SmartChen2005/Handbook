# Exploration 22 — Larger desktop composition

## Question

Can the monitor, in-screen game, stand, and keyboard occupy more of the browser without losing their established proportions or compact-screen safety?

## Implemented experiment

- Reject and revert the silver hardware experiment, restoring the graphite finish.
- Increase the normal desktop monitor maximum from 880px to 980px; the 16:9 game grows with it.
- Scale the complete keyboard component to 110%, including keycaps, legends, press feedback, and paw-event geometry.
- Increase the stand column, mounting plate, and weighted foot by roughly 10% so the larger monitor remains visually supported.
- Retain a height-limited composition for short viewports, where complete visibility takes priority over enlargement.

## Temporary boundaries

- This iteration changes only scale and does not add new room, desk, monitor, or keyboard details.
- The normal desktop target is intentionally larger, but very small or short viewports continue to scale down.
- Header scale and navigation controls remain unchanged.

## Validation target

- The computer and keyboard use noticeably more of a normal desktop viewport.
- The screen game grows without changing its aspect ratio or runtime resolution behavior.
- Keyboard keys and paw interference remain aligned after the component transform.
- The full composition remains visible at 1280×720.
