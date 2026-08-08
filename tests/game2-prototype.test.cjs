const assert = require("node:assert/strict");
const {
  CAT_SKILL_ROUTE,
  CATWALK_BUILD,
  VOID_RESPAWN_Y,
  FULL_KEYBOARD_LAYOUT,
  LEVEL_GALLERY,
  LEVEL_ACTORS,
  RITUAL_ACTION_HELP,
  canPassTunnelGate,
  flattenKeyboardLayout,
  isInsideClimbZone,
  resolvePrototypeInput,
  resolveThreatContact,
  resolveYarnDeath,
  shouldRespawnFromFall,
  shouldRemainSqueezed,
} = require("../scripts/game2.js");

const keyboardKeys = flattenKeyboardLayout();
const keyboardCodes = keyboardKeys.map((key) => key.code);

assert.equal(keyboardKeys.length, 104, "full-size ANSI keyboard should contain exactly 104 keys");
assert.equal(new Set(keyboardCodes).size, 104, "every physical key should have a unique code");
assert.equal(FULL_KEYBOARD_LAYOUT.functionGroups.flat().length, 16, "function row should contain 16 keys");
assert.equal(FULL_KEYBOARD_LAYOUT.mainRows.flat().length, 61, "main typing block should contain 61 keys");
assert.equal(FULL_KEYBOARD_LAYOUT.navigation.six.length + FULL_KEYBOARD_LAYOUT.navigation.arrows.length, 10);
assert.equal(FULL_KEYBOARD_LAYOUT.numpad.length, 17, "numpad should contain 17 keys");

["Escape", "F1", "F12", "KeyW", "KeyD", "KeyJ", "KeyK", "ArrowUp", "ArrowRight", "Numpad0", "NumpadEnter"]
  .forEach((code) => assert.ok(keyboardCodes.includes(code), `${code} should appear in the complete layout`));

const pawTargets = keyboardKeys.filter((key) => ["w", "d", "j", "k"].includes(key.key));
assert.deepEqual(
  pawTargets.map((key) => key.key).sort(),
  ["d", "j", "k", "w"],
  "each paw target should map to exactly one physical key",
);

assert.deepEqual(
  resolvePrototypeInput({ d: true, w: true, j: true }),
  {
    horizontal: 1,
    jump: true,
    swipe: true,
    squeeze: false,
    climb: false,
    roll: false,
    anchor: false,
  },
  "movement, jump, and action inputs should work before Paw Storm",
);

assert.deepEqual(
  resolvePrototypeInput({ k: true, l: true }),
  {
    horizontal: 0,
    jump: false,
    swipe: false,
    squeeze: true,
    climb: false,
    roll: true,
    anchor: false,
  },
  "K and L should expose squeeze and roll intents without adding jump movement",
);

assert.deepEqual(
  resolvePrototypeInput({ space: true, l: true }),
  {
    horizontal: 0,
    jump: false,
    swipe: false,
    squeeze: false,
    climb: true,
    roll: true,
    anchor: false,
  },
  "Space should climb while L independently requests a roll",
);

assert.equal(CAT_SKILL_ROUTE.worldWidth > 960, true, "Cat Skills Route should be wider than one screen");
assert.equal(
  CAT_SKILL_ROUTE.jumpGapWidth < CAT_SKILL_ROUTE.estimatedJumpRange,
  true,
  "the ordinary W jump should have enough horizontal range for the first gap",
);
assert.equal(
  CAT_SKILL_ROUTE.tunnelClearance < CAT_SKILL_ROUTE.standingVisualHeight,
  true,
  "the low tunnel should be visually lower than the standing cat",
);
assert.equal(
  CAT_SKILL_ROUTE.tunnelClearance > CAT_SKILL_ROUTE.squeezeVisualHeight,
  true,
  "the squeezed texture should visually fit inside the low tunnel",
);
assert.equal(canPassTunnelGate(false), false, "the stable tunnel gate should block the standing state");
assert.equal(canPassTunnelGate(true), true, "the stable tunnel gate should admit the squeezed state");
assert.equal(
  CAT_SKILL_ROUTE.wallHeight > CAT_SKILL_ROUTE.estimatedJumpRise,
  true,
  "the claw wall should be taller than an ordinary W jump",
);
assert.equal(isInsideClimbZone(1140, 360), true, "the wall face should be climbable");
assert.equal(isInsideClimbZone(1000, 360), false, "Space should not activate climbing away from the wall");
assert.equal(isInsideClimbZone(1140, 500), false, "Space should not activate outside the vertical wall range");
assert.ok(
  CAT_SKILL_ROUTE.estimatedRollRange > CAT_SKILL_ROUTE.estimatedJumpRange,
  "L roll should travel farther horizontally than W jump",
);
assert.ok(
  CAT_SKILL_ROUTE.estimatedRollRise < CAT_SKILL_ROUTE.estimatedJumpRise,
  "L roll should follow a lower arc than W jump",
);
assert.equal(
  shouldRemainSqueezed(false, true, 770, 449),
  true,
  "releasing K inside the low tunnel should keep the cat compressed",
);
assert.equal(
  shouldRemainSqueezed(false, true, 910, 449),
  false,
  "the cat should automatically stand after clearing the tunnel",
);
assert.equal(
  shouldRemainSqueezed(false, true, 770, 260),
  false,
  "the tunnel should not force a crouch while the cat is above its roof",
);
assert.equal(
  shouldRemainSqueezed(true, false, 100, 449),
  true,
  "holding K should still squeeze the cat outside the tunnel",
);

