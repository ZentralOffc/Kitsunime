import { el } from "./util.js";
import { ICON_BACK, LS, pad2 } from "./store.js";

const I = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  back10: '<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="16.5" font-size="7" text-anchor="middle" font-weight="700">10</text></svg>',
  fwd10: '<svg viewBox="0 0 24 24"><path d="M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><text x="12" y="16.5" font-size="7" text-anchor="middle" font-weight="700">10</text></svg>',
  fs: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const SPEEDS = [1, 1.25, 1.5, 2, 0.75];
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ":" + pad2(m) : pad2(m)) + ":" + pad2(s % 60); };
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
document.addEventListener("fullscreenchange", () => { if (!fsEl()) { try { screen.orientation.unlock(); } catch (e) {} } });

/* Kontrol pemutar di atas video: ketuk 2x kiri/kanan untuk loncat 10 detik (ketukan beruntun menambah),
   ketuk 2x tengah untuk putar/jeda, ketuk sekali untuk menampilkan/menyembunyikan kontrol. */
export function makeControls(box, o) {
  let holdT = 0, holding = false, noClick = 0, sx = 0, sy = 0, v = null, speed = +LS.get("kn_speed", 1) || 1, hideT = 0, tapT = 0, lastTap = 0, lastSide = 0, chainUntil = 0, acc = 0, drag = false;
  const ov = el("div", "pov"); ov.hidden = true;
  const top = el("div", "pt2 pc"), mid = el("div", "pm pc"), bot = el("div", "pb2 pc"), rip = el("div", "rip"), spin = el("div", "spin"), boost = el("div", "boost", "2x »");
  const btn = (cls, html, label, fn) => { const b = el("button", cls); b.innerHTML = html; b.setAttribute("aria-label", label); b.onclick = fn; return b; };
  const seek = n => { if (!v) return; const d = v.duration || 1e9; v.currentTime = Math.max(0, Math.min(d - 0.5, v.currentTime + n)); upd(); };
  const toggle = () => { if (!v) return; if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause(); };
  const title = el("b", "", o.title || ""), spd = el("button", "spd", speed + "x");
  spd.setAttribute("aria-label", "Kecepatan putar");
  spd.onclick = () => { speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; spd.textContent = speed + "x"; LS.set("kn_speed", speed); if (v) v.playbackRate = speed; showUI(); };
  top.append(title, spd);
  const pp = btn("big", I.play, "Putar atau jeda", toggle);
  mid.append(btn("", I.back10, "Mundur 10 detik", () => seek(-10)), pp, btn("", I.fwd10, "Maju 10 detik", () => seek(10)));
  const tm = el("small", "", "00:00 / 00:00"), bar = el("input"); bar.type = "range"; bar.min = 0; bar.max = 1000; bar.value = 0; bar.setAttribute("aria-label", "Posisi video");
  bar.addEventListener("input", () => { drag = true; if (v && v.duration) tm.textContent = fmt(bar.value / 1000 * v.duration) + " / " + fmt(v.duration); showUI(); });
  bar.addEventListener("change", () => { if (v && v.duration) v.currentTime = bar.value / 1000 * v.duration; drag = false; });
  const fsb = btn("fs", I.fs, "Layar penuh", toggleFs);
  bot.append(tm, bar, fsb);
  const skipb = btn("skipb pc", "Lewati +85 dtk", "Lewati intro 85 detik", () => seek(85)); skipb.textContent = "Lewati +85 dtk";
  ov.append(top, mid, bot, skipb, rip, spin, boost); box.appendChild(ov);

  function upd() { if (!v) return; const d = v.duration || 0; if (!drag) { bar.value = d ? Math.round(v.currentTime / d * 1000) : 0; tm.textContent = fmt(v.currentTime) + " / " + fmt(d); } }
  function showUI() { ov.classList.add("on"); box.classList.toggle("ui-off", false); clearTimeout(hideT); if (v && !v.paused) hideT = setTimeout(hideUI, 3000); }
  function hideUI() { ov.classList.remove("on"); box.classList.toggle("ui-off", true); }
  function showRip(side, secs) { rip.className = "rip " + (side < 0 ? "l" : "r"); rip.textContent = (side < 0 ? "« " : "") + secs + " dtk" + (side > 0 ? " »" : ""); void rip.offsetWidth; rip.className += " go"; }
  function toggleFs() {
    if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const rq = box.requestFullscreen || box.webkitRequestFullscreen;
    if (rq) { Promise.resolve(rq.call(box)).then(() => { try { screen.orientation.lock("landscape").catch(() => {}); } catch (e) {} }).catch(() => {}); }
    else if (v && v.webkitEnterFullscreen) v.webkitEnterFullscreen();
  }

  /* tekan & tahan di layar: putar 2x selama ditahan */
  const endHold = () => { clearTimeout(holdT); holdT = 0; if (holding) { holding = false; if (v) v.playbackRate = speed; boost.classList.remove("on"); noClick = Date.now() + 400; } };
  ov.addEventListener("pointerdown", e => {
    if (e.target && e.target.closest && e.target.closest("button,input")) return;
    sx = e.clientX; sy = e.clientY; clearTimeout(holdT);
    holdT = setTimeout(() => { if (!v) return; holding = true; clearTimeout(tapT); lastTap = 0; v.playbackRate = 2; boost.classList.add("on"); }, 450);
  });
  ov.addEventListener("pointermove", e => { if (!holding && holdT && (Math.abs(e.clientX - sx) > 12 || Math.abs(e.clientY - sy) > 12)) { clearTimeout(holdT); holdT = 0; } });
  ["pointerup", "pointercancel", "pointerleave"].forEach(t => ov.addEventListener(t, endHold));
  ov.addEventListener("contextmenu", e => e.preventDefault());

  ov.addEventListener("click", e => {
    if (Date.now() < noClick) return;
    if (e.target && e.target.closest && e.target.closest("button,input")) { showUI(); return; }
    const r = ov.getBoundingClientRect(), x = (e.clientX - r.left) / (r.width || 1), side = x < 0.35 ? -1 : x > 0.65 ? 1 : 0, now = Date.now();
    if (side && ((now - lastTap < 280 && side === lastSide) || now < chainUntil)) {
      clearTimeout(tapT); if (now > chainUntil || side !== lastSide) acc = 0; acc += 10; seek(side * 10); showRip(side, acc); chainUntil = now + 700; lastTap = now; lastSide = side; return;
    }
    if (!side && now - lastTap < 280) { clearTimeout(tapT); toggle(); lastTap = 0; return; }
    lastTap = now; lastSide = side; clearTimeout(tapT); tapT = setTimeout(() => (ov.classList.contains("on") ? hideUI() : showUI()), 260);
  });

  return {
    speed: () => speed,
    off() { ov.hidden = true; clearTimeout(hideT); box.classList.toggle("ui-off", false); },
    bind(vd) {
      v = vd; vd.playbackRate = speed; ov.hidden = false; pp.innerHTML = I.play; showUI();
      ["timeupdate", "durationchange", "loadedmetadata"].forEach(t => vd.addEventListener(t, upd));
      vd.addEventListener("play", () => { pp.innerHTML = I.pause; showUI(); });
      vd.addEventListener("pause", () => { pp.innerHTML = I.play; clearTimeout(hideT); ov.classList.add("on"); box.classList.toggle("ui-off", false); });
      vd.addEventListener("ended", () => { pp.innerHTML = I.play; showUI(); });
      vd.addEventListener("waiting", () => spin.classList.add("on"));
      ["playing", "canplay", "error"].forEach(t => vd.addEventListener(t, () => spin.classList.remove("on")));
      upd();
    },
  };
}
