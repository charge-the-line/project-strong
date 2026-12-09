// Project Strong — onboarding, assessment and the guided workout runner.
import { app, h, ICON, clock, beep, ring, num } from './ui.js';
import { EX, TRACKS, TESTS, TEST, RESP, MOTIV_Q, REGIONS, BREAKS, levelName } from './lib.js';
import * as E from './engine.js';
import { bodyMap, exerciseColors, C } from './bodymap.js';
import { staticSVG } from './figure.js';

const S = () => app.S, A = app.A;
const LEGEND = `<div class="legend"><span><i style="background:${C.primary}"></i>Primary</span><span><i style="background:${C.secondary}"></i>Secondary</span><span><i style="background:${C.stretch}"></i>Stretch / mobilize</span></div>`;

// ---------------- onboarding ----------------
export function onboardView() {
  const o = app.ui.ob, p = S().profile, n = 5;
  const wrap = (body, foot) => `<div class="full"><div class="top"><div class="bar p"><i style="width:${((o.step + 1) / n) * 100}%"></i></div></div><div class="body ob">${body}</div><div class="foot ob" style="width:100%">${foot}</div></div>`;
  if (o.step === 0) return wrap(`<div style="padding:14vh 0 0" class="ctr"><div class="boot-mark">PROJECT<br><b>STRONG</b></div><p class="mut">Move freely. Get stronger. Go further.</p></div>
    <div class="card" style="margin-top:8vh"><div class="field"><label for="nm">Your name</label><input id="nm" class="inp s" style="width:170px;text-align:left" data-c="pf" data-k="name" value="${h(p.name)}" placeholder="First name" autocomplete="given-name"></div></div>`, `<button class="btn go" data-a="obNext">Get started</button>`);
  if (o.step === 1) return wrap(`<h1 class="exname">Your basics</h1><p class="mut sm" style="margin-bottom:12px">Change anything later in Profile.</p><div class="card">
    ${numField('Age', 'age', p.age)}${numField('Height (in)', 'heightIn', p.heightIn)}${numField('Weight (lb)', 'startWeight', p.startWeight)}${numField('Goal weight (lb)', 'goalWeight', p.goalWeight)}
    <div class="field"><label for="sd">Program start</label><input id="sd" type="date" class="inp s" style="width:160px" data-c="pf" data-k="startDate" value="${p.startDate}"></div>
    <div class="field"><label for="wt">Workout time</label><input id="wt" type="time" class="inp s" style="width:130px" data-c="pf" data-k="window" value="${p.window}"></div></div>`, `<button class="btn go" data-a="obNext">Next</button>`);
  if (o.step === 2) return wrap(`<h1 class="exname">Your equipment</h1><div class="card">${equipFields()}</div>`, `<button class="btn go" data-a="obNext">Next</button>`);
  if (o.step === 3) { const q = MOTIV_Q[o.q], sel = S().motivation[q.id] || [];
    return wrap(`<p class="sub mut xs b" style="letter-spacing:.1em">YOUR WHY · ${o.q + 1} OF ${MOTIV_Q.length}</p><h1 class="exname">${q.q}</h1><p class="mut sm" style="margin-bottom:14px">Tap any that fit.</p>
    <div class="grid2">${q.opts.map(x => `<button class="opt ${sel.includes(x) ? 'on' : ''}" data-a="motiv" data-q="${q.id}" data-v="${h(x)}">${x}</button>`).join('')}</div>`, `<button class="btn go" data-a="obNext">${sel.length ? 'Next' : 'Skip'}</button>`); }
  return wrap(`<h1 class="exname">Quick ability check</h1><p class="mut" style="margin:6px 0 16px">One simple test at a time. No max efforts. Stop any time and finish later.</p>
    <div class="stage">${staticSVG(EX.squat_bw)}</div><p class="mut sm" style="margin-top:12px">Your answers set a separate starting level for every skill.</p>`,
    `<button class="btn go" data-a="assessStart">Start check</button><button class="btn ghost" data-a="obDone">Later</button>`);
}
const numField = (label, k, v) => `<div class="field"><label for="f_${k}">${label}</label><input id="f_${k}" class="inp s" inputmode="decimal" data-c="pf" data-k="${k}" data-num="1" value="${h(v)}"></div>`;
export function equipFields() {
  const e = S().profile.equip, t = (k, label) => `<div class="field"><label>${label}</label><button class="tog ${e[k] ? 'on' : ''}" role="switch" aria-checked="${!!e[k]}" aria-label="${label}" data-a="equip" data-k="${k}"></button></div>`;
  return t('weights', 'Dumbbells at home') + (e.weights ? `<div style="padding:10px 0 14px;border-bottom:1px solid var(--line)"><p class="mut sm" style="margin-bottom:8px">Which weights (lb each)?</p><div class="chips">${[3, 5, 8, 10, 12, 15, 20, 25, 30, 35, 40].map(w => `<button class="chip ${e.dbs.includes(w) ? 'on' : ''}" data-a="db" data-w="${w}">${w}</button>`).join('')}</div></div>` : '')
    + t('treadmill', 'Treadmill') + t('desk', 'Walking desk') + t('gym', 'Gym membership') + t('bar', 'Pull-up bar at home');
}
A.obNext = () => { const o = app.ui.ob; if (o.step === 3 && o.q < MOTIV_Q.length - 1) o.q++; else o.step++; app.render(); };
A.motiv = (d) => { const m = S().motivation, a = m[d.q] || (m[d.q] = []), i = a.indexOf(d.v); i >= 0 ? a.splice(i, 1) : a.push(d.v); app.save(); app.render(); };
A.equip = (d) => { const e = S().profile.equip; e[d.k] = !e[d.k]; if (d.k === 'weights' && !e.weights) e.dbs = []; if (d.k === 'weights' && e.weights && !e.dbs.length) e.dbs = [5, 10, 15]; app.save(); app.render(); };
A.db = (d) => { const e = S().profile.equip, w = +d.w, i = e.dbs.indexOf(w); i >= 0 ? e.dbs.splice(i, 1) : e.dbs.push(w); e.dbs.sort((a, b) => a - b); app.save(); app.render(); };
A.obDone = () => { S().onboarded = true; app.ui.mode = null; app.ui.ob = null; app.save(); app.render(); };

