import { $, API } from "./config.js";
import { api, el, num, stateBox } from "./util.js";
import { ICON_BACK, LS, isSaved, saveProgress, toggleSave, unfinished } from "./store.js";
import { epRow } from "./detail.js";
import { back, cur, open } from "./app.js";

/* pemutar */
export function kindOf(u, t) { t = String(t || "").toLowerCase(); if (/m3u8|mpegurl/.test(u.toLowerCase() + t)) return "hls"; if (/\.(mp4|webm|mkv)(\?|$)/i.test(u) || /mp4|webm|video\//.test(t)) return "mp4"; return "embed"; }
export function extractSources(root) {
  const out = [], seen = new Set(), keys = ["url", "stream_url", "video_url", "file", "src", "embed_url", "iframe", "link"];
  (function walk(n, c) {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { n.forEach(x => walk(x, c)); return; }
    const u = keys.map(k => n[k]).find(x => typeof x === "string" && /^https?:\/\//.test(x) && !/\.(jpe?g|png|webp|gif|vtt|srt|ass)(\?|$)/i.test(x));
    const q = n.quality || n.resolution || n.res || n.label || c.q || "", nm = n.server || n.provider || n.name || n.host || n.title || c.n || "";
    if (u && !seen.has(u)) { seen.add(u); out.push({ url: u, q: String(q), name: String(nm), kind: kindOf(u, n.type || n.mime || n.format) }); }
    for (const k in n) if (n[k] && typeof n[k] === "object") walk(n[k], { q, n: nm });
  })(root, {});
  const rank = s => (s.kind === "embed" ? 0 : 1e4) + (parseInt(s.q) || 0);
  return out.sort((a, b) => rank(b) - rank(a));
}
export function loadHls(v, url) {
  const run = () => { if (window.Hls && Hls.isSupported()) { const h = new Hls(); h.loadSource(url); h.attachMedia(v); h.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) v.dispatchEvent(new Event("error")); }); v._hls = h; } else v.src = url; };
  if (window.Hls) return run();
  const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.13/hls.min.js"; s.onload = run; s.onerror = () => v.dispatchEvent(new Event("error")); document.head.appendChild(s);
}
export function stopPlayer() { const b = $("#pvbox"); if (!b) return; b.querySelectorAll("video").forEach(v => { v.pause(); if (v._hls) v._hls.destroy(); v.removeAttribute("src"); v.load(); }); b.querySelectorAll("iframe").forEach(f => f.remove()); }
export async function playEpisode(det, ep) {
  if (cur !== "play") open("play"); else stopPlayer();
  const v = $("#v-play"); v.replaceChildren();
  const box = el("div", "pvbox"); box.id = "pvbox";
  const bk = el("button", "ico bk"); bk.setAttribute("aria-label", "Kembali"); bk.innerHTML = ICON_BACK; bk.onclick = back; box.appendChild(bk);
  const ld = stateBox("lantern", "Memuat video…"); ld.classList.add("pvl"); box.appendChild(ld);
  const bd = el("div", "pad pbody"), row = el("div", "prow2"), tt = el("div");
  const sv = el("button", "ico"); sv.setAttribute("aria-label", "Simpan"); sv.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M7 4h10v16l-5-4-5 4z"/></svg>';
  const sync = () => sv.style.color = isSaved(det.id) ? "var(--redt)" : ""; sync(); sv.onclick = () => { toggleSave(det); sync(); };
  const dt = el("button", "btn g sm", "Detail ›"); dt.onclick = back;
  tt.append(el("h2", "ptt", "Episode " + ep.num + " · " + det.title), el("div", "muted", [det.type, det.season, "Sub Indo"].filter(Boolean).join(" · ") + (det.rating ? "  ★ " + det.rating : "")));
  row.append(tt, sv, dt); const qr = el("div", "seg"); qr.hidden = true;
  const tools = el("div", "ptools"); let speed = +LS.get("kn_speed", 1) || 1;
  const vid = () => box.querySelector("video");
  const skip = n => { const v = vid(); if (v) v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - 1, v.currentTime + n)); };
  const tb = (txt, label, fn) => { const b = el("button", "", txt); b.setAttribute("aria-label", label); b.onclick = fn; tools.appendChild(b); return b; };
  tb("−10 dtk", "Mundur 10 detik", () => skip(-10)); tb("+10 dtk", "Maju 10 detik", () => skip(10)); tb("+85 dtk", "Lewati intro 85 detik", () => skip(85));
  const spd = tb(speed + "x", "Kecepatan putar", () => { const L = [1, 1.25, 1.5, 2, 0.75]; speed = L[(L.indexOf(speed) + 1) % L.length]; spd.textContent = speed + "x"; LS.set("kn_speed", speed); const v = vid(); if (v) v.playbackRate = speed; });
  const sh = el("div", "sh"), sl = el("div"); sl.append(el("h3", "", "Daftar Episode"), el("p", "", det.episodes.length + " episode · Sub Indo")); sh.appendChild(sl);
  const list = el("div", "list"); det.episodes.forEach((e, i) => list.appendChild(epRow(det, e, i === 0, e.id === ep.id)));
  bd.append(row, tools, qr, sh, list); v.append(box, bd); window.scrollTo(0, 0);
  const saved = LS.get("kn_hist", {})[det.id], resume = saved && saved.ep.id === ep.id && unfinished(saved) ? saved.pos : 0;
  let opts = [], idx = 0, last = 0;
  const errs = []; let dbgPre = null;
  const refreshDbg = () => { if (dbgPre) dbgPre.textContent = errs.map(e => e.t).join("\n\n") || "Tidak ada sumber video"; };
  const viaWorker = u => u.indexOf("https://anime.omnifylabs.sbs/proxy/stream/") === 0 ? API + u.slice("https://anime.omnifylabs.sbs".length) : u;
  const fail = () => {
    box.querySelectorAll("video,iframe").forEach(x => x.remove());
    const sb = stateBox("nine", "Video tidak bisa diputar di sini. Coba kualitas atau server lain."); sb.className = "state pvl"; box.appendChild(sb);
    const old = bd.querySelector(".dbg"); if (old) old.remove();
    const d = el("details", "dbg"), s = el("summary", "", "Info teknis (kirim ke pembuat)");
    dbgPre = el("pre"); d.append(s, dbgPre); refreshDbg();
    bd.insertBefore(d, bd.children[2] || null);
  };
  function use(i, at) {
    idx = i; const s = opts[i].src, u = viaWorker(s.url); stopPlayer(); box.querySelectorAll(".pvl").forEach(x => x.remove());
    [...qr.children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    if (s.kind === "embed") { const f = el("iframe"); f.src = s.url; f.allowFullscreen = true; f.allow = "autoplay; fullscreen; picture-in-picture"; f.referrerPolicy = "no-referrer"; box.prepend(f); return; }
    const vd = el("video"); vd.controls = true; vd.playsInline = true; vd.autoplay = true; vd.preload = "metadata"; vd.defaultPlaybackRate = speed; vd.playbackRate = speed;
    vd.addEventListener("loadedmetadata", () => { vd.playbackRate = speed; const p = at != null ? at : resume; if (p > 5 && p < vd.duration - 20) vd.currentTime = p; });
    vd.addEventListener("timeupdate", () => { if (Date.now() - last > 5000 && vd.duration) { last = Date.now(); saveProgress(det, ep, vd.currentTime, vd.duration); } });
    vd.addEventListener("ended", () => { if (vd.duration) saveProgress(det, ep, vd.duration, vd.duration); const n = det.episodes[det.episodes.indexOf(ep) - 1]; if (n) playEpisode(det, n); });
    vd.addEventListener("error", () => {
      const c = vd.error ? vd.error.code : "?", e = { t: (opts[idx] ? opts[idx].lab : "?") + " | " + s.kind + " | kode " + c + " | " + u.slice(0, 110) }; errs.push(e);
      if (errs.length === 1) fetch(u, { headers: { Range: "bytes=0-1" } }).then(async r => {
        const ct = r.headers.get("content-type") || ""; e.t += "\n-> HTTP " + r.status + " " + ct;
        if (/json|text/i.test(ct)) {
          const body = await r.text(); e.t += "\n-> isi: " + body.slice(0, 400);
          try { const more = extractSources(JSON.parse(body)).filter(x => x.url !== s.url && x.url !== u); if (more.length) { more.forEach(x => opts.push({ lab: "Resolved " + (x.q || x.kind), src: x })); use(opts.length - more.length); } } catch (_) {}
        }
      }).catch(x => { e.t += "\n-> tidak terbaca (" + x.message + ")"; }).then(refreshDbg);
      if (idx + 1 < opts.length) use(idx + 1, vd.currentTime); else fail();
    });
    box.prepend(vd); if (s.kind === "hls" && !vd.canPlayType("application/vnd.apple.mpegurl")) loadHls(vd, u); else vd.src = u;
  }
  try {
    const j = await api("/anime/episode", { id: ep.id }), srcs = extractSources(j);
    if (!srcs.length) { fail(); return; }
    const direct = srcs.filter(s => s.kind !== "embed"), embeds = srcs.filter(s => s.kind === "embed"), seen = new Set();
    direct.forEach(s => { const lab = s.q || s.name || "Auto"; if (seen.has(lab)) return; seen.add(lab); opts.push({ lab, src: s }); });
    embeds.forEach((s, n) => { const lab = (s.name || "Server") + " " + (n + 1); opts.push({ lab, src: s }); });
    opts.forEach((o, i) => { const b = el("button", "", o.lab); b.onclick = () => { const cv = box.querySelector("video"); use(i, cv ? cv.currentTime : null); }; qr.appendChild(b); });
    qr.hidden = opts.length < 2; use(0);
  } catch (e) { fail(); }
}
