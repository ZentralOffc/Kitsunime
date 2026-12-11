import { $, IMG, TODAY } from "./config.js";
import { api, card, el, genres, num, skel, stateBox, strip, ticket, upcoming } from "./util.js";
import { LS, unfinished } from "./store.js";
import { openDetail } from "./detail.js";
import { lst } from "./lists.js";
import { day } from "./jadwal.js";
import { go, open } from "./app.js";

/* hero */
export let slideN = 0, paused = false;
export function slide(a, i) {
  const s = el("div", "slide"), im = el("img", "bg"); im.alt = ""; im.src = a.banner || a.poster || ""; im.onerror = () => im.remove(); s.appendChild(im);
  const f = el("div", "info"), c = el("div", "chips");
  c.appendChild(el("span", "chip red", "Populer #" + (i + 1) + (a.type ? " · " + a.type : "")));
  if (a.rating) c.appendChild(el("span", "chip dk", "★ " + a.rating));
  if (a.current_episode) c.appendChild(el("span", "muted", a.current_episode + " Episode"));
  const ac = el("div", "acts"), w = el("button", "btn grow", "▶  Tonton Ep " + (a.current_episode || 1)); w.onclick = () => openDetail(a, { latest: true });
  const d = el("button", "btn g", "Detail"); d.onclick = () => openDetail(a); ac.append(w, d);
  f.append(c, el("h2", "", a.title), el("p", "", genres(a, 4)), ac); s.appendChild(f); return s;
}
export function buildHero(items) {
  const tr = $("#track"), dt = $("#dots"); tr.replaceChildren(); dt.replaceChildren();
  const w = el("div", "slide welcome"), m = el("img", "m"); m.src = IMG.hero; m.alt = "Maskot Kitsunime, rubah putih bertopeng kitsune"; w.appendChild(m);
  const f = el("div", "info"), b = el("button", "btn", "Mulai jelajah"); b.onclick = () => $("#secs").scrollIntoView({ behavior: "smooth" });
  f.append(el("div", "chips").appendChild(el("span", "chip red", "Selamat datang")).parentNode, el("h2", "", "Tenang, tontonan menunggu."), el("p", "", "Anime terbaru dan terpopuler, dalam satu tempat."), el("div", "acts")); f.lastChild.appendChild(b); w.appendChild(f); tr.appendChild(w);
  items.forEach((a, i) => tr.appendChild(slide(a, i)));
  slideN = tr.children.length; for (let i = 0; i < slideN; i++) dt.appendChild(el("i", i ? "" : "on"));
}
$("#track").addEventListener("scroll", () => { const t = $("#track"), k = Math.round(t.scrollLeft / t.clientWidth); [...$("#dots").children].forEach((d, i) => d.className = i === k ? "on" : ""); });
["touchstart", "pointerdown"].forEach(ev => $("#track").addEventListener(ev, () => paused = true)); ["touchend", "pointerup"].forEach(ev => $("#track").addEventListener(ev, () => setTimeout(() => paused = false, 5000)));
setInterval(() => { const t = $("#track"); if (paused || document.hidden || $("#v-home").hidden || slideN < 2) return; const k = (Math.round(t.scrollLeft / t.clientWidth) + 1) % slideN; t.scrollTo({ left: k * t.clientWidth, behavior: "smooth" }); }, 4500);