// ---------------- assessment ----------------
export function assessLeft() { return TESTS.filter(t => !t.sub && !S().assess.results[t.id]).length; }
A.assessStart = (d) => {
  S().onboarded = true; const re = d?.re === '1';
  if (re) S().assess.round = app.today();
  const q = TESTS.filter(t => !t.sub && (re ? t.id !== 'exp' : !S().assess.results[t.id])).map(t => t.id);
  if (!q.length) { app.toast('Assessment already complete.'); return; }
  app.ui.as = { q, i: 0, re, where: null }; app.ui.mode = 'assess'; app.ui.ob = null; app.ui.sheet = null; app.save(); app.render();
};
export function assessView() {
  const a = app.ui.as, t = TEST[a.q[a.i]], e = t.ex ? EX[t.ex] : null;
  const body = a.where ? `<p class="mut xs b" style="letter-spacing:.1em">${h(t.cat).toUpperCase()}</p><h1 class="exname">Where was the discomfort?</h1><div class="grid2" style="margin-top:14px">${whereOpts(e).map(r => `<button class="opt" data-a="asWhere" data-r="${r}">${REGIONS[r].name}</button>`).join('')}</div>`
    : `<p class="mut xs b" style="letter-spacing:.1em">${h(t.cat).toUpperCase()}</p><h1 class="exname">${t.q}</h1>
      ${e ? `<div class="stage" style="margin:12px 0"><div data-demo="${e.id}"></div></div><div class="cues">${e.cues.map(c => `<span class="cue">${c}</span>`).join('')}</div>` : '<div style="height:18px"></div>'}
      <p class="mut sm" style="margin-bottom:10px">${t.opts ? 'Pick the closest.' : 'Try it gently, then tap how it felt. Never push into pain.'}</p>
      <div class="grid2">${(t.opts || RESP).map(([v, l]) => `<button class="opt" data-a="asAns" data-v="${v}">${l}</button>`).join('')}</div>`;
  return `<div class="full"><div class="top"><button class="x" data-a="asExit" aria-label="Finish later">${ICON.x}</button><div class="bar p"><i style="width:${(a.i / a.q.length) * 100}%"></i></div><span class="mut sm b">${a.i + 1}/${a.q.length}</span></div>
    <div class="body">${body}</div><div class="foot"><button class="btn ghost" data-a="asSkip">Skip this one</button></div></div>`;
}
const whereOpts = (e) => [...new Set([...(e ? [...e.p, ...e.m, ...e.s] : []), 'knees', 'lowerback', 'shoulders', 'hips'])].slice(0, 8);
function asRecord(v, where) {
  const a = app.ui.as, t = TEST[a.q[a.i]], d = app.today();
  S().assess.results[t.id] = { v, d, r: S().assess.round || d, ...(where ? { where } : {}) };
  const nx = t.then?.[v]; if (nx) a.q.splice(a.i + 1, 0, nx);
  asAdvance();
}
function asAdvance() {
  const a = app.ui.as; a.where = null; a.i++;
  if (a.i >= a.q.length) { finishAssess(a.re || !TESTS.some(t => !t.sub && !S().assess.results[t.id])); return; }
  app.save(); app.render();
}
function finishAssess(final) {
  const before = final && S().assess.history.length ? S().assess.history[S().assess.history.length - 1] : null;
  const notes = E.applyAssessment(S(), app.today(), final);
  const got = E.checkAchievements(S(), app.today());
  app.ui.mode = null; app.ui.as = null; app.save();
  if (final) app.ui.sheet = { k: 'assessDone', notes, got: got.map(g => g.name), re: !!before };
  app.render();
}
A.asAns = (d) => { if (d.v === 'discomfort') { app.ui.as.where = true; app.render(); } else asRecord(d.v); };
A.asWhere = (d) => asRecord('discomfort', d.r);
A.asSkip = () => { asAdvance(); };
A.asExit = () => finishAssess(false);
app.sheets.assessDone = (s) => `<h3>${s.re ? 'Reassessment done' : 'Starting levels set'}</h3><p class="mut" style="margin-bottom:12px">Every skill has its own level. Workouts adapt from here.</p>
  ${s.notes.map(n => `<div class="note">${h(n)}</div>`).join('')}${s.got.map(n => `<div class="note g">Achievement: ${h(n)}</div>`).join('')}
  <div class="card"><div class="list">${['pushup', 'squat', 'plank', 'crosslegged', 'floorstand', 'toetouch', 'balance', 'run'].map(t => `<div><div class="grow b">${TRACKS[t].name}</div><span class="tag p">L${S().tracks[t].lvl + 1}</span><span class="sm mut">${levelName(t, S().tracks[t].lvl)}</span></div>`).join('')}</div></div>
  <button class="btn" data-a="close">Done</button>`;

