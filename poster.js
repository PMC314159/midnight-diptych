import { drawBorder } from "./borders.js?v=border1";
export const W = 1080,
  H = 1920,
  GIF_WIDTH = 720;
const margin = 72,
  height = (H - margin * 3) / 2;
export const characters = [
  {
    name: "이자헌",
    quote: "밖에 비 와?",
    src: "./assets/jaheon-white.png",
    side: "right",
  },
  {
    name: "정희솔",
    quote: "조금. 우산 가져갈게.",
    src: "./assets/heesol-white.png",
    side: "left",
  },
];
export function makeBase(images, state, width = W) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = (width * H) / W;
  const c = canvas.getContext("2d", { alpha: false });
  c.fillStyle = "#fff";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.scale(width / W, width / W);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  const slots = images.map((im, i) => {
    const top = i === state.top,
      right = characters[i].side === "right";
    const artWidth = (height * im.naturalWidth) / im.naturalHeight;
    const x = right ? W - margin - artWidth : margin;
    const y = top ? margin : H - margin - height;
    c.drawImage(im, x, y, artWidth, height);
    // Align each message to its speaker, within the unoccupied column.
    return {
      top,
      right,
      outer: right ? margin : W - margin,
      maxWidth: W - artWidth - margin * 2 - 24,
      centerY: y + height * (right ? 0.44 : 0.4),
    };
  });
  drawBorder(c, state.border, W, H);
  return { canvas, slots };
}
function ease(t) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}
function linesFor(c, text, maxWidth) {
  // Keep a short reply together after an opening sentence when it wraps.
  const clauses = text.match(/^(.+?[.!?])\s+(.+)$/u);
  if (
    clauses &&
    c.measureText(text).width > maxWidth &&
    clauses.slice(1).every((part) => c.measureText(part).width <= maxWidth)
  )
    return clauses.slice(1);
  const rows = [];
  let row = "";
  for (const word of text.split(/\s+/u)) {
    if (row && c.measureText(row + " " + word).width <= maxWidth) {
      row += " " + word;
      continue;
    }
    if (row) {
      rows.push(row);
      row = "";
    }
    for (const ch of word) {
      if (row && c.measureText(row + ch).width > maxWidth) {
        rows.push(row);
        row = "";
      }
      row += ch;
    }
  }
  if (row) rows.push(row);
  return rows;
}
function message(c, slot, person, amount) {
  const quote = person.quote.trim();
  if (!quote || amount <= 0) return;
  c.save();
  c.globalAlpha = amount;
  c.font = '500 38px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  const padX = 28,
    lineHeight = 54,
    rows = linesFor(c, quote, slot.maxWidth - 2 * padX);
  const w = Math.min(
    slot.maxWidth,
    Math.ceil(Math.max(...rows.map((s) => c.measureText(s).width))) + 2 * padX,
  );
  const h = rows.length * lineHeight + 32;
  const x = slot.right ? slot.outer : slot.outer - w,
    y = slot.centerY - h / 2 + (1 - amount) * 10;
  const name = person.name.trim();
  if (name) {
    c.save();
    c.fillStyle = "#686e7e";
    c.font = '500 26px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
    c.textBaseline = "bottom";
    c.textAlign = slot.right ? "left" : "right";
    c.fillText(name, slot.outer, y - 15, slot.maxWidth);
    c.restore();
  }
  c.fillStyle = slot.right ? "#edf0f4" : "#3e4357";
  c.beginPath();
  c.roundRect(x, y, w, h, slot.right ? [22, 7, 22, 22] : [7, 22, 22, 22]);
  c.fill();
  c.fillStyle = slot.right ? "#282e39" : "#fff";
  c.textBaseline = "middle";
  rows.forEach((line, j) =>
    c.fillText(line, x + padX, y + 16 + (j + 0.5) * lineHeight),
  );
  c.restore();
}
export function frame(canvas, base, state, phase) {
  const c = canvas.getContext("2d");
  c.drawImage(base.canvas, 0, 0, canvas.width, canvas.height);
  if (state.display === "off") return;
  c.save();
  c.scale(canvas.width / W, canvas.height / H);
  base.slots.forEach((slot, i) => {
    const start = slot.top ? 0.035 : 0.33;
    const amount =
      state.display === "both"
        ? 1
        : ease((phase - start) / 0.075) * (1 - ease((phase - 0.92) / 0.08));
    message(c, slot, state.people[i], amount);
  });
  c.restore();
}
