import { $, DAYS, TODAY } from "./config.js";
import { api, el, stateBox, strip } from "./util.js";

/* jadwal */
export let day = TODAY[0];
export function buildDays() { const d = $("#days"); d.replaceChildren(); DAYS.forEach(x => { const b = el("button", "", x[2]); b.setAttribute("aria-pressed", String(x[0] === day)); b.onclick = () => { day = x[0]; buildDays(); loadJadwal(); }; d.appendChild(b); }); }
export async function loadJadwal() {
  const l = $("#jl"), s = $("#js"); l.replaceChildren(); s.replaceChildren(stateBox("lantern", "Memuat jadwal…"));
  try {
    const j = await api("/anime/schedule", { day }); let items = [];
    if (Array.isArray(j.data) && j.data[0] && Array.isArray(j.data[0].items)) items = j.data[0].items; else if (j.data && Array.isArray(j.data.items)) items = j.data.items;
    items.forEach(a => l.appendChild(strip(a))); s.replaceChildren(); if (!items.length) s.appendChild(stateBox("sleep", "Belum ada jadwal di hari ini."));
  } catch (e) { s.replaceChildren(stateBox("nine", "Gagal memuat jadwal.", loadJadwal)); }
}
