import { drawBorder, ease, orbit } from "./borders.js?v=personnel1";

export const W = 1080,
  H = 1920,
  GIF_WIDTH = 720;
const margin = 72,
  height = (H - margin * 3) / 2;
export const characters = [
  {
    name: "이자헌",
    rank: "D조 조장 · 도마뱀 과장",
    note: "정희솔을 기억하는\n유일한 사람",
    src: "./assets/jaheon-white.png",
    side: "right",
  },
  {
    name: "정희솔",
    rank: "D조 대리 · 흰담비",
    note: "Qterw-E-513\n〈자정의 시간〉",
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
  c.imageSmoothingQuality = "high";
  const slots = images.map((im, i) => {
    const top = i === state.top,
      right = characters[i].side === "right";
    const artWidth = (height * im.naturalWidth) / im.naturalHeight;
    const x = right ? W - margin - artWidth : margin;
    const y = top ? margin : H - margin - height;
    c.drawImage(im, x, y, artWidth, height);
    return {
      top,
      right,
      x: right ? margin + 22 : W - margin - 22,
      maxWidth: W - artWidth - margin * 2 - 38,
      y: y + height * 0.39,
    };
  });
  return { canvas, slots };
}

function personnel(c, slot, person, index, phase, steady) {
  const { x, y, right, maxWidth } = slot;
  const local = steady ? 1 : (phase - (slot.top ? 0.22 : 0.4)) / 0.12;
  const amount = ease(local);
  if (!amount) return;
  c.save();
  c.globalAlpha *= amount;
  c.translate(0, (1 - amount) * 15);
  c.textAlign = right ? "left" : "right";
  c.textBaseline = "alphabetic";
  c.fillStyle = "#555967";
  c.font = "22px Georgia, serif";
  c.fillText("PERSONNEL · 0" + (index + 1), x, y - 65, maxWidth);
  c.fillStyle = "#222630";
  c.font = 'bold 62px Batang, "AppleMyungjo", serif';
  c.fillText(person.name, x, y, maxWidth);
  c.font = '500 28px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  c.fillStyle = "#383b49";
  c.fillText(person.rank, x, y + 51, maxWidth);
  c.fillStyle = "#565968";
  c.font = '25px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  person.note
    .split("\n")
    .forEach((line, i) => c.fillText(line, x, y + 107 + i * 35, maxWidth));
  c.translate(x + (right ? 43 : -43), y + 213);
  orbit(c, phase, local);
  c.restore();
}

function themeLabel(c, name, phase) {
  const local = ease((phase - 0.53) / 0.14) * (1 - ease((phase - 0.92) / 0.08));
  if (!name || !local) return;
  c.save();
  c.globalAlpha *= local;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.translate(W / 2, H / 2 + (1 - local) * 10);
  c.fillStyle = "#5a5d6a";
  c.font = '21px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  c.fillText("테마곡", 0, -20);
  c.font = '29px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  c.fillStyle = "#222630";
  c.fillText(name, 0, 21, W - 2 * margin);
  c.restore();
}

export function frame(canvas, base, state, phase) {
  const c = canvas.getContext("2d");
  c.drawImage(base.canvas, 0, 0, canvas.width, canvas.height);
  c.save();
  c.scale(canvas.width / W, canvas.height / H);
  drawBorder(c, state.border, W, H, phase);
  if (state.display !== "off") {
    c.save();
    if (state.display === "sequence")
      c.globalAlpha *= 1 - ease((phase - 0.92) / 0.08);
    base.slots.forEach((slot, i) =>
      personnel(c, slot, characters[i], i, phase, state.display === "both"),
    );
    c.restore();
  }
  themeLabel(c, state.track, phase);
  c.restore();
}
