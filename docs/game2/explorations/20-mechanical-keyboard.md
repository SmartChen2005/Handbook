# Exploration 20 — Mechanical keyboard

## Question

Can the route playtest keyboard read as a believable full-size mechanical keyboard while preserving exact live input and Paw Storm targeting?

## Implemented experiment

- Limit the change to Editor Route Playtest. The room background, monitor, pixel game, editor, and Prototype Gallery remain unchanged.
- Correct the layout to ANSI 104 keys: five equal-width main rows, a standard bottom row without a laptop `Fn` key, an explicit inverted-T arrow cluster, and fixed numpad positions including double-width `0` and double-height `+` / `Enter`.
- Build a deeper chassis, recessed switch plate, indicator lights, sculpted keycap faces, lower keycap skirts, and directional shadows using live HTML/CSS.
- Map browser `keydown` and `keyup` events to `data-code` keycaps. Physical presses depress immediately and spring back on release.
- Keep gameplay keys color-coded. Paw-held keys remain physically depressed; blocked keys stay raised and give a short rejected-input shake instead of moving through the paw.

## Temporary boundaries

- This pass uses CSS materials rather than final rendered keyboard art.
- Switch sound, key wobble variation, RGB controls, and mouse-clickable virtual keys are intentionally outside this experiment.
- The keyboard remains scaled as one unit on narrow windows so Paw Storm coordinates continue to match the rendered keys.

## Validation target

- The rendered keyboard contains exactly 104 keys.
- Every main row ends at the same horizontal position.
- Arrow keys form a proper inverted T and the numpad `0` spans two columns.
- Pressing and releasing a physical key visibly depresses and releases its corresponding cap.
- Existing gameplay, blocked-key, held-key, and paw-positioning tests continue to pass.

## Shell refinement

After the first visual review, the function row was narrowed to the same 745 px working width as the main, navigation, and numpad assembly. `Esc` and `PrtSc / ScrLk / Pause` now share the lower keyboard's inner margins instead of sitting against the case edges. The shell was revised into three readable parts: a graphite upper case, a recessed dark switch plate, and a heavier front/bottom lip.

The next review showed that the 940 px case still left excessive empty gutters around the 745 px key assembly. The case is now 800 px wide, leaving roughly 27.5 px per side, and the recessed plate is inset 18 px so the key edges sit about 9.5 px inside it. Narrow-screen scaling now uses the same 800 px physical base width.

The lower case was then extended by 8 px while bottom padding increased by the same amount. Because the desktop composition is vertically centered, the normal-height desk top padding also increases by 8 px to cancel the resulting 4 px centering shift. This keeps the key assembly at its previous vertical position while the shell bottom edge and front lip move downward.
