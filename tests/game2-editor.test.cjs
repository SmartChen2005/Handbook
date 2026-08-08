const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const levelData = require("../scripts/game2-level-data.js");
const editor = require("../scripts/game2-editor-model.js");
const editorHtml = fs.readFileSync(path.join(__dirname, "../pages/game2-editor.html"), "utf8");
const editorSource = fs.readFileSync(path.join(__dirname, "../scripts/game2-editor.js"), "utf8");

assert.equal(levelData.LEVEL_GALLERY.length, 29);
assert.equal(levelData.MODULE_WIDTH, 960);
assert.equal(editor.EDITOR_DATA_VERSION, 1);
assert.equal(editor.ELEMENT_LIBRARY.length, 20);
assert.match(editorHtml, /<title>Catwalk — Route Studio<\/title>/, "the authoring tool should use the player-facing Route Studio name");
assert.match(editorHtml, /<h1>Route Studio<\/h1>/, "the editor header should use the Route Studio name");
assert.match(editorHtml, /class="editor-level-name"[\s\S]*?id="project-name"/, "the current level name should be directly editable in the persistent header");
assert.match(editorHtml, /id="project-file-name"/, "the editor should preview the JSON filename beside the level name");
assert.match(editorSource, /link\.download = model\.projectFileName\(project\.name\)/, "the downloaded filename should derive from the saved JSON name");
assert.equal(editor.projectFileName("Mocha's Alley: Night 01"), "Mocha's Alley- Night 01.json");
assert.equal(editor.normalizeProjectName("   "), "Untitled Catwalk Level");

const savedRoutePath = path.join(__dirname, "..", "data", "game2", "catwalk-single-route.json");
const savedRoute = editor.parseProject(fs.readFileSync(savedRoutePath, "utf8"));
assert.equal(savedRoute.schema, "catwalk-single-route");
assert.equal(savedRoute.version, 1);
assert.equal(savedRoute.name, "VegShark's CATWALK", "the corrected supplied route should be the durable default campaign");
assert.equal(savedRoute.objects.length, 104, "the durable campaign should preserve every object from the supplied route");
assert.ok(savedRoute.objects.some((object) => object.content === "A / D or ← / → — Move"), "the corrected route should preserve readable arrow and dash characters");
assert.ok(savedRoute.objects.length > 0, "the durable Catwalk route file should contain the designed level");

const expandedModules = levelData.LEVEL_GALLERY.map((level, index) => (
  editor.createModule(level.id, index * levelData.MODULE_WIDTH)
));
expandedModules.forEach((objects, index) => {
  assert.ok(objects.length > 0, `module ${index + 1} should expand into editable objects`);
  assert.ok(objects.every((object) => object.moduleId === index + 1));
  assert.equal(
    new Set(objects.map((object) => object.moduleInstanceId)).size,
    1,
    `module ${index + 1} should have one placement instance id`,
  );
});

const expandedTypes = new Set(expandedModules.flat().map((object) => object.type));
[
  "platform",
  "gap",
  "crate",
  "tunnel",
  "wall",
  "loafGoal",
  "ritual",
  "yarn",
  "enemy",
  "pawStorm",
].forEach((type) => assert.ok(expandedTypes.has(type), `${type} should exist in the module library`));

const emptyProject = editor.createEmptyProject();
assert.equal(emptyProject.schema, "catwalk-single-route");
assert.deepEqual(
  emptyProject.objects.map((object) => object.type).sort(),
  ["checkpoint", "exit"],
);
assert.ok(
  editor.ELEMENT_LIBRARY.some((entry) => entry.type === "gameStart"),
  "the editor should expose a Game Start Flag",
);

const textDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "text");
const playerDialogueDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "playerDialogue");
const instructionText = editor.createObject(textDefinition, 980, 280);
instructionText.content = "Hold Space only when touching the wall.";
instructionText.fontSize = 22;
const playerDialogue = editor.createObject(playerDialogueDefinition, 1120, 110);
playerDialogue.content = "Mocha, please move your paw.";
playerDialogue.displaySeconds = 12;

const pawDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "pawStorm");
const pawEndDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "pawStormEnd");
const screenBlockDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "screenBlock");
const screenWalkDefinition = editor.ELEMENT_LIBRARY.find((entry) => entry.type === "screenWalk");
const pawEvent = editor.createObject(pawDefinition, 1260, 80);
pawEvent.triggerMode = "both";
pawEvent.triggerX = 1440;
pawEvent.delaySeconds = 12.5;
pawEvent.durationSeconds = 8;
pawEvent.blockedKeys = ["w", "j"];
pawEvent.heldKeys = ["d"];
pawEvent.pawDirections = ["top", "right"];
const pawEnd = editor.createObject(pawEndDefinition, 1640, 80);
const screenBlock = editor.createObject(screenBlockDefinition, 1800, 80);
screenBlock.side = "right";
screenBlock.coveragePercent = 45;
screenBlock.endMode = "position";
screenBlock.endX = 2360;
const screenWalk = editor.createObject(screenWalkDefinition, 2500, 80);
screenWalk.walkDirection = "right-to-left";
screenWalk.durationSeconds = 3.5;

