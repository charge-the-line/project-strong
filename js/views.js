// Project Strong — Today, Plan and Progress screens.
import { app, h, ICON, ring, num, usd, niceDate, chart, bars, clock } from './ui.js';
import { EX, TRACKS, REGIONS, FEEL_REGIONS, FEELS, ACH, MESSAGES, BREAKS, TEST, BASELINE_LABEL, UNIT, levelName, levelReq } from './lib.js';
import * as E from './engine.js';
import { bodyMap, exerciseColors, C } from './bodymap.js';
import { staticSVG } from './figure.js';
import { assessLeft } from './run.js';
import * as store from './store.js';

const S = () => app.S, A = app.A;
const LEGEND = `<div class="legend"><span><i style="background:${C.primary}"></i>Primary</span><span><i style="background:${C.secondary}"></i>Secondary</span><span><i style="background:${C.stretch}"></i>Stretch</span></div>`;
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

function message(d, plan, g) {
  const s = S(), hr = app.now().getHours(), ck = E.cokeTotals(s, d), ms = E.nextMilestones(s, 1)[0], pool = [];
  if (plan.session) pool.push('Stronger than yesterday.', 'Done. Look how far you\'ve come.');
  else if (plan.recovery) pool.push(...MESSAGES.recovery);
  else pool.push(...(hr < 11 ? MESSAGES.morning : hr < 18 ? MESSAGES.day : MESSAGES.evening));
  if (ck.streak >= 2) pool.push(`${ck.streak} Coke-free days. ${usd(ck.saved)} saved.`);
  if (ms && !plan.session) pool.push(`Next up: ${ms.name}.`);
  const why = s.motivation.why?.[0]; if (why) pool.push(`Remember why: ${why.toLowerCase()}.`);
  const ab = s.motivation.abil?.[0]; if (ab && hr >= 11) pool.push(`Imagine it: ${ab.toLowerCase()}.`);
  return pool[hash(d + Math.floor(hr / 6)) % pool.length];
}
function todaysExercises(d) { return S().sessions.filter(x => x.d === d).flatMap(x => x.items.map(i => EX[i.ex])); }

