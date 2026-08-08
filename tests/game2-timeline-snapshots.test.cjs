const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const snapshotRoot = path.join(root, "snapshots", "game2");
const milestones = [
  ["m02-keyboard-takeover", "20bc407", "pages/game2.html"],
  ["m03-paw-storm", "d3352d8", "pages/game2.html"],
  ["m04-cat-skills", "d80d086", "pages/game2.html"],
  ["m05-level-gallery", "f11bf4c", "pages/game2.html"],
  ["m09-single-route-editor", "ee96983", "pages/game2-playtest.html"],
  ["m10-pixel-street", "54194d7", "pages/game2-playtest.html"],
  ["m11-desktop-hardware", "ad3c56a", "pages/game2-playtest.html"],
  ["m12-persistent-mocha", "68d6f95", "pages/game2-playtest.html"],
  ["m13-main-menu", "9c8eab8", "pages/game2.html"],
];

test("all distinct playable eras have an immutable launch snapshot", () => {
  assert.ok(fs.existsSync(path.join(snapshotRoot, "shared", "phaser.min.js")));

  for (const [id, commit, launch] of milestones) {
    const directory = path.join(snapshotRoot, id);
    const metadata = JSON.parse(fs.readFileSync(path.join(directory, "snapshot.json"), "utf8"));
    assert.equal(metadata.milestone, id);
    assert.equal(metadata.commit, commit);
    assert.equal(metadata.launch, launch);
    assert.ok(fs.existsSync(path.join(directory, launch)), `${id} launch page is missing`);
  }
});

test("timeline exposes one lazy playable panel per distinct era", () => {
  const html = fs.readFileSync(path.join(root, "pages", "game2-timeline.html"), "utf8");
  assert.equal((html.match(/data-snapshot/g) || []).length, milestones.length);
  assert.equal((html.match(/<iframe[^>]+data-src=/g) || []).length, milestones.length);
  assert.doesNotMatch(html, /<iframe[^>]+\ssrc=/);

  for (const [id] of milestones) {
    assert.match(html, new RegExp(`snapshots/game2/${id}/`));
  }
});

test("timeline omits the empty foundation and duplicate Prototype 04 snapshots", () => {
  const html = fs.readFileSync(path.join(root, "pages", "game2-timeline.html"), "utf8");
  assert.doesNotMatch(html, /m01-foundation/);
  assert.doesNotMatch(html, /m06-revised-controls|m07-yarn-and-mice|m08-alley-threats/);
  assert.equal((html.match(/Play Prototype 04/g) || []).length, 1);
});

test("timeline closes with a concise collaboration summary", () => {
  const timelineHtml = fs.readFileSync(path.join(root, "pages", "game2-timeline.html"), "utf8");
  assert.match(timelineHtml, /Milestone 13 · Final/, "the latest milestone should be marked as the final recorded build");
  assert.match(timelineHtml, /id="closing-note"[\s\S]*?Who built Catwalk—and how/, "the timeline should end with a concrete collaboration summary");
  assert.match(timelineHtml, /creative director[\s\S]*?prototyping engineer/, "the closing note should name the player-designer and Codex roles");
  assert.match(timelineHtml, /VegShark was the creative director/, "the closing note should identify the player-designer by name");
  assert.doesNotMatch(timelineHtml, />You were the creative director|At first you set the premise/, "the retrospective should not address VegShark as an anonymous second-person reader");
  assert.match(timelineHtml, /Phaser 3[\s\S]*?Canvas 2D[\s\S]*?JSON and localStorage/, "the closing note should identify the main technology stack");
  assert.match(timelineHtml, /Decisions that redirected the game[\s\S]*?persistent autonomous character/, "the closing note should record the decisions that changed Catwalk's direction");
  assert.doesNotMatch(timelineHtml, /CURRENT READING/, "the closed timeline should no longer describe itself as current work");
  assert.doesNotMatch(timelineHtml, /is-current/, "the final milestone should no longer carry an in-progress class");
});

test("route snapshots use isolated, reproducible storage", () => {
  for (const id of ["m09-single-route-editor", "m10-pixel-street", "m11-desktop-hardware", "m12-persistent-mocha", "m13-main-menu"]) {
    const directory = path.join(snapshotRoot, id);
    const expectedKey = `catwalk-timeline-snapshot-${id}`;
    const seed = fs.readFileSync(path.join(directory, "scripts", "snapshot-route.js"), "utf8");
    const playtest = fs.readFileSync(path.join(directory, "scripts", "game2-playtest.js"), "utf8");
    const editor = fs.readFileSync(path.join(directory, "scripts", "game2-editor.js"), "utf8");
    const page = fs.readFileSync(path.join(directory, "pages", "game2-playtest.html"), "utf8");

    assert.match(seed, new RegExp(expectedKey));
    assert.match(playtest, new RegExp(expectedKey));
    assert.match(editor, new RegExp(expectedKey));
    assert.doesNotMatch(`${seed}\n${playtest}\n${editor}`, /catwalk-single-route-editor-v1/);
    assert.ok(page.indexOf("snapshot-route.js") < page.indexOf("game2-playtest.js"));
  }
});

test("every local launch-page resource resolves", () => {
  for (const [id, , launch] of milestones) {
    const pagePath = path.join(snapshotRoot, id, launch);
    const html = fs.readFileSync(pagePath, "utf8");
    const references = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]);

    for (const reference of references) {
      if (/^(?:data:|https?:|#)/.test(reference)) continue;
      const cleanReference = reference.split(/[?#]/)[0];
      const resolved = path.resolve(path.dirname(pagePath), cleanReference);
      assert.ok(fs.existsSync(resolved), `${id} is missing ${reference}`);
    }
  }
});
