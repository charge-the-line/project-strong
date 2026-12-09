// Project Strong — boot, routing, rendering and event wiring.
import { app, ICON } from './ui.js';
import * as E from './engine.js';
import * as store from './store.js';
import { EX } from './lib.js';
import { mountDemo } from './figure.js';
import { onboardView, assessView, workoutView, tick } from './run.js';
import { todayView, planView, progressView } from './views.js';
import { wellnessView } from './wellness.js';
import { profileView, onFile, checkReminders } from './profile.js';
import { clock } from './ui.js';

const root = document.getElementById('app'), A = app.A;
let demos = [];
// iOS only allows sound that was first started by a tap, so wake the audio engine on the first one.
function unlockAudio() { try { if (app.S?.settings.sound === false) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; app._ac ||= new C(); if (app._ac.state === 'suspended') app._ac.resume(); } catch { /* no audio */ } }
const TABS = [['today', 'Today', todayView], ['plan', 'Plan', planView], ['progress', 'Progress', progressView], ['wellness', 'Wellness', wellnessView], ['profile', 'Profile', profileView]];

app.save = () => store.save(app.S);
app.render = () => {
  const sc = root.querySelector('.scroll'), keep = sc && sc.dataset.tab === app.ui.tab ? sc.scrollTop : 0, sh = root.querySelector('.sheet'), keepSh = sh ? sh.scrollTop : 0, shk = sh?.dataset.k;
  const fb = root.querySelector('.full .body'), keepFb = fb && fb.dataset.k === fullKey() ? fb.scrollTop : 0;
  demos.forEach(d => d.stop()); demos = [];
  let html;
  if (app.ui.mode === 'onboard') html = onboardView();
  else if (app.ui.mode === 'assess') html = assessView();
  else if (app.ui.mode === 'workout') html = workoutView();
  else { const t = TABS.find(x => x[0] === app.ui.tab) || TABS[0];
    html = `<main class="scroll" data-tab="${t[0]}">${t[2]()}</main><nav class="tabs" aria-label="Main">${TABS.map(([k, l]) => `<button class="${k === t[0] ? 'on' : ''}" data-a="tab" data-t="${k}" ${k === t[0] ? 'aria-current="page"' : ''}>${ICON[k]}<span>${l}</span></button>`).join('')}</nav>`; }
  const s = app.ui.sheet;
  if (s && app.sheets[s.k]) html += `<div class="sheet-bg" data-a="bgClose"><div class="sheet" data-k="${s.k}" role="dialog" aria-modal="true"><div class="grab"></div>${app.sheets[s.k](s)}</div></div>`;
  root.innerHTML = html;
  const sc2 = root.querySelector('.scroll'); if (sc2) sc2.scrollTop = keep;
  const sh2 = root.querySelector('.sheet'); if (sh2 && sh2.dataset.k === shk) sh2.scrollTop = keepSh;
  const fb2 = root.querySelector('.full .body'); if (fb2) { fb2.dataset.k = fullKey(); fb2.scrollTop = keepFb; }
  root.querySelectorAll('[data-demo]').forEach(el => { const e = EX[el.dataset.demo]; if (e) demos.push(mountDemo(el, e, { freeze: el.dataset.freeze || null })); });
  app.after.forEach(f => f());
};
const fullKey = () => app.ui.mode === 'workout' && app.ui.run ? `w${app.ui.run.i}${app.ui.run.phase}` : app.ui.mode === 'assess' && app.ui.as ? `a${app.ui.as.i}` : app.ui.mode === 'onboard' ? `o${app.ui.ob.step}${app.ui.ob.q}` : '';

A.tab = (d) => { app.ui.tab = d.t; app.ui.sheet = null; if (d.well) app.ui.well = d.well; if (d.prog) app.ui.prog = d.prog; app.render(); };
A.open = (d) => { const { a, k, ...rest } = d; app.open(k, rest); };
A.close = () => app.close();
A.bgClose = (d, el, ev) => { if (ev.target === el) app.close(); };

root.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el || !root.contains(el)) return;
  const f = A[el.dataset.a]; if (!f) return;
  unlockAudio();
  if (el.dataset.a !== 'bgClose') ev.preventDefault();
  f({ ...el.dataset }, el, ev);
});
root.addEventListener('change', (ev) => {
  const el = ev.target, c = el.dataset?.c; if (!c) return; const s = app.S;
  if (c === 'pf') { let v = el.value; if (el.dataset.num) { v = parseFloat(v); if (isNaN(v)) return; } if (el.dataset.k === 'startDate' && !/^\d{4}-\d\d-\d\d$/.test(v)) return; s.profile[el.dataset.k] = v; app.save(); if (el.dataset.k === 'startDate') app.render(); }
  else if (c === 'cokeCfg') { const v = parseFloat(el.value); if (isNaN(v) || v < 0) return; s.profile.coke[el.dataset.k] = v; app.save(); app.render(); }
  else if (c === 'waterCustom') { const v = parseFloat(el.value); if (v > 0) A.water({ n: v }); }
  else if (c === 'remTime') { s.reminders[+el.dataset.i].time = el.value; app.save(); }
  else if (c === 'quiet') { s.quiet[el.dataset.k] = el.value; app.save(); }
  else if (c === 'ui') { app.ui[el.dataset.k] = el.value; app.render(); }
  else if (['importFile', 'photo', 'health'].includes(c)) onFile(c, el.files[0], el);
});

setInterval(() => { tick(); const wk = document.getElementById('wk'); if (wk && app.S?.live) wk.textContent = clock((Date.now() - app.S.live.start) / 1000); }, 200);
setInterval(() => { try { checkReminders(); } catch { /* */ } if (app._day !== app.today()) { app._day = app.today(); if (!app.ui.mode) app.render(); } }, 30000);
document.addEventListener('visibilitychange', () => { if (document.hidden) store.flush(); else if (!app.ui.mode && app.S) app.render(); });
window.addEventListener('pagehide', () => store.flush());

(async function boot() {
  const saved = await store.load(), def = E.defaultState();
  app.S = saved ? { ...def, ...saved, profile: { ...def.profile, ...saved.profile, equip: { ...def.profile.equip, ...saved.profile?.equip }, targets: { ...def.profile.targets, ...saved.profile?.targets }, track: { ...def.profile.track, ...saved.profile?.track }, coke: { ...def.profile.coke, ...saved.profile?.coke } }, tracks: { ...def.tracks, ...saved.tracks } } : def;
  app._day = app.today();
  if (!app.S.onboarded) { app.ui.mode = 'onboard'; app.ui.ob = { step: 0, q: 0 }; }
  app.render();
  store.persist();
  try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch { /* not available here */ }
  setTimeout(() => { try { checkReminders(); } catch { /* */ } }, 4000);
  window.__ps = app; // handy for debugging in the console
})();
