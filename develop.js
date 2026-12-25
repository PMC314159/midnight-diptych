const TAU = Math.PI * 2;
function ease(from, to, t) {
  const k = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return k * k * (3 - 2 * k);
}
function rect(c, x, y, w, h, r = 0) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function disc(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
}
function stroke(c, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function gradient(c, x1, y1, x2, y2, stops) {
  const g = c.createLinearGradient(x1, y1, x2, y2);
  for (const [n, color] of stops) g.addColorStop(n, color);
  return g;
}
function aperture(c, p) {
  c.beginPath();
  c.rect(p.x, p.y, p.w, p.h);
  c.clip();
}
function drawSource(c, source, worldW, worldH) {
  c.drawImage(source, 0, 0, worldW, worldH);
}
function loupe(c, x, y, r, source, w, h) {
  c.save();
  c.translate(x, y);
  const steel = gradient(c, -r, -r, r, r, [
    [0, "#b4bdc4"],
    [0.19, "#373d45"],
    [0.37, "#161c23"],
    [0.52, "#69737b"],
    [0.7, "#d5dada"],
    [0.85, "#555c65"],
    [1, "#1d222a"],
  ]);
  c.shadowColor = "#080b13ae";
  c.shadowBlur = 16;
  c.shadowOffsetX = 7;
  c.shadowOffsetY = 12;
  disc(c, 0, 0, r + 12);
  c.fillStyle = steel;
  c.fill();
  c.shadowColor = "transparent";
  disc(c, 0, 0, r + 9);
  stroke(c, "#0e151a", 3);
  // Fine knurling on the metal rim.
  c.save();
  c.strokeStyle = "#d8dfe15e";
  c.lineWidth = 1.1;
  c.beginPath();
  for (let i = 0; i < 128; i++) {
    const a = (i * TAU) / 128,
      cs = Math.cos(a),
      sn = Math.sin(a);
    c.moveTo(cs * (r + 5), sn * (r + 5));
    c.lineTo(cs * (r + 9), sn * (r + 9));
  }
  c.stroke();
  c.restore();
  disc(c, 0, 0, r + 3);
  c.fillStyle = "#151c21";
  c.fill();
  c.save();
  disc(c, 0, 0, r);
  c.clip();
  c.scale(1.16, 1.16);
  c.translate(-x, -y);
  drawSource(c, source, w, h);
  c.restore();
  const edge = c.createRadialGradient(0, 0, r * 0.74, 0, 0, r);
  edge.addColorStop(0, "#192b3100");
  edge.addColorStop(0.93, "#192b311a");
  edge.addColorStop(1, "#0b222d6e");
  disc(c, 0, 0, r);
  c.fillStyle = edge;
  c.fill();
  stroke(c, "#cfdfdf8a", 1.2);
  c.beginPath();
  c.arc(0, 0, r - 4, 3.6, 5.05);
  stroke(c, "#e7f6f89e", 2.1);
  c.beginPath();
  c.arc(0, 0, r - 7, 0.27, 1.06);
  stroke(c, "#c5dce75c", 1);
  c.restore();
}
function slide(c, x, y, r, angle, source, w, h) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const bw = r * 2.15,
    bh = r * 2.48,
    b = 12,
    sx = -bw / 2,
    sy = -bh / 2;
  const glass = gradient(c, sx, sy, -sx, -sy, [
    [0, "#ebece8"],
    [0.34, "#aab3bd"],
    [0.66, "#e2e5e5"],
    [1, "#8f9ba6"],
  ]);
  c.shadowColor = "#0a121466";
  c.shadowBlur = 15;
  c.shadowOffsetY = 9;
  rect(c, sx - b, sy - b, bw + 2 * b, bh + 2 * b, 6);
  c.fillStyle = glass;
  c.fill();
  c.shadowColor = "transparent";
  c.save();
  rect(c, sx, sy, bw, bh, 2);
  c.clip();
  c.scale(1.035, 1.035);
  c.translate(-x, -y);
  drawSource(c, source, w, h);
  c.restore();
  rect(c, sx, sy, bw, bh, 2);
  stroke(c, "#34424caf", 2);
  c.fillStyle = "#494d50";
  c.fillRect(sx + 14, sy - 7, 26, 2);
  c.fillRect(sx + 44, sy - 7, 5, 2);
  rect(c, -20, -sy + 3, 40, 4, 1);
  c.fillStyle = "#70777c";
  c.fill();
  c.restore();
}
function reveal(c, p, amount, source, w, h, fade) {
  if (amount <= 0 || fade <= 0) return;
  c.save();
  aperture(c, p);
  c.globalAlpha = fade;
  const y = p.y + p.h * amount;
  c.beginPath();
  c.rect(p.x, p.y, p.w, p.h * amount);
  c.clip();
  drawSource(c, source, w, h);
  if (amount < 0.998) {
    const light = gradient(c, 0, y - 52, 0, y, [
      [0, "#dde8f000"],
      [0.78, "#d7e9f226"],
      [1, "#fcf0dbb8"],
    ]);
    c.fillStyle = light;
    c.fillRect(p.x, y - 52, p.w, 52);
  }
  c.restore();
}
function caption(c, p, person, opacity, entry) {
  if (opacity <= 0) return;
  const name = person.name.trim(),
    quote = person.quote.trim();
  if (!name && !quote) return;
  c.save();
  aperture(c, p);
  c.globalAlpha = opacity;
  const bottom = p.y + p.h;
  c.fillStyle = gradient(c, 0, bottom - 170, 0, bottom, [
    [0, "#0d182100"],
    [1, "#101a24bc"],
  ]);
  c.fillRect(p.x, bottom - 170, p.w, 170);
  c.translate(0, (1 - entry) * 10);
  const x = p.x + 29,
    baseline = bottom - (quote ? 77 : 28);
  c.fillStyle = "#f6f3ed";
  c.textBaseline = "bottom";
  c.font = '500 39px Batang,AppleMyungjo,"Noto Serif KR",serif';
  if ("letterSpacing" in c) c.letterSpacing = "3px";
  if (name) c.fillText(name, x, baseline, p.w - 60);
  if (quote) {
    if ("letterSpacing" in c) c.letterSpacing = "0px";
    c.font = '23px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
    const tw = Math.min(c.measureText(quote).width, p.w - 94),
      y = bottom - 61;
    rect(c, x, y, tw + 32, 42, 5);
    c.fillStyle = "#132430bc";
    c.fill();
    stroke(c, "#d8e7f14a", 1);
    c.fillStyle = "#f3f5f6";
    c.textBaseline = "middle";
    c.fillText(quote, x + 16, y + 21, tw);
  }
  c.restore();
}
export function develop(c, base, state, phase, panels, w, h) {
  drawSource(c, base.mono, w, h);
  const fade = 1 - ease(0.88, 0.985, phase);
  panels.forEach((p, i) => {
    const t = phase - i * 0.375,
      first = i === 0;
    const amount = ease(0.175, 0.338, t);
    reveal(c, p, amount, base.color, w, h, fade);
    const entry = first
      ? phase > 0.94
        ? ease(0.94, 1, phase)
        : 1
      : ease(-0.045, 0.055, t);
    const visible =
      first && phase > 0.94 ? entry : entry * (1 - ease(0.245, 0.355, t));
    if (visible > 0.001) {
      const motionTime = first && phase > 0.94 ? t - 1 : t;
      const settle = ease(-0.045, 0.11, motionTime),
        exit = ease(0.25, 0.355, motionTime);
      const px =
        state.layout === "full" ? (first ? 0.51 : 0.49) : first ? 0.55 : 0.46;
      const py = state.layout === "full" ? (first ? 0.31 : 0.29) : 0.31;
      const startOffset = first
        ? Math.sin(Math.min(1, Math.max(0, motionTime / 0.15)) * Math.PI) * 7
        : (1 - settle) * 42;
      const x = p.x + p.w * px + startOffset,
        y = p.y + p.h * py + (1 - settle) * 22 - exit * 16;
      const radius = Math.min(p.w * 0.248, p.h * 0.211);
      c.save();
      aperture(c, p);
      c.globalAlpha = visible;
      if (state.process === "slide")
        slide(
          c,
          x,
          y,
          radius,
          -0.046 * (1 - settle) + 0.03 * exit,
          base.color,
          w,
          h,
        );
      else loupe(c, x, y, radius, base.color, w, h);
      c.restore();
    }
    const arrival = ease(0.084, 0.19, t);
    if (state.captions) caption(c, p, state.people[i], arrival * fade, arrival);
  });
}

