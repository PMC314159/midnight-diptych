const white = (data, offset) => {
  const r = data[offset],
    g = data[offset + 1],
    b = data[offset + 2];
  return Math.min(r, g, b) >= 247 && Math.max(r, g, b) - Math.min(r, g, b) <= 7;
};

// The supplied portraits have white paper around the ink. Follow that paper
// from the perimeter and from the known openings between body and arms.
export function cutout(image, openings) {
  const canvas = document.createElement("canvas");
  const w = (canvas.width = image.naturalWidth);
  const h = (canvas.height = image.naturalHeight);
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.drawImage(image, 0, 0);
  const pixels = c.getImageData(0, 0, w, h);
  const rgba = pixels.data;
  const size = w * h;
  const distance = new Uint8Array(size);
  const queue = new Int32Array(size);
  let count = 0;

  function push(index, level) {
    if (distance[index] || (level === 1 && !white(rgba, index * 4))) return;
    distance[index] = level;
    queue[count++] = index;
  }
  function neighbors(index, level) {
    const x = index % w;
    if (x > 0) push(index - 1, level);
    if (x < w - 1) push(index + 1, level);
    if (index >= w) push(index - w, level);
    if (index < size - w) push(index + w, level);
  }
  for (let x = 0; x < w; x++) {
    push(x, 1);
    push(size - w + x, 1);
  }
  for (let y = 1; y < h - 1; y++) {
    push(y * w, 1);
    push((y + 1) * w - 1, 1);
  }
  for (const [x, y] of openings) push(y * w + x, 1);
  let cursor = 0;
  while (cursor < count) neighbors(queue[cursor++], 1);

  // Mark two rings of ink so its antialiased edge can be separated from white.
  const paperCount = count;
  for (let i = 0; i < paperCount; i++) neighbors(queue[i], 2);
  const firstRingEnd = count;
  for (let i = paperCount; i < firstRingEnd; i++) neighbors(queue[i], 3);

  const source = new Uint8ClampedArray(rgba);
  for (let i = 0; i < paperCount; i++) rgba[queue[i] * 4 + 3] = 0;
  for (let i = paperCount; i < count; i++) {
    const p = queue[i],
      offset = p * 4,
      x = p % w,
      y = Math.floor(p / w);
    const low = Math.min(
      source[offset],
      source[offset + 1],
      source[offset + 2],
    );
    let ink = low;
    for (let yy = Math.max(0, y - 3); yy <= Math.min(h - 1, y + 3); yy++) {
      for (let xx = Math.max(0, x - 3); xx <= Math.min(w - 1, x + 3); xx++) {
        const q = (yy * w + xx) * 4;
        ink = Math.min(ink, source[q], source[q + 1], source[q + 2]);
      }
    }
    // Unmix the original white matte at the edge, preserving white inside.
    const coverage = Math.min(1, (255 - low) / Math.max(1, (255 - ink) * 0.94));
    if (coverage < 0.02) {
      rgba[offset + 3] = 0;
      continue;
    }
    for (let k = 0; k < 3; k++)
      rgba[offset + k] = 255 + (source[offset + k] - 255) / coverage;
    rgba[offset + 3] = source[offset + 3] * coverage;
  }
  c.putImageData(pixels, 0, 0);
  return canvas;
}
