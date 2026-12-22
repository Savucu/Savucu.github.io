const signals = {
  regulator: {
    label: "Regülatör",
    values: "24 V → 12 V DC",
    color: "#92dcf5",
    trace: regulatorPath,
  },
  capacitor: {
    label: "C2 kapasitörü",
    values: "Üstel dolum",
    color: "#f6cd89",
    trace: capacitorPath,
  },
  lm358: {
    label: "LM358 çıkışı",
    values: "Karşılaştırıcı",
    color: "#c5b7ff",
    trace: comparatorPath,
  },
  tp1: {
    label: "TP1",
    values: "0–2,30 V",
    color: "#d2f896",
    trace: sensorPath,
  },
};

function regulatorPath(ctx, width, top, bottom) {
  const railScale = 30;
  const span = bottom - top;
  const inputLevel = bottom - span * 24 / railScale;
  const regulatedLevel = bottom - span * 12 / railScale;
  const transitionStart = width * .25;
  const transitionEnd = width * .42;

  ctx.moveTo(0, inputLevel);
  ctx.lineTo(transitionStart, inputLevel);
  parabolicTransition(ctx, transitionStart, inputLevel, transitionEnd, regulatedLevel);
  ctx.lineTo(width, regulatedLevel);
}

function capacitorPath(ctx, width, top, bottom) {
  const chargeStart = width * .18;
  const timeConstant = width * .08;
  const span = (bottom - top) * .75;
  const samples = 140;

  ctx.moveTo(0, bottom);
  ctx.lineTo(chargeStart, bottom);
  for (let sample = 1; sample <= samples; sample++) {
    const elapsed = (width - chargeStart) * sample / samples;
    const charge = -Math.expm1(-elapsed / timeConstant);
    ctx.lineTo(chargeStart + elapsed, bottom - span * charge);
  }
}

function comparatorPath(ctx, width, top, bottom) {
  const span = bottom - top;
  const level = bottom - span * .29;
  const rippleStart = width * .18;
  const rippleEnd = width * .45;
  const samples = 96;

  ctx.moveTo(0, level);
  ctx.lineTo(rippleStart, level);
  for (let sample = 1; sample < samples; sample++) {
    const phase = sample / samples;
    const envelope = Math.sin(Math.PI * phase) ** 2;
    const ripple = Math.sin(8 * Math.PI * phase);
    ctx.lineTo(rippleStart + (rippleEnd - rippleStart) * phase, level - span * .13 * envelope * ripple);
  }
  ctx.lineTo(rippleEnd, level);
  ctx.lineTo(width, level);
}

function parabolicTransition(ctx, startX, startY, endX, endY) {
  const distance = endX - startX;
  const middleX = startX + distance / 2;
  const middleY = (startY + endY) / 2;
  ctx.quadraticCurveTo(startX + distance / 4, startY, middleX, middleY);
  ctx.quadraticCurveTo(endX - distance / 4, endY, endX, endY);
}

function sensorPath(ctx, width, top, bottom) {
  const high = top + (bottom - top) * .28;
  const rippleStart = width * .12;
  const fallStart = width * .295;
  const fallEnd = width * .37;
  const riseEnd = width * .49;
  const samples = 72;

  ctx.moveTo(0, high);
  ctx.lineTo(rippleStart, high);
  for (let sample = 1; sample <= samples; sample++) {
    const phase = sample / samples;
    const ripple = Math.sin(3 * Math.PI * phase) ** 2;
    ctx.lineTo(rippleStart + (fallStart - rippleStart) * phase, high + (bottom - high) * .05 * ripple);
  }
  parabolicTransition(ctx, fallStart, high, fallEnd, bottom);
  parabolicTransition(ctx, fallEnd, bottom, riseEnd, high);
  ctx.lineTo(width, high);
}

