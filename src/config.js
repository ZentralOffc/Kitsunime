export const API = "https://kitsunime.zentralofficial.workers.dev";
export const IMG = { hero: "/img/hero.webp", logo: "/img/logo.webp", sleep: "/img/sleep.webp", curious: "/img/curious.webp", lantern: "/img/lantern.webp", nine: "/img/nine.webp" };
export const $ = s => document.querySelector(s);
export const DAYS = [["senin","Senin","Sen"],["selasa","Selasa","Sel"],["rabu","Rabu","Rab"],["kamis","Kamis","Kam"],["jumat","Jum'at","Jum"],["sabtu","Sabtu","Sab"],["minggu","Minggu","Min"]];
export const TODAY = DAYS[(new Date().getDay() + 6) % 7];
export const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
document.querySelectorAll("[data-img]").forEach(e => e.src = IMG[e.dataset.img]); $("#fav").href = IMG.logo;
