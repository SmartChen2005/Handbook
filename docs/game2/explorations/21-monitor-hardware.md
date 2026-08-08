# Exploration 21 — Monitor hardware

## Question

Can the route playtest monitor read as a physical object from the same hardware family as the mechanical keyboard without changing the pixel game itself?

## Implemented experiment

- Limit the change to Editor Route Playtest.
- Keep the existing screen width and game runtime, but rebuild the surrounding shell as a graphite desktop monitor.
- Use a narrow upper/side bezel, a deeper lower chin, recessed black screen edge, centered camera, and small power indicator.
- Replace the thin placeholder support with a tapered graphite neck and a wider weighted foot.
- Clip the screen-block and walk-across interference layer to the exact visible display bounds so it cannot cover the new lower chin.

## Player feedback refinement

- The first 76×34px support and 224×12px foot felt too small to carry the display and visually disconnected from it.
- Replace them with a 118×58px load-bearing column, a visible 102px mounting plate, and a 310×18px perspective base.
- Preserve the full hardware composition at 1280×720 by including the taller stand in the compact-height monitor calculation.

## Temporary boundaries

- The materials remain live CSS and are intended for rapid visual evaluation.
- No room background, reflections from the room, monitor branding, physical buttons, or animated camera behavior are included.
- The game canvas size and all gameplay behavior remain unchanged.

## Validation target

- The display remains readable and keeps its 16:9 game area.
- The monitor and keyboard feel related without becoming visually identical.
- Screen interference covers only the display surface.
- The complete monitor, stand, foot, and keyboard remain visible at the normal desktop playtest viewport.
