export const borders = [
  ["twin", "가는 겹선"],
  ["arc", "열린 곡선"],
  ["lunar", "해와 달"],
  ["none", "없음"],
];
const ink = "#292a32";
const tau = Math.PI * 2;
function dot(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function star(c, x, y, r, outlined = false) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, -r);
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(r * 0.09, -r * 0.11, r, 0);
    c.rotate(Math.PI / 2);
  }
  c.closePath();
  if (outlined) {
    c.fillStyle = "#fff";
    c.fill();
    c.stroke();
  } else c.fill();
  c.restore();
}
function line(c, ...points) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
}
function twin(c, w, h) {
  // Two half-turns create a shared border with openings on all four sides.
  line(c, w * 0.3, 26, w - 26, 26, w - 26, h * 0.365);
  dot(c, w * 0.3, 26, 2.5);
  dot(c, w - 26, h * 0.365, 2.4);
  c.beginPath();
  c.moveTo(w * 0.249, 40);
  c.lineTo(87, 40);
  c.quadraticCurveTo(81, 74, 40, 83);
  c.lineTo(40, h * 0.223);
  c.stroke();
  line(c, 26, h * 0.46, 26, h * 0.266);
  dot(c, 26, h * 0.266, 2.5);
  star(c, 40, h * 0.24, 9);
  star(c, 40, h * 0.253, 4.2, true);
  star(c, w * 0.273, 32, 10, true);
  star(c, w * 0.29, 32, 4);
  line(c, w * 0.328, 40, w - 40, 40, w - 40, h * 0.319);
  dot(c, w * 0.328, 40, 2.8);
  star(c, w - 40, 40, 8.5);
}
function arc(c, w, h) {
  c.beginPath();
  c.moveTo(28, h * 0.193);
  c.lineTo(28, 88);
  c.bezierCurveTo(28, 48, 49, 30, 94, 30);
  c.lineTo(w * 0.265, 30);
  c.stroke();
  dot(c, w * 0.265, 30, 4);
  star(c, 28, h * 0.193, 11);
  c.beginPath();
  c.moveTo(w * 0.62, 22);
  c.bezierCurveTo(w * 0.74, 22, w * 0.81, 33, w * 0.86, 53);
  c.bezierCurveTo(w * 0.925, 82, w - 26, 74, w - 26, 145);
  c.stroke();
  star(c, w - 26, 145, 8);
}
function emblem(c, x, y, moon) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.arc(0, 0, 21, 0, tau);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, 16, -2.85, 1.97);
  c.stroke();
  if (moon) {
    c.beginPath();
    c.arc(0, 0, 11, 0, tau);
    c.fill();
    c.fillStyle = "#fff";
    dot(c, 4.4, -3.6, 9.6);
  } else {
    dot(c, 0, 0, 6);
    for (let i = 0; i < 12; i++) {
      c.rotate(tau / 12);
      line(c, 0, -8, 0, -12);
    }
  }
  c.restore();
}
function lunar(c, w, h) {
  emblem(c, 36, 36, false);
  emblem(c, w - 36, 36, true);
  for (let side = 0; side < 2; side++) {
    c.save();
    if (side) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    line(c, 70, 34, w * 0.175, 34);
    line(c, 73, 41, w * 0.133, 41);
    star(c, w * 0.195, 34, 7);
    dot(c, w * 0.211, 34, 2);
    line(c, w * 0.229, 34, w * 0.397, 34);
    dot(c, w * 0.397, 34, 2.6);
    line(c, 35, 71, 35, h * 0.141);
    line(c, 42, 84, 42, h * 0.094);
    star(c, 35, h * 0.152, 7);
    line(c, 35, h * 0.166, 35, h * 0.231);
    dot(c, 35, h * 0.231, 3);
    c.restore();
  }
}
export function drawBorder(c, kind, w, h) {
  if (kind === "none") return;
  c.save();
  c.strokeStyle = ink;
  c.fillStyle = ink;
  c.lineWidth = 1.8;
  c.lineJoin = "round";
  c.lineCap = "round";
  const motif = { twin, arc, lunar }[kind];
  for (let end = 0; end < 2; end++) {
    c.save();
    if (end) {
      c.translate(w, h);
      c.rotate(Math.PI);
    }
    motif(c, w, h);
    c.restore();
  }
  c.restore();
}
