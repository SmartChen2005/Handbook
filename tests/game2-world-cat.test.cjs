const assert = require("node:assert/strict");

require("../scripts/game2-world-cat.js");

const { WorldCatController, AMBIENT_STATES, AMBIENT_ACTIONS, AMBIENT_DWELL } = globalThis.CATWALK_WORLD_CAT;

function fakeElement(rect = {}) {
  const classes = new Set();
  return {
    hidden: true,
    dataset: {},
    style: {
      values: {},
      setProperty(name, value) {
        this.values[name] = value;
      },
    },
    classList: {
      add(name) { classes.add(name); },
      remove(name) { classes.delete(name); },
      contains(name) { return classes.has(name); },
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, ...rect };
    },
    offsetWidth: rect.width || 0,
  };
}

const actor = fakeElement();
const paws = fakeElement();
const controller = new WorldCatController({
  actor,
  paws,
  desk: fakeElement({ left: 0, top: 0, right: 1200, bottom: 760, width: 1200, height: 760 }),
  monitor: fakeElement({ left: 110, top: 20, right: 1090, bottom: 600, width: 980, height: 580 }),
  screen: fakeElement({ left: 125, top: 35, right: 1075, bottom: 570, width: 950, height: 535 }),
  random: () => 0,
});

controller.start();
assert.equal(actor.hidden, false);
assert.equal(actor.dataset.state, "sleep");
assert.deepEqual(AMBIENT_STATES, ["sleep", "sit", "groom", "stretch"]);
assert.deepEqual(AMBIENT_ACTIONS.groom, { duration: 3600, anchor: "sit" });
assert.deepEqual(AMBIENT_ACTIONS.stretch, { duration: 2600, anchor: "sleep" });
assert.deepEqual(AMBIENT_DWELL.sleep, { minimum: 12000, variance: 9000 });
assert.deepEqual(AMBIENT_DWELL.sit, { minimum: 6000, variance: 5000 });
assert.ok(actor.style.values["--cat-home-x"], "the ambient cat should be positioned beside the monitor");
assert.equal(actor.style.values["--cat-height"], "440px", "every pose should share the same larger clamped body height");
assert.equal(actor.style.values["--cat-ambient-width"], `${440 * (606 / 546)}px`);

controller.setPaws(true);
assert.equal(controller.state, "approach", "a paw event should immediately target the approach state");
assert.equal(actor.dataset.state, "sleep", "the outgoing pose should remain visible during anticipation");
assert.equal(actor.dataset.nextState, "approach", "the next pose should be queued for the low-opacity swap point");
assert.equal(actor.dataset.posePhase, "depart", "pose changes should begin with a short anticipation phase");
assert.equal(actor.classList.contains("is-pose-transitioning"), true, "pose changes should trigger the transition layer");
assert.equal(actor.dataset.intent, "paws");
assert.equal(paws.classList.contains("is-deployed"), false, "paws should not appear before the approach movement");

controller.setPaws(false);
assert.equal(controller.state, "returning", "ending paw interference should send Mocha back to her resting place");

controller.setBlock({ side: "left", coveragePercent: 45 });
assert.equal(controller.state, "approach", "screen blocking should also begin as movement");
assert.equal(actor.dataset.side, "left");
assert.equal(actor.dataset.intent, "block");
assert.ok(actor.style.values["--cat-block-x"], "authored coverage should produce a physical block position");

controller.destroy();
console.log("Catwalk world cat activity controller: passed");
