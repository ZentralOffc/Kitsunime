import { $, IMG } from "./config.js";
import { el, num, posterBox, stateBox } from "./util.js";
import { LS, clock, unfinished } from "./store.js";
import { openDetail } from "./detail.js";

/* profil (data tersimpan di perangkat) */
export let ptab = "semua", psort = "baru", armed = false;
export function prow(it, extra) {
  const r = el("button", "st"), p = posterBox(it, 0, 0), b = el("div", "bd");
  b.append(el("h4", "", it.title), el("small", "", [it.type, it.status, it.current_episode ? "EP " + it.current_episode : ""].filter(Boolean).join(" · ")), el("small", "", "★ " + (it.rating || "–") + " · " + num(it.views) + " penonton"));
  r.append(p, b); if (extra) r.appendChild(extra); r.onclick = () => openDetail(it); return r;
}
export function renderProfil() {
  const v = $("#v-profil"); v.replaceChildren();
  const saved = LS.get("kn_saved", []).slice(), hist = Object.values(LS.get("kn_hist", {})).sort((a, b) => b.t - a.t), secs = hist.reduce((s, h) => s + (h.pos || 0), 0);
  if (psort === "az") saved.sort((a, b) => String(a.title).localeCompare(String(b.title)));
  v.append(el("h2", "vh", "Profil"), el("p", "muted", "Koleksi & riwayat tontonan · tersimpan di perangkat ini"));
  const cd = el("div", "pc"), me = el("div", "me"), av = el("img"); av.src = IMG.logo; av.alt = "";
  const nm = el("div"); nm.append(el("b", "", "Tamu Kitsunime"), el("span", "chip", "Penyimpanan lokal")); me.append(av, nm);
  const sts = el("div", "stats"); [[saved.length, "Tersimpan"], [hist.length, "Ditonton"], [secs >= 3600 ? (secs / 3600).toFixed(1).replace(".", ",") + " jam" : Math.round(secs / 60) + " mnt", "Total Nonton"]].forEach(s => { const d = el("div"); d.append(el("b", "", s[0]), el("span", "", s[1])); sts.appendChild(d); });
  cd.append(me, sts); v.appendChild(cd);
  const sg = el("div", "seg"); [["semua", "Semua"], ["simpan", "Tersimpan (" + saved.length + ")"], ["riwayat", "Riwayat"]].forEach(t => { const b = el("button", "", t[1]); b.setAttribute("aria-pressed", String(ptab === t[0])); b.onclick = () => { ptab = t[0]; renderProfil(); }; sg.appendChild(b); }); v.appendChild(sg);
  const head = (t, s, act) => { const h = el("div", "sh"), l = el("div"); l.append(el("h3", "", t), el("p", "", s)); h.appendChild(l); if (act) h.appendChild(act); return h; };
  if (ptab !== "simpan") {
    const cont = hist.filter(unfinished);
    if (ptab === "riwayat" || cont.length) {
      const clr = el("button", "", armed ? "Yakin hapus?" : "Hapus riwayat"); clr.onclick = () => { if (!armed) { armed = true; renderProfil(); setTimeout(() => { armed = false; }, 4000); } else { LS.set("kn_hist", {}); armed = false; renderProfil(); } };
      v.appendChild(head(ptab === "riwayat" ? "Riwayat Tontonan" : "Lanjutkan Menonton", "Lanjut dari episode terakhir", hist.length ? clr : null));
    }
    if (ptab === "riwayat") { const l = el("div", "list"); hist.forEach(h => { const it = Object.assign({}, h.item, { current_episode: h.ep.num }); const r = prow(it); r.onclick = () => openDetail(h.item, { epId: h.ep.id }); l.appendChild(r); }); if (!hist.length) l.appendChild(stateBox("sleep", "Belum ada riwayat tontonan.")); v.appendChild(l); }
    else if (cont.length) {
      const rl = el("div", "rail");
      cont.forEach(h => { const c = el("button", "cc"), im = el("img"); im.alt = ""; im.src = h.ep.thumb || h.item.banner || h.item.poster || ""; im.onerror = () => im.remove(); c.appendChild(im);
        const b = el("div", "ci"); b.append(el("span", "chip", "EP " + h.ep.num), el("h4", "", h.item.title), el("small", "", "Sisa " + Math.max(1, Math.round((h.dur - h.pos) / 60)) + " mnt · " + clock(h.pos) + " / " + clock(h.dur)));
        const pr = el("i", "pr"); pr.style.width = Math.min(100, h.pos / h.dur * 100) + "%"; c.append(b, pr); c.onclick = () => openDetail(h.item, { epId: h.ep.id }); rl.appendChild(c); });
      v.appendChild(rl);
    }
  }
  if (ptab !== "riwayat") {
    const so = el("button", "", psort === "baru" ? "Urutkan: Terbaru" : "Urutkan: A–Z"); so.onclick = () => { psort = psort === "baru" ? "az" : "baru"; renderProfil(); };
    v.appendChild(head("Daftar Tersimpan", saved.length + " judul ditandai · Sub Indo", saved.length ? so : null));
    const l = el("div", "list"); saved.forEach(it => { const tb = el("span", "chip red", "Tonton"); l.appendChild(prow(it, tb)); }); if (!saved.length) l.appendChild(stateBox("sleep", "Belum ada yang disimpan. Ketuk Simpan di halaman detail.")); v.appendChild(l);
  }
}
