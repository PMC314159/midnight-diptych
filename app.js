import {
  W,
  heightFor,
  themes,
  makeBase,
  frame,
  thumbnail,
} from "./render.js?v=light2";
const $ = (id) => document.getElementById(id);
const glyphs = {
  download:
    '<path d="M12 3v11m-4-4 4 4 4-4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  sliders:
    '<path d="M3 7h6m5 0h7M3 17h10m5 0h3"/><circle cx="11.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  fall: '<path d="m13 3 1.5 4.5L19 9l-4.5 1.5L13 15l-1.5-4.5L7 9l4.5-1.5zM8 14l-3 4m7-1-3 4"/>',
  glow: '<path d="m10 4 2 5 5 2-5 2-2 5-2-5-5-2 5-2zm8 10 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/>',
  none: '<circle cx="12" cy="12" r="7.5"/><path d="m7 17 10-10"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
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
const effects = [
  ["fall", "빛가루"],
  ["glow", "잔광"],
  ["none", "없음"],
];
const originals = ["정희솔", "이자헌"],
  paths = ["./assets/heesol.png", "./assets/jaheon.png"];
const state = {
  theme: "blue",
  process: "window",
  captions: false,
  layout: "full",
  effect: "fall",
  density: 35,
  duration: 6,
  people: originals.map((name) => ({ name, quote: "" })),
};
const storageKey = "midnight-diptych-v2";
try {
  const saved = localStorage.getItem(storageKey);
  const old = JSON.parse(
    saved || localStorage.getItem("midnight-diptych-v1") || "{}",
  );
  if (saved && ["window", "loupe", "slide", "still"].includes(old.process))
    state.process = old.process;
  if (saved && ["still", "full"].includes(old.layout))
    state.layout = old.layout;
  if (saved && typeof old.captions === "boolean") state.captions = old.captions;
  if (themes.some((t) => t.id === old.theme)) state.theme = old.theme;
  if (effects.some(([id]) => id === old.effect)) state.effect = old.effect;
  if (Number.isFinite(old.density))
    state.density = Math.max(0, Math.min(100, old.density));
  if ([4, 6, 8].includes(old.duration)) state.duration = old.duration;
  state.people.forEach((p, i) => {
    for (const [key, max] of [
      ["name", 12],
      ["quote", 32],
    ])
      if (typeof old.people?.[i]?.[key] === "string")
        p[key] = old.people[i][key].slice(0, max);
  });
} catch {}
let base,
  images = [],
  playing = !matchMedia("(prefers-reduced-motion: reduce)").matches,
  phase = 0,
  last = 0,
  raf = 0;
const preview = $("preview");
function syncSize() {
  const h = heightFor(state.layout);
  preview.width = W;
  preview.height = h;
  $("largeCanvas").width = W;
  $("largeCanvas").height = h;
  $("viewer").style.aspectRatio = W + "/" + h;
  document.querySelector(".dimensions").textContent = W + " × " + h;
  $("layout").value = state.layout;
  spec();
}
$("layout").onchange = (e) => {
  state.layout = e.target.value;
  syncSize();
  change(true);
};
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
    b.setAttribute("aria-pressed", String(b.value === state[key]));
}
for (const button of $("processes").children) {
  button.onclick = () => {
    state.process = button.value;
    phase = 0;
    last = 0;
    mark("processes", "process");
    change(true);
  };
}
mark("processes", "process");
$("captions").checked = state.captions;
$("captions").onchange = (e) => {
  state.captions = e.target.checked;
  change(true);
};
for (const theme of themes) {
  const b = document.createElement("button");
  b.className = "theme";
  b.value = theme.id;
  const c = document.createElement("canvas");
  c.setAttribute("aria-hidden", "true");
  thumbnail(c, theme, images);
  b.append(c, theme.name);
  b.onclick = () => {
    state.theme = b.value;
    mark("themes", "theme");
    change(true);
  };
  $("themes").append(b);
}
for (const [id, name] of effects) {
  const b = document.createElement("button");
  b.className = "effect";
  b.value = id;
  b.innerHTML = icon(id) + name;
  b.onclick = () => {
    state.effect = id;
    mark("effects", "effect");
    density();
    change();
  };
  $("effects").append(b);
}
function density() {
  $("density").disabled = state.effect === "none";
  $("density").value = state.density;
  $("densityValue").textContent = state.density + "%";
  $("density").style.setProperty("--fill", state.density + "%");
}
$("density").oninput = (e) => {
  state.density = Number(e.target.value);
  density();
  change();
};
mark("themes", "theme");
mark("effects", "effect");
density();
state.people.forEach((person, i) => {
  const d = document.createElement("details");
  d.innerHTML =
    '<summary><img alt=""><span></span>' +
    icon("down") +
    '</summary><div class="fields"></div>';
  d.querySelector("img").src = paths[i];
  const caption = d.querySelector("summary span");
  caption.textContent = person.name || originals[i];
  for (const [key, desc, max] of [
    ["name", "이름", 12],
    ["quote", "대사", 32],
  ]) {
    const input = document.createElement("input"),
      label = document.createElement("label");
    input.type = "text";
    input.id = key + i;
    input.maxLength = max;
    input.value = person[key];
    input.placeholder =
      key === "quote" ? "대사 입력 (선택)" : "비우면 이름 숨김";
    input.autocomplete = "off";
    label.htmlFor = input.id;
    label.textContent = desc;
    input.oninput = () => {
      person[key] = input.value;
      state.captions = true;
      $("captions").checked = true;
      caption.textContent = person.name || originals[i];
      change(true);
    };
    d.querySelector(".fields").append(label, input);
  }
  $("people").append(d);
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
    w = mp4 ? W : 960;
  $("exportSpec").textContent =
    w +
    " × " +
    Math.round((heightFor(state.layout) * w) / W) +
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
    w = format === "mp4" ? W : 960,
    h = Math.round((w * heightFor(state.layout)) / W);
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
    worker = new Worker("./encode-worker.js?v=light2");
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
          link.download =
            "자정의 시간-" +
            themes.find((t) => t.id === state.theme).name +
            "." +
            format;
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
    // Include the developed colors even when frame zero is mostly monochrome.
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
syncSize();
syncDuration();
playback();
try {
  images = await Promise.all(
    paths.map(
      (src) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        }),
    ),
  );
  themes.forEach((t, i) =>
    thumbnail($("themes").children[i].querySelector("canvas"), t, images),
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