// ---------------- guided workout ----------------
export function startRun(w, kind = 'workout') {
  app.ui.run = { w, kind, i: 0, set: 0, phase: 'work', side: 0, results: w.items.map(item => ({ item, done: [], fb: null, secs: 0 })), started: Date.now(), itemStart: Date.now(), paused: false, t: null, reps: null, notes: [], iv: 0, follow: null, ans: {}, freeze: null };
  app.ui.mode = 'workout'; app.ui.sheet = null; prime(); app.render();
  try { navigator.wakeLock?.request('screen').then(l => { app._wake = l; }).catch(() => {}); } catch { /* screen may dim */ }
}
const sleepOk = () => { try { app._wake?.release(); } catch { /* */ } app._wake = null; };
A.start = () => { const d = app.today(); startRun(E.buildWorkout(S(), d, { dur: app.ui.dur || undefined, loc: app.ui.loc || undefined })); };
A.startBreak = (d) => { const b = BREAKS.find(x => x.id === d.id); startRun({ d: app.today(), name: b.name, focus: 'Mobility', dur: b.mins, items: b.items.map(([exId, secs]) => ({ exId, secs, timed: true, cat: EX[exId].cat, tid: null, unit: 'sec', target: secs, sets: 1, est: secs })), notes: [] }, 'break'); };
function cur() { const r = app.ui.run; return r.results[r.i]; }
function prime() { // set up timers for the current item/phase
  const r = app.ui.run, it = cur().item; r.reps = it.target; r.t = null;
  if (it.timed) setTimer(it.secs, true, () => nextItem());
  else if (it.iv) { r.iv = 0; setTimer(it.iv[0].s, false, ivDone); }
  else if (it.unit === 'sec') setTimer(it.target, false, holdDone);
}
function setTimer(secs, running, onDone) { app.ui.run.t = { left: secs, total: secs, running, last: Date.now(), onDone }; }
export function tick() {
  const r = app.ui.run; if (!r || app.ui.mode !== 'workout' || !r.t) return;
  const t = r.t, now = Date.now();
  if (t.running && !r.paused) { t.left -= (now - t.last) / 1000; if (t.left <= 3.2 && !t.warned && t.total > 8) { t.warned = 1; } }
  t.last = now;
  const el = document.getElementById('tm'); if (el) el.textContent = clock(Math.ceil(Math.max(0, t.left)));
  const pr = document.getElementById('tmbar'); if (pr) pr.style.width = `${100 * (1 - Math.max(0, t.left) / t.total)}%`;
  if (t.running && t.left <= 0) { t.running = false; beep(true); const f = t.onDone; r.t = null; f && f(); }
}
function holdDone() { const r = app.ui.run, it = cur().item;
  if (it.side && r.side === 0) { r.side = 1; setTimer(it.target, true, holdDone); app.toast('Switch sides'); app.render(); return; }
  r.side = 0; cur().done.push(it.target); afterSet(); }
