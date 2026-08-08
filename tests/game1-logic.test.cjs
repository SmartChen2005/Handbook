"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const sourcePath = path.join(__dirname, "..", "scripts", "game1.js");
const source = fs.readFileSync(sourcePath, "utf8");
const pageSource = fs.readFileSync(path.join(__dirname, "..", "pages", "game1.html"), "utf8");
const context = vm.createContext({
  console,
  document: {
    body: { dataset: {} },
    title: "",
    addEventListener() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
  },
  window: {
    addEventListener() {},
  },
  setTimeout,
  clearTimeout,
});

vm.runInContext(`${source}\n;globalThis.game1TestApi = {
  cableCanConnectPorts,
  getAvailableItems,
  getAvailableCablesForPort,
  getDeviceMoveLabel,
  getPortRecord,
  getPowerChainState,
  getRenderableDevices,
  portsAreCompatible,
  resetGameStateForLevel,
  setLevel(level) { currentLevel = level; },
  levels: { levelOne, levelFive, levelSix, levelSeven, levelEight },
  shopCatalog,
  economyState,
  gameState,
};`, context, { filename: sourcePath });

const api = context.game1TestApi;
const usbAToC = {
  connectorA: "USB-A",
  connectorB: "USB-C",
};
const port = (connectorType) => ({ connectorType });

