// Project Strong — Wellness: hydration, nutrition, sleep, Coke, nutrients, labs, workday movement.
import { app, h, ICON, ring, num, usd, niceDate, chart, bars, clock, stepper } from './ui.js';
import { BREAKS, NUTRIENTS, LAB_INFO, REGIONS, ACH, FEEL_REGIONS } from './lib.js';
import * as E from './engine.js';

const S = () => app.S, A = app.A, D = (d) => E.day(S(), d || app.today());
const ach = () => E.checkAchievements(S(), app.today()).forEach(g => app.toast('Achievement unlocked: ' + g.name, true));

export function wellnessView() {
  const v = app.ui.well, tabs = [['daily', 'Daily'], ['coke', 'Coke'], ['nutrients', 'Nutrients'], ['labs', 'Labs']];
  return `<div class="hd"><div><div class="sub">Fuel and recovery</div><h1>Wellness</h1></div></div>
    <div class="seg">${tabs.map(([k, l]) => `<button class="${v === k ? 'on' : ''}" data-a="well" data-w="${k}">${l}</button>`).join('')}</div>
    ${v === 'daily' ? daily() : v === 'coke' ? coke() : v === 'nutrients' ? nutrients() : labs()}`;
}
A.well = (d) => { app.ui.well = d.w; app.render(); };

// ---------- hydration ----------
function bottle(p) { const f = Math.max(0, Math.min(1, p)), hgt = 112 * f;
  return `<svg class="bottle" viewBox="0 0 92 150" role="img" aria-label="Water bottle ${Math.round(f * 100)} percent full"><defs><clipPath id="bc"><path d="M30 4h32v14q0 6 6 10q10 7 10 20v84q0 12-12 12H26q-12 0-12-12V48q0-13 10-20q6-4 6-10z"/></clipPath></defs>
    <g clip-path="url(#bc)"><rect width="92" height="150" fill="#23232D"/><rect x="0" y="${144 - hgt}" width="92" height="${hgt + 6}" fill="${f >= 1 ? '#84CC16' : '#38BDF8'}" style="transition:y .6s,height .6s"/></g>
    <path d="M30 4h32v14q0 6 6 10q10 7 10 20v84q0 12-12 12H26q-12 0-12-12V48q0-13 10-20q6-4 6-10z" fill="none" stroke="#4a4a5c" stroke-width="3"/></svg>`; }
function waterBody() { const s = S(), d = D(), t = s.profile.targets.water, left = Math.max(0, t - d.water), active = s.sessions.filter(x => x.d === app.today()).reduce((a, x) => a + x.mins, 0);
  return `<div class="row" style="gap:18px">${bottle(d.water / t)}<div class="grow"><div class="big">${num(d.water)}<span class="mut" style="font-size:18px"> oz</span></div><p class="mut b">${left ? `${num(left)} oz to go` : 'Goal reached'}</p><p class="xs mut" style="margin-top:6px">Goal ${num(t)} oz of fluids${active >= 30 ? ' · active day, drink to thirst' : ''}</p>${d.water > t * 1.5 ? '<p class="xs" style="color:#fcd34d;margin-top:4px">That\'s plenty for today. No need for more.</p>' : ''}</div></div>
    <div class="grid3" style="margin-top:14px">${[8, 12, 16, 24, 32].map(n => `<button class="chip lg" style="justify-content:center" data-a="water" data-n="${n}">+${n}</button>`).join('')}<button class="chip lg on" style="justify-content:center" data-a="water" data-n="${s.profile.bottle}">My bottle ${s.profile.bottle}</button></div>
    <div class="row" style="margin-top:10px"><button class="btn sec sm" data-a="water" data-n="-8">Undo 8 oz</button><input class="inp" style="width:120px" inputmode="numeric" placeholder="Custom oz" aria-label="Custom ounces" data-c="waterCustom"></div>`; }
A.water = (d) => { const s = S(), day = D(), t = s.profile.targets.water, was = day.water; day.water = Math.max(0, day.water + +d.n); app.save(); app.render(); if (was < t && day.water >= t) app.toast('Hydration goal reached.', true); };
app.sheets.water = () => `<h3>Water</h3>${waterBody()}<button class="btn sec" style="margin-top:14px" data-a="close">Done</button>`;

