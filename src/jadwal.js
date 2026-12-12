import { $, DAYS, TODAY } from "./config.js";
import { api, el, genres, num, posterBox, sectionHead, stateBox } from "./util.js";
import { pad2 } from "./store.js";
import { openDetail } from "./detail.js";

export let day = TODAY[0];
const cache = new Map(); let seq = 0;
const parseT = s => { const m = /(\d{1,2})[:.](\d{2})/.exec(String(s || "")); return m ? { h: +m[1], m: +m[2], txt: pad2(+m[1]) + ":" + m[2] } : null; };
const epOf = a => a.episode || a.current_episode;
const BUCKETS = [["Dini Hari", 0, 6], ["Pagi", 6, 11], ["Siang", 11, 15], ["Sore", 15, 18], ["Malam", 18, 24]];

function weekDates() {
  const n = new Date(), dow = (n.getDay() + 6) % 7;
  return DAYS.map((d, i) => new Date(n.getFullYear(), n.getMonth(), n.getDate() - dow + i).getDate());
}
export function buildDays() {
  const box = $("#days"); box.replaceChildren(); const dates = weekDates();
  DAYS.forEach((x, i) => {
    const b = el("button"); b.append(el("small", "", x[2]), el("b", "", pad2(dates[i]))); b.setAttribute("aria-pressed", String(x[0] === day));
    b.onclick = () => { day = x[0]; buildDays(); loadJadwal(); }; box.appendChild(b);
  });
}
function hotCard(r, on) {
  const a = r.a, c = el("button", "hotc" + (on ? " on" : "")), im = el("img"); im.alt = ""; im.src = a.poster || ""; im.onerror = () => im.remove(); c.appendChild(im);
  c.appendChild(el("span", "tm" + (on ? " red" : ""), r.t ? r.t.txt + " WIB" : "Segera"));
  if (epOf(a)) c.appendChild(el("span", "ep2", "EP " + epOf(a)));
  const tx = el("div", "tx"); tx.append(el("h4", "", a.title), el("small", "", [genres(a, 1), num(a.views) + " penonton"].filter(Boolean).join(" · "))); c.appendChild(tx);
  c.onclick = () => openDetail(a); return c;
}
function jrow(r) {
  const a = r.a, b = el("button", "jr"), tt = el("div", "tt"), bd = el("div", "bd");
  tt.append(el("b", "", r.t ? r.t.txt : "–"), el("small", "", r.t ? "WIB" : ""));
  bd.append(el("h4", "", a.title), el("small", "", [genres(a, 2), num(a.views) + " views"].filter(Boolean).join(" · ")));
  b.append(tt, posterBox(a, 0, 0), bd, el("span", "chip pr2", epOf(a) ? "EP " + epOf(a) : a.type || "TV")); b.onclick = () => openDetail(a); return b;
}
function group(body, name, note, rows) {
  const h = el("div", "jsh"); h.append(el("h3", "", name), el("span", "", note)); const l = el("div", "jl2"); rows.forEach(r => l.appendChild(jrow(r))); body.append(h, l);
}
function render(body, d, items) {
  body.replaceChildren(); $("#j-sub").textContent = items.length + " anime tayang hari " + d[1] + " (WIB)";
  if (!items.length) { body.appendChild(stateBox("sleep", "Belum ada jadwal di hari ini.")); return; }
  const rows = items.map(a => ({ a, t: parseT(a.air_time) })), hot = rows.slice().sort((x, y) => (y.a.views || 0) - (x.a.views || 0)).slice(0, 2);
  const hg = el("div", "hot"); hot.forEach((r, i) => hg.appendChild(hotCard(r, i === 0))); body.append(sectionHead("Tayang Paling Dinanti", "Paling banyak ditonton hari ini"), hg);
  BUCKETS.forEach(b => {
    const g = rows.filter(r => r.t && r.t.h >= b[1] && r.t.h < b[2]).sort((x, y) => x.t.h * 60 + x.t.m - (y.t.h * 60 + y.t.m)); if (!g.length) return;
    group(body, b[0], g[0].t.txt + " - " + g[g.length - 1].t.txt + " WIB · " + g.length + " anime", g);
  });
  const rest = rows.filter(r => !r.t); if (rest.length) group(body, "Segera", rest.length + " anime", rest);
}
export async function loadJadwal() {
  const body = $("#j-body"), d = DAYS.find(x => x[0] === day), my = ++seq;
  body.replaceChildren(stateBox("lantern", "Memuat jadwal…")); $("#j-sub").textContent = "";
  try {
    let items = cache.get(day);
    if (!items) {
      const j = await api("/anime/schedule", { day });
      items = Array.isArray(j.data) && j.data[0] && Array.isArray(j.data[0].items) ? j.data[0].items : (j.data && Array.isArray(j.data.items) ? j.data.items : []); cache.set(day, items);
    }
    if (my === seq) render(body, d, items);
  } catch (e) { if (my === seq) body.replaceChildren(stateBox("nine", "Gagal memuat jadwal.", loadJadwal)); }
}
