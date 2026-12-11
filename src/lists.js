import { $ } from "./config.js";
import { api, card, stateBox } from "./util.js";

/* pager: daftar berhalaman */
export function Pager(g, s, m) {
  let req = null, page = 1, busy = false;
  async function run(reset) {
    if (busy || !req) return; busy = true; m.hidden = true;
    if (reset) { g.replaceChildren(); page = 1; }
    s.replaceChildren(stateBox("lantern", "Memuat…"));
    try {
      const j = await api(req.path, Object.assign({}, req.params, { page })), items = Array.isArray(j.data) ? j.data : [];
      items.forEach(a => g.appendChild(card(a))); s.replaceChildren();
      if (!g.children.length) s.appendChild(stateBox("curious", "Tidak ada hasil."));
      if (j.pagination && j.pagination.has_next_page) { page = j.pagination.next_page || page + 1; m.hidden = false; }
    } catch (e) { s.replaceChildren(stateBox("nine", "Gagal memuat data.", () => run(false))); }
    busy = false;
  }
  m.onclick = () => run(false);
  return { start(path, params) { req = { path, params: params || {} }; run(true); }, clear() { req = null; g.replaceChildren(); s.replaceChildren(); m.hidden = true; } };
}
export const movie = Pager($("#mg"), $("#ms"), $("#mm")), cari = Pager($("#cg"), $("#cs"), $("#cm")), lst = Pager($("#lg"), $("#ls"), $("#lm"));
$("#sf").onsubmit = e => { e.preventDefault(); const q = $("#q").value.trim(); q ? cari.start("/anime/search", { q }) : cari.clear(); };
