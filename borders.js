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
function trace(c, d, progress) {
  if (progress <= 0) return;
  if (!pathCache.has(d)) {
    const measure = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    measure.setAttribute("d", d);
    pathCache.set(d, [new Path2D(d), measure.getTotalLength()]);
  }
  const [path, length] = pathCache.get(d);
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

function shimmer(c, phase, start, i, x, y, r, outline) {
  const appear = ease((phase - start) / 0.105);
  if (appear <= 0) return;
  const pulse =
    Math.max(0, Math.sin((phase * 2.45 - i * 0.19) * 2 * Math.PI)) ** 3;
  c.save();
  c.globalAlpha *= appear * (0.69 + 0.31 * pulse);
  star(c, x, y, r * (0.68 + 0.32 * appear + 0.16 * pulse), outline);
  c.restore();
}

export function drawBorder(c, kind, w, h, phase) {
  const motif = motifs[kind];
  if (!motif) return;
  c.save();
  c.strokeStyle = c.fillStyle = "#292a32";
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
      shimmer(c, local, 0.13 + i * 0.05, i, x, y, r, outline),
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

export function drawTitleOrbit(c, phase) {
  c.save();
  c.globalAlpha *= 1 - ease((phase - 0.92) / 0.08);
  c.lineWidth = 2;
  c.lineCap = "round";
  c.strokeStyle = "#475578";
  c.fillStyle = "#34446a";
  trace(
    c,
    "M -361 14 C -415 -46 -281 -120 -145 -148 C -44 -170 64 -172 154 -156",
    ease((phase - 0.12) / 0.3),
  );
  trace(
    c,
    "M 224 -137 C 304 -114 379 -68 382 -25 C 389 48 258 118 104 147 C -3 166 -110 174 -196 155",
    ease((phase - 0.2) / 0.34),
  );
  c.strokeStyle = "#8b94a9";
  c.lineWidth = 1.25;
  trace(c, "M -365 46 C -341 99 -258 128 -164 132", ease((phase - 0.3) / 0.25));
  trace(
    c,
    "M 262 -149 C 311 -135 343 -117 361 -100",
    ease((phase - 0.34) / 0.23),
  );
  shimmer(c, phase, 0.39, 1, 175, -151, 15, false);
  shimmer(c, phase, 0.44, 3, -366, 36, 17, false);
  shimmer(c, phase, 0.52, 5, -222, 150, 20, false);
  shimmer(c, phase, 0.56, 7, 376, -77, 8, true);
  c.save();
  c.globalAlpha *= ease((phase - 0.46) / 0.16);
  dot(c, -164, 132, 3);
  dot(c, 215, -140, 3);
  c.restore();
  c.restore();
}