function drawBackdrop(canvas, ctx, signal) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  const pixelWidth = Math.round(width * scale);
  const pixelHeight = Math.round(height * scale);

  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.beginPath();
  signal.trace(ctx, width, height * .23, height * .77);
  ctx.strokeStyle = signal.color;
  ctx.lineWidth = 2.35;
  ctx.lineJoin = "round";
  ctx.shadowBlur = 18;
  ctx.shadowColor = signal.color;
  ctx.stroke();

  if (signal.label) {
    // Repeat the same trace above the PCB, where the board cannot mask its peak or dip.
    const span = width * .32;
    ctx.translate(width * .205, height * .112);
    const fade = ctx.createLinearGradient(0, 0, span, 0);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(.09, signal.color);
    fade.addColorStop(.8, signal.color);
    fade.addColorStop(1, "transparent");
    ctx.beginPath();
    signal.trace(ctx, span, 0, height * .11);
    ctx.strokeStyle = fade;
    ctx.lineWidth = 1.9;
    ctx.shadowBlur = 5;
    ctx.stroke();
  }
  ctx.restore();
}

function enableScope(hero) {
  const backdrop = hero.querySelector(".scope-backdrop");
  const context = backdrop.getContext("2d");
  if (!context) return;
  const readout = hero.querySelector(".scope-signal");
  const values = hero.querySelector(".scope-values");
  const points = [...hero.querySelectorAll(".probe-point")];
  const defaultLabel = readout.textContent;
  let hovered;
  let focused;
  let pinned;
  let current = null;

  function paint() {
    const idle = {
      color: "#86efad",
      trace(ctx, width, top, bottom) {
        const middle = (top + bottom) / 2;
        const amplitude = (bottom - top) * .19;
        ctx.moveTo(0, middle);
        for (let i = 0; i <= width; i += 2) {
          const x = i / width;
          const envelope = .26 + .74 * Math.sin(5 * Math.PI * x) ** 2;
          ctx.lineTo(i, middle + Math.sin(17 * Math.PI * x) * amplitude * envelope);
        }
      },
    };
    drawBackdrop(backdrop, context, signals[current] ?? idle);
  }

  function update() {
    const selected = hovered ?? focused ?? pinned ?? null;
    for (const point of points) {
      point.toggleAttribute("data-active", point.dataset.probe === selected);
      point.setAttribute("aria-pressed", String(point.dataset.probe === pinned));
    }
    if (selected === current) return;
    current = selected;
    const signal = signals[current];
    if (signal) {
      hero.dataset.signal = current;
      hero.style.setProperty("--scope-color", signal.color);
    } else {
      delete hero.dataset.signal;
      hero.style.removeProperty("--scope-color");
    }
    readout.textContent = signal?.label ?? defaultLabel;
    values.textContent = signal?.values ?? "";
    paint();
  }

  for (const point of points) {
    const signal = point.dataset.probe;
    point.style.setProperty("--probe-color", signals[signal].color);
    point.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      hovered = signal;
      update();
    });
    point.addEventListener("pointerleave", () => {
      if (hovered === signal) hovered = undefined;
      update();
    });
    point.addEventListener("focus", () => {
      if (point.matches(":focus-visible")) {
        hovered = undefined;
        focused = signal;
      }
      update();
    });
    point.addEventListener("blur", () => {
      if (focused === signal) focused = undefined;
      update();
    });
    point.addEventListener("click", () => {
      pinned = pinned === signal ? undefined : signal;
      update();
    });
    point.hidden = false;
  }

  hero.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !current) return;
    hovered = focused = pinned = undefined;
    update();
  });
  hero.addEventListener("pointerdown", event => {
    if (!event.target.closest(".probe-point")) {
      hovered = focused = pinned = undefined;
      update();
    }
  });
  backdrop.hidden = false;
  paint();
  const resizeObserver = new ResizeObserver(paint);
  resizeObserver.observe(backdrop);
}

enableScope(document.querySelector(".hero"));
