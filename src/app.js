import { $ } from "./config.js";
import { stopPlayer } from "./player.js";
import { renderProfil } from "./profile.js";
import { cari } from "./lists.js";
import { loadMovie } from "./movie.js";
import { loadHome } from "./home.js";
import { buildDays, loadJadwal } from "./jadwal.js";

/* navigasi bertumpuk (tombol back HP ikut bekerja) */
export const stack = [];
export function open(v) { stack.push(cur); history.pushState({ v }, ""); go(v); }
export function back() { if (stack.length) history.back(); else go("home"); }
addEventListener("popstate", () => { if (stack.length) go(stack.pop()); });

/* navigasi */
export let cur = "home", movieOn = false, jadwalOn = false;
export const VIEWS = ["home", "jadwal", "movie", "cari", "list", "detail", "play", "profil"];
export function go(v) {
  if (cur === "play" && v !== "play") stopPlayer();
  cur = v; VIEWS.forEach(n => $("#v-" + n).hidden = n !== v);
  $("#top").hidden = v === "detail" || v === "play"; $(".dock").hidden = v === "play";
  document.querySelectorAll(".dock .pill button, .dock .round").forEach(b => b.dataset.go === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  if (v === "movie" && !movieOn) { movieOn = true; loadMovie(true); }
  if (v === "jadwal" && !jadwalOn) { jadwalOn = true; buildDays(); loadJadwal(); }
  if (v === "profil") renderProfil();
  if (v === "cari") $("#q").focus();
  onScroll(); window.scrollTo(0, 0);
}
export function onScroll() { $("#top").classList.toggle("solid", cur !== "home" || scrollY > 330); }
addEventListener("scroll", onScroll, { passive: true });
document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => go(b.dataset.go)));
$("#lb").onclick = back;
loadHome();