function ivDone() { const r = app.ui.run, it = cur().item; r.iv++;
  if (r.iv >= it.iv.length) { cur().done.push(Math.round(it.iv.filter(x => x.k === 'run').reduce((a, b) => a + b.s, 0) / 60) || Math.round(it.est / 60)); r.phase = 'fb'; r.t = null; app.render(); return; }
  setTimer(it.iv[r.iv].s, true, ivDone); app.render(); }
function afterSet() { const r = app.ui.run, it = cur().item; r.set++;
  if (r.set >= it.sets) { r.phase = 'fb'; r.t = null; }
  else { r.phase = 'rest'; setTimer(it.rest || 20, true, () => { r.phase = 'work'; prime(); app.render(); }); }
  app.render(); }
function nextItem() { const r = app.ui.run; cur().secs = Math.round((Date.now() - r.itemStart) / 1000); r.i++; r.set = 0; r.side = 0; r.phase = 'work'; r.follow = null; r.ans = {}; r.fb = null; r.itemStart = Date.now(); r.freeze = null;
  if (r.i >= r.results.length) return finish();
  prime(); app.render(); }
function finish(partial) {
  const r = app.ui.run, d = r.w.d;
  if (r.results[r.i] && !r.results[r.i].secs) r.results[r.i].secs = Math.round((Date.now() - r.itemStart) / 1000);
  if (r.kind === 'break') { r.results.forEach(x => { if (x.secs || !partial) x.done = x.done.length ? x.done : (x.secs || !partial ? [x.item.secs] : []); }); }
  const s = E.completeSession(S(), r.w, r.results, r.started, Date.now(), r.kind);
  if (s && r.kind === 'break') { E.day(S(), d).breaks++; }
  const got = E.checkAchievements(S(), d);
  app.save();
  r.phase = 'done'; r.session = s; r.got = got; r.t = null; app.render();
}
A.setDone = () => { cur().done.push(app.ui.run.reps); afterSet(); };
A.reps = (d) => { const r = app.ui.run; r.reps = Math.max(0, r.reps + +d.n); app.render(); };
A.tStart = () => { const r = app.ui.run; if (r.t) { r.t.running = true; r.t.last = Date.now(); } app.render(); };
A.tStop = () => { const r = app.ui.run, it = cur().item, t = r.t; if (!t) return; const did = Math.round(t.total - t.left); r.t = null;
  if (it.iv) { cur().short = true; cur().done.push(Math.round(did / 60)); r.phase = 'fb'; app.render(); return; }
  r.side = 0; cur().done.push(did); afterSet(); };
