import { createBoardScene, assemblyStages } from "./montaj-sahnesi.js";
import { bldcBoard } from "./kart-gorseli.js";
import { createSlaveEcoScene } from "./slave-eco-gorseli.js";
import { createPyroScene } from "./pyro-gorseli.js";

const boardScenes = {
  bldc: canvas => createBoardScene(canvas, bldcBoard),
  "slave-eco": createSlaveEcoScene,
  pyro: createPyroScene,
};
const playbackDuration = 4000;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

const clamp = (value) => Math.min(1, Math.max(0, value));

function enableNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#site-nav");
  if (!toggle || !nav) return;

  const desktop = window.matchMedia("(min-width: 800px)");
  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  }
  function closeOutside(event) {
    if (nav.classList.contains("is-open") && !toggle.contains(event.target) && !nav.contains(event.target)) {
      setOpen(false);
    }
  }

  setOpen(false);
  toggle.hidden = false;
  toggle.addEventListener("click", event => {
    const open = !desktop.matches && !nav.classList.contains("is-open");
    setOpen(open);
    if (open && event.detail === 0) nav.querySelector("a")?.focus();
  });
  nav.addEventListener("click", event => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("click", closeOutside);
  document.addEventListener("focusin", closeOutside);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.addEventListener("resize", () => setOpen(false));
}

function enableHeroMotion(hero) {
  let frame = 0;
  let pointer;

  function render() {
    frame = 0;
    const bounds = hero.getBoundingClientRect();
    const localX = pointer.x - bounds.left;
    const localY = pointer.y - bounds.top;
    const directionX = clamp(localX / bounds.width) * 2 - 1;
    const directionY = clamp(localY / bounds.height) * 2 - 1;
    hero.style.setProperty("--pointer-x", localX + "px");
    hero.style.setProperty("--pointer-y", localY + "px");
    hero.style.setProperty("--pointer-light", "1");
    hero.style.setProperty("--rotation-x", directionY * -5 + "deg");
    hero.style.setProperty("--rotation-y", directionX * 7 + "deg");
    hero.style.setProperty("--photo-x", directionX * -6 + "px");
    hero.style.setProperty("--photo-y", directionY * -4 + "px");
    hero.style.setProperty("--photo-scale", "1.045");
    hero.style.setProperty("--reflection-x", directionX * 75 + "%");
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const property of ["--pointer-light", "--rotation-x", "--rotation-y",
      "--photo-x", "--photo-y", "--photo-scale", "--reflection-x"]) {
      hero.style.removeProperty(property);
    }
  }

  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || reducedMotion.matches || !finePointer.matches) return;
    pointer = { x: event.clientX, y: event.clientY };
    if (!frame) frame = requestAnimationFrame(render);
  }, { passive: true });
  hero.addEventListener("pointerleave", reset);
  hero.addEventListener("pointercancel", reset);
  reducedMotion.addEventListener("change", reset);
  finePointer.addEventListener("change", reset);
}

