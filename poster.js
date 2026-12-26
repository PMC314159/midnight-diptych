import { cutout } from "./portrait-cutout.js?v=solo1";
import { drawBorder, drawTitleOrbit, ease } from "./borders.js?v=solo1";

export const W = 1080,
  GIF_WIDTH = 720;
export const layouts = { square: 1080, portrait: 1350, wallpaper: 1920 };
export const characters = [
  {
    src: "./assets/jaheon-white.png",
    openings: [[716, 1084]],
    name: ["Jaheon", "Lee"],
    details: ["EMPLOYEE D", "도마뱀 과장"],
    side: 1,
  },
  {
    src: "./assets/heesol-white.png",
    openings: [
      [430, 1169],
      [292, 214],
      [639, 235],
      [626, 203],
      [624, 242],
    ],
    name: ["Heesol", "Jeong"],
    details: ["Qterw-E-513", "<Midnight Hour>", "흰담비 대리"],
    side: -1,
  },
];

const prepared = new WeakMap();

function prepare(image, openings) {
  if (prepared.has(image)) return prepared.get(image);
  const color = cutout(image, openings);
  const mono = document.createElement("canvas");
  mono.width = color.width;
  mono.height = color.height;
  const c = mono.getContext("2d", { willReadFrequently: true });
  c.drawImage(color, 0, 0);
  const pixels = c.getImageData(0, 0, mono.width, mono.height),
    a = pixels.data;
  for (let i = 0; i < a.length; i += 4) {
    const gray = 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2];
    a[i] = a[i + 1] = a[i + 2] = gray;
  }
  c.putImageData(pixels, 0, 0);
  const art = { color, mono };
  prepared.set(image, art);
  return art;
}

export function makeBase(images) {
  return images.map((image, i) => prepare(image, characters[i].openings));
}

function caption(c, person, h, t, opacity) {
  const enter = ease((t - 0.3) / 0.19);
  if (enter <= 0) return;
  const fromRight = person.side === 1;
  const x = fromRight ? 105 : W - 105;
  const y = h * 0.47;
  c.save();
  c.translate(x - person.side * (1 - enter) * 24, y);
  c.textAlign = fromRight ? "left" : "right";
  c.textBaseline = "alphabetic";
  c.globalAlpha = enter * opacity;
  c.fillStyle = "#f7f6f2";
  c.font = '500 92px "Cormorant Garamond",Georgia,serif';
  c.fillText(person.name[0], 0, 0);
  c.font = 'italic 500 100px "Cormorant Garamond",Georgia,serif';
  c.fillText(person.name[1], 0, 81);
  c.strokeStyle = "#b7bfd5";
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(0, 115);
  c.lineTo(person.side * 83 * enter, 115);
  c.stroke();

  for (const [index, detail] of person.details.entries()) {
    const progress = ease((t - 0.4 - index * 0.06) / 0.15);
    c.globalAlpha = opacity * progress;
    const isKorean = index === person.details.length - 1;
    c.fillStyle = isKorean ? "#f1f0f2" : "#c8d0e7";
    c.font = isKorean
      ? '26px "Malgun Gothic",system-ui,sans-serif'
      : index === 1
        ? 'italic 500 31px "Cormorant Garamond",Georgia,serif'
        : "500 24px system-ui,sans-serif";
    c.fillText(detail, 0, 153 + index * 37, 325);
  }
  c.restore();
}

function profile(c, art, person, h, t) {
  if (t < 0 || t >= 1) return;
  const arrival = 1 - (1 - Math.min(1, t / 0.28)) ** 3;
  const exit = ease((t - 0.79) / 0.21);
  const opacity = ease(t / 0.13) * (1 - exit);
  const color = ease((t - 0.31) / 0.23);
  const height = Math.min(h * 0.72, person.side === 1 ? 1030 : 950);
  const width = (art.color.width * height) / art.color.height;
  const x =
    (person.side === 1 ? W - 76 - width : 76) +
    person.side * ((1 - arrival) * (W + 30) + exit * 125);
  const y = (h - height) * 0.53;
  c.save();
  c.globalAlpha = opacity;
  c.drawImage(color === 1 ? art.color : art.mono, x, y, width, height);
  if (color > 0 && color < 1) {
    c.globalAlpha = opacity * color;
    c.drawImage(art.color, x, y, width, height);
  }
  c.restore();
  caption(c, person, h, t, opacity);
}

function finale(c, h, t) {
  if (t < 0) return;
  c.save();
  c.translate(W / 2, h / 2);
  c.scale(1.26, 1.26);
  drawTitleOrbit(c, t);
  c.globalAlpha = ease((t - 0.14) / 0.23) * (1 - ease((t - 0.92) / 0.08));
  c.fillStyle = "#fff";
  const regular = '500 62px "Cormorant Garamond",Georgia,serif';
  const italic = "italic " + regular;
  c.font = regular;
  const first = c.measureText("Midnight").width;
  c.font = italic;
  const second = c.measureText("Hour").width;
  const gap = 12,
    x = -(first + gap + second) / 2;
  c.font = regular;
  c.fillText("Midnight", x, 17);
  c.font = italic;
  c.fillText("Hour", x + first + gap, 17);
  c.restore();
}

export function frame(canvas, base, state, phase) {
  const h = layouts[state.layout],
    c = canvas.getContext("2d");
  c.fillStyle = "#000";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.save();
  c.scale(canvas.width / W, canvas.height / h);
  profile(c, base[0], characters[0], h, (phase - 0.025) / 0.355);
  profile(c, base[1], characters[1], h, (phase - 0.39) / 0.355);
  finale(c, h, (phase - 0.75) / 0.25);
  c.scale(1, h / 1920);
  drawBorder(c, state.border, W, 1920, phase);
  c.restore();
}