A.skipRest = () => { const r = app.ui.run; r.phase = 'work'; prime(); app.render(); };
A.pause = () => { const r = app.ui.run; r.paused = !r.paused; if (r.t) r.t.last = Date.now(); app.render(); };
A.skip = () => nextItem();
A.replace = () => { const r = app.ui.run, x = E.replacement(S(), cur().item, r.w.d); if (!x) { app.toast('No easier swap for this one. Skip instead.'); return; } cur().item = x; cur().done = []; r.set = 0; r.phase = 'work'; prime(); app.toast(`Swapped to ${EX[x.exId].name}`); app.render(); };
A.freeze = (d) => { app.ui.run.freeze = d.f === 'play' ? null : d.f; app.render(); };
A.fb = (d) => {
  const r = app.ui.run, c = cur(), it = c.item; r.fb = d.v; r.ans = {}; r.phase = 'fb'; r.t = null;
  const q = [];
  if (d.v === 'discomfort') q.push('where');
  else if (d.v === 'hard') { q.push('all'); if (!it.iv) q.push('form'); }
  else if (d.v === 'easy' && !it.iv) q.push('more');
  if (c.short) r.ans.all = false;
  r.follow = q; if (!q.length) applyFb(); else app.render();
};
A.ans = (d) => { const r = app.ui.run, k = r.follow.shift(); r.ans[k] = k === 'where' ? d.v : d.v === '1'; if (!r.follow.length) applyFb(); else app.render(); };
function applyFb() {
  const r = app.ui.run, c = cur(); c.fb = r.fb;
  if (c.item.tid) { const notes = E.feedback(S(), c.item, c.done, r.fb, r.ans, r.w.d, { easy: r.w.easy, loc: r.w.loc }); r.notes.push(...notes); notes.slice(0, 2).forEach(n => app.toast(n, /unlocked|personal best|Ready/i.test(n))); }
  app.save(); nextItem();
}
A.exitRun = () => { const r = app.ui.run; if (r.phase === 'done') return A.endRun(); const any = r.results.some(x => x.done.length || x.fb); app.open('exitRun', { any }); };
app.sheets.exitRun = (s) => `<h3>End workout?</h3><div style="display:flex;flex-direction:column;gap:10px">${s.any ? `<button class="btn" data-a="saveExit">Save what I did</button>` : ''}<button class="btn sec" data-a="close">Keep going</button><button class="btn danger" data-a="discardRun">Discard</button></div>`;
A.saveExit = () => { app.ui.sheet = null; finish(true); };
A.discardRun = () => { sleepOk(); app.ui.run = null; app.ui.mode = null; app.ui.sheet = null; app.render(); };
A.endRun = () => { sleepOk(); app.ui.run = null; app.ui.mode = null; app.ui.sheet = null; app.render(); };
A.muscles = (d) => app.open('muscles', { ex: d.ex, r: null });
A.muscleTap = (d) => { app.ui.sheet.r = d.r; app.render(); };
app.sheets.muscles = (s) => { const e = EX[s.ex], col = exerciseColors([e]), r = s.r;
  const role = r ? (e.p.includes(r) ? 'Primary' : e.s.includes(r) ? 'Secondary' : e.m.includes(r) ? 'Stretched / mobilized' : 'Not directly targeted') : '';
  return `<h3>${e.name}</h3>${bodyMap({ colors: col, tap: 'muscleTap', selected: r })}<div style="margin:8px 0 12px">${LEGEND}</div>
  <div class="card">${r ? `<div class="row sp"><b>${REGIONS[r].name}</b><span class="tag p">${role}</span></div><p class="mut sm" style="margin-top:6px">${REGIONS[r].info}</p>` : `<p class="mut sm">Tap a muscle to see what it does.</p>`}</div><button class="btn sec" data-a="close">Close</button>`; };