assert.deepEqual(
  resolvePrototypeInput({
    blockedKeys: ["w", "j", "k"],
    heldKeys: ["d"],
    w: true,
    j: true,
    k: true,
  }),
  {
    horizontal: 1,
    jump: false,
    swipe: false,
    squeeze: false,
    climb: false,
    roll: false,
    anchor: false,
  },
  "blocked keys should be ignored while a held D forces movement right",
);

assert.deepEqual(
  resolvePrototypeInput({
    blockedKeys: ["w", "j", "k"],
    heldKeys: ["d"],
    arrowLeft: true,
  }),
  {
    horizontal: 0,
    jump: false,
    swipe: false,
    squeeze: false,
    climb: false,
    roll: false,
    anchor: false,
  },
  "left arrow should cancel the forced D input",
);

assert.deepEqual(
  resolvePrototypeInput({
    blockedKeys: ["w", "j", "k"],
    heldKeys: ["d"],
    arrowUp: true,
    arrowRight: true,
    l: true,
    space: true,
  }),
  {
    horizontal: 1,
    jump: true,
    swipe: false,
    squeeze: false,
    climb: true,
    roll: true,
    anchor: false,
  },
  "arrow controls, L roll, and Space climbing should remain available during Paw Storm",
);

assert.deepEqual(
  resolvePrototypeInput({
    blockedKeys: ["d"],
    heldKeys: ["d"],
  }),
  {
    horizontal: 0,
    jump: false,
    swipe: false,
    squeeze: false,
    climb: false,
    roll: false,
    anchor: false,
  },
  "a blocked key should not become active even if a paw also holds it",
);

assert.equal(LEVEL_GALLERY.length, 29, "the screening gallery should contain 29 level sketches");
assert.deepEqual(
  LEVEL_GALLERY.map((level) => level.id),
  Array.from({ length: 29 }, (_, index) => index + 1),
  "level numbers should run continuously from 1 to 29",
);
assert.equal(
  new Set(LEVEL_GALLERY.map((level) => level.title)).size,
  29,
  "every level should have a distinct screening title",
);
LEVEL_GALLERY.forEach((level) => {
  assert.ok(level.focus, `level ${level.id} should state its input focus`);
  assert.ok(level.hint, `level ${level.id} should include a playable hint`);
  assert.ok(level.keys.length > 0, `level ${level.id} should identify at least one relevant key`);
});
LEVEL_GALLERY.forEach((level) => {
  const actors = LEVEL_ACTORS[level.id];
  assert.ok(actors, `level ${level.id} should have an actor plan`);
  assert.ok(
    (actors.items || []).length + (actors.enemies || []).length > 0,
    `level ${level.id} should contain at least one item or enemy`,
  );
  (actors.enemies || []).forEach((enemy) => {
    assert.ok(enemy.minX < enemy.x && enemy.x < enemy.maxX);
    assert.ok(
      ["mouse", "pigeon", "dog"].includes(enemy.type || "mouse"),
      `level ${level.id} should use a known alley threat`,
    );
  });
});
assert.ok(LEVEL_ACTORS[24].items.length > 0 && LEVEL_ACTORS[24].enemies.length > 0);
const hardLevels = LEVEL_GALLERY.filter((level) => level.id >= 25);
assert.equal(hardLevels.length, 5, "the gallery should add exactly five hard challenge sketches");
hardLevels.forEach((level) => {
  assert.ok(
    (level.ritual || []).length >= 5,
    `hard level ${level.id} should require a long ordered action sequence`,
  );
  assert.ok(
    (LEVEL_ACTORS[level.id]?.items || []).length >= 1,
    `hard level ${level.id} should include a defensive item`,
  );
  assert.ok(
    (LEVEL_ACTORS[level.id]?.enemies || []).length >= 1,
    `hard level ${level.id} should include an alley threat`,
  );
  const mechanicCount = [
    level.gaps?.length,
    level.platforms?.length,
    level.crates?.length,
    level.tunnels?.length,
    level.walls?.length,
    level.stormAt,
    level.autoRight,
    LEVEL_ACTORS[level.id]?.enemies?.length,
  ].filter(Boolean).length;
  assert.ok(
    mechanicCount >= 3,
    `hard level ${level.id} should combine at least three terrain or interference mechanics`,
  );
});
[26, 28, 29].forEach((levelId) => {
  const level = LEVEL_GALLERY.find((candidate) => candidate.id === levelId);
  const postStormSteps = level.ritual.filter((step) => step.x >= level.stormAt);
  assert.ok(postStormSteps.length >= 3);
  postStormSteps.forEach((step) => {
    assert.ok(
      ["loaf", "roll", "climb", "jump"].includes(step.action),
      `level ${levelId} should not require J or K after Paw Storm blocks them`,
    );
    if (step.action === "jump") {
      assert.equal(step.label, "↑", `level ${levelId} should expose Arrow Up after W is blocked`);
    }
  });
});
assert.deepEqual(
  [...new Set(Object.values(LEVEL_ACTORS)
    .flatMap((actors) => actors.enemies || [])
    .map((enemy) => enemy.type || "mouse"))].sort(),
  ["dog", "mouse", "pigeon"],
  "the gallery should screen three distinct alley threat types",
);

