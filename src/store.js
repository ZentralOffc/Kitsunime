import { genres, num } from "./util.js";

/* penyimpanan lokal (perangkat ini) */
export const LS = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
export const snap = a => ({ id: a.id, title: a.title, poster: a.poster, banner: a.banner, rating: a.rating, type: a.type, status: a.status, current_episode: a.current_episode, genres: a.genres, views: a.views, favorites: a.favorites });
export const isSaved = id => LS.get("kn_saved", []).some(x => x.id === id);
export function toggleSave(a) { let s = LS.get("kn_saved", []); s = s.some(x => x.id === a.id) ? s.filter(x => x.id !== a.id) : [Object.assign(snap(a), { t: Date.now() })].concat(s); LS.set("kn_saved", s); }
export function saveProgress(a, ep, pos, dur) { const h = LS.get("kn_hist", {}); h[a.id] = { item: snap(a), ep: { id: ep.id, num: ep.num, title: ep.title, thumb: ep.thumb }, pos: Math.floor(pos || 0), dur: Math.floor(dur || 0), t: Date.now() }; LS.set("kn_hist", h); }
export const unfinished = h => h.dur > 0 && h.pos > 5 && h.pos < h.dur - 30;
export const pad2 = n => String(n).padStart(2, "0"), clock = s => pad2(Math.floor(s / 60)) + ":" + pad2(Math.floor(s % 60));
export const ICON_BACK = '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
