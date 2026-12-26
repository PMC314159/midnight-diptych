import { drawBorder, ease, drawTitleOrbit } from "./borders.js?v=hour1";

export const W = 1080,
  GIF_WIDTH = 720;
export const layouts = { portrait: 1350, wallpaper: 1920 };
export const characters = [
  { src: "./assets/heesol-white.png" },
  { src: "./assets/jaheon-white.png" },
];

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

  const height = 678,
    gap = 28;
  const widths = images.map(
    (im) => (height * im.naturalWidth) / im.naturalHeight,
  );
  let x = (W - widths[0] - widths[1] - gap) / 2;
  const y = h === layouts.portrait ? 510 : 781;
  for (const [index, im] of images.entries()) {
    c.drawImage(im, x, y, widths[index], height);
    x += widths[index] + gap;
  }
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

  const y = h === layouts.portrait ? 310 : 507;
  c.translate(W / 2, y);
  drawTitleOrbit(c, phase);
  const alpha = ease((phase - 0.16) / 0.17) * (1 - ease((phase - 0.92) / 0.08));
  c.globalAlpha = alpha;
  c.textAlign = "left";
  c.textBaseline = "alphabetic";
  c.fillStyle = "#20283d";
  c.font = '500 115px "Cormorant Garamond", Georgia, serif';
  const first = "Midnight";
  const firstWidth = c.measureText(first).width;
  c.font = 'italic 500 115px "Cormorant Garamond", Georgia, serif';
  const second = "Hour";
  const secondWidth = c.measureText(second).width;
  const wordGap = 23;
  const x = -(firstWidth + wordGap + secondWidth) / 2;
  c.font = '500 115px "Cormorant Garamond", Georgia, serif';
  c.fillText(first, x, 29);
  c.font = 'italic 500 115px "Cormorant Garamond", Georgia, serif';
  c.fillText(second, x + firstWidth + wordGap, 29);
  c.restore();
}
