import { develop, windowLight } from "./develop.js?v=light2";
export const W = 1440;
const MARGIN = 36;
const PANEL_W = (W - MARGIN * 3) / 2;
export function heightFor(layout) {
  return layout === "full"
    ? 2 * MARGIN + Math.round((PANEL_W * 1499) / 1060)
    : 810;
}
export const themes = [
  {
    id: "blue",
    name: "원화색",
    matte: "#adb5bd",
    tint: [12, 23, 32],
    saturation: 1.05,
    contrast: 0.91,
  },
  {
    id: "silver",
    name: "은회색",
    matte: "#25282c",
    tint: [16, 18, 21],
    saturation: 0.25,
    contrast: 0.93,
  },
  {
    id: "mist",
    name: "안개빛",
    matte: "#b5babd",
    tint: [32, 35, 42],
    saturation: 0.56,
    contrast: 0.83,
  },
];
const sourceCrops = [
  { x: 191, y: 241, w: 678 },
  { x: 212, y: 236, w: 644 },
];
function surface(width, height) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  return c;
}
// Only the shared matte is visible in the outer margins and the central gap.
function panels(height) {
  return [MARGIN, 2 * MARGIN + PANEL_W].map((x) => ({
    x,
    y: MARGIN,
    w: PANEL_W,
    h: height - 2 * MARGIN,
  }));
}
function grade(c, p, t) {
  const tile = c.getImageData(p.x, p.y, p.w, p.h),
    rgba = tile.data;
  const [r, g, b] = t.tint;
  for (let i = 0; i < rgba.length; i += 4) {
    const l = 0.22 * rgba[i] + 0.69 * rgba[i + 1] + 0.09 * rgba[i + 2],
      s = t.saturation;
    rgba[i] = (l + (rgba[i] - l) * s) * t.contrast + r;
    rgba[i + 1] = (l + (rgba[i + 1] - l) * s) * t.contrast + g;
    rgba[i + 2] = (l + (rgba[i + 2] - l) * s) * t.contrast + b;
  }
  c.putImageData(tile, p.x, p.y);
}
const scenes = new Map();
function scene(images, state) {
  const key = state.layout + ":" + state.theme;
  if (scenes.has(key)) return scenes.get(key);
  const h = heightFor(state.layout),
    canvas = surface(W, h),
    c = canvas.getContext("2d", { willReadFrequently: true });
  const theme = themes.find((t) => t.id === state.theme);
  c.fillStyle = theme.matte;
  c.fillRect(0, 0, W, h);
  panels(h).forEach((p, i) => {
    const img = images[i],
      crop = sourceCrops[i];
    c.imageSmoothingQuality = "high";
    c.fillStyle = i ? "#101219" : "#ecebe5";
    c.fillRect(p.x, p.y, p.w, p.h);
    if (state.layout === "full") c.drawImage(img, p.x, p.y, p.w, p.h);
    else
      c.drawImage(
        img,
        crop.x,
        crop.y,
        crop.w,
        (crop.w * p.h) / p.w,
        p.x,
        p.y,
        p.w,
        p.h,
      );
    if (theme.id !== "blue") grade(c, p, theme);
  });
  scenes.set(key, canvas);
  return canvas;
}
function label(c, p, person) {
  const name = person.name.trim(),
    quote = person.quote.trim();
  if (!name && !quote) return;
  const bottom = p.y + p.h;
  const shade = c.createLinearGradient(0, bottom - 215, 0, bottom);
  shade.addColorStop(0, "rgba(17,25,34,0)");
  shade.addColorStop(1, "rgba(17,25,34,0.82)");
  c.fillStyle = shade;
  c.fillRect(p.x, bottom - 215, p.w, 215);
  c.fillStyle = "#f1f3f3";
  c.textBaseline = "bottom";
  const inset = 30;
  if (name) {
    c.font = '500 30px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
    if ("letterSpacing" in c) c.letterSpacing = "2px";
    c.fillText(
      name,
      p.x + inset,
      bottom - inset - (quote ? 36 : 0),
      p.w - 2 * inset,
    );
  }
  if (quote) {
    if ("letterSpacing" in c) c.letterSpacing = "0px";
    let size = 23;
    do {
      c.font = size + 'px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
      size--;
    } while (c.measureText(quote).width > p.w - 2 * inset && size > 16);
    c.fillText(quote, p.x + inset, bottom - inset, p.w - 2 * inset);
  }
}
export function makeBase(images, state, width = W) {
  const h = heightFor(state.layout),
    height = Math.round((width * h) / W);
  const color = surface(width, height),
    ctx = color.getContext("2d");
  ctx.scale(width / W, height / h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(scene(images, state), 0, 0);
  if (state.process === "still") {
    if (state.captions)
      panels(h).forEach((p, i) => {
        ctx.save();
        label(ctx, p, state.people[i]);
        ctx.restore();
      });
    return { color };
  }
  const mono = surface(width, height),
    mc = mono.getContext("2d", { willReadFrequently: true });
  mc.scale(width / W, height / h);
  mc.fillStyle = themes.find((t) => t.id === state.theme).matte;
  mc.fillRect(0, 0, W, h);
  const src = scene(images, state);
  for (const p of panels(h)) {
    mc.drawImage(src, p.x, p.y, p.w, p.h, p.x, p.y, p.w, p.h);
    const tile = mc.getImageData(
      Math.round((p.x * width) / W),
      Math.round((p.y * height) / h),
      Math.round((p.w * width) / W),
      Math.round((p.h * height) / h),
    );
    const a = tile.data;
    for (let j = 0; j < a.length; j += 4) {
      const gray = (a[j] * 0.24 + a[j + 1] * 0.63 + a[j + 2] * 0.13) * 0.76 + 9;
      a[j] = gray;
      a[j + 1] = gray + 1;
      a[j + 2] = gray + 3;
    }
    mc.putImageData(
      tile,
      Math.round((p.x * width) / W),
      Math.round((p.y * height) / h),
    );
  }
  return {
    color,
    mono,
    lightLayer: state.process === "window" ? surface(width, height) : null,
  };
}
let seed = 5749;
const random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const motes = Array.from({ length: 120 }, () => ({
  x: random(),
  y: random(),
  r: random(),
  delay: random(),
  drift: random(),
}));
const tau = Math.PI * 2;
export function frame(canvas, base, state, phase) {
  const c = canvas.getContext("2d");

  const h = heightFor(state.layout);
  c.save();
  c.scale(canvas.width / W, canvas.height / h);
  if (state.process === "window")
    windowLight(c, base, state, phase, panels(h), W, h);
  else if (base.mono) develop(c, base, state, phase, panels(h), W, h);
  else c.drawImage(base.color, 0, 0, W, h);
  const count =
    state.effect === "none"
      ? 0
      : Math.round((motes.length * state.density) / 100);
  for (const [side, p] of panels(h).entries()) {
    c.save();
    c.beginPath();
    c.rect(p.x, p.y, p.w, p.h);
    c.clip();
    for (let i = side; i < count; i += 2) {
      const m = motes[i],
        t = (phase + m.delay) % 1,
        fall = state.effect === "fall";
      const x = p.x + m.x * p.w + Math.sin(t * tau) * m.drift * 9;
      const y = p.y + m.y * p.h + (fall ? (t - 0.5) * (45 + m.drift * 93) : 0);
      const alpha = Math.sin(Math.PI * t) ** 2 * (0.26 + 0.61 * m.r);
      c.fillStyle = "rgba(228,240,248," + alpha + ")";
      const r = 0.9 + m.r * 2.1;
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      c.fill();
      if (m.r > 0.87) {
        c.fillStyle = "rgba(215,234,250," + alpha * 0.16 + ")";
        c.beginPath();
        c.arc(x, y, r * 2.6, 0, tau);
        c.fill();
      }
    }
    c.restore();
  }
  c.restore();
}
export function thumbnail(canvas, theme, images) {
  canvas.width = 216;
  canvas.height = 112;
  const c = canvas.getContext("2d");
  c.fillStyle = theme.matte;
  c.fillRect(0, 0, 216, 112);
  if (!images.length) return;
  c.imageSmoothingQuality = "high";
  c.drawImage(
    scene(images, { theme: theme.id, layout: "still" }),
    0,
    0,
    216,
    112,
  );
}