// ---------- nutrition ----------
function proteinBody() { const s = S(), d = D(), t = s.profile.targets.protein;
  return `<div class="row" style="gap:16px">${ring(d.protein / t, { size: 96, sw: 9, color: '#A855F7', text: num(d.protein), fs: 24, label: 'Protein' })}<div class="grow"><p class="b">Protein</p><p class="mut sm">${num(Math.max(0, t - d.protein))} g to go · goal ${num(t)} g</p></div></div>
    <div class="grid4" style="margin-top:12px">${[10, 20, 30, 40].map(n => `<button class="chip lg" style="justify-content:center;padding:0" data-a="protein" data-n="${n}">+${n}g</button>`).join('')}</div>
    ${s.foods.length ? `<p class="xs mut b" style="margin:12px 0 6px;letter-spacing:.08em">MY FOODS</p><div class="chips">${s.foods.map((f, i) => `<button class="chip" data-a="food" data-i="${i}">${h(f.name)} · ${f.p}g</button>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:10px"><button class="btn sec sm" data-a="protein" data-n="-10">Undo 10 g</button><button class="btn sec sm" data-a="open" data-k="foodAdd">Save a food</button></div>`; }
A.protein = (d) => { const day = D(), t = S().profile.targets.protein, was = day.protein; day.protein = Math.max(0, day.protein + +d.n); app.save(); app.render(); if (was < t && day.protein >= t) app.toast('Protein goal reached.', true); };
A.food = (d) => { const f = S().foods[+d.i], day = D(); day.protein += f.p; day.cal += f.cal || 0; day.fiber += f.fiber || 0; day.meals.push({ name: f.name, p: f.p, cal: f.cal || 0, t: Date.now() }); app.save(); app.render(); app.toast(`${f.name} logged.`); };
app.sheets.protein = () => `<h3>Protein</h3>${proteinBody()}<button class="btn sec" style="margin-top:14px" data-a="close">Done</button>`;
app.sheets.foodAdd = () => `<h3>Save a food</h3><div class="card"><div class="field"><label for="fn">Name</label><input id="fn" class="inp" style="width:190px" data-f="name" placeholder="Greek yogurt"></div><div class="field"><label for="fp">Protein (g)</label><input id="fp" class="inp s" inputmode="numeric" data-f="p"></div><div class="field"><label for="ff">Fiber (g)</label><input id="ff" class="inp s" inputmode="numeric" data-f="fiber"></div><div class="field"><label for="fc">Calories (optional)</label><input id="fc" class="inp s" inputmode="numeric" data-f="cal"></div></div><button class="btn" data-a="foodSave">Save</button>`;
const read = () => Object.fromEntries([...document.querySelectorAll('.sheet [data-f]')].map(i => [i.dataset.f, i.value.trim()]));
A.foodSave = () => { const f = read(); if (!f.name) return app.toast('Give it a name.'); S().foods.push({ name: f.name, p: +f.p || 0, fiber: +f.fiber || 0, cal: +f.cal || 0 }); app.save(); app.open('protein'); };
A.delFood = (d) => { S().foods.splice(+d.i, 1); app.save(); app.render(); };
A.nut = (d) => { const day = D(); day[d.k] = Math.max(0, (day[d.k] || 0) + +d.n * (+d.by || 1)); app.save(); app.render(); };
A.delMeal = (d) => { const day = D(), m = day.meals[+d.i]; if (!m) return; day.protein = Math.max(0, day.protein - m.p); day.cal = Math.max(0, day.cal - (m.cal || 0)); day.meals.splice(+d.i, 1); app.save(); app.render(); };

// ---------- sleep / steps ----------
app.sheets.sleep = () => { const v = D().sleep?.v; return `<h3>Sleep last night</h3><div class="grid4">${[4, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 10].map(n => `<button class="chip lg ${v === n ? 'on' : ''}" style="justify-content:center;padding:0" data-a="sleep" data-n="${n}">${n}h</button>`).join('')}</div><p class="xs mut" style="margin-top:10px">Tap what your Watch shows. Entered by you.</p>`; };
A.sleep = (d) => { D().sleep = { v: +d.n, src: 'manual' }; app.save(); app.close(); };
app.sheets.steps = () => `<h3>Steps today</h3><p class="mut sm" style="margin-bottom:10px">Copy the number from your Watch or Health app.</p><input class="inp" inputmode="numeric" data-f="steps" aria-label="Steps" value="${D().steps?.v || ''}" placeholder="e.g. 6200" style="font-size:24px;min-height:60px"><button class="btn" style="margin-top:12px" data-a="stepsSave">Save</button>`;
A.stepsSave = () => { const v = +read().steps.replace(/,/g, ''); if (!(v >= 0)) return app.toast('Enter a number.'); const t = S().profile.targets.steps; D().steps = { v, src: 'manual' }; app.save(); app.close(); if (v >= t) app.toast('Step goal reached.', true); };

// ---------- daily check-in, stretch, walking ----------
app.sheets.ready = (o) => { const r = D().ready || {}; const row = (k, label, opts) => `<p class="mut sm b" style="margin:10px 0 6px">${label}</p><div class="grid3">${opts.map(([v, l]) => `<button class="chip lg ${r[k] === v ? 'on' : ''}" style="justify-content:center" data-a="ready" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  return `<h3>Quick check-in</h3>${row('energy', 'Energy', [['low', 'Low'], ['ok', 'OK'], ['high', 'High']])}${row('sleep', 'Sleep', [['rough', 'Rough'], ['ok', 'OK'], ['great', 'Great']])}${row('body', 'Body', [['stiff', 'Stiff'], ['ok', 'Fine'], ['fresh', 'Fresh']])}
    ${r.body === 'stiff' ? `<button class="btn sec sm" style="margin-top:12px" data-a="open" data-k="feel">Show me where</button>` : ''}<button class="btn" style="margin-top:14px" data-a="close">Done</button>`; };
A.ready = (d) => { const day = D(); (day.ready ||= {})[d.k] = d.v; app.save(); app.render(); if ((d.k === 'energy' && d.v === 'low') || (d.k === 'sleep' && d.v === 'rough')) app.toast('Noted. Today\'s workout will be lighter.'); };
app.sheets.stretch = () => { const s = S(), top = E.mobilityOrder(s, app.today()).filter(m => m.stiff > 0).slice(0, 1)[0];
  return `<h3>Stretch now</h3>${top ? `<div class="note">You reported tightness. Start with the first one.</div>` : ''}<div class="list">${BREAKS.map(b => `<button data-a="startBreak" data-id="${b.id}"><span class="grow"><span class="b">${b.name}</span><br><span class="mut sm">${b.mins} min · ${b.items.length} moves</span></span><span class="lav">${ICON.play.replace('<svg', '<svg width="22" height="22"')}</span></button>`).join('')}</div><p class="xs mut" style="margin-top:8px">Optional extras. They count toward mobility minutes, never against you.</p>`; };
app.sheets.walk = () => { const s = S(), live = s.live, d = D();
  return `<h3>Walking</h3>${live ? `<div class="ctr"><span class="tag p">${live.kind === 'desk' ? 'WALKING DESK' : 'WALK'}</span><div class="timer" id="wk" style="margin:12px 0">${clock((Date.now() - live.start) / 1000)}</div></div><button class="btn grnb" data-a="walkStop">Stop and save</button>`
    : `<div class="grid2"><button class="qa" style="min-height:90px" data-a="walkStart" data-kind="desk">${ICON.walk}Walking desk</button><button class="qa" style="min-height:90px" data-a="walkStart" data-kind="walk">${ICON.walk}Outdoor / treadmill</button></div>
      <p class="mut sm b" style="margin:14px 0 6px">Or add desk minutes</p><div class="grid4">${[10, 20, 30, 45].map(n => `<button class="chip lg" style="justify-content:center;padding:0" data-a="deskAdd" data-n="${n}">+${n}</button>`).join('')}</div><p class="mut sm" style="margin-top:10px">Walking desk today: <b>${num(d.desk)} min</b></p>`}
    <button class="btn sec" style="margin-top:12px" data-a="close">Close</button>`; };
A.walkStart = (d) => { S().live = { kind: d.kind, start: Date.now() }; app.save(); app.render(); };
A.walkStop = () => { const s = S(), l = s.live, mins = Math.max(1, Math.round((Date.now() - l.start) / 60000)), d = app.today(); s.live = null;
  if (l.kind === 'desk') D().desk += mins; else s.sessions.push({ id: 's' + Date.now(), d, kind: 'walk', name: 'Walk', focus: 'Endurance', mins, mob: 0, items: [{ ex: 'walk', tid: null, cat: 'cardio', done: [mins], unit: 'min', secs: mins * 60 }], src: 'app' });
  app.save(); app.close(); app.toast(`${mins} min logged.`, true); };
A.deskAdd = (d) => { D().desk += +d.n; app.save(); app.render(); };

// ---------- weekly check-in ----------
const WQ = [['energy', 'Energy this week', [['low', 'Low'], ['ok', 'OK'], ['high', 'High']]], ['motivation', 'Motivation', [['low', 'Low'], ['ok', 'OK'], ['high', 'High']]], ['sleep', 'Sleep', [['poor', 'Poor'], ['ok', 'OK'], ['good', 'Good']]], ['recovery', 'Recovery', [['poor', 'Slow'], ['ok', 'OK'], ['good', 'Fast']]], ['soreness', 'Soreness', [['low', 'Little'], ['mid', 'Some'], ['high', 'A lot']]], ['difficulty', 'Workouts felt', [['easy', 'Too easy'], ['right', 'Just right'], ['hard', 'Too hard']]], ['joint', 'Joints', [['fine', 'Fine'], ['knee', 'Knee bothered me'], ['other', 'Something else']]], ['schedule', 'Next week', [['normal', 'Normal'], ['short', 'Short on time']]]];
app.sheets.weekly = (o) => { const a = o.a || (o.a = { stiff: [] });
  return `<h3>Weekly check-in</h3>${WQ.map(([k, label, opts]) => `<p class="mut sm b" style="margin:10px 0 6px">${label}</p><div class="chips">${opts.map(([v, l]) => `<button class="chip ${a[k] === v ? 'on' : ''}" data-a="wk" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`).join('')}
    <p class="mut sm b" style="margin:10px 0 6px">Stiff areas</p><div class="chips">${FEEL_REGIONS.map(r => `<button class="chip ${a.stiff.includes(r) ? 'on' : ''}" data-a="wkStiff" data-r="${r}">${REGIONS[r].name}</button>`).join('')}</div>
    <button class="btn" style="margin-top:16px" data-a="wkSave">Build next week</button>`; };
A.wk = (d) => { app.ui.sheet.a[d.k] = d.v; app.render(); };
A.wkStiff = (d) => { const a = app.ui.sheet.a.stiff, i = a.indexOf(d.r); i >= 0 ? a.splice(i, 1) : a.push(d.r); app.render(); };
A.wkSave = () => { const notes = E.applyCheckin(S(), app.ui.sheet.a, app.today()); app.save(); app.ui.sheet = { k: 'wkDone', notes }; app.render(); };
app.sheets.wkDone = (o) => `<h3>Next week is set</h3>${o.notes.length ? o.notes.map(n => `<div class="note">${h(n)}</div>`).join('') : '<div class="note g">Steady as she goes. No changes needed.</div>'}<button class="btn" data-a="close">Done</button>`;

// ---------- Daily tab ----------
function daily() { const s = S(), d = D(), t = s.profile.targets, today = app.today();
  const wk = []; for (let i = 6; i >= 0; i--) { const x = E.addDays(today, -i); wk.push({ x: niceDate(x, { weekday: 'narrow' }), y: s.log[x]?.water || 0, c: (s.log[x]?.water || 0) >= t.water ? '#84CC16' : '#38BDF8' }); }
  const hit = wk.filter(x => x.y >= t.water).length;
  return `<div class="card"><h2>Hydration</h2>${waterBody()}<p class="xs mut b" style="margin:14px 0 4px;letter-spacing:.08em">THIS WEEK · ${hit}/7 DAYS ON GOAL</p>${bars(wk, { max: t.water, h: 90 })}<p class="xs mut">Have a fluid limit from your provider? Set it as your goal in Profile. Their advice comes first.</p></div>
    <div class="card"><h2>Nutrition</h2>${proteinBody()}
      <div class="field" style="margin-top:8px"><label>Fiber (g)</label>${stepper(num(d.fiber), 'nut', 'data-k="fiber" data-by="5"')}</div>
      <div class="field"><label>Fruit + veg servings</label>${stepper(num(d.produce), 'nut', 'data-k="produce"')}</div>
      ${s.profile.track.calories ? `<div class="field"><label>Calories (optional)</label>${stepper(num(d.cal), 'nut', 'data-k="cal" data-by="100"')}</div>` : ''}
      ${d.meals.length ? `<p class="xs mut b" style="margin:12px 0 2px;letter-spacing:.08em">LOGGED TODAY</p><div class="list">${d.meals.map((m, i) => `<div><span class="grow">${h(m.name)}</span><span class="mut sm">${m.p} g</span><button class="lav sm" data-a="delMeal" data-i="${i}">Remove</button></div>`).join('')}</div>` : ''}
      <p class="xs mut" style="margin-top:8px">Simple on purpose. Enough protein, plenty of plants, no strict dieting.</p></div>
    <div class="grid2" style="margin-bottom:12px"><button class="card" style="margin:0;text-align:left" data-a="open" data-k="sleep"><h2>Sleep</h2><div class="mid">${d.sleep ? num(d.sleep.v, 1) + ' h' : '—'}</div><p class="xs mut">${d.sleep ? (d.sleep.src === 'health' ? 'Imported' : 'Entered by you') : 'Tap to log'}</p></button>
      <button class="card" style="margin:0;text-align:left" data-a="open" data-k="steps"><h2>Steps</h2><div class="mid">${d.steps ? num(d.steps.v) : '—'}</div><p class="xs mut">${d.steps ? (d.steps.src === 'health' ? 'Imported' : 'Entered by you') : 'Tap to log'} · goal ${num(t.steps)}</p></button></div>
    <div class="card"><h2>Recovery</h2><div class="row"><button class="btn sec sm" data-a="open" data-k="ready">Check in</button><button class="btn sec sm" data-a="open" data-k="feel">Tight spot</button></div>${E.kneeCare(s, today) ? `<div class="note w" style="margin:12px 0 0">Knee care is on until ${niceDate(s.care.knee.until)}. <button class="b" style="text-decoration:underline" data-a="kneeOff">Knee feels fine now</button></div>` : ''}
      <p class="xs mut" style="margin-top:10px">Sharp pain, swelling, a joint giving way, or symptoms getting worse: stop and see a professional. This app does not diagnose.</p></div>
    <div class="card"><h2>Workday movement</h2><div class="list">${BREAKS.slice(0, 3).map(b => `<button data-a="startBreak" data-id="${b.id}"><span class="grow"><span class="b">${b.name}</span><br><span class="mut sm">${b.mins} min at your desk</span></span><span class="tag p">Start</span></button>`).join('')}<button data-a="open" data-k="walk"><span class="grow"><span class="b">Walking desk</span><br><span class="mut sm">${num(d.desk)} min today · ${num(d.breaks)} break${d.breaks === 1 ? '' : 's'}</span></span><span class="tag p">Start</span></button></div><p class="xs mut" style="margin-top:6px">Extras, not homework.</p></div>`; }
A.kneeOff = () => { delete S().care.knee; app.save(); app.render(); app.toast('Knee care off. Ease back in.'); };

// ---------- Coke ----------
A.coke = (d) => { const s = S(), date = d.d || app.today(), day = E.day(s, date), c = day.coke || { n: 0 }; c.n = Math.max(0, c.n + +d.n); c.ok = true; day.coke = c; app.save(); app.render(); ach();
  if (+d.n > 0 && date === app.today()) { const x = E.cokeDay(s.profile.coke, c); app.toast(x.avoided ? `Logged. Still ${usd(x.saved)} saved today.` : 'Logged. Tomorrow is a fresh start.'); } };
A.cokeConfirm = (d) => { const day = E.day(S(), d.d), c = day.coke || { n: 0 }; c.ok = !c.ok || d.on === '1'; if (d.on === '1') c.ok = true; day.coke = c; app.save(); app.render(); ach(); };
function cokeToday() { const s = S(), d = app.today(), c = E.cokeDay(s.profile.coke, s.log[d]?.coke), t = E.cokeTotals(s, d);
  return `<div class="row sp"><div><div class="big">${c.n}</div><p class="mut b sm">Cokes today</p></div><div class="step"><button data-a="coke" data-n="-1" style="width:60px;height:60px" aria-label="One fewer">−</button><button data-a="coke" data-n="1" style="width:60px;height:60px;background:var(--pur)" aria-label="Log a Coke">+</button></div></div>
    <div class="grid3 ctr" style="margin-top:14px"><div><div class="mid">${c.confirmed ? c.avoided : '—'}</div><div class="xs mut">avoided today</div></div><div><div class="mid grn">${c.confirmed ? usd(c.saved) : '—'}</div><div class="xs mut">est. saved today</div></div><div><div class="mid">${t.streak}</div><div class="xs mut">Coke-free streak</div></div></div>
    ${c.confirmed ? `<p class="xs mut ctr" style="margin-top:10px">${c.n === 0 ? 'Confirmed Coke-free.' : 'Totals updated. Everything you saved before still counts.'}</p>` : `<button class="btn grnb" style="margin-top:14px" data-a="cokeConfirm" data-d="${d}" data-on="1">Confirm: no Coke today</button><p class="xs mut ctr" style="margin-top:6px">Unconfirmed days don't count toward savings or streaks.</p>`}`; }
app.sheets.coke = () => `<h3>Coke tracker</h3>${cokeToday()}<button class="btn sec" style="margin-top:14px" data-a="close">Done</button>`;
function coke() { const s = S(), today = app.today(), t = E.cokeTotals(s, today), cfg = s.profile.coke, per = cfg.perDay ? cfg.spendPerDay / cfg.perDay : 0;
  const last = []; for (let i = 13; i >= 0; i--) { const d = E.addDays(today, -i), c = s.log[d]?.coke; last.push({ d, c }); }
  const stat = (v, l, g) => `<div class="card ctr" style="margin:0"><div class="mid ${g ? 'grn' : ''}">${v}</div><div class="xs mut">${l}</div></div>`;
  const cokeAch = ACH.filter(a => /^(coke|c100|s\d)/.test(a.id));
  return `<div class="card"><h2>Today</h2>${cokeToday()}</div>
    <div class="grid2" style="margin-bottom:10px">${stat(usd(t.saved), 'all-time est. saved', 1)}${stat(num(t.avoided), 'Cokes avoided')}${stat(num(t.streak), 'current streak')}${stat(num(t.longest), 'longest streak')}${stat(num(t.free), 'Coke-free days')}${stat(t.avg === null ? '—' : num(t.avg, 1), 'avg per day')}${stat(num(t.week), 'last 7 days')}${stat(num(t.month), 'last 30 days')}</div>
    <div class="card"><h2>Cokes per day · last 14 days</h2>${bars(last.map(x => ({ x: +x.d.slice(8), y: x.c?.ok ? x.c.n : 0, dim: !x.c?.ok, c: x.c?.ok && x.c.n === 0 ? '#84CC16' : '#A855F7' })), { max: cfg.perDay })}<p class="xs mut">Baseline ${num(cfg.perDay)} a day. Gaps are unconfirmed days.</p></div>
    <div class="card"><h2>Estimated calories avoided</h2><div class="mid">${num(t.cal)} cal</div><p class="xs mut">Estimate at ${num(cfg.calPerCan)} cal per can. Not a promise of weight loss.</p></div>
    <div class="card"><h2>Fix a past day</h2><div class="list">${last.slice().reverse().slice(1, 11).map(x => `<div><span class="grow"><span class="b">${niceDate(x.d)}</span><br><span class="xs ${x.c?.ok ? 'grn' : 'mut'}">${x.c?.ok ? (x.c.n === 0 ? 'Coke-free' : 'Confirmed') : 'Not confirmed'}</span></span>${stepper(x.c?.n || 0, 'coke', `data-d="${x.d}"`)}<button class="tick ${x.c?.ok ? 'on' : ''}" data-a="cokeConfirm" data-d="${x.d}" aria-label="Confirm ${niceDate(x.d)}">${x.c?.ok ? ICON.check : ''}</button></div>`).join('')}</div></div>
    <div class="card"><h2>Achievements</h2><div class="grid3">${cokeAch.map(a => `<div class="badge ${s.ach[a.id] ? 'on' : ''}"><div class="medal">${s.ach[a.id] ? ICON.star : ICON.lock}</div>${a.name}</div>`).join('')}</div></div>
    <div class="card"><h2>Baseline</h2><div class="field"><label for="cb1">Cans per day</label><input id="cb1" class="inp s" inputmode="decimal" data-c="cokeCfg" data-k="perDay" value="${cfg.perDay}"></div><div class="field"><label for="cb2">Spend per day ($)</label><input id="cb2" class="inp s" inputmode="decimal" data-c="cokeCfg" data-k="spendPerDay" value="${cfg.spendPerDay}"></div><div class="field"><label for="cb3">Calories per can</label><input id="cb3" class="inp s" inputmode="numeric" data-c="cokeCfg" data-k="calPerCan" value="${cfg.calPerCan}"></div>
      <p class="xs mut" style="margin-top:8px">About ${usd(per)} a can · ${usd(cfg.spendPerDay * 7)} a week · ${usd(cfg.spendPerDay * 365 / 12)} a month · ${usd(cfg.spendPerDay * 365)} a year.</p></div>`; }

// ---------- nutrients, supplements, questions ----------
function nutrients() { const s = S(), today = app.today(), days = []; for (let i = 0; i < 7; i++) { const l = s.log[E.addDays(today, -i)]; if (l && (l.protein || l.fiber || l.produce)) days.push(l); }
  const avg = (k) => days.length ? days.reduce((a, l) => a + (l[k] || 0), 0) / days.length : null;
  const gap = (label, v, target, unit) => `<div><span class="grow">${label}</span><span class="sm ${v !== null && v < target * 0.8 ? '' : 'mut'}">${v === null ? 'No data' : `${num(v)} ${unit} avg`} · aim ${target} ${unit}</span></div>`;
  return `<div class="card"><h2>From your food log</h2><div class="list">${gap('Protein', avg('protein'), s.profile.targets.protein, 'g')}${gap('Fiber', avg('fiber'), 25, 'g')}${gap('Fruit + veg', avg('produce'), 5, 'servings')}</div><p class="xs mut" style="margin-top:6px"><span class="tag">Estimate</span> Based on what you logged in the last 7 days. Only a lab test can confirm a deficiency.</p></div>
    <div class="card" style="padding:4px 16px"><h2 style="margin:12px 0 0">Learn</h2>${NUTRIENTS.map(n => `<details><summary>${n.name}</summary><div><p><b>What it does.</b> ${n.does}</p><p><b>Food sources.</b> ${n.sources}</p><p><b>Reasons to get checked.</b> ${n.evalWhy}</p><p><b>Supplements.</b> ${n.supp}</p><p><b>Ask your provider.</b> ${n.ask} <button class="lav b" data-a="askAdd" data-q="${h(n.ask)}">+ Save question</button></p></div></details>`).join('')}</div>
    <div class="card"><h2>Vitamins, supplements, medications<button data-a="open" data-k="supp">Add</button></h2>${s.supps.length ? `<div class="list">${s.supps.map((x, i) => `<div><span class="grow"><span class="b">${h(x.name)}</span> <span class="tag">${h(x.type)}</span><br><span class="mut sm">${h(x.note || '')}</span></span><button class="lav sm" data-a="suppDel" data-i="${i}">Remove</button></div>`).join('')}</div>` : '<p class="empty">Nothing listed.</p>'}<p class="xs mut" style="margin-top:6px">A record for you and your provider. Ask a pharmacist to check for interactions. No doses are suggested here.</p></div>
    <div class="card"><h2>Questions for my provider<button data-a="open" data-k="ask">Add</button></h2>${s.questions.length ? `<div class="list">${s.questions.map((q, i) => `<div><button class="tick ${q.done ? 'on' : ''}" data-a="askTog" data-i="${i}" aria-label="Mark asked">${q.done ? ICON.check : ''}</button><span class="grow sm">${h(q.q)}</span><button class="lav sm" data-a="askDel" data-i="${i}">Remove</button></div>`).join('')}</div>` : '<p class="empty">Save questions here for your next visit.</p>'}</div>`; }
app.sheets.supp = () => `<h3>Add to my list</h3><div class="card"><div class="field"><label for="sn">Name</label><input id="sn" class="inp" style="width:190px" data-f="name"></div><div class="field"><label for="st">Type</label><select id="st" class="inp" style="width:190px" data-f="type"><option>Vitamin</option><option>Mineral</option><option>Supplement</option><option>Medication</option></select></div><div class="field"><label for="so">Note</label><input id="so" class="inp" style="width:190px" data-f="note" placeholder="As on the label"></div></div><button class="btn" data-a="suppSave">Save</button>`;
A.suppSave = () => { const f = read(); if (!f.name) return app.toast('Enter a name.'); S().supps.push(f); app.save(); app.close(); };
A.suppDel = (d) => { S().supps.splice(+d.i, 1); app.save(); app.render(); };
app.sheets.ask = () => `<h3>New question</h3><textarea class="inp" data-f="q" aria-label="Question" placeholder="What do you want to ask?"></textarea><button class="btn" style="margin-top:12px" data-a="askSave">Save</button>`;
A.askSave = () => { const f = read(); if (!f.q) return; S().questions.push({ q: f.q }); app.save(); app.close(); };
A.askAdd = (d) => { if (!S().questions.some(q => q.q === d.q)) S().questions.push({ q: d.q }); app.save(); app.toast('Saved to your questions.'); app.render(); };
A.askTog = (d) => { const q = S().questions[+d.i]; q.done = !q.done; app.save(); app.render(); };
A.askDel = (d) => { S().questions.splice(+d.i, 1); app.save(); app.render(); };

// ---------- labs ----------
function labs() { const s = S(), by = {}; for (const l of s.labs) (by[l.name] ||= []).push(l);
  return `<div class="card"><h2>My results<button data-a="open" data-k="lab">Add result</button></h2>${Object.keys(by).length ? Object.entries(by).map(([name, list]) => { list.sort((a, b) => a.d.localeCompare(b.d)); const numeric = list.filter(l => !isNaN(parseFloat(l.result))), last = list[list.length - 1];
      return `<details><summary>${h(name)} <span class="mut sm" style="font-weight:500;margin-left:auto;margin-right:10px">${h(last.result)} ${h(last.units || '')}</span></summary><div>${numeric.length > 1 ? chart(numeric.map(l => ({ x: niceDate(l.d, { month: 'short', year: '2-digit' }), y: parseFloat(l.result) })), { color: '#C4B5FD', d: 1 }) : ''}
        ${list.slice().reverse().map(l => `<p style="margin-top:6px"><b>${h(l.result)} ${h(l.units || '')}</b> · ${niceDate(l.d, { month: 'short', day: 'numeric', year: 'numeric' })}${l.range ? ` · lab range ${h(l.range)}` : ''}${l.note ? `<br>${h(l.note)}` : ''} <button class="lav" data-a="labDel" data-id="${l.id}">Remove</button></p>`).join('')}</div></details>`; }).join('') : '<p class="empty">Enter results from your lab report to see them over time.</p>'}
      <p class="xs mut" style="margin-top:8px">Ranges vary by lab. Your provider interprets results. This app does not diagnose or suggest doses.</p></div>
    <div class="card" style="padding:4px 16px"><h2 style="margin:12px 0 0">Common tests</h2>${LAB_INFO.map(([n, t]) => `<details><summary>${n}</summary><div>${t}</div></details>`).join('')}</div>`; }
app.sheets.lab = () => `<h3>Add lab result</h3><div class="card"><div class="field"><label for="ln">Test</label><input id="ln" class="inp" style="width:190px" data-f="name" list="labnames" placeholder="Vitamin D"><datalist id="labnames">${['Vitamin D', 'Vitamin B12', 'Ferritin', 'Iron', 'Folate', 'TSH', 'Hemoglobin A1c', 'Hemoglobin', 'Total cholesterol', 'LDL', 'HDL', 'Triglycerides', 'Glucose'].map(x => `<option value="${x}">`).join('')}</datalist></div>
  <div class="field"><label for="lr">Result</label><input id="lr" class="inp s" inputmode="decimal" data-f="result"></div><div class="field"><label for="lu">Units</label><input id="lu" class="inp s" data-f="units" placeholder="ng/mL"></div><div class="field"><label for="lg">Lab reference range</label><input id="lg" class="inp s" data-f="range" placeholder="30–100"></div><div class="field"><label for="ld">Date</label><input id="ld" type="date" class="inp s" style="width:160px" data-f="d" value="${app.today()}"></div>
  <div style="padding-top:10px"><label for="lo" class="b">Provider notes</label><textarea id="lo" class="inp" style="margin-top:6px" data-f="note"></textarea></div></div><button class="btn" data-a="labSave">Save</button>`;
A.labSave = () => { const f = read(); if (!f.name || !f.result) return app.toast('Enter the test and result.'); S().labs.push({ id: 'l' + Date.now(), ...f, d: f.d || app.today() }); app.save(); app.close(); };
A.labDel = (d) => { const s = S(); s.labs = s.labs.filter(l => l.id !== d.id); app.save(); app.render(); };
