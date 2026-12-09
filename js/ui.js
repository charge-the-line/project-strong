// Project Strong — shared app context and small view helpers.
import { iso } from './engine.js';

export const app = {
  S: null,                       // persisted state
  ui: { tab: 'today', sheet: null, mode: null, dur: null, loc: null, mapMode: 'all', prog: 'overview', well: 'daily', range: 'week', bodyMode: 'muscle' },
  A: {}, sheets: {}, after: [],  // actions, sheet renderers, post-render hooks
  now: () => new Date(),
  today: () => iso(app.now()),
  render: () => {}, save: () => {},
  toast(msg, good) { const t = document.getElementById('toast'); if (!t) return; const d = document.createElement('div'); if (good) d.className = 'g'; d.textContent = msg; t.appendChild(d); setTimeout(() => d.remove(), 4200); },
  open(k, o = {}) { app.ui.sheet = { k, ...o }; app.render(); },
  close() { app.ui.sheet = null; app.render(); },
};
export const h = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = (n, d = 0) => Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const usd = (n) => '$' + num(n, 2);
export const pct = (n) => num(n) + '%';
export const clock = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const niceDate = (d, o = { weekday: 'short', month: 'short', day: 'numeric' }) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd).toLocaleDateString('en-US', o); };

export function ring(p, o = {}) {
  const size = o.size || 64, sw = o.sw || 7, r = (size - sw) / 2, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, p || 0));
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${o.label || ''} ${Math.round(v * 100)} percent">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#2A2A35" stroke-width="${sw}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${o.color || '#84CC16'}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dashoffset .6s"/>
    ${o.text !== undefined ? `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="${o.fs || size * 0.24}">${o.text}</text>` : ''}</svg>`;
}
const P = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  today: P('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'), plan: P('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  progress: P('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), wellness: P('<path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>'),
  profile: P('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'), check: P('<path d="m5 12 5 5 9-10"/>'), x: P('<path d="M6 6l12 12M18 6 6 18"/>'),
  play: P('<path d="M7 4v16l13-8z" fill="currentColor"/>'), water: P('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>'), protein: P('<path d="M7 3v8a3 3 0 0 0 6 0V3M10 14v7M17 3c2 2 2 8 0 10v8"/>'),
  coke: P('<path d="M7 3h10l-1 18H8zM7.500 8h9"/>'), stretch: P('<circle cx="12" cy="4.500" r="2"/><path d="M4 9l8 1 8-1M12 10v5l-4 6M12 15l4 6"/>'), walk: P('<circle cx="13" cy="4" r="2"/><path d="M9 21l2-6-2-3 1-4 4 1 2 3 3 1M11 8 8 9l-1 3M13 15l3 2 1 4"/>'),
  checkin: P('<path d="M4 5h16v11H9l-5 4z"/>'), star: P('<path d="m12 3 2.700 5.600 6.300.900-4.500 4.400 1 6.100L12 17.200 6.500 20l1-6.100L3 9.500l6.300-.900z"/>'), lock: P('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  moon: P('<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>'), steps: P('<path d="M8 3c2 0 3 2 3 5s-1 5-2.500 5S6 11 6 8s0-5 2-5zM16 9c2 0 2.500 2 2.500 4.500S17.500 18 16 18s-2.500-2-2.500-4.500S14 9 16 9zM7 16h3v3a1.500 1.500 0 0 1-3 0zM14.500 20h3"/>'),
  dumbbell: P('<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>'), chev: P('<path d="m9 5 7 7-7 7"/>'), bell: P('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>'),
};
// Simple line chart from real data points [{x: label, y: number}]
export function chart(pts, o = {}) {
  if (!pts.length) return `<p class="empty">No data yet.</p>`;
  const W = 320, H = o.h || 120, pad = 22, ys = pts.map(p => p.y), lo = Math.min(...ys, o.min ?? Infinity), hi = Math.max(...ys, o.max ?? -Infinity), span = hi - lo || 1;
  const X = (i) => pts.length === 1 ? W / 2 : pad + (i * (W - pad * 2)) / (pts.length - 1), Y = (y) => H - pad - ((y - lo) / span) * (H - pad * 2);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.y).toFixed(1)}`).join(' ');
  const c = o.color || '#84CC16';
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="${o.label || 'Trend chart'}">
    <path d="${line}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${pts.length > 20 ? 2 : 4}" fill="${c}"/>`).join('')}
    <text x="${pad}" y="${H - 4}" fill="#A1A1B3" font-size="10">${h(pts[0].x)}</text><text x="${W - pad}" y="${H - 4}" fill="#A1A1B3" font-size="10" text-anchor="end">${h(pts[pts.length - 1].x)}</text>
    <text x="${X(0)}" y="${Math.max(11, Y(pts[0].y) - 8)}" fill="#F5F5F5" font-size="11" font-weight="700" text-anchor="middle">${num(pts[0].y, o.d || 0)}</text>
    ${pts.length > 1 ? `<text x="${X(pts.length - 1)}" y="${Math.max(11, Y(pts[pts.length - 1].y) - 8)}" fill="#F5F5F5" font-size="11" font-weight="700" text-anchor="middle">${num(pts[pts.length - 1].y, o.d || 0)}</text>` : ''}</svg>`;
}
export function bars(pts, o = {}) {
  if (!pts.length) return `<p class="empty">No data yet.</p>`;
  const W = 320, H = o.h || 110, hi = Math.max(...pts.map(p => p.y), o.max || 1), bw = (W - 8) / pts.length;
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="${o.label || 'Bar chart'}">${pts.map((p, i) => { const bh = Math.max(2, (p.y / hi) * (H - 26)); return `<rect x="${(4 + i * bw + bw * 0.15).toFixed(1)}" y="${(H - 18 - bh).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${p.c || o.color || '#A855F7'}" opacity="${p.dim ? 0.35 : 1}"/>${pts.length <= 14 ? `<text x="${(4 + i * bw + bw / 2).toFixed(1)}" y="${H - 5}" fill="#A1A1B3" font-size="9" text-anchor="middle">${h(p.x)}</text>` : ''}`; }).join('')}</svg>`;
}
export const toggle = (on, a, extra = '') => `<button class="tog ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" data-a="${a}" ${extra}></button>`;
export const stepper = (val, a, extra = '', label = '') => `<div class="step"><button data-a="${a}" data-n="-1" ${extra} aria-label="Less">−</button><b>${val}${label}</b><button data-a="${a}" data-n="1" ${extra} aria-label="More">+</button></div>`;
export function beep(ok = true) {
  try { if (app.S?.settings.sound === false) return; const C = window.AudioContext || window.webkitAudioContext; app._ac ||= new C(); const o = app._ac.createOscillator(), g = app._ac.createGain(); o.frequency.value = ok ? 880 : 520; g.gain.value = 0.12; o.connect(g); g.connect(app._ac.destination); o.start(); g.gain.exponentialRampToValueAtTime(0.001, app._ac.currentTime + 0.35); o.stop(app._ac.currentTime + 0.36); } catch { /* audio blocked */ }
  try { navigator.vibrate?.(ok ? 180 : [90, 60, 90]); } catch { /* no vibration */ }
}
// File download with a copy fallback for places where downloads are blocked.
export function download(name, text, type = 'application/json') {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); return true; } catch { return false; }
}
