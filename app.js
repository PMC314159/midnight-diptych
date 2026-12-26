import { borders } from "./borders.js?v=night1";
import {
  W,
  layouts,
  GIF_WIDTH,
  characters,
  makeBase,
  frame,
} from "./poster.js?v=night1";
const $ = (id) => document.getElementById(id);
const glyphs = {
  download:
    '<path d="M12 3v11m-4-4 4 4 4-4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
};
function icon(key) {
  return (
    '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6">' +
    glyphs[key] +
    "</svg>"
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((i) => (i.outerHTML = icon(i.dataset.icon)));
const storageKey = "midnight-diptych-hour-v3";
const state = { layout: "wallpaper", border: "twin", duration: 6 };
try {
  const saved = localStorage.getItem(storageKey);
  const old = JSON.parse(
    saved || localStorage.getItem("midnight-diptych-hour-v2") || "{}",
  );
  if (saved && Object.hasOwn(layouts, old.layout)) state.layout = old.layout;
  if (borders.some(([key]) => key === old.border)) state.border = old.border;
  if ([4, 6, 8].includes(old.duration)) state.duration = old.duration;
} catch {}
let base,
  images = [],
  playing = !matchMedia("(prefers-reduced-motion: reduce)").matches,
  phase = playing ? 0 : 0.7,
  last = 0,
  raf = 0;
const preview = $("preview");
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {}
}
function change(rebuild = false) {
  persist();
  if (rebuild && images.length) base = makeBase(images, state);
  paint();
}
function paint() {
  if (!base) return;
  frame(preview, base, state, phase);
  if ($("largeView").open)
    $("largeCanvas").getContext("2d").drawImage(preview, 0, 0);
  const ms = phase * state.duration * 1000;
  $("seek").value = Math.round(ms);
  $("clock").textContent = "0:0" + Math.floor(ms / 1000);
  $("seek").style.setProperty("--fill", phase * 100 + "%");
}
function tick(now) {
  if (!playing || document.hidden) {
    raf = 0;
    return;
  }
  if (!last || now - last >= 1000 / 30) {
    if (last) phase = (phase + (now - last) / (state.duration * 1000)) % 1;
    last = now;
    paint();
  }
  raf = requestAnimationFrame(tick);
}
function playback() {
  cancelAnimationFrame(raf);
  last = 0;
  $("play").innerHTML = icon(playing ? "pause" : "play");
  $("play").setAttribute("aria-label", playing ? "일시 정지" : "재생");
  if (playing && base && !document.hidden) raf = requestAnimationFrame(tick);
}
document.addEventListener("visibilitychange", playback);
$("play").onclick = () => {
  playing = !playing;
  playback();
};
$("seek").oninput = (e) => {
  phase = Number(e.target.value) / (state.duration * 1000);
  last = 0;
  paint();
};
$("expand").onclick = () => {
  $("largeView").showModal();
  paint();
};
$("closeLarge").onclick = () => $("largeView").close();
function mark(group, key) {
  for (const b of $(group).children)
    b.setAttribute("aria-pressed", String(b.value === String(state[key])));
}
function syncLayout() {
  const h = layouts[state.layout];
  for (const canvas of [preview, $("largeCanvas")]) {
    canvas.width = W;
    canvas.height = h;
  }
  $("viewer").style.setProperty("--aspect", W + "/" + h);
  $("viewer").style.setProperty("--ratio", W / h);
  $("largeView").style.setProperty("--ratio", W / h);
  $("dimensions").textContent = W + " × " + h;
  spec();
}
function setChoices(group, key) {
  for (const b of $(group).children) {
    b.onclick = () => {
      if (state[key] === b.value) return;
      state[key] = b.value;
      mark(group, key);
      if (key === "layout") syncLayout();
      phase = playing ? 0 : 0.7;
      last = 0;
      change(key === "layout");
    };
  }
  mark(group, key);
}
for (const [value, title] of borders) {
  const button = document.createElement("button");
  button.value = value;
  button.textContent = title;
  $("border").append(button);
}
setChoices("border", "border");
setChoices("layout", "layout");
let worker = null,
  downloadUrl = "",
  resume = false;
const dialog = $("exportDialog");
function syncDuration() {
  $("duration").value = state.duration;
  $("seek").max = state.duration * 1000;
  $("endTime").textContent = "0:0" + state.duration;
}
function spec() {
  const mp4 = $("format").value === "mp4",
    w = mp4 ? W : GIF_WIDTH;
  $("exportSpec").textContent =
    w +
    " × " +
    Math.round((layouts[state.layout] * w) / W) +
    (mp4 ? " px · 25 fps" : " px · 12.5 fps · 무한 반복");
}
function clearDownload() {
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = "";
  $("downloadAgain").hidden = true;
  $("downloadAgain").removeAttribute("href");
  $("exportStatus").textContent = "";
  $("progress").hidden = true;
}
function busy(value) {
  $("save").disabled = value;
  $("format").disabled = value;
  $("duration").disabled = value;
  $("closeExport").setAttribute(
    "aria-label",
    value ? "저장 취소 및 닫기" : "닫기",
  );
}
function cleanWorker() {
  if (worker) {
    worker.terminate();
    worker = null;
  }
  busy(false);
}
$("openExport").onclick = () => {
  clearDownload();
  resume = playing;
  playing = false;
  playback();
  dialog.showModal();
};
$("closeExport").onclick = () => dialog.close();
dialog.addEventListener("close", () => {
  cleanWorker();
  playing = resume;
  playback();
});
$("format").onchange = () => {
  clearDownload();
  spec();
};
$("duration").onchange = (e) => {
  state.duration = Number(e.target.value);
  clearDownload();
  syncDuration();
  change();
};
$("save").onclick = () => {
  clearDownload();
  busy(true);
  const format = $("format").value,
    w = format === "mp4" ? W : GIF_WIDTH,
    h = Math.round((w * layouts[state.layout]) / W);
  const fps = format === "mp4" ? 25 : 12.5,
    total = state.duration * fps;
  const buffer = document.createElement("canvas");
  buffer.width = w;
  buffer.height = h;
  const ctx = buffer.getContext("2d", { willReadFrequently: true }),
    back = makeBase(images, state, w);
  let sent = 0;
  function failed(err) {
    console.error(err);
    cleanWorker();
    $("progress").hidden = true;
    $("exportStatus").textContent =
      "저장 중 오류가 발생했어요. 다시 시도해 주세요.";
  }
  try {
    worker = new Worker("./encode-worker.js?v=night1");
    worker.onerror = failed;
    worker.onmessage = ({ data }) => {
      try {
        if (data.type === "error") return failed(data.message);
        if (data.type === "done") {
          const blob = new Blob([data.bytes], {
            type: format === "mp4" ? "video/mp4" : "image/gif",
          });
          downloadUrl = URL.createObjectURL(blob);
          const link = $("downloadAgain");
          link.href = downloadUrl;
          link.download = "Midnight Hour." + format;
          link.hidden = false;
          link.click();
          cleanWorker();
          $("progress").value = 100;
          $("exportStatus").textContent = "저장 파일이 준비됐어요.";
          return;
        }
        $("progress").value = (100 * sent) / total;
        if (sent === total) {
          $("exportStatus").textContent = "파일을 마무리하는 중…";
          worker.postMessage({ type: "finish" });
          return;
        }
        frame(buffer, back, state, sent / total);
        const bytes = ctx.getImageData(0, 0, w, h).data.buffer;
        worker.postMessage({ type: "frame", buffer: bytes }, [bytes]);
        sent++;
      } catch (error) {
        failed(error);
      }
    };
    $("progress").value = 0;
    $("progress").hidden = false;
    $("exportStatus").textContent = "애니메이션을 만드는 중…";
    // Sample the illustrations and the completed lettering for the shared GIF palette.
    let sample;
    if (format === "gif") {
      const sw = 240,
        sh = Math.round((sw * h) / w);
      const sheet = document.createElement("canvas");
      sheet.width = sw * 2;
      sheet.height = sh * 2;
      const sc = sheet.getContext("2d", { willReadFrequently: true });
      [0.06, 0.42, 0.55, 0.78].forEach((phase, i) => {
        frame(buffer, back, state, phase);
        sc.drawImage(buffer, (i % 2) * sw, Math.floor(i / 2) * sh, sw, sh);
      });
      sample = sc.getImageData(0, 0, sheet.width, sheet.height).data.buffer;
    }
    worker.postMessage(
      { type: "start", format, width: w, height: h, fps, sample },
      sample ? [sample] : [],
    );
  } catch (error) {
    failed(error);
  }
};
syncLayout();
syncDuration();
playback();
try {
  images = await Promise.all(
    characters
      .map(({ src }) => src)
      .map(
        (src) =>
          new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
          }),
      ),
  );
  await Promise.all([
    document.fonts.load('500 62px "Cormorant Garamond"'),
    document.fonts.load('italic 500 62px "Cormorant Garamond"'),
  ]).catch(() => {});
  base = makeBase(images, state);
  $("loading").hidden = true;
  $("openExport").disabled = false;
  paint();
  playback();
} catch {
  $("loading").textContent =
    "일러스트를 불러오지 못했어요. 페이지를 새로고침해 주세요.";
}
