import { $, PLAY } from "./config.js";
import { api, card, el, genres, num, posterBox, stateBox } from "./util.js";
import { ICON_BACK, LS, isSaved, pad2, toggleSave } from "./store.js";
import { playEpisode } from "./player.js";
import { movie } from "./lists.js";
import { back, open } from "./app.js";

/* detail anime */
export function normEps(list) {
  return (Array.isArray(list) ? list : []).map((e, i) => ({
    id: String(e.episode_id || e.id || e.slug || ""), num: +(e.episode_number || e.number || e.episode) || i + 1,
    title: e.title || e.name || "", ago: e.uploaded_ago || e.time_ago || e.relative_time || e.released_ago || e.ago || "",
    dur: e.duration || e.length || e.runtime || "", thumb: e.thumbnail || e.thumb || e.image || e.screenshot || ""
  })).filter(e => e.id).sort((x, y) => y.num - x.num);
}
export function openDetail(a, opt) { open("detail"); loadDetail(a, opt || {}); }
export async function loadDetail(a, opt) {
  const v = $("#v-detail"); v.replaceChildren(stateBox("lantern", "Memuat detail…"));
  try {
    const j = await api("/anime/detail", { id: a.id }), d = j && j.data && !Array.isArray(j.data) ? j.data : j;
    const det = Object.assign({}, a, d); det.episodes = normEps(d.episodes || d.episode_list || d.chapters);
    renderDetail(det);
    const eps = det.episodes, t = opt.epId ? eps.find(e => e.id === opt.epId) : opt.latest ? eps[0] : null;
    if (t) playEpisode(det, t);
  } catch (e) { v.replaceChildren(stateBox("nine", "Gagal memuat detail.", () => loadDetail(a, opt))); }
}
export function epRow(det, e, latest, active) {
  const r = el("button", "ep" + (active ? " on" : "")), th = el("div", "et"), im = el("img"); im.alt = ""; im.loading = "lazy"; im.src = e.thumb || det.banner || det.poster || ""; im.onerror = () => im.remove(); th.appendChild(im);
  if (e.dur) th.appendChild(el("span", "eps", e.dur));
  const b = el("div", "eb"); b.append(el("small", "", active ? "DIPUTAR" : "Episode " + pad2(e.num) + (latest ? " · Terbaru" : "")), el("h4", "", e.title || "Episode " + e.num), el("span", "", [e.ago, "Sub Indo"].filter(Boolean).join(" · ")));
  const p = el("span", "pl"); p.innerHTML = PLAY; r.append(th, b, p); r.onclick = () => playEpisode(det, e); return r;
}
export function renderDetail(det) {
  const v = $("#v-detail"); v.replaceChildren();
  const hero = el("div", "dh"), bg = el("img"); bg.alt = ""; bg.src = det.banner || det.poster || ""; bg.onerror = () => bg.remove(); hero.appendChild(bg);
  const bk = el("button", "ico bk"); bk.setAttribute("aria-label", "Kembali"); bk.innerHTML = ICON_BACK; bk.onclick = back; hero.appendChild(bk); v.appendChild(hero);
  const w = el("div", "pad dbody"), top = el("div", "dtop"), pb = posterBox(det, 0, 0); pb.classList.add("dp");
  const inf = el("div", "dinf"), ch = el("div", "chips"), done = /complet|selesai|tamat/i.test(det.status || "");
  if (det.status) ch.appendChild(el("span", "chip " + (done ? "grn" : "red"), det.status));
  ch.appendChild(el("span", "muted", [det.type, det.season].filter(Boolean).join(" · ")));
  const rt = el("div", "rt"); rt.append(el("b", "", "★ " + (det.rating || "–")), " · " + num(det.views) + " penonton · " + num(det.favorites) + " fav");
  inf.append(ch, el("h1", "", det.title), el("div", "muted", [(det.alt_titles || [])[0], det.duration, det.studio].filter(Boolean).join(" · ")), rt);
  top.append(pb, inf); w.appendChild(top);
  const eps = det.episodes, hist = LS.get("kn_hist", {})[det.id], first = eps[eps.length - 1], cont = hist && eps.find(e => e.id === hist.ep.id), tgt = cont || first;
  const isMovie = /movie|film/i.test(det.type || "") || eps.length === 1, acts = el("div", "acts");
  const wb = el("button", "btn grow", !tgt ? "Belum ada episode" : isMovie ? "▶  Tonton Movie" : "▶  " + (cont ? "Lanjut Ep " : "Tonton Ep ") + tgt.num);
  if (tgt) wb.onclick = () => playEpisode(det, tgt); else wb.disabled = true;
  const sv = el("button", "btn g"), setSv = () => sv.textContent = isSaved(det.id) ? "Tersimpan ✓" : "Simpan"; setSv(); sv.onclick = () => { toggleSave(det); setSv(); };
  acts.append(wb, sv); w.appendChild(acts);
  const gc = el("div", "chips gc"); (det.genres || []).forEach(t => gc.appendChild(el("span", "chip", t))); w.appendChild(gc);
  if (det.synopsis || det.description) {
    const p = el("p", "syn clamp", det.synopsis || det.description), tg = el("button", "lnk", "Baca selengkapnya");
    tg.onclick = () => { p.classList.toggle("clamp"); tg.textContent = p.classList.contains("clamp") ? "Baca selengkapnya" : "Tutup"; };
    const h = el("div", "sh"); h.appendChild(el("h3", "", "Sinopsis")); w.append(h, p, tg);
  }
  const h2 = el("div", "sh"), l = el("div"); l.append(el("h3", "", "Daftar Episode"), el("p", "", eps.length + " Episode · Sub Indo")); h2.appendChild(l); w.appendChild(h2);
  const list = el("div", "list"); eps.forEach((e, i) => list.appendChild(epRow(det, e, i === 0, false))); if (!eps.length) list.appendChild(stateBox("sleep", "Episode belum tersedia.")); w.appendChild(list);
  const rel = (Array.isArray(det.relations) ? det.relations : []).map(r => ({ id: r.id || r.anime_id || r.slug, title: r.title, poster: r.poster, rating: r.rating || r.score, type: r.type })).filter(r => r.id);
  if (rel.length) { const hh = el("div", "sh"); hh.appendChild(el("h3", "", "Terkait")); const rl = el("div", "rail"); rel.forEach(r => rl.appendChild(card(r))); w.append(hh, rl); }
  v.appendChild(w);
}
