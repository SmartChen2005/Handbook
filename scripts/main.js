const stage = {
  name: "home-complete-prototype",
  description: "Home page prototype with non-looping Cover Flow, wheel input, confirmation animation, and placeholder navigation."
};

const navigationEntries = [
  {
    eyebrow: "Game 01",
    title: "No Signal",
    path: "pages/game1.html",
    theme: "rose"
  },
  {
    eyebrow: "Game 02",
    title: "Catwalk",
    path: "pages/game2.html",
    theme: "blue"
  },
  {
    eyebrow: "Timeline",
    title: "Catwalk Timeline",
    path: "pages/game2-timeline.html",
    theme: "mint"
  },
  {
    eyebrow: "Game 03",
    title: "Game Three",
    path: "pages/game3.html",
    theme: "amber"
  },
  {
    eyebrow: "Docs",
    title: "Design Notes",
    path: "pages/vibe-coding.html",
    theme: "graphite"
  }
];

const ghostCoverCount = 5;
const coverItems = [
  ...Array.from({ length: ghostCoverCount }, (_, index) => ({
    id: `left-empty-${ghostCoverCount - index}`,
    isGhost: true,
    side: "left",
    trackIndex: index
  })),
  ...navigationEntries.map((entry, index) => ({
    ...entry,
    id: `entry-${index}`,
    isGhost: false,
    realIndex: index,
    trackIndex: index + ghostCoverCount
  })),
  ...Array.from({ length: ghostCoverCount }, (_, index) => ({
    id: `right-empty-${index + 1}`,
    isGhost: true,
    side: "right",
    trackIndex: index + ghostCoverCount + navigationEntries.length
  }))
];

const coverFlow = document.querySelector("[data-cover-flow]");
const screenCaption = document.querySelector("[data-screen-caption]");
const clickWheel = document.querySelector("[data-click-wheel]");
const previousButton = document.querySelector('[data-action="previous"]');
const nextButton = document.querySelector('[data-action="next"]');
const confirmButton = document.querySelector('[data-action="confirm"]');
const inputStatus = document.querySelector("[data-input-status]");

const rotationThreshold = 42 * (Math.PI / 180);
const rotationCooldownMs = 140;
const duplicateMouseWindowMs = 12;
const trackingWarmupMs = 220;

let selectedIndex = 1;
let wheelPulseTimeout = 0;
let wheelDirectionTimeout = 0;
let pointerBound = true;
let lastPointerAngle = null;
let accumulatedAngle = 0;
let lastRotationAt = 0;
let lastPointerEventAt = 0;
let trackingReadyAt = window.performance.now() + trackingWarmupMs;
let coverElements = [];
let isConfirming = false;

document.documentElement.dataset.prototypeStage = stage.name;

function getCoverPosition(item) {
  const selectedTrackIndex = selectedIndex + ghostCoverCount;
  const offset = item.trackIndex - selectedTrackIndex;

  if (offset === 0) {
    return "active";
  }

  if (offset === 1) {
    return "right-1";
  }

  if (offset === -1) {
    return "left-1";
  }

  if (offset === 2) {
    return "right-2";
  }

  if (offset === -2) {
    return "left-2";
  }

  if (offset === 3) {
    return "right-3";
  }

  if (offset === -3) {
    return "left-3";
  }

  if (offset === 4) {
    return "right-4";
  }

  if (offset === -4) {
    return "left-4";
  }

  if (offset === 5) {
    return "right-5";
  }

  if (offset === -5) {
    return "left-5";
  }

  return "hidden";
}

function createCoverElement(item) {
  const cover = item.isGhost ? document.createElement("div") : document.createElement("a");

  cover.dataset.id = item.id;

  if (item.isGhost) {
    cover.dataset.empty = "true";
    cover.dataset.theme = "empty";
    cover.dataset.side = item.side;
    cover.setAttribute("aria-hidden", "true");
    return cover;
  }

  const eyebrow = document.createElement("span");
  const title = document.createElement("strong");

  cover.href = item.path;
  cover.dataset.theme = item.theme;
  cover.dataset.index = String(item.realIndex);
  cover.setAttribute("aria-label", `${item.title} placeholder`);

  eyebrow.className = "cover__eyebrow";
  eyebrow.textContent = item.eyebrow;
  title.textContent = item.title;
  cover.append(eyebrow, title);

  return cover;
}

function initializeCoverFlow() {
  coverElements = coverItems.map(createCoverElement);
  coverFlow.replaceChildren(...coverElements);
  renderCoverFlow();
}

function renderCoverFlow() {
  coverElements.forEach((cover, index) => {
    const item = coverItems[index];
    const position = getCoverPosition(item);
    const emptyClass = item.isGhost ? " cover--empty" : "";

    cover.className = `cover cover--${position}${emptyClass}`;

    if (!item.isGhost) {
      cover.setAttribute("aria-current", item.realIndex === selectedIndex ? "true" : "false");
      cover.tabIndex = item.realIndex === selectedIndex ? 0 : -1;
    }
  });

  screenCaption.textContent = navigationEntries[selectedIndex].title;
  previousButton.disabled = selectedIndex === 0;
  nextButton.disabled = selectedIndex === navigationEntries.length - 1;
}

function clampIndex(index) {
  return Math.min(Math.max(index, 0), navigationEntries.length - 1);
}