const project = {
  ...emptyProject,
  name: "Editor round trip",
  objects: [
    ...emptyProject.objects,
    ...expandedModules[23],
    pawEvent,
    instructionText,
    playerDialogue,
    pawEnd,
    screenBlock,
    screenWalk,
  ],
};
const serialized = editor.serializeProject(project);
const restored = editor.parseProject(serialized);
const restoredPaw = restored.objects.find((object) => object.id === pawEvent.id);

assert.equal(restored.name, "Editor round trip");
assert.equal(restored.objects.length, project.objects.length);
assert.equal(restoredPaw.triggerMode, "both");
assert.equal(restoredPaw.triggerX, 1440);
assert.equal(restoredPaw.delaySeconds, 12.5);
assert.equal(restoredPaw.durationSeconds, 8);
assert.deepEqual(restoredPaw.blockedKeys, ["w", "j"]);
assert.deepEqual(restoredPaw.heldKeys, ["d"]);
assert.deepEqual(restoredPaw.pawDirections, ["top", "right"]);
const restoredText = restored.objects.find((object) => object.id === instructionText.id);
assert.equal(restoredText.content, "Hold Space only when touching the wall.");
assert.equal(restoredText.fontSize, 22);
const restoredDialogue = restored.objects.find((object) => object.id === playerDialogue.id);
assert.equal(restoredDialogue.content, "Mocha, please move your paw.");
assert.equal("displaySeconds" in restoredDialogue, false);
const customStart = editor.createObject(editor.ELEMENT_LIBRARY.find((entry) => entry.type === "gameStart"), 1500, 438);
customStart.lives = 5;
assert.equal(editor.normalizeObject(customStart).lives, 5);
assert.equal(editor.normalizeObject({ ...customStart, lives: 200 }).lives, 99);
const restoredPawEnd = restored.objects.find((object) => object.id === pawEnd.id);
assert.equal(restoredPawEnd.triggerX, 1640);
const restoredScreenBlock = restored.objects.find((object) => object.id === screenBlock.id);
assert.equal(restoredScreenBlock.side, "right");
assert.equal(restoredScreenBlock.coveragePercent, 45);
assert.equal(restoredScreenBlock.endMode, "position");
assert.equal(restoredScreenBlock.endX, 2360);
const restoredScreenWalk = restored.objects.find((object) => object.id === screenWalk.id);
assert.equal(restoredScreenWalk.walkDirection, "right-to-left");
assert.equal(restoredScreenWalk.durationSeconds, 3.5);
assert.ok(editor.calculateWorldWidth(restored) >= 4800);

assert.equal(editor.viewXForAnchor(2500, 1000, 1, 7600), 2000);
assert.equal(editor.viewXForAnchor(100, 1000, 1, 7600), 0);
assert.equal(editor.viewXForAnchor(7400, 1000, 1, 7600), 6600);
assert.equal(editor.viewXForAnchor(2500, 1000, 0.5, 7600), 1500);
assert.equal(editor.buildEditorReturnHref(3251.4), "./game2-editor.html?anchor=3251");
assert.equal(editor.buildEditorReturnHref(NaN), "./game2-editor.html");

const selection = editor.selectionRect({ x: 500, y: 400 }, { x: 100, y: 100 });
assert.deepEqual(selection, { left: 100, right: 500, top: 100, bottom: 400 });
assert.equal(
  editor.objectIntersectsSelection(
    { type: "platform", x: 480, y: 410, width: 100, height: 40 },
    selection,
  ),
  true,
);
assert.equal(
  editor.objectIntersectsSelection(
    { type: "platform", x: 700, y: 410, width: 100, height: 40 },
    selection,
  ),
  false,
);
assert.equal(
  editor.objectIntersectsSelection(
    { type: "pawStorm", x: 900, triggerX: 300, width: 24, height: 390 },
    selection,
  ),
  true,
);

const originalEnemy = restored.objects.find((object) => object.type === "enemy");
const duplicateEnemy = editor.duplicateObject(originalEnemy);
assert.notEqual(duplicateEnemy.id, originalEnemy.id);
assert.equal(duplicateEnemy.x, originalEnemy.x + editor.GRID_SIZE);
assert.equal(duplicateEnemy.patrolMinX, originalEnemy.patrolMinX + editor.GRID_SIZE);
assert.equal(duplicateEnemy.patrolMaxX, originalEnemy.patrolMaxX + editor.GRID_SIZE);

assert.throws(
  () => editor.parseProject('{"schema":"wrong","objects":[]}'),
  /not a Catwalk single-route project/,
);

console.log("Catwalk single-route editor model: passed");