assert.match(source, /You got \$\$\{rewardDollars\} more for your budget\./);
assert.doesNotMatch(source, /Earned \$/);
assert.equal(api.levels.levelSeven.rewardDollars, 15);
assert.match(pageSource, /id="ending-overlay"[^>]*role="dialog"/);
assert.match(pageSource, /Oof\.\.\. I can't believe I did it\./);
assert.match(pageSource, /id="ending-home-link" href="\.\.\/index\.html"/);
assert.match(pageSource, /id="ending-game-two-link" href="game2\.html"/);
assert.match(source, /finalLevelComplete = result\?\.id === "success" && currentLevelIndex === levels\.length - 1/);

assert.deepEqual(
  Array.from(api.shopCatalog, (item) => item.itemId),
  [
    "cable-usbc-2m",
    "cable-usb-a-to-usbc-1m",
    "cable-audio-50cm",
    "cable-hdmi-2m",
    "usb-c-hub-item",
    "power-strip-item",
    "adapter-30w-item",
  ],
);

assert.equal(api.getDeviceMoveLabel({ type: "usb-hub", name: "USB-C Hub 2" }), "USB-C Hub 2");
assert.equal(api.getDeviceMoveLabel({ type: "headphones", name: "USB-C Headphones" }), "Headphones");
assert.equal(api.getDeviceMoveLabel({ type: "camera", name: "Compact Camera", shortName: "Camera 2" }), "Camera 2");

assert.equal(api.cableCanConnectPorts(usbAToC, port("USB-A"), port("USB-C")), true);
assert.equal(api.cableCanConnectPorts(usbAToC, port("USB-C"), port("USB-A")), true);
assert.equal(api.cableCanConnectPorts(usbAToC, port("USB-C"), port("USB-C")), false);
assert.equal(api.cableCanConnectPorts(usbAToC, port("USB-A"), port("USB-A")), false);

api.economyState.purchases.set("cable-usb-a-to-usbc-1m", 3);
const repeatedCable = api.getAvailableItems(api.levels.levelFive)
  .find((item) => item.id === "cable-usb-a-to-usbc-1m");
assert.equal(repeatedCable.quantity, 3);
api.gameState.connections = [
  { cableItemId: "cable-usb-a-to-usbc-1m" },
  { cableItemId: "cable-usb-a-to-usbc-1m" },
];
assert.equal(
  api.getAvailableCablesForPort({ connectorType: "USB-C" })
    .some((item) => item.id === "cable-usb-a-to-usbc-1m"),
  true,
);
api.gameState.connections.push({ cableItemId: "cable-usb-a-to-usbc-1m" });
assert.equal(
  api.getAvailableCablesForPort({ connectorType: "USB-C" })
    .some((item) => item.id === "cable-usb-a-to-usbc-1m"),
  false,
);
api.gameState.connections = [];

api.economyState.purchases.set("usb-c-hub-item", 1);
api.setLevel(api.levels.levelFive);
const hubOutput = api.getPortRecord("hub-usbc-power-out");
const macbookInput = api.getPortRecord("macbook-usbc-1");
const cameraInput = api.getPortRecord("camera-usbc");
assert.equal(hubOutput.direction, "output");
assert.deepEqual(Array.from(hubOutput.capabilities), ["power"]);
assert.equal(api.portsAreCompatible(hubOutput, macbookInput), false);
assert.equal(api.portsAreCompatible(hubOutput, cameraInput), true);

api.economyState.purchases.set("usb-c-hub-item", 2);
const secondHubUpstream = api.getPortRecord("hub-2-usbc-upstream");
const secondHubCable = api.getAvailableItems(api.levels.levelFive)
  .find((item) => item.id === "hub-2-fixed-usbc-cable");
assert.equal(secondHubCable.lengthMeters, 0.3);
assert.equal(api.portsAreCompatible(hubOutput, secondHubUpstream), true);

api.gameState.connections = [
  { fromPortId: "adapter-60w-usbc", toPortId: "macbook-usbc-1", cableItemId: "cable-usbc-2m" },
  { fromPortId: "hub-usbc-upstream", toPortId: "macbook-usbc-2", cableItemId: "hub-fixed-usbc-cable" },
  { fromPortId: "hub-usbc-power-out", toPortId: "hub-2-usbc-upstream", cableItemId: "hub-2-fixed-usbc-cable" },
  { fromPortId: "hub-2-usbc-power-out", toPortId: "camera-usbc", cableItemId: "cable-usbc-2m" },
];
api.gameState.fixedConnections = [
  { portAId: "adapter-60w-ac", portBId: "outlet-left" },
];
const chainedHubState = api.getPowerChainState();
assert.deepEqual(
  Array.from(chainedHubState.activeHubDeviceIds).sort(),
  ["usb-c-hub", "usb-c-hub-2"],
);
assert.equal(chainedHubState.isCameraConnected, true);

api.economyState.purchases.set("usb-c-hub-item", 1);
api.gameState.connections = [];
api.gameState.fixedConnections = [];

const powerBankUsbC = api.getPortRecord("power-bank-usbc");
assert.equal(powerBankUsbC.direction, "bidirectional");
api.gameState.connections = [
  { fromPortId: "power-bank-usbc", toPortId: "camera-usbc", cableItemId: "cable-usbc-2m" },
];
let powerBankState = api.getPowerChainState();
assert.equal(powerBankState.isPowerBankCharging, false);
assert.equal(powerBankState.isPowerBankSupplying, true);
assert.equal(powerBankState.isCameraConnected, true);

api.setLevel(api.levels.levelSix);
api.gameState.connections = [
  { fromPortId: "hub-usbc-upstream", toPortId: "macbook-usbc-1", cableItemId: "hub-fixed-usbc-cable" },
  { fromPortId: "adapter-60w-usbc", toPortId: "macbook-usbc-2", cableItemId: "cable-usbc-2m" },
  { fromPortId: "hub-usbc-power-out", toPortId: "headphones-usbc", cableItemId: "cable-usbc-2m" },
];
api.gameState.fixedConnections = [
  { portAId: "adapter-60w-ac", portBId: "outlet-left" },
];
assert.equal(api.getPowerChainState().isHeadphonesConnected, true);

api.setLevel(api.levels.levelSeven);
api.gameState.connections = [
  { fromPortId: "monitor-usbc", toPortId: "macbook-usbc-1", cableItemId: "cable-usbc-2m" },
  { fromPortId: "hub-usbc-upstream", toPortId: "macbook-usbc-2", cableItemId: "hub-fixed-usbc-cable" },
  { fromPortId: "hub-usbc-power-out", toPortId: "power-bank-usbc", cableItemId: "cable-usbc-2m" },
  { fromPortId: "power-bank-usb-a-1", toPortId: "headphones-usbc", cableItemId: "cable-usb-a-to-usbc-1m" },
];
api.gameState.fixedConnections = [
  { portAId: "monitor-ac", portBId: "outlet-left" },
];
powerBankState = api.getPowerChainState();
assert.equal(powerBankState.isPowerBankCharging, true);
assert.equal(powerBankState.hasPowerBankCharge, true);
assert.equal(powerBankState.isPowerBankSupplying, true);
assert.equal(powerBankState.isHeadphonesConnected, true);

api.gameState.connections = [
  { fromPortId: "power-bank-usbc", toPortId: "macbook-usbc-1", cableItemId: "cable-usbc-2m" },
];
api.gameState.fixedConnections = [];
powerBankState = api.getPowerChainState();
assert.equal(powerBankState.isPowerBankCharging, false);
assert.equal(powerBankState.hasMacbookPower, false);

api.economyState.purchases.set("adapter-30w-item", 2);
const compactAdapters = api.getRenderableDevices(api.levels.levelSeven)
  .filter((device) => device.compact);
assert.equal(compactAdapters.length, 2);
assert.notEqual(compactAdapters[0].id, compactAdapters[1].id);
assert.ok(compactAdapters[0].size.width < 88);

api.gameState.connections = [
  { fromPortId: "adapter-30w-usbc", toPortId: "macbook-usbc-1", cableItemId: "cable-usbc-2m" },
];
api.gameState.fixedConnections = [
  { portAId: "adapter-30w-ac", portBId: "outlet-left" },
];
assert.equal(api.getPowerChainState().hasMacbookPower, true);

api.economyState.purchases.set("adapter-30w-item", 1);
api.setLevel(api.levels.levelEight);
const addedCameras = api.levels.levelEight.devices.filter((device) => (
  ["camera-two", "camera-three"].includes(device.id)
));
assert.deepEqual(Array.from(addedCameras, (device) => device.visualVariant), ["compact", "action"]);
assert.deepEqual(
  Array.from(addedCameras, (device) => device.ports[0].connectorType),
  ["USB-C", "USB-C"],
);
api.gameState.connections = [
  { fromPortId: "adapter-30w-usbc", toPortId: "macbook-usbc-1", cableItemId: "cable-usbc-2m" },
  { fromPortId: "hub-usbc-upstream", toPortId: "macbook-usbc-2", cableItemId: "hub-fixed-usbc-cable" },
  { fromPortId: "monitor-usbc", toPortId: "camera-usbc", cableItemId: "cable-usbc-2m" },
  { fromPortId: "hub-usbc-power-out", toPortId: "camera-two-usbc", cableItemId: "cable-usbc-2m" },
  { fromPortId: "hub-usb-a-1", toPortId: "camera-three-usbc", cableItemId: "cable-usb-a-to-usbc-1m" },
];
api.gameState.fixedConnections = [
  { portAId: "adapter-30w-ac", portBId: "outlet-left" },
  { portAId: "monitor-ac", portBId: "outlet-right" },
];
let cameraState = api.getPowerChainState();
assert.deepEqual(
  Array.from(cameraState.chargingCameraPortIds).sort(),
  ["camera-three-usbc", "camera-two-usbc", "camera-usbc"],
);
assert.equal(cameraState.hasCameraCharge, true);
api.gameState.connections.pop();
cameraState = api.getPowerChainState();
assert.equal(cameraState.hasCameraCharge, false);

api.gameState.brokenPowerSocketIds = new Set(["power-strip-outlet-2"]);
api.resetGameStateForLevel(api.levels.levelEight, true);
assert.equal(api.gameState.brokenPowerSocketIds.has("power-strip-outlet-2"), true);

console.log("Game 1 inventory, power, shop, and camera logic: passed");