function details(it) {
  const e = EX[it.exId], T = it.tid && TRACKS[it.tid], lv = T?.levels || [];
  const easier = T && it.lvl > 0 && lv[it.lvl - 1].ex ? EX[lv[it.lvl - 1].ex].name : null, harder = T && lv[it.lvl + 1]?.ex ? EX[lv[it.lvl + 1].ex].name : null;
  const row = (k, v) => v ? `<details><summary>${k}</summary><div>${v}</div></details>` : '';
  return `<div class="card" style="padding:4px 16px">${row('Technique', e.cues.join('. ') + '.')}${row('Common mistakes', e.mist)}${row('Breathing', e.breath)}${row('Easier', easier && easier !== e.name ? easier : null)}${row('Harder', harder && harder !== e.name ? harder + ' — unlocks when you are ready' : null)}${row('Knee-friendly', e.kneeAlt ? EX[e.kneeAlt].name + '. Tap Replace to swap.' : e.knee ? null : 'This one is easy on the knees.')}</div>`;
}
export function workoutView() {
  const r = app.ui.run; if (r.phase === 'done') return doneView();
  const c = cur(), it = c.item, e = EX[it.exId], n = r.results.length, t = r.t;
  const top = `<div class="top"><button class="x" data-a="exitRun" aria-label="End workout">${ICON.x}</button><div class="bar p"><i style="width:${(r.i / n) * 100}%"></i></div><span class="mut sm b">${r.i + 1}/${n}</span></div>`;
  const stage = `<div class="stage"><div data-demo="${e.id}" data-freeze="${r.freeze || ''}"></div>${e.seq || e.pose?.[0] !== e.pose?.[1] ? `<div class="ab"><button class="${r.freeze === 'a' ? 'on' : ''}" data-a="freeze" data-f="a">Start</button><button class="${r.freeze === 'b' ? 'on' : ''}" data-a="freeze" data-f="b">End</button><button class="${!r.freeze ? 'on' : ''}" data-a="freeze" data-f="play">Play</button></div>` : ''}</div>`;
  let main = '', foot = '';
  const tm = (cls = '') => `<div class="timer ${cls}" id="tm">${clock(Math.ceil(t.left))}</div><div class="bar ${cls ? '' : 'p'}" style="margin:10px 0 4px"><i id="tmbar" style="width:${100 * (1 - t.left / t.total)}%;transition:none"></i></div>`;
  if (r.phase === 'fb') {
    if (r.follow?.length) { const k = r.follow[0];
      main = k === 'where' ? `<h2 class="exname">Where?</h2><div class="grid2" style="margin-top:10px">${whereOpts(e).map(x => `<button class="opt" data-a="ans" data-v="${x}">${REGIONS[x].name}</button>`).join('')}</div>`
        : `<h2 class="exname">${{ all: it.iv ? 'Finish every interval?' : 'Complete all reps?', more: 'Could you do 2–3 more?', form: 'Good form throughout?' }[k]}</h2><div class="grid2" style="margin-top:10px"><button class="opt" data-a="ans" data-v="1">Yes</button><button class="opt" data-a="ans" data-v="0">No</button></div>`;
    } else main = `<h2 class="exname">How was it?</h2><p class="mut sm" style="margin-bottom:10px">${e.name} · this sets your next workout.</p><div class="fb"><button data-a="fb" data-v="easy">Too easy</button><button class="r" data-a="fb" data-v="right">Just right</button><button data-a="fb" data-v="hard">Too hard</button><button class="d" data-a="fb" data-v="discomfort">Discomfort</button></div>`;
  } else {
    const map = `<button data-a="muscles" data-ex="${e.id}" style="width:132px;flex:none" aria-label="Muscles worked. Tap for names">${bodyMap({ colors: exerciseColors([e]), labels: false })}</button>`;
    let rx = '';
    if (it.timed) { rx = `<div class="grow">${tm()}</div>`; foot = `<button class="btn sec" data-a="skip">Next</button>`; }
    else if (it.iv) { const iv = it.iv[r.iv], nx = it.iv[r.iv + 1];
      rx = `<div class="grow"><div class="tag ${iv.k === 'run' ? 'p' : 'g'}" style="font-size:14px;padding:5px 10px">${iv.k === 'run' ? 'RUN' : 'WALK'}</div>${tm(iv.k === 'run' ? '' : 'rest')}<p class="mut sm ctr">${nx ? `Next: ${nx.k} ${clock(nx.s)}` : 'Last one'} · ${r.iv + 1} of ${it.iv.length}</p></div>`;
      foot = t.running ? `<button class="btn sec" data-a="pause">${r.paused ? 'Resume' : 'Pause'}</button><button class="btn ghost" data-a="tStop">End early</button>` : `<button class="btn go" data-a="tStart">${ICON.play} Start ${it.label || ''}</button>`;
    } else if (r.phase === 'rest') { rx = `<div class="grow"><p class="mut b ctr">REST</p>${tm('rest')}<p class="mut sm ctr">Next: set ${r.set + 1} of ${it.sets}</p></div>`; foot = `<button class="btn sec" data-a="skipRest">Skip rest</button>`; }
    else if (it.unit === 'sec') { rx = `<div class="grow"><p class="mut b sm">SET ${r.set + 1} OF ${it.sets}${it.side ? ` · ${r.side ? 'SECOND' : 'FIRST'} SIDE` : ''}</p>${tm()}</div>`;
      foot = t.running ? `<button class="btn sec" data-a="pause">${r.paused ? 'Resume' : 'Pause'}</button><button class="btn ghost" data-a="tStop">Stop here</button>` : `<button class="btn go" data-a="tStart">${ICON.play} Start ${it.target}s hold</button>`; }
    else { rx = `<div class="grow"><p class="mut b sm">SET ${r.set + 1} OF ${it.sets}${it.side ? ' · EACH SIDE' : ''}</p><div class="rx"><span class="big">${r.reps}</span><span class="mut b">reps${it.load ? ` · <span class="lav">${it.load} lb</span>` : ''}</span></div>
        <div class="step" style="margin-top:8px"><button data-a="reps" data-n="-1" aria-label="Fewer reps">−</button><span class="mut xs">did more or fewer?</span><button data-a="reps" data-n="1" aria-label="More reps">+</button></div></div>`;
      foot = `<button class="btn go" data-a="setDone">${ICON.check} Set done</button>`; }
    main = `<h2 class="exname">${e.name}</h2>${it.alt ? '<span class="tag w">Easier swap</span> ' : ''}${it.block ? `<span class="tag">${it.block}</span>` : ''}
      <div class="row" style="margin-top:10px;align-items:flex-start">${rx}${map}</div><div class="cues">${e.cues.map(x => `<span class="cue">${x}</span>`).join('')}</div>${details(it)}`;
    if (!it.timed) foot += `<div class="row"><button class="btn sec sm" data-a="skip">Skip</button>${it.tid && it.tid !== 'run' ? '<button class="btn sec sm" data-a="replace">Replace</button>' : ''}<button class="btn sec sm d" data-a="fb" data-v="discomfort" style="color:#fda4af">Discomfort</button></div>`;
  }
  return `<div class="full">${top}<div class="body">${r.phase === 'fb' ? '' : stage}${main}</div><div class="foot">${foot}</div></div>`;
}
function doneView() {
  const r = app.ui.run, s = r.session, col = s ? exerciseColors(s.items.map(i => EX[i.ex])) : {};
  const nextD = E.addDays(r.w.d, 1), np = E.planFor(S(), nextD);
  return `<div class="full"><div class="body" style="padding-top:calc(var(--sat) + 28px)"><div class="ctr">${ring(1, { size: 110, sw: 10, text: '✓', fs: 44 })}<h1 class="exname">${s ? (r.kind === 'break' ? 'Break done' : 'Workout complete') : 'Nothing recorded'}</h1>
    ${s ? `<p class="mut">${num(s.mins)} min · ${s.items.length} exercise${s.items.length === 1 ? '' : 's'}${s.mob ? ` · ${s.mob} mobility min` : ''}</p>` : ''}</div>
    ${r.got.map(g => `<div class="note g" style="margin-top:12px">Achievement unlocked: ${g.name}</div>`).join('')}
    ${r.notes.length ? `<div class="card" style="margin-top:14px"><h2>What changes next time</h2>${r.notes.map(n => `<div class="note ${/unlocked|personal best/i.test(n) ? 'g' : ''}">${h(n)}</div>`).join('')}</div>` : ''}
    ${s ? `<div class="card"><h2>Worked today</h2>${bodyMap({ colors: col })}<div style="margin-top:8px">${LEGEND}</div></div>` : ''}
    ${r.kind === 'workout' && !np.pre ? `<div class="card"><h2>Tomorrow</h2><div class="b">${np.name}</div><p class="mut sm">${np.recovery ? 'Recovery is progress too.' : np.optional ? 'Optional' : '30 min · ' + np.focus}</p></div>` : ''}</div>
    <div class="foot"><button class="btn go" data-a="endRun">Done</button></div></div>`;
}
