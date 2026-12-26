export const borders = [
  ["twin", "가는 겹선"],
  ["arc", "열린 곡선"],
  ["lunar", "해와 달"],
  ["none", "없음"],
];

export function ease(value) {
  const n = Math.max(0, Math.min(1, value));
  return n * n * (3 - 2 * n);
}

const pathCache = new Map();
function measuredPath(d) {
  if (!pathCache.has(d)) {
    const measure = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    measure.setAttribute("d", d);
    pathCache.set(d, {
      path: new Path2D(d),
      length: measure.getTotalLength(),
      measure,
    });
  }
  return pathCache.get(d);
}

function trace(c, d, progress) {
  if (progress <= 0) return;
  const { path, length } = measuredPath(d);
  c.setLineDash(progress < 1 ? [length * progress, length + 4] : []);
  c.stroke(path);
  c.setLineDash([]);
}

function dot(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function star(c, x, y, r, outline) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, -r);
  for (let i = 0; i < 4; i++) {
    c.quadraticCurveTo(r * 0.115, -r * 0.115, r, 0);
    c.rotate(Math.PI / 2);
  }
  c.closePath();
  if (outline) c.stroke();
  else c.fill();
  c.restore();
}

const motifs = {
  twin: {
    lines: [
      "M 320 27 H 1053 V 741",
      "M 101 42 H 42 Q 42 88 27 99 V 463",
      "M 349 42 H 1038 V 625",
      "M 42 534 V 924",
      "M 101 42 H 250",
    ],
    stars: [
      [292, 34, 12, true],
      [318, 42, 6],
      [27, 489, 10],
      [42, 512, 6, true],
      [1038, 42, 10],
    ],
    dots: [
      [27, 463, 2.6],
      [42, 534, 2.3],
      [1053, 741, 2.8],
      [1038, 625, 2.5],
    ],
  },
  arc: {
    lines: [
      "M 29 401 V 111 Q 29 32 107 32 H 257",
      "M 598 27 C 780 25 814 125 959 119 Q 1048 115 1048 207",
      "M 44 336 V 115 Q 44 48 109 48 H 166",
    ],
    stars: [
      [29, 401, 13],
      [959, 119, 10, true],
      [1048, 207, 6],
    ],
    dots: [
      [257, 32, 3],
      [44, 336, 2.5],
      [598, 27, 2.5],
    ],
  },
  lunar: {
    lines: [
      "M 74 37 H 208 M 254 37 H 401",
      "M 1006 37 H 872 M 826 37 H 679",
      "M 37 74 V 292 M 37 324 V 437",
      "M 1043 74 V 292 M 1043 324 V 437",
      "M 80 47 H 152 M 1000 47 H 928 M 47 80 V 204 M 1033 80 V 204",
    ],
    stars: [
      [232, 37, 11],
      [848, 37, 11, true],
      [37, 307, 8],
      [1043, 307, 8, true],
    ],
    dots: [
      [401, 37, 2.5],
      [679, 37, 2.5],
      [37, 437, 2.5],
      [1043, 437, 2.5],
    ],
  },
};

function emblems(c, alpha) {
  c.save();
  c.globalAlpha *= alpha;
  for (const x of [37, 1043]) {
    c.beginPath();
    c.arc(x, 37, 20, 0, Math.PI * 2);
    c.stroke();
  }
  star(c, 37, 37, 13, false);
  const moon = new Path2D(
    "M 1049 24 A 14 14 0 1 0 1054 45 A 12 12 0 0 1 1049 24 Z",
  );
  c.fill(moon);
  c.restore();
}

function shimmer(c, phase, start, i, x, y, r, outline, markAspect = 1) {
  const appear = ease((phase - start) / 0.105);
  if (appear <= 0) return;
  const pulse =
    Math.max(0, Math.sin((phase * 2.45 - i * 0.19) * 2 * Math.PI)) ** 3;
  c.save();
  c.globalAlpha *= appear * (0.69 + 0.31 * pulse);
  c.translate(x, y);
  c.scale(1, markAspect);
  star(c, 0, 0, r * (0.68 + 0.32 * appear + 0.16 * pulse), outline);
  c.restore();
}

export function drawBorder(c, kind, w, h, phase, markAspect = 1) {
  const motif = motifs[kind];
  if (!motif) return;
  c.save();
  c.strokeStyle = c.fillStyle = "#171717";
  c.lineWidth = 2;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.globalAlpha *= 1 - ease((phase - 0.92) / 0.08);
  for (let end = 0; end < 2; end++) {
    c.save();
    if (end) {
      c.translate(w, h);
      c.rotate(Math.PI);
    }
    const local = phase - end * 0.052;
    motif.lines.forEach((d, i) =>
      trace(c, d, ease((local - i * 0.025) / 0.31)),
    );
    motif.stars.forEach(([x, y, r, outline], i) =>
      shimmer(c, local, 0.13 + i * 0.05, i, x, y, r, outline, markAspect),
    );
    c.save();
    c.globalAlpha *= ease((local - 0.29) / 0.15);
    for (const [x, y, r] of motif.dots) dot(c, x, y, r);
    c.restore();
    if (kind === "lunar") emblems(c, ease((local - 0.11) / 0.18));
    c.restore();
  }
  c.restore();
}

const topOrbit = "M -205 -6 C -213 -31 -152 -58 -60 -69 C 5 -77 67 -77 123 -66";
const lowerOrbit =
  "M 157 -57 C 201 -44 216 -24 205 -5 C 183 32 83 61 -42 64 C -103 65 -144 59 -175 47";
const departure = 0.24;
export const midnightPhase = 0.49;

export function drawTitleOrbit(c, phase) {
  const travel = ease((phase - departure) / (midnightPhase - departure));
  c.save();
  c.globalAlpha *= 1 - ease((phase - 0.92) / 0.08);
  c.lineCap = "round";
  for (const [d, progress] of [
    [topOrbit, ease((phase - 0.12) / 0.29)],
    [lowerOrbit, travel],
  ]) {
    c.strokeStyle = "#fff";
    c.lineWidth = 3.6;
    trace(c, d, progress);
    c.strokeStyle = "#222";
    c.lineWidth = 1.65;
    trace(c, d, progress);
  }
  c.fillStyle = "#171717";
  shimmer(c, phase, 0.38, 1, 139, -62, 8, false);
  if (phase >= departure) {
    const { measure, length } = measuredPath(lowerOrbit);
    const { x, y } = measure.getPointAtLength(length * travel);
    if (travel < 1) {
      dot(c, x, y, 4);
    } else {
      const flash =
        ease((phase - midnightPhase) / 0.035) *
        (1 - ease((phase - midnightPhase - 0.035) / 0.09));
      c.fillStyle = "#171717";
      star(c, x, y, 7 + 5 * flash, false);
    }
  }
  c.restore();
}