function selectEntry(index) {
  if (isConfirming) {
    return false;
  }

  const nextIndex = clampIndex(index);

  if (nextIndex === selectedIndex) {
    return false;
  }

  selectedIndex = nextIndex;
  renderCoverFlow();
  pulseWheel();
  return true;
}

function selectPrevious(direction = "counter") {
  if (selectEntry(selectedIndex - 1)) {
    pulseWheelDirection(direction);
  }
}

function selectNext(direction = "clockwise") {
  if (selectEntry(selectedIndex + 1)) {
    pulseWheelDirection(direction);
  }
}

function pulseWheel() {
  window.clearTimeout(wheelPulseTimeout);
  clickWheel.classList.add("is-stepping");
  wheelPulseTimeout = window.setTimeout(() => {
    clickWheel.classList.remove("is-stepping");
  }, 160);
}

function pulseWheelDirection(direction) {
  window.clearTimeout(wheelDirectionTimeout);
  clickWheel.classList.toggle("is-turning-clockwise", direction === "clockwise");
  clickWheel.classList.toggle("is-turning-counter", direction === "counter");
  wheelDirectionTimeout = window.setTimeout(() => {
    clickWheel.classList.remove("is-turning-clockwise", "is-turning-counter");
  }, 170);
}

function getWheelCenter() {
  const rect = clickWheel.getBoundingClientRect();

  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  };
}

function normalizeAngleDelta(delta) {
  if (delta > Math.PI) {
    return delta - Math.PI * 2;
  }

  if (delta < -Math.PI) {
    return delta + Math.PI * 2;
  }

  return delta;
}

function resetWheelTracking() {
  lastPointerAngle = null;
  accumulatedAngle = 0;
  trackingReadyAt = window.performance.now() + trackingWarmupMs;
}

function updatePointerMode() {
  document.body.classList.toggle("is-pointer-bound", pointerBound);
  document.body.classList.toggle("is-pointer-released", !pointerBound);
  clickWheel.classList.toggle("is-bound", pointerBound);
  inputStatus.textContent = pointerBound
    ? "Wheel bound · Click to enter · Esc releases cursor"
    : "Cursor released · Press Esc to bind wheel";
  resetWheelTracking();
}

function togglePointerMode() {
  pointerBound = !pointerBound;
  updatePointerMode();
}

function handlePointerRotation(event) {
  if (!pointerBound) {
    return;
  }

  const now = window.performance.now();
  const center = getWheelCenter();
  const angle = Math.atan2(event.clientY - center.y, event.clientX - center.x);

  if (now < trackingReadyAt) {
    lastPointerAngle = angle;
    return;
  }

  if (lastPointerAngle === null) {
    lastPointerAngle = angle;
    return;
  }

  const delta = normalizeAngleDelta(angle - lastPointerAngle);
  lastPointerAngle = angle;

  if (Math.abs(delta) > Math.PI / 2) {
    accumulatedAngle = 0;
    return;
  }

  accumulatedAngle += delta;

  if (now - lastRotationAt < rotationCooldownMs || Math.abs(accumulatedAngle) < rotationThreshold) {
    return;
  }

  if (accumulatedAngle > 0) {
    selectNext("clockwise");
  } else {
    selectPrevious("counter");
  }

  lastRotationAt = now;
  accumulatedAngle = 0;
}

function handlePointerMove(event) {
  lastPointerEventAt = window.performance.now();
  handlePointerRotation(event);
}

function handleMouseMove(event) {
  if (window.performance.now() - lastPointerEventAt < duplicateMouseWindowMs) {
    return;
  }

  handlePointerRotation(event);
}

function getSelectedEntry() {
  return navigationEntries[selectedIndex];
}

function confirmSelection() {
  if (isConfirming) {
    return;
  }

  const selectedEntry = getSelectedEntry();
  isConfirming = true;
  document.body.classList.add("is-confirming");
  screenCaption.textContent = `Entering ${selectedEntry.title}`;

  window.setTimeout(() => {
    window.location.href = selectedEntry.path;
  }, 210);
}

function handleGlobalClick(event) {
  if (!pointerBound || event.button !== 0 || isConfirming) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  confirmSelection();
}

coverFlow.addEventListener("click", (event) => {
  const cover = event.target.closest(".cover");

  if (!cover) {
    return;
  }

  if (pointerBound) {
    return;
  }

  if (cover.dataset.empty === "true") {
    return;
  }

  event.preventDefault();
  selectEntry(Number(cover.dataset.index));
});

previousButton.addEventListener("click", () => selectPrevious());
nextButton.addEventListener("click", () => selectNext());
confirmButton.addEventListener("click", confirmSelection);
document.addEventListener("click", handleGlobalClick, true);
document.addEventListener("pointermove", handlePointerMove);
document.addEventListener("mousemove", handleMouseMove);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    togglePointerMode();
  }

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    selectPrevious();
  }

  if (event.key === "ArrowRight") {
    event.preventDefault();
    selectNext();
  }

  if (event.key === "Enter") {
    event.preventDefault();
    confirmSelection();
  }
});

initializeCoverFlow();
updatePointerMode();

window.ipodPrototype = {
  getState() {
    return {
      pointerBound,
      isConfirming,
      selectedIndex,
      selectedTitle: navigationEntries[selectedIndex].title,
      accumulatedAngle
    };
  }
};
