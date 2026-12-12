import { $, PLAY } from "./config.js";
import { api, card, el, genres, num, posterBox, sectionHead, stateBox } from "./util.js";
import { isSaved, toggleSave } from "./store.js";
import { openDetail } from "./detail.js";

let items = [], page = 1, more = false, total = 0, genre = "Semua", busy = false;

export async function loadMovie(reset = true) {
  if (busy) return; busy = true;
  const st = $("#mv-state"); $("#mv-more").hidden = true;
  if (reset) { items = []; page = 1; genre = "Semua"; ["#mv-feat", "#mv-top", "#mv-cat", "#mv-genres"].forEach(s => $(s).replaceChildren()); }
  st.replaceChildren(stateBox("lantern", "Memuat film…"));
  try {
    const j = await api("/anime/movies", { page }), list = Array.isArray(j.data) ? j.data : [];
    list.forEach(a => { if (!items.some(x => x.id === a.id)) items.push(a); });
    const p = j.pagination || {}; more = !!p.has_next_page; total = p.total_items || items.length; if (more) page = p.next_page || page + 1;
    st.replaceChildren(); render();
  } catch (e) { st.replaceChildren(stateBox("nine", "Gagal memuat film.", () => loadMovie(reset))); }
  busy = false;
}

function featCard(a) {
  const f = el("div", "mf"), im = el("img"); im.alt = ""; im.src = a.banner || a.poster || ""; im.onerror = () => im.remove(); f.appendChild(im);
  const t = el("div", "mt"); t.append(el("span", "chip gold", "Movie Pilihan · ★ " + (a.rating || "–")), el("span", "chip dk", num(a.views) + " penonton"));
  const b = el("div", "mb"), ac = el("div", "acts"), w = el("button", "btn grow", "▶  Tonton Movie"), sv = el("button", "btn g");
  w.onclick = () => openDetail(a, { latest: true });
  const set = () => { sv.textContent = isSaved(a.id) ? "Tersimpan ✓" : "Simpan"; }; set(); sv.onclick = () => { toggleSave(a); set(); };
  ac.append(w, sv); b.append(el("h3", "", a.title), el("p", "", [a.type || "Movie", genres(a, 3), "Sub Indo"].filter(Boolean).join(" · ")), ac);
  f.append(t, b); return f;
}
function mrow(a, i) {
  const s = el("button", "st mr"), p = posterBox(a, 0, 0), b = el("div", "bd"), pl = el("span", "pl" + (i === 0 ? " on" : ""));
  p.appendChild(el("span", "rk2", "#" + (i + 1))); pl.innerHTML = PLAY;
  b.append(el("h4", "", a.title), el("small", "", genres(a, 3)), el("small", "", "★ " + (a.rating || "–") + " · " + num(a.views) + " penonton"));
  s.append(p, b, pl); s.onclick = () => openDetail(a); return s;
}
function render() {
  $("#mv-sub").textContent = total + "+ film layar lebar · Sub Indo";
  const cnt = {}; items.forEach(a => (a.genres || []).forEach(g => { cnt[g] = (cnt[g] || 0) + 1; }));
  const gs = ["Semua"].concat(Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 7)); if (gs.indexOf(genre) < 0) genre = "Semua";
  const gb = $("#mv-genres"); gb.replaceChildren();
  gs.forEach(g => { const b = el("button", "", g); b.setAttribute("aria-pressed", String(g === genre)); b.onclick = () => { genre = g; render(); }; gb.appendChild(b); });
  const list = genre === "Semua" ? items : items.filter(a => (a.genres || []).indexOf(genre) >= 0);
  const feat = $("#mv-feat"), top = $("#mv-top"), cat = $("#mv-cat"); feat.replaceChildren(); top.replaceChildren(); cat.replaceChildren();
  $("#mv-more").hidden = !more;
  if (!list.length) { cat.appendChild(stateBox("curious", "Tidak ada film untuk genre ini.")); return; }
  feat.appendChild(featCard(list.slice().sort((a, b) => (+b.rating || 0) - (+a.rating || 0) || (b.views || 0) - (a.views || 0))[0]));
  const rows = el("div", "list"); list.slice().sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5).forEach((a, i) => rows.appendChild(mrow(a, i)));
  top.append(sectionHead("Paling Banyak Ditonton", "Urutan tayangan tertinggi"), rows);
  const g = el("div", "grid g2"); list.forEach(a => g.appendChild(card(a)));
  cat.append(sectionHead("Katalog Movie Pilihan", "Film populer & klasik terbaik"), g);
}
$("#mv-more").onclick = () => loadMovie(false);