export function todayView() {
  const s = S(), d = app.today(), plan = E.planFor(s, d), g = E.goalsFor(s, d), sess = plan.session;
  const w = E.buildWorkout(s, d, { dur: app.ui.dur || undefined, loc: app.ui.loc || undefined });
  const mode = app.ui.mapMode, planned = exerciseColors(w.items.map(i => EX[i.exId]), mode), doneC = exerciseColors(todaysExercises(d), mode);
  const colors = { ...planned, ...doneC }, opacity = Object.fromEntries(Object.keys(colors).map(r => [r, doneC[r] ? 1 : 0.38]));
  const isRun = w.items.some(i => i.iv), locs = isRun ? [['outdoor', 'Outdoor'], ['treadmill', 'Treadmill']] : [['home', 'Home'], ['gym', 'Gym']];
  const loc = app.ui.loc || (isRun ? s.profile.runPref : 'home');
  const prompts = [];
  if (d < s.profile.startDate) prompts.push(`<div class="note">Program starts ${niceDate(s.profile.startDate)}. You can still train today.</div>`);
  const left = assessLeft(); if (left) prompts.push(`<button class="note" style="width:100%;text-align:left" data-a="assessStart">${s.assess.history.length || Object.keys(s.assess.results).length ? `Finish your ability check · ${left} left` : 'Take your ability check · sets your starting levels'} →</button>`);
  if (E.reassessDue(s, d)) prompts.push(`<button class="note g" style="width:100%;text-align:left" data-a="assessStart" data-re="1">Monthly reassessment is ready · see what changed →</button>`);
  if (E.checkinDue(s, d)) prompts.push(`<button class="note" style="width:100%;text-align:left" data-a="open" data-k="weekly">Weekly check-in · 30 seconds →</button>`);
  const ck = E.cokeTotals(s, d); if (ck.unconfirmed) prompts.push(`<button class="note w" style="width:100%;text-align:left" data-a="tab" data-t="wellness" data-well="coke">${ck.unconfirmed} Coke day${ck.unconfirmed > 1 ? 's' : ''} to confirm →</button>`);
  const R = (id, icon, color) => { const x = g.goals.find(y => y.id === id); if (!x) return ''; const p = x.v / x.of; return `<button class="ringbox" data-a="ringTap" data-id="${id}">${ring(p, { color, text: id === 'workout' ? (x.v ? '✓' : '') : num(x.v, id === 'sleep' ? 1 : 0), fs: id === 'steps' ? 12 : 15, label: x.label })}<span>${x.label}${x.unit ? ` · ${num(x.of)} ${x.unit}` : id === 'steps' ? ` · ${num(x.of)}` : ''}</span></button>`; };
  const tick = (x) => `<button data-a="checkTap" data-id="${x.id}"><span class="tick ${x.v >= x.of ? 'on' : ''}">${x.v >= x.of ? ICON.check : ''}</span><span class="grow b">${x.label}${x.optional ? ' <span class="tag">optional</span>' : ''}</span><span class="mut sm">${x.of > 1 ? `${num(x.v, x.id === 'sleep' ? 1 : 0)} / ${num(x.of)}${x.unit ? ' ' + x.unit : ''}` : ''}</span></button>`;
  const ms = E.nextMilestones(s, 2), wk = weekDays(d);
  const cd = E.cokeDay(s.profile.coke, s.log[d]?.coke);
  return `<div class="hd"><div><div class="sub">${niceDate(d, { weekday: 'long', month: 'short', day: 'numeric' })}</div><h1>${s.profile.name ? 'Hi, ' + h(s.profile.name) : 'Today'}</h1></div>
      <button data-a="open" data-k="summary" aria-label="Daily progress ${g.pct} percent">${ring(g.pct / 100, { size: 58, sw: 6, text: g.pct + '%', fs: 14, label: 'Daily progress' })}</button></div>
    <p class="lav b" style="margin:-6px 0 14px">${h(message(d, plan, g))}</p>
    ${prompts.join('')}
    <div class="card">
      <h2><span>${sess ? 'Done today' : plan.recovery ? 'Recovery day' : plan.optional ? 'Optional today' : 'Today\'s workout'}</span>${sess ? `<span class="tag g">✓ ${num(sess.mins)} min</span>` : ''}</h2>
      <div class="row sp" style="align-items:flex-start"><div><div class="mid">${h(w.name)}</div><p class="mut sm">${w.focus} · about ${num(w.est)} min${w.equip.length ? ' · ' + w.equip.map(eqName).join(', ') : ' · no equipment'}</p></div></div>
      ${w.notes.map(n => `<div class="note" style="margin:10px 0 0">${h(n)}</div>`).join('')}
      <div class="thumbs" style="margin:12px 0">${w.items.map(i => `<div class="thumb">${staticSVG(EX[i.exId])}<p class="xs mut ctr" style="padding:0 4px 6px;line-height:1.15">${EX[i.exId].name}</p></div>`).join('')}</div>
      <div class="row" style="align-items:flex-start"><div style="width:46%">${bodyMap({ colors, opacity, tap: 'regionTap' })}</div>
        <div class="grow"><div class="chips" style="margin-bottom:10px">${[['all', 'All'], ['strength', 'Strength'], ['flex', 'Flexibility'], ['mobility', 'Mobility']].map(([k, l]) => `<button class="chip ${mode === k ? 'on' : ''}" style="min-height:32px;padding:0 10px;font-size:12.5px" data-a="mapMode" data-m="${k}">${l}</button>`).join('')}</div>${LEGEND}<p class="xs mut" style="margin-top:8px">Faded = planned. Bright = done.</p></div></div>
      ${sess ? '' : `<div class="chips" style="margin:14px 0 10px">${[30, 15, 5].map(m => `<button class="chip ${w.dur === m ? 'on' : ''}" data-a="dur" data-m="${m}">${m === 30 ? 'Full 30' : m === 15 ? 'Short 15' : 'Minimum 5'}</button>`).join('')}</div>
      <div class="chips" style="margin-bottom:14px">${locs.map(([k, l]) => `<button class="chip ${loc === k ? 'gon' : ''}" data-a="loc" data-l="${k}">${l}</button>`).join('')}</div>`}
      <button class="btn ${sess ? 'sec' : 'go'}" data-a="start">${ICON.play} ${sess ? 'Train again' : 'Start workout'}</button>
    </div>
    <div class="card"><h2>Today's rings</h2><div class="rings">${R('workout', 0, '#A855F7')}${R('mobility', 0, '#C4B5FD')}${R('steps', 0, '#84CC16')}${R('water', 0, '#38BDF8')}${R('protein', 0, '#A855F7')}${R('sleep', 0, '#C4B5FD')}</div></div>
    <div class="card"><h2>Quick actions</h2><div class="grid4">
      <button class="qa p" data-a="start">${ICON.play}Start</button><button class="qa" data-a="open" data-k="water">${ICON.water}Water</button><button class="qa" data-a="open" data-k="protein">${ICON.protein}Protein</button><button class="qa" data-a="open" data-k="coke">${ICON.coke}Coke</button>
      <button class="qa" data-a="open" data-k="stretch">${ICON.stretch}Stretch</button><button class="qa" data-a="open" data-k="walk">${ICON.walk}Walk</button><button class="qa" data-a="open" data-k="ready">${ICON.checkin}Check in</button><button class="qa" data-a="open" data-k="feel">${ICON.wellness}Tight spot</button></div></div>
    <div class="card"><h2>Checklist</h2><div class="list">${[...g.goals, ...g.extra].map(tick).join('')}</div></div>
    <div class="card"><h2>Coke today<button data-a="tab" data-t="wellness" data-well="coke">Details</button></h2><div class="row sp"><div><span class="big">${cd.n}</span> <span class="mut b">had</span></div><div class="ctr"><div class="mid grn">${cd.confirmed ? usd(cd.saved) : '—'}</div><div class="xs mut">${cd.confirmed ? 'est. saved today' : 'not confirmed yet'}</div></div>
      <div class="step"><button data-a="coke" data-n="-1" aria-label="One fewer Coke">−</button><button data-a="coke" data-n="1" aria-label="Log a Coke">+</button></div></div>
      ${!cd.confirmed ? `<button class="btn sec sm" style="margin-top:12px" data-a="cokeConfirm" data-d="${d}">Confirm Coke-free so far</button>` : ''}</div>
    <div class="card"><h2>This week</h2><div class="week">${wk.map(x => { const st = E.dayStatus(s, x, d); return `<button class="wd ${x === d ? 'sel' : ''}" data-a="open" data-k="day" data-d="${x}" aria-label="${niceDate(x)} ${st}"><span>${niceDate(x, { weekday: 'narrow' })}</span><span class="dot ${st}">${st === 'done' ? '✓' : st === 'rest' ? '·' : +x.slice(8)}</span></button>`; }).join('')}</div>
      <div class="legend" style="margin-top:10px"><span><i style="background:var(--grn)"></i>Done</span><span><i style="background:linear-gradient(90deg,var(--grn) 50%,var(--card2) 50%)"></i>Partly</span><span><i style="border:1.5px solid var(--pur)"></i>Coming up</span><span><i style="border:1.5px dashed var(--line)"></i>Recovery</span></div></div>
    <div class="card"><h2>Next milestone<button data-a="tab" data-t="progress" data-prog="skills">All skills</button></h2>${ms.map(m => `<button style="width:100%;text-align:left;margin-bottom:12px" data-a="open" data-k="skill" data-t="${m.tid}"><div class="row sp"><b>${h(m.name)}</b><span class="mut sm">${m.track}</span></div><div class="bar" style="margin-top:6px"><i style="width:${Math.round(m.prog * 100)}%"></i></div></button>`).join('')}</div>`;
}
const eqName = (e) => ({ db: 'dumbbells', chair: 'chair', wall: 'wall', counter: 'counter', bench: 'bench', step: 'step', bar: 'pull-up bar', cushion: 'cushion', wedge: 'book for heels' })[e] || e;
function weekDays(d) { const off = (E.dow(d) + 6) % 7, mon = E.addDays(d, -off); return [0, 1, 2, 3, 4, 5, 6].map(i => E.addDays(mon, i)); }
A.mapMode = (d) => { app.ui.mapMode = d.m; app.render(); };
A.dur = (d) => { app.ui.dur = +d.m; app.render(); };
A.loc = (d) => { app.ui.loc = d.l; if (['outdoor', 'treadmill'].includes(d.l)) { S().profile.runPref = d.l; app.save(); } app.render(); };
A.ringTap = (d) => ({ workout: () => A.start(), mobility: () => app.open('stretch'), steps: () => app.open('steps'), water: () => app.open('water'), protein: () => app.open('protein'), sleep: () => app.open('sleep') })[d.id]();
A.checkTap = (d) => { const s = S(), day = E.day(s, app.today());
  if (d.id === 'workout') { const p = E.planFor(s, app.today()); if (p.recovery && !p.session) { day.checks.recovery = !day.checks.recovery; app.save(); app.render(); } else A.start(); }
  else if (d.id === 'desk') app.open('walk'); else if (d.id === 'coke') app.open('coke'); else A.ringTap(d); };
