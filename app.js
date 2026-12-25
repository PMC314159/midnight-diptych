import { borders } from "./borders.js?v=border1";
import {
  W,
  H,
  GIF_WIDTH,
  characters,
  makeBase,
  frame,
} from "./poster.js?v=border1";
const $ = (id) => document.getElementById(id);
const glyphs = {
  download:
    '<path d="M12 3v11m-4-4 4 4 4-4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  sliders:
    '<path d="M3 7h6m5 0h7M3 17h10m5 0h3"/><circle cx="11.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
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
const storageKey = "midnight-diptych-diagonal-v1";
const state = {
  top: 0,
  border: "twin",
  display: "sequence",
  duration: 6,
  people: characters.map(({ name, quote }) => ({ name, quote })),
};
try {
  const saved = localStorage.getItem(storageKey);
  const old = JSON.parse(
    saved || localStorage.getItem("midnight-diptych-v2") || "{}",
  );
  if (borders.some(([key]) => key === old.border)) state.border = old.border;
  if (old.top === 1) state.top = 1;
  if (["sequence", "both", "off"].includes(old.display))
    state.display = old.display;
  if ([4, 6, 8].includes(old.duration)) state.duration = old.duration;
  state.people.forEach((p, i) => {
    const existing = old.people?.[saved ? i : 1 - i];
    if (typeof existing?.name === "string") p.name = existing.name.slice(0, 12);
    if (typeof existing?.quote === "string" && (saved || existing.quote.trim()))
      p.quote = existing.quote.slice(0, 48);
  });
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
function setChoices(group, key, decode) {
  for (const b of $(group).children) {
    b.onclick = () => {
      state[key] = decode(b.value);
      mark(group, key);
      phase = playing ? 0 : 0.7;
      last = 0;
      change(key === "top");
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
for (const button of $("border").children) {
  button.onclick = () => {
    state.border = button.value;
    mark("border", "border");
    change(true);
  };
}
mark("border", "border");
setChoices("order", "top", Number);
setChoices("display", "display", String);
state.people.forEach((person, i) => {
  const section = document.createElement("section");
  const header = document.createElement("h3"),
    avatar = new Image();
  avatar.src = characters[i].src;
  avatar.alt = "";
  header.append(avatar, characters[i].name);
  section.append(header);
  for (const [key, title, max] of [
    ["name", "보낸 사람", 12],
    ["quote", "메시지", 48],
  ]) {
    const label = document.createElement("label"),
      input = document.createElement("input");
    input.type = "text";
    input.id = key + i;
    input.value = person[key];
    input.maxLength = max;
    input.placeholder =
      key === "quote" ? "비우면 여백으로 남아요" : "이름 숨김";
    label.htmlFor = input.id;
    label.textContent = title;
    input.oninput = () => {
      person[key] = input.value;
      persist();
      paint();
    };
    section.append(label, input);
  }
  $("people").append(section);
});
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
    Math.round((H * w) / W) +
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
    h = Math.round((w * H) / W);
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
    worker = new Worker("./encode-worker.js?v=border1");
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
          link.download = "자정의 시간-대각선 대화." + format;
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
    // Sample the illustrations and both messages for the shared GIF palette.
    let sample;
    if (format === "gif") {
      const sw = 240,
        sh = Math.round((sw * h) / w);
      const sheet = document.createElement("canvas");
      sheet.width = sw * 2;
      sheet.height = sh * 2;
      const sc = sheet.getContext("2d", { willReadFrequently: true });
      [0, 0.26, 0.54, 0.82].forEach((phase, i) => {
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
spec();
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
  base = makeBase(images, state);
  $("loading").hidden = true;
  $("openExport").disabled = false;
  paint();
  playback();
} catch {
  $("loading").textContent =
    "일러스트를 불러오지 못했어요. 페이지를 새로고침해 주세요.";
}