async function enableAssembly(section) {
  const track = section.querySelector(".assembly-track");
  const panel = section.querySelector(".assembly-panel");
  const figure = section.querySelector(".assembly-figure");
  const play = section.querySelector(".assembly-play");
  const progressBar = section.querySelector(".assembly-progress");
  const progressFill = progressBar.firstElementChild;
  const steps = [...section.querySelectorAll(".assembly-steps li")];
  const canvas = figure.querySelector("canvas");
  const scene = await boardScenes[section.dataset.board](canvas);
  if (!scene) return;

  let pendingFrame = 0;
  let progress = -1;
  let activeStep = -1;
  let headerHeight;
  let imageOffset;
  let pinDistance;
  let playing = false;
  let playStartedAt;
  let holdResult = false;
  let lastFrame;

  function showProgress(value, force = false) {
    if (value === progress && !force) return;
    progress = value;
    scene.draw(value);
    progressFill.style.transform = "scaleX(" + value + ")";

    const step = reducedMotion.matches ? -1 : assemblyStages.findLastIndex(start => value >= start);
    if (step === activeStep) return;
    steps[activeStep]?.removeAttribute("aria-current");
    steps[step]?.setAttribute("aria-current", "step");
    activeStep = step;
  }

  function scrollProgress(box) {
    // Track the board's natural position even when the panel is pinned.
    const top = box.top + imageOffset;
    const visibleHeight = Math.max(1, window.innerHeight - headerHeight);
    const imageHeight = Math.max(1, Math.min(canvas.clientHeight, visibleHeight));
    const fullyVisible = window.innerHeight - imageHeight;
    if (top > fullyVisible) return .18 * clamp((window.innerHeight - top) / imageHeight);
    const finish = pinDistance > 0
      ? headerHeight + imageOffset - pinDistance * .87
      : headerHeight + visibleHeight * .08;
    const travel = Math.max(visibleHeight * .32, fullyVisible - finish);
    return .18 + .82 * clamp((fullyVisible - top) / travel);
  }

  function drawFrame(now) {
    pendingFrame = 0;
    if (reducedMotion.matches) return;
    const box = track.getBoundingClientRect();
    if (box.bottom <= headerHeight || box.top >= window.innerHeight) {
      playing = false;
      holdResult = false;
      lastFrame = undefined;
      showProgress(box.bottom <= headerHeight ? 1 : 0);
      return;
    }
    if (holdResult) return;
    if (playing) {
      playStartedAt ??= now;
      const value = clamp((now - playStartedAt) / playbackDuration);
      showProgress(value);
      if (value < 1) {
        queueFrame();
      } else {
        playing = false;
        holdResult = true;
      }
    } else {
      const target = scrollProgress(box);
      const elapsed = lastFrame === undefined ? 16 : now - lastFrame;
      const next = progress + (target - progress) * (1 - Math.exp(-elapsed / 80));
      if (Math.abs(next - target) < .002) {
        lastFrame = undefined;
        showProgress(target);
      } else {
        lastFrame = now;
        showProgress(next);
        queueFrame();
      }
    }
  }

  function queueFrame() {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(drawFrame);
  }

  function onScroll() {
    if (!reducedMotion.matches) queueFrame();
  }

  function resize() {
    headerHeight = document.querySelector(".site-header")?.offsetHeight ?? 76;
    const canPin = !reducedMotion.matches && window.innerWidth >= 960 &&
      panel.offsetHeight + Math.max(76, headerHeight) + 24 <= window.innerHeight;
    section.classList.toggle("assembly-pinned", canPin);
    pinDistance = canPin ? Math.max(0, track.offsetHeight - panel.offsetHeight) : 0;
    imageOffset = canvas.getBoundingClientRect().top - panel.getBoundingClientRect().top;
    scene.resize();
    if (reducedMotion.matches || holdResult) showProgress(1, true);
    else if (playing) showProgress(progress, true);
    else showProgress(scrollProgress(track.getBoundingClientRect()), true);
  }

  function syncMotionPreference() {
    const animate = !reducedMotion.matches;
    playing = false;
    playStartedAt = undefined;
    holdResult = false;
    lastFrame = undefined;
    section.classList.toggle("assembly-motion", animate);
    play.hidden = !animate;
    progressBar.hidden = !animate;
    resize();
  }

  function replay() {
    if (reducedMotion.matches) return;
    playStartedAt = undefined;
    holdResult = false;
    lastFrame = undefined;
    playing = true;
    showProgress(0);
    queueFrame();
  }

  const resizeObserver = new ResizeObserver(resize);
  section.classList.add("assembly-ready");
  syncMotionPreference();
  play.addEventListener("click", replay);
  resizeObserver.observe(canvas);
  resizeObserver.observe(panel);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", onScroll, { passive: true });
  reducedMotion.addEventListener("change", syncMotionPreference);
}

enableNavigation();
const hero = document.querySelector(".hero");
if (hero) enableHeroMotion(hero);
for (const section of document.querySelectorAll(".assembly[data-board]")) {
  enableAssembly(section).catch(() => {
    section.classList.remove("assembly-ready", "assembly-motion", "assembly-pinned");
    for (const control of section.querySelectorAll(".assembly-play, .assembly-progress")) control.hidden = true;
  });
}
