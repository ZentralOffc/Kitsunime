import { API, IMG, PLAY } from "./config.js";
import { openDetail } from "./detail.js";

export function el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x != null && x !== "") e.textContent = x; return e; }
export function num(n) { n = +n || 0; return n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n); }
export function genres(a, n) { return (a.genres || []).slice(0, n || 3).join(" · "); }
export async function api(path, params) { const r = await fetch(API + path + "?" + new URLSearchParams(params || {})); if (!r.ok) throw new Error(r.status); return r.json(); }
export function posterBox(a, rate, eps) {
  const b = el("div", "poster"), i = el("img"); i.loading = "lazy"; i.alt = ""; if (a.poster) i.src = a.poster; i.onerror = () => i.remove(); b.appendChild(i);
  if (rate && a.rating) b.appendChild(el("span", "rate", a.rating));
  if (eps && a.current_episode) b.appendChild(el("span", "eps", "Eps " + a.current_episode)); return b;
}
export function card(a) { const c = el("button", "card"); c.append(posterBox(a, 1, 1), el("h4", "", a.title || "Tanpa judul")); c.onclick = () => openDetail(a); return c; }
export function upcoming(a) { const c = card(a); if (a.release_date || a.status) c.appendChild(el("small", "", a.release_date || a.status)); return c; }
export function ticket(a, n) {
  const t = el("button", "tk"), p = posterBox(a, 0, 0); p.appendChild(el("span", "rk", n)); const b = el("div", "bd");
  const ms = el("div", "ms"); [["Favorit", num(a.favorites)], ["Skor", a.rating || "–"]].forEach(m => { const d = el("div"); d.append(el("b", "", m[1]), m[0]); ms.appendChild(d); });
  b.append(el("h4", "", a.title), el("div", "g", [a.status, genres(a, 2)].filter(Boolean).join(" · ")));
  if (a.synopsis) b.appendChild(el("div", "sy", a.synopsis));
  b.append(el("div", "v", num(a.views) + " penonton"), el("hr"), ms);
  t.append(p, b); t.onclick = () => openDetail(a); return t;
}
export function strip(a) {
  const s = el("button", "st"), p = posterBox(a, 0, 0), b = el("div", "bd"), pl = el("span", "pl"); pl.innerHTML = PLAY;
  b.append(el("span", "tag", a.uploaded_ago || a.air_time || "Baru dirilis"), el("h4", "", a.title), el("small", "", (a.current_episode || a.episode ? "Episode " + (a.current_episode || a.episode) : (a.type || "")) + (genres(a, 2) ? " · " + genres(a, 2) : "")));
  s.append(p, b, pl); s.onclick = () => openDetail(a); return s;
}
export function stateBox(kind, msg, retry) {
  const d = el("div", "state" + (kind === "lantern" ? " load" : "")), i = el("img"); i.src = IMG[kind]; i.alt = ""; d.append(i, el("p", "", msg));
  if (retry) { const b = el("button", "btn", "Coba lagi"); b.style.marginTop = "14px"; b.onclick = retry; d.appendChild(b); } return d;
}
export function skel(n, w, h) { const r = el("div", "rail"); for (let i = 0; i < n; i++) { const s = el("div", "sk"); s.style.cssText = "width:" + w + "px;height:" + h + "px;flex:none"; r.appendChild(s); } return r; }

export function sectionHead(t, s) { const h = el("div", "sh"), l = el("div"); l.append(el("h3", "", t), el("p", "", s)); h.appendChild(l); return h; }