// The soft leading edge and the exposed area use the same diagonal in canvas space.
export function windowLight(c, base, state, phase, panels, w, h) {
  drawSource(c, base.mono, w, h);
  const slope = 0.34,
    feather = 196;
  const edge =
    -feather + (w + slope * h + feather * 2) * ease(0.025, 0.73, phase);
  const hold = 1 - ease(0.86, 1, phase);
  if (hold <= 0) return;
  const layer = base.lightLayer,
    mask = layer.getContext("2d");
  mask.save();
  mask.setTransform(layer.width / w, 0, 0, layer.height / h, 0, 0);
  mask.clearRect(0, 0, w, h);
  drawSource(mask, base.color, w, h);
  // A gradient's direction is perpendicular to the moving window edge.
  const d = feather / (1 + slope * slope);
  const exposure = gradient(mask, edge - d, -d * slope, edge + d, d * slope, [
    [0, "#ffffff"],
    [0.2, "#fffffffa"],
    [0.5, "#ffffffad"],
    [0.79, "#ffffff25"],
    [1, "#ffffff00"],
  ]);
  mask.globalCompositeOperation = "destination-in";
  mask.fillStyle = exposure;
  mask.fillRect(0, 0, w, h);
  mask.restore();
  c.save();
  c.beginPath();
  for (const p of panels) c.rect(p.x, p.y, p.w, p.h);
  c.clip();
  c.globalAlpha = hold;
  drawSource(c, layer, w, h);
  const glow = gradient(c, edge - d, -d * slope, edge + d, d * slope, [
    [0, "#d6e5ff00"],
    [0.19, "#c3d7f30c"],
    [0.35, "#c1dbf02c"],
    [0.425, "#f7f1e237"],
    [0.46, "#fff9ed48"],
    [0.49, "#eedac336"],
    [0.59, "#e4e5ee16"],
    [0.8, "#c4e2f006"],
    [1, "#fff0"],
  ]);
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
  c.restore();
  if (state.captions) {
    panels.forEach((p, i) => {
      const t = ease(0.22 + i * 0.24, 0.34 + i * 0.24, phase);
      caption(c, p, state.people[i], t * hold, t);
    });
  }
}
