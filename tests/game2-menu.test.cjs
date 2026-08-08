const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const menuHtml = fs.readFileSync(path.join(__dirname, "../pages/game2.html"), "utf8");
const menuSource = fs.readFileSync(path.join(__dirname, "../scripts/game2-menu.js"), "utf8");
const menuCss = fs.readFileSync(path.join(__dirname, "../styles/game2-menu.css"), "utf8");
const galleryHtml = fs.readFileSync(path.join(__dirname, "../pages/game2-gallery.html"), "utf8");
const editorHtml = fs.readFileSync(path.join(__dirname, "../pages/game2-editor.html"), "utf8");
const playtestHtml = fs.readFileSync(path.join(__dirname, "../pages/game2-playtest.html"), "utf8");
const timelineHtml = fs.readFileSync(path.join(__dirname, "../pages/game2-timeline.html"), "utf8");

assert.match(menuHtml, /CATWALK \/ MAIN MENU/, "Catwalk should open on the game main menu");
assert.equal((menuHtml.match(/data-menu-item/g) || []).length, 4, "the monitor should contain exactly four main actions");
assert.match(menuHtml, /game2-playtest\.html\?source=campaign/, "Start Game should open the durable campaign route");
assert.match(menuHtml, /id="load-level"/, "the menu should expose JSON route loading");
assert.match(menuHtml, /game2-editor\.html/, "the menu should link to the editor");
assert.match(menuHtml, /<strong>Route Studio<\/strong>/, "the menu should use the same player-facing authoring-tool name");
assert.match(menuHtml, /game2-timeline\.html/, "the menu should link to the development timeline");
assert.match(menuHtml, /game2-world-cat\.js\?v=8/, "the menu should load the enlarged persistent Mocha controller shared with gameplay");
assert.ok(
  menuHtml.indexOf("game2-level-data.js?v=2") < menuHtml.indexOf("game2-editor-model.js?v=11"),
  "the menu should load level data before the editor model that parses uploaded routes",
);
assert.match(menuHtml, /id="prototype-keyboard"[\s\S]*?id="world-cat-actor"/, "the full keyboard and persistent Mocha should share the menu desk world");
assert.match(menuHtml, /game2-menu\.css\?v=11/, "the aligned-arrow pixel RPG menu should bypass the stale stylesheet");
assert.match(menuHtml, /game2-menu\.js\?v=4/, "the single-selection interactive menu should bypass stale caches");
assert.doesNotMatch(menuHtml, /[\u3400-\u9fff]/, "the Catwalk main menu should use English-only interface copy");
assert.doesNotMatch(menuHtml, />Dev Gallery</, "the public Catwalk menu should not expose the development gallery in its top navigation");
assert.doesNotMatch(menuHtml, /A small cat\. A long way home\./, "the rejected menu subtitle should be removed");
assert.match(menuSource, /catwalk-loaded-route-v1/, "uploaded routes should use a dedicated storage slot");
assert.doesNotMatch(menuSource, /catwalk-single-route-editor-v1/, "loading a route must not overwrite editor autosave");
assert.match(menuSource, /editorModel\.parseProject/, "uploaded JSON should pass through the editor schema parser");
assert.match(menuSource, /event\.key === "Enter"[\s\S]*?menuItems\[0\]\.click\(\)/, "Enter should start the highlighted default action even before mouse focus");
assert.match(menuSource, /function selectMenuItem[\s\S]*?classList\.toggle\("is-selected"/, "menu navigation should maintain one explicit selected item");
assert.match(menuSource, /pointerenter[\s\S]*?selectMenuItem\(index\)/, "mouse hover should move the same selection instead of creating a second highlight");
assert.match(menuSource, /new worldCatApi\.WorldCatController/, "the menu should reuse the gameplay Mocha state machine");
assert.match(menuSource, /worldCat\.setPaws\(true\)/, "menu Mocha should approach and interact with precise keyboard targets");
assert.match(menuSource, /world-paw-image[\s\S]*?mocha-pixel-paw\.png/, "menu paw interaction should reuse the gameplay paw art");
assert.match(menuCss, /max-height: 900px[\s\S]*?\.menu-desk \.keyboard[\s\S]*?scale\(0\.86\)/, "laptop-height menus should keep the keyboard inside the visible composition");
assert.match(menuCss, /width: min\(680px, calc\(100vw - 48px\), calc\(177\.778dvh - 657\.779px\)\)/, "responsive monitor sizing should use browser-valid length arithmetic");
assert.match(menuCss, /max-height: 900px[\s\S]*?\.menu-desk \.game-main-content[\s\S]*?padding: 14px 46px 12px/, "the monitor menu should compact with the hardware instead of clipping inside a shorter screen");
assert.match(menuCss, /\.game-main-screen[\s\S]*?background: #020202/, "the menu screen should use a true near-black arcade backdrop");
assert.match(menuCss, /\.game-main-content \{[\s\S]*?width: calc\(100% - 14px\)[\s\S]*?min-height: calc\(100% - 14px\)/, "the RPG frame should fill the monitor screen instead of reading as an inset window");
assert.match(menuCss, /\.game-main-content \{[\s\S]*?background: transparent/, "the full-screen menu frame should share the monitor backdrop");
assert.match(menuCss, /\.game-main-actions[\s\S]*?grid-template-columns: 1fr/, "all four menu actions should form one vertical stack");
assert.match(menuCss, /\.game-main-actions \{[\s\S]*?width: max-content[\s\S]*?max-width: 100%[\s\S]*?align-self: center/, "the option group should derive its width from its content and remain centered");
assert.match(menuCss, /\.game-menu-action \{[\s\S]*?grid-template-columns: 42px 1fr 26px/, "every option arrow should occupy the same final column at the row edge");
assert.match(menuCss, /\.menu-action-copy \{[\s\S]*?flex-direction: column[\s\S]*?align-items: flex-start/, "each option description should sit below its large label");
assert.doesNotMatch(menuHtml, /Choose your path/i, "the title should no longer include the Choose your path divider row");
assert.match(menuCss, /\.game-menu-action[\s\S]*?border-radius: 0/, "menu choices should use hard pixel-RPG edges");
assert.doesNotMatch(menuCss, /\.game-menu-action\.is-primary/, "the default action must not keep a second permanent highlight");
assert.doesNotMatch(menuCss, /route-street|editor/i, "the menu art direction should not inherit the editor or route backdrop");
assert.match(galleryHtml, /29-Level Gallery/, "the previous level gallery should remain available as a development page");
assert.match(galleryHtml, /href="\.\/game2\.html">Main Menu/, "the development gallery should return to the new main menu");
assert.match(menuHtml, /href="\.\.\/index\.html">Home/, "only the Catwalk main menu should expose the concise Home exit");
assert.doesNotMatch(menuHtml, />Game Collection</, "the menu should no longer label its collection exit as Game Collection");
assert.doesNotMatch(`${editorHtml}\n${playtestHtml}\n${galleryHtml}\n${timelineHtml}`, /href="\.\.\/index\.html"/, "Catwalk subpages should return through the main menu instead of bypassing it");

console.log("Catwalk main menu tests passed.");
