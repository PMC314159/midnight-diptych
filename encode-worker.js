let written = 0;
let format, width, height, encoder, gifTools, palette, fps;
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
        const first = written++ === 0;
        const indices = gifTools.applyPalette(rgba, palette, "rgb565");
        encoder.writeFrame(indices, width, height, {
          palette: first ? palette : undefined,
          delay: 1000 / fps,
          repeat: 0,
        });
      }
      postMessage({ type: "ready" });
    } else if (data.type === "finish") {
      let bytes;
      if (format === "mp4") {
        encoder.finalize();
        bytes = encoder.FS.readFile(encoder.outputFilename);
        encoder.delete();
      } else {
        encoder.finish();
        bytes = encoder.bytes();
      }
      postMessage({ type: "done", bytes }, [bytes.buffer]);
    }
  } catch (error) {
    postMessage({ type: "error", message: String(error.message || error) });
  }
};