A.regionTap = (d) => app.open('region', { r: d.r });

// ---- end-of-day summary ----
app.sheets.summary = () => { const s = S(), d = app.today(), g = E.goalsFor(s, d), day = s.log[d] || {}, ss = s.sessions.filter(x => x.d === d), cd = E.cokeDay(s.profile.coke, day.coke), tom = E.planFor(s, E.addDays(d, 1));
  const mins = ss.reduce((a, x) => a + x.mins, 0), prs = s.adjust.filter(a => a.d === d && /personal best/i.test(a.text));
  const row = (k, v) => `<div><span class="grow">${k}</span><b>${v}</b></div>`;
  return `<h3>Today</h3><div class="ctr" style="margin-bottom:8px">${ring(g.pct / 100, { size: 120, sw: 11, text: g.pct + '%', fs: 26 })}<p class="mut xs" style="margin-top:6px">Share of today's goals completed. Not a health score.</p></div>
  <div class="card"><div class="list">${row('Activities', ss.length ? ss.map(x => h(x.name)).join(', ') : 'None yet')}${row('Workout minutes', num(ss.filter(x => x.kind === 'workout').reduce((a, x) => a + x.mins, 0)))}${row('Mobility minutes', num(day.mobility || 0))}${row('Total movement', num(mins + (day.desk || 0)) + ' min')}
  ${row('Hydration', `${num(day.water || 0)} / ${num(s.profile.targets.water)} oz`)}${row('Protein', `${num(day.protein || 0)} / ${num(s.profile.targets.protein)} g`)}${row('Cokes avoided', cd.confirmed ? num(cd.avoided) : 'Not confirmed')}${row('Est. money saved', cd.confirmed ? usd(cd.saved) : '—')}${row('Personal records', prs.length ? num(prs.length) : 'None today')}
  ${row('Tomorrow', tom.pre ? 'Not started' : h(tom.name))}</div></div><button class="btn sec" data-a="close">Close</button>`; };

// ---- day review ----
app.sheets.day = (o) => { const s = S(), d = o.d, today = app.today(), p = E.planFor(s, d), ss = s.sessions.filter(x => x.d === d), day = s.log[d], st = E.dayStatus(s, d, today);
  let body = '';
  if (ss.length) body += ss.map(x => `<div class="card"><div class="row sp"><b>${h(x.name)}</b><span class="tag ${x.src === 'health' ? '' : 'g'}">${x.src === 'health' ? 'Imported' : num(x.mins) + ' min'}</span></div><div class="list" style="margin-top:6px">${x.items.map(i => `<div><span class="grow">${EX[i.ex]?.name || i.ex}</span><span class="mut sm">${i.done.length ? i.done.join(' · ') + ' ' + (i.unit || '') : 'skipped'}${i.load ? ` @ ${i.load} lb` : ''}</span></div>`).join('')}</div>${x.src === 'health' ? '' : `<button class="btn ghost sm" data-a="delSession" data-id="${x.id}">Delete this record</button>`}</div>`).join('');
  if (!ss.length && d >= today && !p.pre) { const w = E.buildWorkout(JSON.parse(JSON.stringify(s)), d, {}); body += `<div class="card"><div class="row sp"><b>${h(p.name)}</b><span class="tag p">${p.recovery ? 'Recovery' : p.optional ? 'Optional' : 'Planned'}</span></div><p class="mut xs" style="margin:4px 0 6px">Preview. Adapts to how the days before it go.</p><div class="list">${w.items.map(i => `<div><span class="grow">${EX[i.exId].name}</span><span class="mut sm">${i.iv ? i.label : `${i.sets}×${i.target}${i.unit === 'sec' ? 's' : ''}`}${i.load ? ` @ ${i.load} lb` : ''}</span></div>`).join('')}</div></div>`; }
  if (!ss.length && d < today) body += `<div class="card"><p class="mut">${p.pre ? 'Before your start date.' : p.recovery ? 'Recovery day.' : st === 'missed' ? 'No workout recorded. No catch-up needed — the plan already adjusted.' : 'No workout recorded.'}</p></div>`;
  if (day && d <= today) { const cd = E.cokeDay(s.profile.coke, day.coke); body += `<div class="card"><div class="list"><div><span class="grow">Water</span><b>${num(day.water)} oz</b></div><div><span class="grow">Protein</span><b>${num(day.protein)} g</b></div><div><span class="grow">Mobility</span><b>${num(day.mobility)} min</b></div><div><span class="grow">Coke</span><b>${cd.confirmed ? cd.n : 'Not confirmed'}</b></div></div></div>`; }
  return `<h3>${niceDate(d, { weekday: 'long', month: 'long', day: 'numeric' })}</h3>${body}<button class="btn sec" data-a="close">Close</button>`; };
A.delSession = (d) => { E.deleteSession(S(), d.id); app.save(); app.render(); };

