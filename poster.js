import { cutout } from "./portrait-cutout.js?v=night1";
import {
  drawBorder,
  ease,
  drawTitleOrbit,
  midnightPhase,
} from "./borders.js?v=night1";

export const W = 1080,
  GIF_WIDTH = 720;
export const layouts = { square: 1080, portrait: 1350, wallpaper: 1920 };
export const characters = [
  {
    src: "./assets/heesol-white.png",
    openings: [
      [430, 1169],
      [292, 214],
      [639, 235],
      [626, 203],
      [624, 242],
    ],
  },
  { src: "./assets/jaheon-white.png", openings: [[716, 1084]] },
];

const background = "#000";
const prepared = new WeakMap();

function composition(h) {
  const inset = Math.max(57, Math.round(h * 0.038));
  const jaheonHeight = Math.round(h * 0.46);
  const heesolHeight = Math.round(jaheonHeight * 0.88);
  const heesolY = h - inset - heesolHeight;
  return {
    inset,
    portraits: [
      { y: heesolY, height: heesolHeight },
      { y: inset, height: jaheonHeight },
    ],
    titleY: (inset + jaheonHeight + heesolY) / 2,
    titleScale: Math.min(1, h / 1440),
  };
}

export function makeBase(images, state, width = W) {
  const h = layouts[state.layout];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = (width * h) / W;
  const c = canvas.getContext("2d", { alpha: false });
  c.fillStyle = background;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.scale(width / W, width / W);
  c.imageSmoothingQuality = "high";

  const { inset, portraits } = composition(h);
  images.forEach((image, index) => {
    const { y, height } = portraits[index];
    const artWidth = (height * image.naturalWidth) / image.naturalHeight;
    const x = index === 0 ? inset : W - inset - artWidth;
    if (!prepared.has(image))
      prepared.set(image, cutout(image, characters[index].openings));
    c.drawImage(prepared.get(image), x, y, artWidth, height);
  });
  const mutedY = Math.floor((portraits[0].y * width) / W);
  return { color: canvas, muted: makeMutedPanel(canvas, mutedY), mutedY };
}

function makeMutedPanel(canvas, y) {
  const muted = document.createElement("canvas");
  muted.width = canvas.width;
  muted.height = canvas.height - y;
  const c = muted.getContext("2d", { alpha: false, willReadFrequently: true });
  c.drawImage(canvas, 0, -y);
  const pixels = c.getImageData(0, 0, muted.width, muted.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const luma =
      0.2126 * pixels.data[i] +
      0.7152 * pixels.data[i + 1] +
      0.0722 * pixels.data[i + 2];
    const tint = Math.max(0, Math.min(luma - 9, 255 - luma)) / 255;
    pixels.data[i] = luma - 4 * tint;
    pixels.data[i + 1] = luma + 2 * tint;
    pixels.data[i + 2] = luma + 12 * tint;
  }
  c.putImageData(pixels, 0, 0);
  return muted;
}

export function frame(canvas, base, state, phase) {
  const h = layouts[state.layout];
  const c = canvas.getContext("2d");
  c.drawImage(base.color, 0, 0);
  const restored =
    ease((phase - midnightPhase) / 0.09) * (1 - ease((phase - 0.96) / 0.04));
  if (restored < 1) {
    c.save();
    c.globalAlpha = 1 - restored;
    c.drawImage(base.muted, 0, base.mutedY);
    c.restore();
  }
  c.save();
  c.scale(canvas.width / W, canvas.height / h);
  c.save();
  c.scale(1, h / 1920);
  drawBorder(c, state.border, W, 1920, phase);
  c.restore();

  const { titleY, titleScale } = composition(h);
  c.translate(W / 2, titleY);
  c.scale(titleScale, titleScale);
  drawTitleOrbit(c, phase);
  const alpha = ease((phase - 0.16) / 0.17) * (1 - ease((phase - 0.92) / 0.08));
  c.globalAlpha = alpha;
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.fillStyle = "#fff";
  c.font = '500 62px "Cormorant Garamond", Georgia, serif';
  const first = "Midnight";
  const firstWidth = c.measureText(first).width;
  c.font = 'italic 500 62px "Cormorant Garamond", Georgia, serif';
  const second = "Hour";
  const secondWidth = c.measureText(second).width;
  const wordGap = 12;
  const x = -(firstWidth + wordGap + secondWidth) / 2;
  c.font = '500 62px "Cormorant Garamond", Georgia, serif';
  label(c, first, x);
  c.font = 'italic 500 62px "Cormorant Garamond", Georgia, serif';
  label(c, second, x + firstWidth + wordGap);
  const timestamp =
    ease((phase - midnightPhase) / 0.025) * (1 - ease((phase - 0.63) / 0.08));
  if (timestamp > 0) {
    c.globalAlpha = alpha * timestamp;
    c.font = '25px "Cormorant Garamond", Georgia, serif';
    c.textAlign = "center";
    c.fillStyle = "#fff";
    c.fillText("00:00", 0, 45);
  }
  c.restore();
}

function label(c, text, x) {
  c.lineJoin = "round";
  c.lineWidth = 3.2;
  c.strokeStyle = background;
  c.strokeText(text, x, 17);
  c.fillText(text, x, 17);
}
