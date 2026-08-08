# Design QA — Catwalk mechanical keyboard shell refinement

## Evidence

- Source visual truth: `docs/game2/qa/20-keyboard-shell-source.png`
- Browser implementation capture: `docs/game2/qa/20-keyboard-shell-implementation.png`
- Normalized comparison: `docs/game2/qa/20-keyboard-shell-comparison.png`
- Browser route: `pages/game2-playtest.html`
- Browser viewport: 1629 × 1272 CSS px at device pixel ratio 1.5
- Source pixels: 1731 × 567
- Implementation crop: 830 × 230 pixels
- Normalization: source downsampled to 830 px width and stacked above the 830 px implementation crop; the source itself is a keyboard-focused crop, so a separate broader full-page comparison would add no useful evidence.
- State: default route start, no active Paw Storm.

## Required fidelity surfaces

- Fonts and typography: existing key legends and keyboard status label are unchanged; size, weight, alignment, and legibility remain consistent.
- Spacing and layout rhythm: the complete key assembly remains 745 px wide inside an 800 px shell. Browser measurement confirms equal 27.5 px case insets and an approximately 9.5 px gap between key edges and the recessed plate.
- Colors and visual tokens: the existing ivory and blue keycaps are preserved. The case uses a quieter graphite upper shell, dark recessed plate, and near-black lower lip to clarify structure without competing with key states.
- Image quality and asset fidelity: no new raster or icon assets are required; the supplied screenshot contains the existing live HTML keyboard rather than a separate image asset.
- Copy and content: all 104 key legends and the `LIVE INPUT · EDITOR PAW EVENTS` label are preserved.

## Comparison history

### Initial findings

- [P2] Function-row extremes were too close to the case edges: `Esc` and the three system keys used the entire shell width while the lower keyboard was centered in a narrower area.
- [P2] The shell read as stacked rounded rectangles instead of distinct upper case, switch plate, and lower/front structure.
- [P2] After aligning the top row, the 940 px case still left 97.5 px empty gutters around a 745 px key assembly and did not hug the keys.

### Fixes and post-fix evidence

- The function row remains constrained to 745 px and centered. The shell is reduced from 940 px to 800 px, reducing matching left/right insets from 97.5 px to 27.5 px.
- The recessed plate is now inset 18 px, leaving the keycaps approximately 9.5 px inside its edge instead of floating in a broad tray.
- The shell border, inset plate, side treatment, and lower lip were rebalanced. The combined comparison shows the top row aligned with the lower assembly and a clearer case hierarchy.
- Physical `W` and `ArrowRight` input paths were exercised; keyup left zero stuck `.is-pressed` keycaps.
- Browser console warnings/errors: none.

## Findings

- No actionable P0, P1, or P2 differences remain for the requested scope.

## Follow-up polish

- [P3] Final case color and front-lip thickness can still be tuned after the player judges it in motion.

## Final result

final result: passed
