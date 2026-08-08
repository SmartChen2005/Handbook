const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const editor = require("../scripts/game2-editor-model.js");
const playtest = require("../scripts/game2-playtest-model.js");

const playtestSource = fs.readFileSync(path.join(__dirname, "../scripts/game2-playtest.js"), "utf8");
const worldCatSource = fs.readFileSync(path.join(__dirname, "../scripts/game2-world-cat.js"), "utf8");
const playtestHtml = fs.readFileSync(path.join(__dirname, "../pages/game2-playtest.html"), "utf8");
const playtestCss = fs.readFileSync(path.join(__dirname, "../styles/game2-playtest.css"), "utf8");
const mochaAmbientAsset = path.join(__dirname, "../assets/game2/art/mocha-pixel-ambient.png");
const mochaWalkAsset = path.join(__dirname, "../assets/game2/art/mocha-pixel-walk.png");
const mochaPawAsset = path.join(__dirname, "../assets/game2/art/mocha-pixel-paw.png");
const mochaDailyAsset = path.join(__dirname, "../assets/game2/art/mocha-pixel-daily.png");
assert.match(playtestHtml, /game2-playtest\.css\?v=21/, "the keyboard-front dialogue stylesheet should bypass stale caches");
assert.match(playtestHtml, /game2-world-cat\.js\?v=8/, "the enlarged daily activity controller should load before playtest");
assert.doesNotMatch(playtestHtml, /world-cat-pose-ghost/, "pose changes should never render a second full cat silhouette");
assert.match(playtestHtml, /class="world-cat-current-pose"/, "the arriving pose needs an independent opacity layer");
assert.match(playtestHtml, /game2-playtest\.js\?v=38/, "the clean authored-route runtime should bypass stale caches");
assert.match(playtestHtml, /id="playtest-main-menu"/, "the static playtest main-menu link should be addressable by route source");
assert.match(playtestSource, /playtestMainMenuLink\.hidden = true/, "campaign and loaded routes should hide the duplicate second Main Menu link");
assert.match(playtestSource, /routeSource === "campaign"[\s\S]*?catwalk-single-route\.json/, "campaign play should load the durable designed route");
assert.match(playtestSource, /projectNameElement\.textContent = project\.name/, "the playtest top-left title should always use the route JSON name");
assert.doesNotMatch(playtestSource, /J · SCRATCH/, "scratch crates should not generate nearby instruction captions");
assert.match(playtestSource, /routeSource === "loaded"[\s\S]*?LOADED_ROUTE_KEY/, "uploaded play should use its isolated route slot");
assert.match(playtestSource, /EDITOR_STORAGE_KEY/, "editor playtests should keep their independent autosave route");
assert.match(playtestHtml, /id="end-main-menu"[\s\S]*?Return to Main Menu/, "finished runs should offer a main-menu return inside the monitor");
assert.match(playtestSource, /completionPanel\.setVisible\(true\);\s+endMainMenu\.hidden = false;/, "route completion should reveal the main-menu return");
assert.match(playtestSource, /gameOverPanel\.setVisible\(true\);\s+endMainMenu\.hidden = false;/, "game over should reveal the main-menu return");
assert.match(playtestHtml, /YOU · IN FRONT OF THE KEYBOARD/, "player dialogue should identify its physical-world origin");
assert.match(playtestSource, /PLAYER_DIALOGUE_DURATION_MS = 2000/, "every player dialogue should last exactly two seconds");
assert.match(playtestCss, /player-dialogue-lifetime 2s/, "the speech bubble animation should match the runtime lifetime");
assert.doesNotMatch(playtestSource, /previewMocha|TEMP_MOCHA_VISUAL_QA|TEMP_PAW_VISUAL_QA|pawVisualQa/, "visual QA hooks must not ship in the runtime");
assert.ok(fs.existsSync(mochaAmbientAsset), "the route playtest should ship Mocha's ambient pose sheet");
assert.ok(fs.existsSync(mochaWalkAsset), "the route playtest should ship Mocha's walking cycle");
assert.ok(fs.existsSync(mochaPawAsset), "the route playtest should ship the matching pixel paw artwork");
assert.ok(fs.existsSync(mochaDailyAsset), "the route playtest should ship Mocha's sixteen-frame daily animation atlas");
const dailyPng = fs.readFileSync(mochaDailyAsset);
assert.equal(dailyPng.readUInt32BE(16), 1256, "the daily atlas width should divide into four 314px cells");
assert.equal(dailyPng.readUInt32BE(20), 1256, "the daily atlas height should divide into four 314px cells");
assert.equal(dailyPng[25], 6, "the daily atlas should retain RGBA transparency after chroma removal");
assert.match(playtestHtml, /id="world-cat-actor"[\s\S]*?world-cat-sprite/, "one persistent Mocha actor should own every state");
assert.doesNotMatch(playtestHtml, /screen-block-cat|screen-walk-cat|mocha-world\.png/, "events should not spawn separate full-cat cutouts");
assert.doesNotMatch(playtestHtml, /screen-cat-silhouette/, "abstract in-screen cat placeholders should be removed");
assert.match(
  playtestCss,
  /:root \{\s+--monitor-width: min\(980px, calc\(100vw - 48px\)\);/,
  "the route monitor and its game should occupy more of a normal desktop viewport",
);
assert.match(
  playtestCss,
  /\.playtest-desk \.keyboard-function-row \{[\s\S]*?width: 745px;[\s\S]*?margin-inline: auto;/,
  "the function row should share the centered content width of the lower keyboard blocks",
);
assert.match(
  playtestCss,
  /width: min\(800px, calc\(100vw - 48px\)\);/,
  "the keyboard shell should closely wrap the 745px key assembly instead of leaving oversized side gutters",
);
assert.match(
  playtestCss,
  /height: 192px;\s+padding: 29px 22px 25px;/,
  "the keyboard should extend its lower case without moving the key assembly",
);
assert.match(
  playtestCss,
  /\.playtest-desk \.monitor \{[\s\S]*?padding: 14px 14px 22px;[\s\S]*?border-bottom: 6px solid #111319;/,
  "the route monitor should have a distinct bezel and lower chin",
);
assert.match(
  playtestCss,
  /\.screen-interference-layer \{[\s\S]*?inset: 14px 14px 22px;/,
  "screen-blocking interference should remain clipped to the visible display rather than the monitor chin",
);
assert.match(
  playtestCss,
  /\.playtest-desk \.monitor-neck \{[\s\S]*?width: 130px;[\s\S]*?height: 64px;/,
  "the enlarged monitor should retain a proportionally substantial support",
);
assert.match(
  playtestCss,
  /\.playtest-desk \.monitor-foot \{[\s\S]*?width: 340px;[\s\S]*?height: 20px;/,
  "the stand should terminate in a wide, visually weighted base",
);
assert.match(
  playtestCss,
  /\.playtest-desk \.keyboard \{[\s\S]*?transform: scale\(1\.1\);[\s\S]*?margin-bottom: 19\.2px;/,
  "the complete keyboard, including keys and paw feedback, should scale together",
);
assert.match(
  playtestCss,
  /\.world-paws \{[\s\S]*?position: absolute;[\s\S]*?z-index: 18;/,
  "physical paws should live in the desk world rather than being clipped inside the keyboard shell",
);
assert.match(
  worldCatSource,
  /const AMBIENT_STATES = \["sleep", "sit", "groom", "stretch"\]/,
  "Mocha should continue independent ambient activity between interference events",
);
assert.match(worldCatSource, /groom: \{ duration: 3600, anchor: "sit" \}/, "grooming should return to the seated anchor pose");
assert.match(worldCatSource, /stretch: \{ duration: 2600, anchor: "sleep" \}/, "stretching should return to the sleeping anchor pose");
assert.match(worldCatSource, /sleep: \{ minimum: 12000, variance: 9000 \}/, "sleep should remain uninterrupted for twelve to twenty-one seconds");
assert.match(worldCatSource, /sit: \{ minimum: 6000, variance: 5000 \}/, "sitting should remain a shorter six-to-eleven-second anchor");
assert.match(playtestCss, /mocha-daily-groom 3\.6s steps\(1, end\)/, "grooming should play a discrete sprite sequence");
assert.match(playtestCss, /mocha-daily-stretch 2\.6s steps\(1, end\)/, "stretching should play a discrete sprite sequence");
assert.match(worldCatSource, /const catHeight = Math\.max\(285, Math\.min\(440, screenRect\.height \* 1\.16\)\)/, "menu and gameplay should share one visibly larger persistent Mocha scale");
assert.match(worldCatSource, /const MOVE_SETTLE_MS = 660;[\s\S]*?setTimeout\(\(\) => \{[\s\S]*?this\.setState\("reach"\)/, "the paws should wait for Mocha's approach movement to settle");
assert.doesNotMatch(playtestCss, /width 420ms ease|height 420ms ease/, "state changes must not animate Mocha growing or shrinking");
assert.match(playtestCss, /data-pose-phase="depart"[\s\S]*?mocha-pose-depart 140ms/, "pose changes should anticipate before replacing the sprite cell");
assert.match(playtestCss, /data-pose-phase="arrive"[\s\S]*?mocha-pose-arrive 240ms/, "the new pose should settle after the sprite cell changes");
assert.match(playtestCss, /kbd\.key-playing[\s\S]*?transform: translate3d\(0, -2px, 0\);[\s\S]*?will-change: transform;/, "gameplay keys should remain on stable composited layers");
assert.match(playtestCss, /kbd\.is-pressed:not\(\.is-blocked\)[\s\S]*?transform: translate3d\(0, 2px, 0\);/, "press feedback should move only the active key on its existing layer");
assert.match(
  playtestSource,
  /paw\.dataset\.direction = validDirection;[\s\S]*?dynamicPaws\.classList\.toggle\("is-active"/,
  "paw direction metadata should drive full desk-space limbs while retaining active state",
);
assert.match(
  playtestSource,
  /world-paw-image[^\n]+assets\/game2\/art\/mocha-pixel-paw\.png/,
  "each precise paw target should render the authored high-detail pixel foreleg",
);
assert.match(playtestSource, /worldCat\.setPaws\(pawTargets\.length > 0\)/, "paw events should request an action from Mocha");
assert.match(playtestSource, /const visiblePawTargets = pawTargets\.slice\(0, 2\)/, "one cat should never display more than two front paws");
assert.match(playtestSource, /function aimWorldCatAtPaws\(pawTargets\)[\s\S]*?targetCenters\.reduce/, "Mocha should approach the midpoint of the affected keys before reaching");
assert.match(playtestSource, /worldCat\.setBlock\(activeBlock\.event\)/, "screen blocks should request an action from Mocha");
assert.match(playtestSource, /worldCat\.walk\(\{[\s\S]*?direction: walk\.walkDirection/, "screen walks should use Mocha's walking state");
assert.match(
  playtestSource,
  /\{ code: "MetaRight", label: "Win", units: 1\.25/,
  "the ANSI bottom row should use a full-width right Windows key instead of a non-standard Fn key",
);
assert.doesNotMatch(
  playtestSource,
  /\{ code: "Fn"/,
  "the full-size ANSI layout should not insert a laptop Fn key",
);
assert.match(
  playtestSource,
  /Numpad0"[^\n]+gridColumn: "1 \/ span 2", gridRow: "5"/,
  "numpad zero should occupy the standard double-width bottom-left position",
);
assert.match(
  playtestSource,
  /setPhysicalKeyState\(event\.code, true\)/,
  "physical keydown events should depress their matching rendered keycaps",
);
assert.match(
  playtestSource,
  /setPhysicalKeyState\(event\.code, false\)/,
  "physical keyup events should release their matching rendered keycaps",
);
assert.match(
  playtestSource,
  /const ductHeight = tunnel\.height;/,
  "the visible low pipe must use the full authored tunnel height so its clearance matches the editor",
);
assert.match(
  playtestSource,
  /const panelCount = Math\.ceil\(worldWidth \/ panelWidth\) \+ 1;/,
  "the street backdrop should repeat across the complete authored route",
);
const backdropSequence = playtest.createBackdropSequence(12, 4, () => 0);
assert.equal(backdropSequence.length, 12);
assert.ok(
  backdropSequence.every((variant, index) => index === 0 || variant !== backdropSequence[index - 1]),
  "random backdrop selection should never repeat the same building in adjacent panels",
);
assert.deepEqual(
  playtest.createBackdropSequence(3, 1, () => 0.75),
  [0, 0, 0],
  "a one-variant backdrop should remain valid",
);
const clutterLayout = playtest.createAlleyClutterLayout(
  2200,
  [{ type: "crate", x: 880, width: 80 }],
  () => 0,
);
assert.ok(clutterLayout.length > 0, "safe stretches should receive alley clutter");
assert.ok(
  clutterLayout.every((item) => Math.abs(item.x - 880) >= 140),
  "decorative alley clutter should stay clear of functional objects",
);
assert.ok(
  clutterLayout.every((item) => item.kind === "trash-bin"),
  "the injected random source should make clutter selection testable",
);
const validRoll = {
  rollPressed: true,
  previousRollPressed: false,
  grounded: true,
  horizontal: 1,
  actionLocked: false,
  squeezing: false,
  inTunnel: false,
};
assert.equal(playtest.canStartRoll(validRoll), true, "normal moving ground rolls should remain available");
assert.equal(
  playtest.canStartRoll({ ...validRoll, squeezing: true }),
  false,
  "holding K should prevent L from replacing the compressed tunnel posture",
);
assert.equal(
  playtest.canStartRoll({ ...validRoll, inTunnel: true }),
  false,
  "rolling should not start anywhere inside the low tunnel bounds",
);

const empty = editor.createEmptyProject();
const gapDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "gap");
const platformDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "platform");
const pawDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "pawStorm");
const pawEndDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "pawStormEnd");
const screenBlockDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "screenBlock");
const screenWalkDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "screenWalk");
const gapA = editor.createObject(gapDefinition, 500, 505);
gapA.width = 100;
const gapB = editor.createObject(gapDefinition, 550, 505);
gapB.width = 100;
const platform = editor.createObject(platformDefinition, 850, 390);
const textDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "text");
const playerDialogueDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "playerDialogue");
const gameStartDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "gameStart");
const gameStart = editor.createObject(gameStartDefinition, 700, 438);
gameStart.lives = 5;
const instructionText = editor.createObject(textDefinition, 760, 280);
instructionText.content = "Mind the gap.";
const playerDialogue = editor.createObject(playerDialogueDefinition, 920, 110);
playerDialogue.content = "Mocha, not the keyboard.";
const positionPaw = editor.createObject(pawDefinition, 1000, 80);
positionPaw.triggerMode = "position";
positionPaw.triggerX = 1000;
positionPaw.blockedKeys = ["w", "j"];
positionPaw.heldKeys = ["d"];
const timedPaw = editor.createObject(pawDefinition, 1500, 80);
timedPaw.triggerMode = "time";
timedPaw.delaySeconds = 5;
timedPaw.blockedKeys = ["k", "j"];
timedPaw.heldKeys = ["a"];
const pawEnd = editor.createObject(pawEndDefinition, 1800, 80);
const screenBlock = editor.createObject(screenBlockDefinition, 2000, 80);
screenBlock.endMode = "position";
screenBlock.endX = 2600;
screenBlock.coveragePercent = 45;
const screenWalk = editor.createObject(screenWalkDefinition, 2800, 80);
screenWalk.durationSeconds = 3;

const project = editor.normalizeProject({
  ...empty,
  objects: [
    ...empty.objects,
    gapA,
    gapB,
    platform,
    gameStart,
    instructionText,
    playerDialogue,
    positionPaw,
    timedPaw,
    pawEnd,
    screenBlock,
    screenWalk,
  ],
});
const plan = playtest.buildRuntimePlan(project, 4800);

assert.equal(plan.worldWidth, 4800);
assert.equal(plan.spawn.x, 120);
assert.equal(plan.finalExit.x, 4200);
assert.equal(plan.gaps.length, 2);
assert.equal(plan.platforms.length, 1);
assert.equal(plan.texts.length, 1);
assert.equal(plan.texts[0].content, "Mind the gap.");
assert.equal(plan.playerDialogues.length, 1);
assert.equal(plan.playerDialogues[0].content, "Mocha, not the keyboard.");
assert.equal(plan.gameStart.id, gameStart.id);
assert.equal(plan.gameStarts.length, 1);

const checkpoints = [
  { id: "start", x: 120, y: 442 },
  { id: "middle", x: 1800, y: 442 },
  { id: "late", x: 3600, y: 442 },
];
assert.equal(playtest.findCheckpointBefore(checkpoints, 2500).id, "middle");
assert.equal(playtest.findCheckpointBefore(checkpoints, 3600).id, "late");
assert.equal(
  playtest.findCheckpointBefore(checkpoints, 40).id,
  "start",
  "editing before the first checkpoint should safely fall back to the first checkpoint",
);
assert.equal(playtest.findCheckpointBefore([], 2500), null);
assert.equal(
  playtest.findPlaytestCheckpoint(checkpoints, gameStart, 600).id,
  "start",
  "Playtest Here before the flag should remain in the tutorial",
);
assert.equal(
  playtest.findPlaytestCheckpoint(checkpoints, gameStart, 700).checkpointType,
  "gameStart",
  "the Game Start Flag should be selectable as an exact Playtest Here checkpoint",
);
assert.equal(
  playtest.findPlaytestCheckpoint(checkpoints, gameStart, 1200).id,
  gameStart.id,
  "the flag should beat an older tutorial checkpoint",
);
assert.equal(
  playtest.findPlaytestCheckpoint(checkpoints, gameStart, 2500).id,
  "middle",
  "a later normal checkpoint should beat the Game Start Flag",
);
assert.equal(
  playtest.findPlaytestCheckpoint([], gameStart, 600),
  null,
  "an anchor before the flag with no route checkpoint should use the default spawn",
);
const groundSpawn = playtest.resolveCheckpointSpawn(
  { id: "ground-flag", x: 120, y: 442, height: 56 },
  plan.grounds,
  plan.platforms,
);
assert.equal(groundSpawn.supportType, "ground");
assert.equal(groundSpawn.supportTop, 470);
assert.equal(
  groundSpawn.y,
  470 - playtest.PLAYER_BODY_BOTTOM_OFFSET,
  "a ground checkpoint should respawn with the player body resting on the ground",
);
const platformSpawn = playtest.resolveCheckpointSpawn(
  { id: "platform-flag", x: 850, y: 350, height: 56 },
  plan.grounds,
  plan.platforms,
);
const platformTop = Number(platform.y) - Number(platform.height) / 2;
assert.equal(platformSpawn.supportType, "platform");
assert.equal(platformSpawn.supportTop, platformTop);
assert.equal(
  platformSpawn.y,
  platformTop - playtest.PLAYER_BODY_BOTTOM_OFFSET,
  "a checkpoint placed on a platform should respawn on the platform instead of falling to ground",
);
const embeddedPlatformSpawn = playtest.resolveCheckpointSpawn(
  { id: "embedded-platform-flag", x: 850, y: 390, height: 56 },
  plan.grounds,
  plan.platforms,
);
assert.equal(
  embeddedPlatformSpawn.supportType,
  "platform",
  "a flag overlapping the platform body should still resolve to the platform top",
);
const physicsResetCalls = [];
const physicsActor = {
  body: {
    reset(x, y) {
      physicsResetCalls.push(["body.reset", x, y]);
    },
  },
  setVelocity(x, y) {
    physicsResetCalls.push(["setVelocity", x, y]);
  },
};
assert.deepEqual(
  playtest.resetPhysicsActor(physicsActor, platformSpawn),
  { x: platformSpawn.x, y: platformSpawn.y },
);
assert.deepEqual(
  physicsResetCalls,
  [
    ["body.reset", platformSpawn.x, platformSpawn.y],
    ["setVelocity", 0, 0],
  ],
  "respawn must reset the Arcade body instead of only moving the sprite",
);
assert.equal(
  playtest.wrapInstructionText("贴近墙面后按住空格键攀爬", 100, 18),
  "贴近墙面后按住\n空格键攀爬",
  "instruction text should wrap even when Chinese copy has no spaces",
);
assert.equal(plan.pawEvents.length, 2);
assert.equal(plan.pawStops.length, 1);
assert.equal(plan.screenBlocks.length, 1);
assert.equal(plan.screenWalks.length, 1);
assert.equal(playtest.findTriggeredPositionEvent(plan.pawStops, 1799, new Set()), null);
assert.equal(playtest.findTriggeredPositionEvent(plan.pawStops, 1800, new Set()).id, pawEnd.id);
assert.equal(playtest.isScreenBlockActive(screenBlock, 1000, 9999, 2599), true);
assert.equal(playtest.isScreenBlockActive(screenBlock, 1000, 1001, 2600), false);
assert.equal(
  playtest.isScreenBlockActive(
    { ...screenBlock, endMode: "duration", durationSeconds: 3 },
    1000,
    3999,
    9999,
  ),
  true,
);
assert.equal(
  playtest.isScreenBlockActive(
    { ...screenBlock, endMode: "duration", durationSeconds: 3 },
    1000,
    4000,
    0,
  ),
  false,
);
assert.equal(playtest.findTriggeredDialogue(plan.playerDialogues, 919, new Set()), null);
assert.equal(playtest.findTriggeredDialogue(plan.playerDialogues, 920, new Set()).id, playerDialogue.id);
assert.equal(
  playtest.findTriggeredDialogue(plan.playerDialogues, 1200, new Set([playerDialogue.id])),
  null,
);
assert.deepEqual(
  plan.grounds.map(({ x, width }) => ({ x, width })),
  [
    { x: 225, width: 450 },
    { x: 2705, width: 4190 },
  ],
  "overlapping gaps should merge into one missing ground interval",
);

assert.equal(playtest.canTriggerPawEvent(positionPaw, 999, 100), false);
assert.equal(playtest.canTriggerPawEvent(positionPaw, 1000, 0), true);
assert.equal(playtest.canTriggerPawEvent(timedPaw, 0, 4.99), false);
assert.equal(playtest.canTriggerPawEvent(timedPaw, 0, 5), true);

const bothPaw = { ...positionPaw, triggerMode: "both", delaySeconds: 8 };
assert.equal(playtest.canTriggerPawEvent(bothPaw, 1200, 7), false);
assert.equal(playtest.canTriggerPawEvent(bothPaw, 900, 9), false);
assert.equal(playtest.canTriggerPawEvent(bothPaw, 1200, 9), true);

assert.deepEqual(
  playtest.mergePawEffects([positionPaw, timedPaw]),
  {
    blockedKeys: ["w", "j", "k"],
    heldKeys: ["d", "a"],
  },
);

const wall = { x: 500, y: 390, width: 54, height: 160 };
assert.equal(
  playtest.getClimbContactSide({ x: 454, y: 430 }, wall),
  -1,
  "the cat should climb while touching the wall's left face",
);
assert.equal(
  playtest.getClimbContactSide({ x: 546, y: 430 }, wall),
  1,
  "the cat should climb while touching the wall's right face",
);
assert.equal(
  playtest.getClimbContactSide({ x: 430, y: 430 }, wall),
  0,
  "Space should not start climbing while the cat is still away from the wall",
);
assert.equal(
  playtest.getClimbContactSide({ x: 454, y: 244 }, wall),
  -1,
  "a short crest tolerance should let the cat finish climbing onto the wall",
);
assert.equal(
  playtest.getClimbContactSide({ x: 454, y: 180 }, wall),
  0,
  "the climb should stop after the cat has cleared the wall top",
);

let dogCalm = playtest.updateDogCalmState(0, true, 120, 550);
assert.equal(dogCalm.state, "curious");
assert.equal(dogCalm.progress, 0.5);
dogCalm = playtest.updateDogCalmState(dogCalm.progress, true, 120, 550);
assert.equal(dogCalm.state, "calm");
assert.equal(dogCalm.progress, 1);
assert.deepEqual(
  playtest.updateDogCalmState(1, false, 400, 5000),
  { progress: 1, state: "calm" },
  "a calmed dog should remain present and permanently passive",
);
assert.equal(
  playtest.updateDogCalmState(0.5, true, 151, 550).state,
  "curious",
  "loafing outside the calm radius should not add progress",
);
assert.ok(
  playtest.updateDogCalmState(0.5, false, 120, 550).progress < 0.5,
  "partial calming should fade when the player stops loafing",
);

let loafRest = playtest.updateLoafRestState({ charge: 0, activated: false }, true, 300);
assert.deepEqual(loafRest, { charge: 300, activated: false });
loafRest = playtest.updateLoafRestState(loafRest, true, 300);
assert.deepEqual(
  loafRest,
  { charge: 600, activated: true },
  "holding S in a Loaf Zone should activate the rest checkpoint",
);
assert.deepEqual(
  playtest.updateLoafRestState(loafRest, false, 5000),
  { charge: 600, activated: true },
  "a completed rest checkpoint should stay available",
);
assert.equal(
  playtest.updateLoafRestState({ charge: 300, activated: false }, false, 300).charge,
  150,
  "leaving an unfinished zone should decay its progress",
);

assert.deepEqual(
  playtest.createNineLivesState(plan.gameStart, 500),
  { started: false, lives: null },
  "the tutorial should not consume lives before the flag",
);
assert.deepEqual(
  playtest.createNineLivesState(plan.gameStart, 900),
  { started: true, lives: 5 },
  "Playtest Here beyond the flag should use the flag's authored life count",
);
assert.equal(playtest.getGameStartLives({ lives: 0 }), 9);
assert.equal(playtest.getGameStartLives({ lives: 120 }), 99);
assert.doesNotMatch(playtestSource, /DUCK UNDER LOW PIPE/, "terrain should not generate automatic tunnel instruction labels");
assert.doesNotMatch(playtestSource, /wall\.x, wall\.y - wall\.height \/ 2 - 14, "SPACE"/, "terrain should not generate automatic wall instruction labels");
assert.match(playtestSource, /TUTORIAL COMPLETE[^\n]*STARTING_LIVES/, "touching the Game Start Flag should announce the authored life count");
assert.equal(playtest.spendLife(9), 8);
assert.equal(playtest.spendLife(1), 0);
assert.equal(playtest.spendLife(0), 0);
assert.deepEqual(
  playtest.resolveDeath({ yarnShield: 1, gameStarted: true, lives: 4 }),
  { protected: true, yarnShield: 0, lives: 4, gameOver: false },
  "yarn should prevent a lethal failure from spending a life",
);
assert.deepEqual(
  playtest.resolveDeath({ yarnShield: 0, gameStarted: true, lives: 4 }),
  { protected: false, yarnShield: 0, lives: 3, gameOver: false },
);
assert.deepEqual(
  playtest.resolveDeath({ yarnShield: 0, gameStarted: true, lives: 1 }),
  { protected: false, yarnShield: 0, lives: 0, gameOver: true },
);
assert.deepEqual(
  playtest.resolveDeath({ yarnShield: 1, gameStarted: false, lives: null }),
  { protected: true, yarnShield: 0, lives: null, gameOver: false },
  "the gallery/tutorial rule should still consume yarn on the next death",
);

console.log("Catwalk editor route playtest model: passed");
