import { drawBorder, ease, drawTitleOrbit } from "./borders.js?v=hour3";

export const W = 1080,
  GIF_WIDTH = 720;
export const layouts = { square: 1080, portrait: 1350, wallpaper: 1920 };
export const characters = [
  { src: "./assets/heesol-white.png" },
  { src: "./assets/jaheon-white.png" },
];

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
  c.fillStyle = "#fff";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.scale(width / W, width / W);
  c.imageSmoothingQuality = "high";

  const { inset, portraits } = composition(h);
  c.globalCompositeOperation = "multiply";
  images.forEach((image, index) => {
    const { y, height } = portraits[index];
    const artWidth = (height * image.naturalWidth) / image.naturalHeight;
    const x = index === 0 ? inset : W - inset - artWidth;
    c.drawImage(image, x, y, artWidth, height);
  });
  return canvas;
}

export function frame(canvas, base, state, phase) {
  const h = layouts[state.layout];
  const c = canvas.getContext("2d");
  c.drawImage(base, 0, 0, canvas.width, canvas.height);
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
  c.fillStyle = "#20283d";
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
  c.restore();
}

function label(c, text, x) {
  c.lineJoin = "round";
  c.lineWidth = 3.2;
  c.strokeStyle = "#ffffffdf";
  c.strokeText(text, x, 17);
  c.fillText(text, x, 17);
}