const stairLevel = LEVEL_GALLERY.find((level) => level.id === 5);
const stairGapStart = stairLevel.gaps[0].x - stairLevel.gaps[0].width / 2;
const stairStops = [stairGapStart, ...stairLevel.platforms.map((platform) => platform.x)];
stairStops.slice(1).forEach((stop, index) => {
  assert.ok(
    stop - stairStops[index] <= CAT_SKILL_ROUTE.estimatedJumpRange,
    `level 5 hop ${index + 1} should remain inside the estimated jump range`,
  );
});

const ritualLevels = LEVEL_GALLERY.filter((level) => (level.ritual || []).length >= 3);
assert.ok(ritualLevels.length >= 7, "the gallery should include at least seven multi-step cat locks");
assert.ok(
  LEVEL_GALLERY.filter((level) => level.stormAt && level.ritual).length >= 4,
  "several complex locks should change available input midway through the sequence",
);
assert.deepEqual(
  [...new Set(ritualLevels.flatMap((level) => level.ritual.map((step) => step.action)))].sort(),
  ["climb", "jump", "loaf", "roll", "scratch", "squeeze"],
  "complex locks should use all six distinct cat actions",
);
const stormLock = LEVEL_GALLERY.find((level) => level.id === 19);
assert.equal(
  stormLock.ritual[2].label,
  "↑",
  "level 19 should show the available Arrow Up input instead of blocked W",
);
assert.equal(stormLock.ritual[2].help, "PRESS ↑");
assert.equal(RITUAL_ACTION_HELP.loaf, "HOLD S");
assert.equal(RITUAL_ACTION_HELP.squeeze, "HOLD K");
assert.equal(RITUAL_ACTION_HELP.climb, "HOLD SPACE");
assert.equal(RITUAL_ACTION_HELP.roll, "MOVE + L");

assert.deepEqual(
  resolvePrototypeInput({ heldKeys: ["d"], s: true }),
  {
    horizontal: 0,
    jump: false,
    swipe: false,
    squeeze: false,
    climb: false,
    roll: false,
    anchor: true,
  },
  "holding S should stop forced horizontal movement",
);

assert.deepEqual(
  resolvePrototypeInput({ d: true, s: true, w: true }),
  {
    horizontal: 0,
    jump: true,
    swipe: false,
    squeeze: false,
    climb: false,
    roll: false,
    anchor: true,
  },
  "S should be a distinct loaf action without swallowing W intent",
);

console.log("Catwalk Prototype 04 gallery and input combinations: passed");
assert.equal(VOID_RESPAWN_Y, 490, "void reset should stay close to the visible ground");
assert.equal(shouldRespawnFromFall(490), false);
assert.equal(shouldRespawnFromFall(491), true);
assert.equal(resolveThreatContact({ type: "mouse", rolling: true }), "roll-hit");
assert.equal(resolveThreatContact({ type: "mouse", swiping: true }), "scratch-hit");
assert.equal(resolveThreatContact({ type: "pigeon", squeezing: true }), "pigeon-passed");
assert.equal(resolveThreatContact({ type: "pigeon", swiping: true }), "pigeon-scattered");
assert.equal(resolveThreatContact({ type: "dog", loafing: true }), "dog-calmed");
assert.equal(resolveThreatContact({ type: "dog", swiping: true }), "hit");
assert.equal(resolveThreatContact({ type: "dog" }), "hit");
assert.deepEqual(resolveYarnDeath(1), { protected: true, yarnShield: 0 });
assert.deepEqual(resolveYarnDeath(0), { protected: false, yarnShield: 0 });
assert.equal(CATWALK_BUILD, "p4-yarn-life-20260731-1", "tests should target the yarn life build");
assert.equal(
  CAT_SKILL_ROUTE.tunnelCollisionModel,
  "visual-roof-with-conditional-gates",
  "the redo should not use the visual low roof as a physics collider",
);
