let written = 0;
let format, width, height, encoder, gifTools, palette, fps;
let previousPixels,
  pendingIndices,
  pendingFrames = 0;
function identical(a, b) {
  if (!b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
function flushGifFrame() {
  if (!pendingFrames) return;
  encoder.writeFrame(pendingIndices, width, height, {
    palette: written++ === 0 ? palette : undefined,
    delay: (pendingFrames * 1000) / fps,
    repeat: 0,
  });
  pendingFrames = 0;
}
self.onmessage = async ({ data }) => {
  try {
    if (data.type === "start") {
      ({ format, width, height, fps } = data);
      if (format === "mp4") {
        importScripts("./vendor/h264.js");
        encoder = await HME.createH264MP4Encoder();
        Object.assign(encoder, {
          width,
          height,
          frameRate: fps,
          quantizationParameter: 20,
          speed: 6,
          groupOfPictures: fps,
        });
        encoder.initialize();
      } else {
        gifTools = await import("./vendor/gifenc.mjs");
        encoder = gifTools.GIFEncoder();
        palette = gifTools.quantize(new Uint8Array(data.sample), 256, {
          format: "rgb565",
        });
      }
      postMessage({ type: "ready" });
    } else if (data.type === "frame") {
      const rgba = new Uint8Array(data.buffer);
      if (format === "mp4") encoder.addFrameRgba(rgba);
      else {
        const pixels = new Uint32Array(data.buffer);
        if (!identical(pixels, previousPixels)) {
          flushGifFrame();
          pendingIndices = gifTools.applyPalette(rgba, palette, "rgb565");
          previousPixels = pixels;
        }
        pendingFrames++;
      }
      postMessage({ type: "ready" });
    } else if (data.type === "finish") {
      let bytes;
      if (format === "mp4") {
        encoder.finalize();
        bytes = encoder.FS.readFile(encoder.outputFilename);
        encoder.delete();
      } else {
        flushGifFrame();
        encoder.finish();
        bytes = encoder.bytes();
      }
      postMessage({ type: "done", bytes }, [bytes.buffer]);
    }
  } catch (error) {
    postMessage({ type: "error", message: String(error.message || error) });
  }
};