/* beranda */
export function section(title, sub, items, build, all) {
  const w = el("div"), h = el("div", "sh"), l = el("div"); l.append(el("h3", "", title), el("p", "", sub)); h.appendChild(l);
  if (all) { const b = el("button", "", "Lihat semua ›"); b.onclick = () => openList(title, all[0], all[1]); h.appendChild(b); }
  const r = el("div", "rail"); build(items, r); w.append(h, r); return w;
}
export function openList(title, path, params) { $("#lt").textContent = title; open("list"); lst.start(path, params); }
export const plain = (items, r) => items.forEach(a => r.appendChild(card(a)));
export async function loadHome() {
  const secs = $("#secs"); buildHero([]); $("#track").replaceChildren(); $("#sum").replaceChildren();
  secs.replaceChildren(...[0, 1, 2].map(() => { const w = el("div"); const h = el("div", "sh"); h.appendChild(el("h3", "", "…")); w.append(h, skel(4, 126, 190)); return w; }));
  const R = await Promise.allSettled([api("/anime/popular", { period: "weekly", per_page: 10 }), api("/anime/latest"), api("/anime/donghua"), api("/anime/movies"), api("/anime/upcoming"), api("/anime/schedule", { day: TODAY[0] })]);
  const D = i => R[i].status === "fulfilled" && Array.isArray(R[i].value.data) ? R[i].value.data : [];
  const pop = D(0), lat = D(1), don = D(2), mov = D(3), upc = D(4);
  secs.replaceChildren();
  if (!pop.length && !lat.length && !don.length && !mov.length) { buildHero([]); secs.appendChild(stateBox("nine", "Gagal memuat katalog. Periksa koneksi Anda.", loadHome)); return; }
  buildHero((pop.filter(a => a.banner).concat(pop.filter(a => !a.banner))).slice(0, 5));
  const first = pop[0] || lat[0], sg = D(5), its = sg.length && sg[0].items ? sg[0].items : (R[5].status === "fulfilled" && R[5].value.data && R[5].value.data.items ? R[5].value.data.items : []), n = its.length;
  const hs = Object.values(LS.get("kn_hist", {})).filter(unfinished).sort((a, b) => b.t - a.t)[0];
  const sum = $("#sum"), s1 = el("button", "sc"), s2 = el("button", "sc"), t1 = hs ? hs.item : first, t2 = its[0];
  const thumb = u => { const i = el("img"); i.alt = ""; i.src = u || ""; i.onerror = () => i.remove(); return i; };
  const b1 = el("div"); b1.append(el("small", "", hs ? "Lanjut · Eps " + hs.ep.num : "Mulai · Eps 1"), el("b", "", t1 ? t1.title : "Mulai menonton"));
  if (hs) { const bar = el("div", "bar"), pi = el("i"); pi.style.width = Math.min(100, hs.pos / hs.dur * 100) + "%"; bar.appendChild(pi); b1.append(bar, el("span", "", "Sisa " + Math.max(1, Math.round((hs.dur - hs.pos) / 60)) + " mnt")); } else b1.appendChild(el("span", "", "Ketuk untuk mulai"));
  s1.append(thumb(t1 && t1.poster), b1); if (t1) s1.onclick = () => hs ? openDetail(hs.item, { epId: hs.ep.id }) : openDetail(t1);
  const b2 = el("div"); b2.append(el("small", "", TODAY[1] + (n ? " · " + n + " tayang" : "")), el("b", "", "Jadwal Hari Ini"), el("span", "", t2 ? t2.title : "Lihat jadwal lengkap ›"));
  s2.append(thumb(t2 && t2.poster), b2); s2.onclick = () => go("jadwal"); sum.append(s1, s2);
  if (pop.length) secs.appendChild(section("Trending Minggu Ini", "Paling banyak ditonton · 7 hari terakhir", pop, (it, r) => it.forEach((a, i) => r.appendChild(ticket(a, i + 1))), ["/anime/popular", { period: "weekly" }]));
  if (lat.length) secs.appendChild(section("Episode Terbaru", "Rilis terbaru hari ini · Sub Indo", lat.slice(0, 12), (it, r) => { for (let i = 0; i < it.length; i += 2) { const c = el("div", "col"); c.appendChild(strip(it[i])); if (it[i + 1]) c.appendChild(strip(it[i + 1])); r.appendChild(c); } }, ["/anime/latest"]));
  if (don.length) secs.appendChild(section("Donghua Pilihan", "Kultivasi & fantasi epik · Sub Indo", don, plain, ["/anime/donghua"]));
  if (mov.length) secs.appendChild(section("Spotlight Movie", "Film layar lebar pilihan", mov, plain, ["/anime/movies"]));
  if (upc.length) secs.appendChild(section("Segera Tayang", "Dinanti musim ini", upc, (it, r) => it.forEach(a => r.appendChild(upcoming(a))), ["/anime/upcoming"]));
}