// ---------------- Plan ----------------
export function planView() {
  const s = S(), today = app.today(), m = app.ui.month || today.slice(0, 7), first = m + '-01', lead = (E.dow(first) + 6) % 7;
  const dim = new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate(), cells = [];
  for (let i = 0; i < lead; i++) cells.push('<div class="cd out"></div>');
  for (let i = 1; i <= dim; i++) { const d = `${m}-${String(i).padStart(2, '0')}`, st = E.dayStatus(s, d, today); cells.push(`<button class="cd ${st} ${d === today ? 'today' : ''}" data-a="open" data-k="day" data-d="${d}" aria-label="${niceDate(d)} ${st}">${i}</button>`); }
  const shift = (n) => { const dt = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1); return E.iso(dt).slice(0, 7); };
  const up = [0, 1, 2, 3, 4, 5, 6].map(i => E.addDays(today, i));
  return `<div class="hd"><div><div class="sub">Adaptive plan</div><h1>Plan</h1></div></div>
    <div class="card"><h2><button data-a="month" data-m="${shift(-1)}" aria-label="Previous month">‹ Prev</button><span>${niceDate(first, { month: 'long', year: 'numeric' })}</span><button data-a="month" data-m="${shift(1)}" aria-label="Next month">Next ›</button></h2>
      <div class="cal" style="margin-bottom:6px">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<div class="ch">${x}</div>`).join('')}</div><div class="cal">${cells.join('')}</div></div>
    <div class="card"><h2>Next 7 days</h2><div class="list">${up.map(d => { const p = E.planFor(s, d); return `<button data-a="open" data-k="day" data-d="${d}"><span style="width:44px" class="b">${niceDate(d, { weekday: 'short' })}</span><span class="grow"><span class="b">${h(p.name)}</span><br><span class="mut sm">${p.pre ? 'Before start date' : p.blocks.map(([b, mins]) => `${mins} min ${blockName(b)}`).join(' + ')}</span></span>${p.session ? '<span class="tag g">Done</span>' : p.optional && !p.pre ? '<span class="tag">Optional</span>' : ''}</button>`; }).join('')}</div></div>
    <div class="card"><h2>How it adapts</h2><p class="mut sm">Levels move per skill, from your feedback. Missed days are never stacked. Warm-up and cool-down are inside the time.</p>
      <div class="field"><label for="psd">Program start</label><input id="psd" type="date" class="inp s" style="width:160px" data-c="pf" data-k="startDate" value="${s.profile.startDate}"></div></div>
    ${s.adjust.length ? `<div class="card"><h2>Recent adjustments</h2><div class="list">${s.adjust.slice(0, 8).map(a => `<div><span class="mut xs" style="width:52px;flex:none">${niceDate(a.d, { month: 'short', day: 'numeric' })}</span><span class="grow sm">${h(a.text)}</span></div>`).join('')}</div></div>` : ''}`;
}
const blockName = (b) => ({ strengthA: 'strength', strengthB: 'strength', mobility: 'mobility', flex: 'flexibility', cali: 'calisthenics', run: 'endurance', runLong: 'run / walk' })[b];
A.month = (d) => { app.ui.month = d.m; app.render(); };

// ---------------- Progress ----------------
const RANGES = [['day', 'Daily', 1], ['week', 'Weekly', 7], ['month', 'Monthly', 30], ['quarter', 'Quarterly', 91], ['year', 'Yearly', 365], ['all', 'All time', 99999]];
function rangeFrom(today) { const n = RANGES.find(r => r[0] === app.ui.range)[2]; return n > 9999 ? '0000-00-00' : E.addDays(today, -(n - 1)); }
export function progressView() {
  const tabs = [['overview', 'Overview'], ['skills', 'Skills'], ['body', 'Body'], ['records', 'Records']];
  const v = app.ui.prog;
  return `<div class="hd"><div><div class="sub">Your evidence</div><h1>Progress</h1></div></div>
    <div class="seg">${tabs.map(([k, l]) => `<button class="${v === k ? 'on' : ''}" data-a="prog" data-p="${k}">${l}</button>`).join('')}</div>
    ${v === 'overview' ? overview() : v === 'skills' ? skills() : v === 'body' ? body() : records()}`;
}
A.prog = (d) => { app.ui.prog = d.p; app.render(); };
A.range = (d) => { app.ui.range = d.r; app.render(); };
const rangeChips = () => `<div class="chips" style="margin-bottom:12px">${RANGES.map(([k, l]) => `<button class="chip ${app.ui.range === k ? 'on' : ''}" style="min-height:34px;font-size:13px" data-a="range" data-r="${k}">${l}</button>`).join('')}</div>`;
function baselineRows() {
  const s = S(), rows = [];
  for (const [tid, T] of Object.entries(TRACKS)) { const t = s.tracks[tid]; if (!t.base || t.base.src !== 'assess') continue;
    const up = t.lvl > t.base.lvl; rows.push(`<button data-a="open" data-k="skill" data-t="${tid}"><span class="grow"><span class="b">${T.name}</span><br><span class="mut sm">${levelName(tid, t.base.lvl)} → <span class="${up ? 'grn b' : ''}">${levelName(tid, t.lvl)}</span></span></span>${up ? `<span class="tag g">+${t.lvl - t.base.lvl}</span>` : '<span class="tag">Baseline</span>'}</button>`); }
  return rows;
}
function overview() {
  const s = S(), today = app.today(), from = rangeFrom(today), ss = s.sessions.filter(x => x.d >= from && x.d <= today), ws = ss.filter(x => x.kind === 'workout');
  const cal = []; for (let i = 34; i >= 0; i--) { const d = E.addDays(today, -i); cal.push(`<div class="cd ${E.dayStatus(s, d, today)} ${d === today ? 'today' : ''}">${+d.slice(8)}</div>`); }
  const rows = baselineRows(), ck = E.cokeTotals(s, today);
  const mob = Object.keys(s.log).filter(d => d >= from && d <= today).reduce((a, d) => a + (s.log[d].mobility || 0), 0);
  const days = []; for (let i = 6; i >= 0; i--) { const d = E.addDays(today, -i), l = s.log[d] || {}; days.push({ d, w: l.water || 0, p: l.protein || 0, sl: l.sleep?.v || 0 }); }
  return `${rangeChips()}
    <div class="grid3" style="margin-bottom:12px"><div class="card ctr" style="margin:0"><div class="mid">${num(ws.length)}</div><div class="xs mut">workouts</div></div><div class="card ctr" style="margin:0"><div class="mid">${num(ss.reduce((a, x) => a + x.mins, 0))}</div><div class="xs mut">active min</div></div><div class="card ctr" style="margin:0"><div class="mid">${num(mob)}</div><div class="xs mut">mobility min</div></div></div>
    <div class="card"><h2>Consistency · last 5 weeks</h2><div class="cal">${cal.join('')}</div><p class="xs mut" style="margin-top:8px">Dashed days are recovery. They never count against you.</p></div>
    <div class="card"><h2>Then → now</h2>${rows.length ? `<div class="list">${rows.join('')}</div>` : `<p class="empty">Take the ability check to set your baselines.</p>`}${s.assess.last ? `<p class="xs mut" style="margin-top:8px">Last assessment: ${niceDate(s.assess.last)}</p>` : ''}</div>
    <div class="card"><h2>Hydration · 7 days</h2>${bars(days.map(x => ({ x: niceDate(x.d, { weekday: 'narrow' }), y: x.w, c: x.w >= s.profile.targets.water ? '#84CC16' : '#38BDF8' })), { max: s.profile.targets.water })}</div>
    <div class="card"><h2>Protein · 7 days</h2>${bars(days.map(x => ({ x: niceDate(x.d, { weekday: 'narrow' }), y: x.p, c: x.p >= s.profile.targets.protein ? '#84CC16' : '#A855F7' })), { max: s.profile.targets.protein })}</div>
    <div class="card"><h2>Sleep · 7 days</h2>${days.some(x => x.sl) ? bars(days.map(x => ({ x: niceDate(x.d, { weekday: 'narrow' }), y: x.sl, c: '#C4B5FD' })), { max: s.profile.targets.sleep }) : '<p class="empty">No sleep logged yet.</p>'}</div>
    <div class="card"><h2>Coke<button data-a="tab" data-t="wellness" data-well="coke">Details</button></h2><div class="grid3 ctr"><div><div class="mid grn">${usd(ck.saved)}</div><div class="xs mut">est. saved</div></div><div><div class="mid">${num(ck.avoided)}</div><div class="xs mut">avoided</div></div><div><div class="mid">${num(ck.streak)}</div><div class="xs mut">day streak</div></div></div></div>
    <div class="card"><h2>Achievements · ${Object.keys(s.ach).length}/${ACH.length}</h2><div class="grid3">${ACH.map(a => `<div class="badge ${s.ach[a.id] ? 'on' : ''}" title="${h(a.desc)}"><div class="medal">${s.ach[a.id] ? ICON.star : ICON.lock}</div>${a.name}<div class="xs mut" style="font-weight:500;margin-top:2px">${s.ach[a.id] ? niceDate(s.ach[a.id], { month: 'short', day: 'numeric' }) : a.desc}</div></div>`).join('')}</div></div>`;
}
function skills() {
  const s = S(), groups = {};
  for (const [tid, T] of Object.entries(TRACKS)) (groups[T.tree] ||= []).push(tid);
  return ['Functional', 'Calisthenics', 'Strength', 'Endurance'].map(gp => `<div class="card"><h2>${gp}</h2><div class="list">${groups[gp].map(tid => { const T = TRACKS[tid], t = s.tracks[tid], n = T.levels.length, locked = T.after && s.tracks[T.after[0]].lvl < T.after[1];
    return `<button data-a="open" data-k="skill" data-t="${tid}"><span class="grow"><span class="b">${T.name}</span> ${locked ? '<span class="tag">Locked</span>' : E.isHeld(s, tid, app.today()) ? '<span class="tag w">Holding</span>' : ''}<br><span class="mut sm">${levelName(tid, t.lvl)}</span>
      <span style="display:flex;gap:4px;margin-top:6px">${T.levels.map((_, i) => `<i style="height:6px;flex:1;max-width:26px;border-radius:3px;background:${i < t.lvl ? 'var(--grn)' : i === t.lvl ? 'var(--pur)' : 'var(--card2)'}"></i>`).join('')}</span></span><span class="tag p">L${t.lvl + 1}/${n}</span></button>`; }).join('')}</div></div>`).join('');
}
app.sheets.skill = (o) => { const s = S(), tid = o.t, T = TRACKS[tid], t = s.tracks[tid], lv = T.levels;
  const hist = t.hist.filter(x => !x.alt && x.fb !== 'discomfort').slice(-20), tests = E.testsOfTrack(tid).filter(id => s.assess.results[id]);
  const pb = Object.entries(s.prs).filter(([k]) => lv.some(l => l.ex && k.split('@')[0] === l.ex)).map(([k, v]) => `${EX[k.split('@')[0]].name}${k.includes('@') ? ' @ ' + k.split('@')[1] + ' lb' : ''}: ${v.v} ${v.unit}`);
  const first = s.assess.history[0], bl = tests.map(id => BASELINE_LABEL[id] ? `${TEST[id].cat}: ${BASELINE_LABEL[id](first?.results[id]?.v ?? s.assess.results[id].v) ?? '—'} → ${BASELINE_LABEL[id](s.assess.results[id].v) ?? '—'}` : null).filter(Boolean);
  return `<h3>${T.name}</h3><p class="mut sm" style="margin:-6px 0 12px">Goal: ${T.goal}</p>
    <div class="grid2" style="margin-bottom:12px"><div class="card ctr" style="margin:0"><div class="xs mut">Started</div><b>${t.base ? levelName(tid, t.base.lvl) : '—'}</b></div><div class="card ctr" style="margin:0"><div class="xs mut">Now</div><b class="grn">${levelName(tid, t.lvl)}</b></div></div>
    ${tid !== 'run' ? `<div class="card"><div class="row sp"><span class="mut sm">Next workout</span><b>${lv[t.lvl].sets} × ${t.tgt || lv[t.lvl].lo} ${UNIT(lv[t.lvl])}${t.load ? ` @ ${t.load} lb` : ''}</b></div></div>` : ''}
    ${lv.map((l, i) => { const st = i < t.lvl ? 'done' : i === t.lvl ? 'cur' : 'lock', e = l.ex ? EX[l.ex] : EX[l.walk ? 'walk' : 'runwalk'];
      return `<div class="node ${st}"><div class="rail"><div class="pip">${st === 'done' ? '✓' : i + 1}</div>${i < lv.length - 1 ? '<div class="ln"></div>' : ''}</div><div class="nb"><div class="row"><div class="grow"><b>${levelName(tid, i)}</b>${st === 'cur' ? ' <span class="tag p">Current</span>' : ''}${t.unlocked[i] ? `<div class="xs grn">Unlocked ${niceDate(t.unlocked[i])}</div>` : ''}
        <div class="xs mut" style="margin-top:2px">${st === 'done' ? 'Completed' : 'To pass: ' + levelReq(tid, i)}</div></div><div class="thumb" style="width:64px">${staticSVG(e)}</div></div></div></div>`; }).join('')}
    ${hist.length > 1 ? `<div class="card"><h2>Recent sessions</h2>${chart(hist.map(x => ({ x: niceDate(x.d, { month: 'short', day: 'numeric' }), y: x.v })), { color: '#A855F7' })}<p class="xs mut">Best set each session (${tid === 'run' ? 'run minutes' : 'reps or seconds'}).</p></div>` : ''}
    ${pb.length ? `<div class="card"><h2>Personal bests</h2>${pb.map(x => `<p class="sm">${h(x)}</p>`).join('')}</div>` : ''}
    ${bl.length ? `<div class="card"><h2>Assessment</h2>${bl.map(x => `<p class="sm">${h(x)}</p>`).join('')}<p class="xs mut" style="margin-top:4px">Last assessed ${s.assess.last ? niceDate(s.assess.last) : niceDate(s.assess.results[tests[0]].d)}</p></div>` : ''}
    <button class="btn sec" data-a="close">Close</button>`; };

function body() {
  const s = S(), today = app.today(), m = app.ui.bodyMode, br = app.ui.bodyRange || 'week';
  const from = br === 'today' ? today : br === 'week' ? E.addDays(today, -6) : br === 'month' ? E.addDays(today, -29) : (app.ui.cFrom || E.addDays(today, -13)), to = br === 'custom' ? (app.ui.cTo || today) : today;
  let colors = {}, opacity = {}, caption = '', legend = '';
  if (m === 'recovery') {
    const latest = {}; Object.keys(s.log).filter(d => d >= from && d <= to).sort().forEach(d => { for (const [r, f] of Object.entries(s.log[d].feel || {})) latest[r] = { ...f, d }; });
    for (const [r, f] of Object.entries(latest)) { colors[r] = f.feel === 'Improved' ? C.secondary : f.feel === 'Painful' || f.sev >= 4 ? C.pain : C.warn; opacity[r] = f.feel === 'Improved' ? 1 : 0.4 + f.sev * 0.12; }
    caption = 'Tap an area to log how it feels. This guides your mobility work. It is not a diagnosis.';
    legend = `<span><i style="background:${C.warn}"></i>Tight / stiff / sore</span><span><i style="background:${C.pain}"></i>Painful</span><span><i style="background:${C.secondary}"></i>Improved</span>`;
  } else {
    const cov = E.coverage(s, from, to), key = m === 'muscle' ? (c) => c.p + c.s * 0.5 : (c) => c.m, max = Math.max(1, ...Object.values(cov).map(key));
    for (const [r, c] of Object.entries(cov)) if (key(c) > 0) { colors[r] = m === 'muscle' ? C.primary : C.stretch; opacity[r] = 0.3 + 0.7 * (key(c) / max); }
    caption = m === 'muscle' ? 'Brighter = trained in more recorded exercises. This counts sessions; it does not measure muscle growth or recovery.' : 'Brighter = stretched or mobilized more often in this period.';
    legend = `<span><i style="background:${m === 'muscle' ? C.primary : C.stretch};opacity:.35"></i>Less</span><span><i style="background:${m === 'muscle' ? C.primary : C.stretch}"></i>More</span><span><i style="background:${C.idle}"></i>Not trained</span>`;
  }
  return `<div class="seg">${[['muscle', 'Muscle'], ['mobility', 'Mobility'], ['recovery', 'Recovery']].map(([k, l]) => `<button class="${m === k ? 'on' : ''}" data-a="bodyMode" data-m="${k}">${l}</button>`).join('')}</div>
    <div class="chips" style="margin-bottom:12px">${[['today', 'Today'], ['week', 'This week'], ['month', 'This month'], ['custom', 'Custom']].map(([k, l]) => `<button class="chip ${br === k ? 'on' : ''}" style="min-height:34px;font-size:13px" data-a="bodyRange" data-r="${k}">${l}</button>`).join('')}</div>
    ${br === 'custom' ? `<div class="row" style="margin-bottom:12px"><input type="date" class="inp" aria-label="From" data-c="ui" data-k="cFrom" value="${from}"><input type="date" class="inp" aria-label="To" data-c="ui" data-k="cTo" value="${to}"></div>` : ''}
    <div class="card">${bodyMap({ colors, opacity, tap: m === 'recovery' ? 'feelTap' : 'regionTap' })}<div class="legend" style="margin-top:10px">${legend}</div><p class="xs mut" style="margin-top:8px">${caption}</p></div>`;
}
A.bodyMode = (d) => { app.ui.bodyMode = d.m; app.render(); };
A.bodyRange = (d) => { app.ui.bodyRange = d.r; app.render(); };
A.feelTap = (d) => app.open('feel', { r: d.r });
app.sheets.feel = (o) => { const s = S(), cur = o.r ? s.log[app.today()]?.feel?.[o.r] : null, feel = o.feel ?? cur?.feel, sev = o.sev ?? cur?.sev ?? 2;
  if (!o.r) return `<h3>Where is it tight?</h3>${bodyMap({ tap: 'feelTap' })}<div class="chips" style="margin:12px 0">${FEEL_REGIONS.map(r => `<button class="chip" data-a="feelTap" data-r="${r}">${REGIONS[r].name}</button>`).join('')}</div><button class="btn sec" data-a="close">Close</button>`;
  return `<h3>${REGIONS[o.r].name}</h3><p class="mut sm" style="margin-bottom:8px">How does it feel?</p><div class="grid3" style="margin-bottom:14px">${FEELS.map(f => `<button class="chip lg ${feel === f ? (f === 'Improved' ? 'gon' : 'on') : ''}" style="justify-content:center" data-a="feelSet" data-f="${f}">${f}</button>`).join('')}</div>
    ${feel && feel !== 'Improved' ? `<p class="mut sm" style="margin-bottom:8px">How much? 0 = barely, 5 = a lot</p><div class="row" style="margin-bottom:14px">${[0, 1, 2, 3, 4, 5].map(n => `<button class="chip lg ${sev === n ? 'on' : ''}" style="flex:1;justify-content:center;padding:0" data-a="feelSev" data-n="${n}">${n}</button>`).join('')}</div>` : ''}
    <button class="btn" data-a="feelSave" ${feel ? '' : 'disabled'}>Save</button>`; };
A.feelSet = (d) => { app.ui.sheet.feel = d.f; app.render(); };
A.feelSev = (d) => { app.ui.sheet.sev = +d.n; app.render(); };
A.feelSave = () => { const o = app.ui.sheet, s = S(), cur = s.log[app.today()]?.feel?.[o.r], feel = o.feel ?? cur?.feel, sev = feel === 'Improved' ? 0 : (o.sev ?? cur?.sev ?? 2);
  const notes = E.reportFeel(s, app.today(), o.r, feel, sev); app.save(); app.ui.sheet = null; app.render();
  if (notes.length) notes.forEach(n => app.toast(n)); else app.toast(feel === 'Improved' ? 'Logged. Nice.' : 'Logged. Mobility plan updated.', feel === 'Improved');
  if (feel === 'Painful' && sev >= 4) app.toast('Sharp or worsening pain? Skip it and get it checked.'); };
app.sheets.region = (o) => { const s = S(), r = o.r, today = app.today(), items = s.sessions.flatMap(x => x.items.map(i => ({ ...i, d: x.d }))).filter(i => { const e = EX[i.ex]; return e && [...e.p, ...e.s, ...e.m].includes(r); });
  const tids = Object.keys(TRACKS).filter(t => TRACKS[t].regions.includes(r)), feels = Object.keys(s.log).filter(d => s.log[d].feel?.[r]).sort().slice(-8).map(d => ({ d, ...s.log[d].feel[r] }));
  const counts = {}; items.forEach(i => counts[i.ex] = (counts[i.ex] || 0) + 1);
  const rec = tids.filter(t => t !== 'run').slice(0, 3).map(t => EX[TRACKS[t].levels[s.tracks[t].lvl].ex]);
  const ms = E.nextMilestones(s, 12).find(m => tids.includes(m.tid));
  return `<h3>${REGIONS[r].name}</h3><p class="mut sm" style="margin:-6px 0 12px">${REGIONS[r].info}</p>
    <div class="card"><h2>Exercises completed · ${num(items.length)}</h2>${Object.keys(counts).length ? Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([e, n]) => `<div class="row sp sm" style="padding:3px 0"><span>${EX[e].name}</span><b>${n}×</b></div>`).join('') : '<p class="empty">Nothing recorded yet.</p>'}</div>
    ${tids.length ? `<div class="card"><h2>Skills for this area</h2><div class="list">${tids.map(t => `<button data-a="open" data-k="skill" data-t="${t}"><span class="grow b">${TRACKS[t].name}</span><span class="sm mut">${levelName(t, s.tracks[t].base?.lvl ?? 0)} → ${levelName(t, s.tracks[t].lvl)}</span></button>`).join('')}</div></div>` : ''}
    ${ms ? `<div class="card"><h2>Next milestone</h2><b>${h(ms.name)}</b><div class="bar" style="margin-top:8px"><i style="width:${Math.round(ms.prog * 100)}%"></i></div></div>` : ''}
    <div class="card"><h2>Tightness history<button data-a="feelTap" data-r="${r}">Log now</button></h2>${feels.length ? feels.map(f => `<div class="row sp sm" style="padding:3px 0"><span class="mut">${niceDate(f.d)}</span><b class="${f.feel === 'Improved' ? 'grn' : ''}">${f.feel}${f.feel === 'Improved' ? '' : ' · ' + f.sev + '/5'}</b></div>`).join('') : '<p class="empty">Nothing logged.</p>'}</div>
    ${rec.length ? `<div class="card"><h2>Recommended for you</h2><div class="thumbs">${rec.map(e => `<div class="thumb" style="width:100px">${staticSVG(e)}<p class="xs mut ctr" style="padding:0 4px 6px">${e.name}</p></div>`).join('')}</div></div>` : ''}
    <button class="btn sec" data-a="close">Close</button>`; void today; };

function records() {
  const s = S(), prs = Object.entries(s.prs).filter(([, v]) => v.prev !== undefined).sort((a, b) => b[1].d.localeCompare(a[1].d));
  const ms = [...s.measures].sort((a, b) => a.d.localeCompare(b.d)), mk = app.ui.measure || 'weight', pts = ms.filter(m => m[mk]).map(m => ({ x: niceDate(m.d, { month: 'short', day: 'numeric' }), y: +m[mk] }));
  const runs = [...(s.runs || [])].sort((a, b) => a.d.localeCompare(b.d)), rl = s.sessions.filter(x => x.items.some(i => i.tid === 'run')).slice(-8).reverse();
  const tl = Object.entries(s.ach).sort((a, b) => b[1].localeCompare(a[1])).slice(0, 8);
  return `<div class="card"><h2>Personal records</h2>${prs.length ? `<div class="list">${prs.slice(0, 12).map(([k, v]) => `<div><span class="grow"><span class="b">${EX[k.split('@')[0]].name}</span>${k.includes('@') ? ` <span class="mut sm">@ ${k.split('@')[1]} lb</span>` : ''}<br><span class="mut sm">${v.prev} → <span class="grn b">${v.v} ${v.unit}</span></span></span><span class="mut xs">${niceDate(v.d, { month: 'short', day: 'numeric' })}</span></div>`).join('')}</div>` : '<p class="empty">Records appear when you beat an earlier result.</p>'}</div>
    <div class="card"><h2>Running<button data-a="open" data-k="runlog">Log a run</button></h2>
      ${runs.length ? chart(runs.map(r => ({ x: niceDate(r.d, { month: 'short', day: 'numeric' }), y: r.mi })), { d: 2, label: 'Run distance in miles' }) + `<p class="xs mut" style="margin-bottom:8px">Distance (miles)</p><div class="list">${runs.slice(-5).reverse().map(r => `<div><span class="grow">${niceDate(r.d)}</span><span class="sm">${num(r.mi, 2)} mi · ${clock(r.secs)} · <b>${clock(r.secs / r.mi)}/mi</b></span></div>`).join('')}</div>` : '<p class="empty">Log distance and time after a run to track pace.</p>'}
      ${rl.length ? `<p class="xs mut b" style="margin:10px 0 2px;letter-spacing:.08em">GUIDED SESSIONS</p><div class="list">${rl.map(x => { const i = x.items.find(y => y.tid === 'run'); return `<div><span class="grow">${niceDate(x.d)}</span><span class="sm mut">${TRACKS.run.levels[i.lvl].label} · ${num(x.mins)} min</span></div>`; }).join('')}</div>` : ''}
      <div class="row" style="margin-top:12px"><button class="btn sec sm" data-a="open" data-k="race">Log a 5K</button></div>${s.races.map(r => `<p class="sm" style="margin-top:8px"><b>5K</b> · ${niceDate(r.d)} · <span class="grn b">${clock(r.secs)}</span></p>`).join('')}</div>
    <div class="card"><h2>Body measurements<button data-a="open" data-k="measure">Add</button></h2><div class="chips" style="margin-bottom:10px">${['weight', 'waist', 'hips', 'thighs', 'arms'].map(k => `<button class="chip ${mk === k ? 'on' : ''}" style="min-height:32px;font-size:13px" data-a="measureKey" data-k="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
      ${pts.length ? chart(pts, { color: '#C4B5FD', d: 1 }) + '<p class="xs mut">Trend over time. Day-to-day changes are normal.</p>' : '<p class="empty">Optional. Add a measurement to see a trend.</p>'}</div>
    <div class="card"><h2>Progress photos<label class="lav sm b" style="cursor:pointer">Add<input type="file" accept="image/*" data-c="photo" hidden></label></h2><div id="photos" class="grid3"><p class="empty">Loading…</p></div><p class="xs mut" style="margin-top:8px">Photos stay on this device only.</p></div>
    <div class="card"><h2>Milestone timeline</h2>${tl.length ? tl.map(([id, d]) => `<div class="row sm" style="padding:4px 0"><span class="mut" style="width:60px">${niceDate(d, { month: 'short', day: 'numeric' })}</span><b>${ACH.find(a => a.id === id).name}</b></div>`).join('') : '<p class="empty">Nothing unlocked yet.</p>'}</div>`;
}
A.measureKey = (d) => { app.ui.measure = d.k; app.render(); };
app.after.push(async () => { const el = document.getElementById('photos'); if (!el) return; const ps = await store.photos();
  el.innerHTML = ps.length ? ps.map(p => `<div><img class="photo" alt="Progress photo ${p.d}" src="${URL.createObjectURL(p.blob)}"><div class="row sp xs mut" style="margin-top:4px"><span>${niceDate(p.d, { month: 'short', day: 'numeric' })}</span><button data-a="delPhoto" data-id="${p.id}" class="lav">Delete</button></div></div>`).join('') : '<p class="empty" style="grid-column:1/-1">No photos yet. First and latest sit side by side here.</p>'; });
A.delPhoto = async (d) => { await store.delPhoto(d.id); app.render(); };
const form = (fields) => fields.map(([k, label, type, val, extra]) => `<div class="field"><label for="x_${k}">${label}</label><input id="x_${k}" class="inp s" style="width:150px" ${type === 'date' ? 'type="date"' : type === 'text' ? '' : 'inputmode="decimal"'} data-f="${k}" value="${h(val ?? '')}" ${extra || ''}></div>`).join('');
const read = () => Object.fromEntries([...document.querySelectorAll('.sheet [data-f]')].map(i => [i.dataset.f, i.value.trim()]));
app.sheets.measure = () => `<h3>Add measurement</h3><div class="card">${form([['d', 'Date', 'date', app.today()], ['weight', 'Weight (lb)'], ['waist', 'Waist (in)'], ['hips', 'Hips (in)'], ['thighs', 'Thigh (in)'], ['arms', 'Arm (in)']])}</div><button class="btn" data-a="measureSave">Save</button>`;
A.measureSave = () => { const f = read(), m = { d: f.d || app.today() }; for (const k of ['weight', 'waist', 'hips', 'thighs', 'arms']) if (f[k] && !isNaN(+f[k])) m[k] = +f[k]; if (Object.keys(m).length < 2) return app.toast('Enter at least one number.'); S().measures.push(m); app.save(); app.close(); };
app.sheets.runlog = () => `<h3>Log a run</h3><div class="card">${form([['d', 'Date', 'date', app.today()], ['mi', 'Distance (miles)'], ['min', 'Minutes'], ['sec', 'Seconds', '', '0']])}</div><button class="btn" data-a="runSave">Save</button>`;
A.runSave = () => { const f = read(), mi = +f.mi, secs = (+f.min || 0) * 60 + (+f.sec || 0); if (!(mi > 0) || !(secs > 0)) return app.toast('Enter distance and time.'); (S().runs ||= []).push({ d: f.d || app.today(), mi, secs }); app.save(); app.close(); };
app.sheets.race = () => `<h3>Log a 5K</h3><p class="mut sm" style="margin-bottom:10px">Finish time for a full 5K (3.1 miles).</p><div class="card">${form([['d', 'Date', 'date', app.today()], ['min', 'Minutes'], ['sec', 'Seconds', '', '0']])}</div><button class="btn" data-a="raceSave">Save</button>`;
A.raceSave = () => { const f = read(), secs = (+f.min || 0) * 60 + (+f.sec || 0); if (!(secs > 600)) return app.toast('Enter your finish time.'); S().races.push({ d: f.d || app.today(), secs }); const got = E.checkAchievements(S(), app.today()); app.save(); app.close(); got.forEach(g => app.toast('Achievement: ' + g.name, true)); };
