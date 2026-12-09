// Project Strong — Profile: personal info, goals, equipment, reminders, Apple Health, data.
import { app, h, num, niceDate, toggle, stepper, download } from './ui.js';
import { MOTIV_Q, TRACKS } from './lib.js';
import * as E from './engine.js';
import * as store from './store.js';
import { equipFields } from './run.js';
import { parseHealthExport, mergeHealth } from './health.js';

const S = () => app.S, A = app.A;
const notif = () => typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export function profileView() {
  const s = S(), p = s.profile, t = p.targets;
  const f = (label, k, v, extra = '') => `<div class="field"><label for="p_${k}">${label}</label><input id="p_${k}" class="inp s" data-c="pf" data-k="${k}" value="${h(v)}" ${extra}></div>`;
  const tg = (label, k, by, unit) => `<div class="field"><label>${label}</label>${stepper(num(t[k], k === 'sleep' ? 1 : 0), 'target', `data-k="${k}" data-by="${by}"`, unit)}</div>`;
  const np = notif();
  return `<div class="hd"><div><div class="sub">You</div><h1>Profile</h1></div></div>
    <div class="card"><h2>Personal</h2>${f('Name', 'name', p.name)}${f('Age', 'age', p.age, 'inputmode="numeric" data-num="1"')}${f('Height (in)', 'heightIn', p.heightIn, 'inputmode="decimal" data-num="1"')}${f('Starting weight (lb)', 'startWeight', p.startWeight, 'inputmode="decimal" data-num="1"')}${f('Goal weight (lb)', 'goalWeight', p.goalWeight, 'inputmode="decimal" data-num="1"')}
      <div class="field"><label for="p_sd">Program start</label><input id="p_sd" type="date" class="inp s" style="width:160px" data-c="pf" data-k="startDate" value="${p.startDate}"></div><div class="field"><label for="p_w">Workout time</label><input id="p_w" type="time" class="inp s" style="width:130px" data-c="pf" data-k="window" value="${p.window}"></div></div>
    <div class="card"><h2>Daily targets</h2>${tg('Water', 'water', 8, ' oz')}${tg('Protein', 'protein', 5, ' g')}${tg('Steps', 'steps', 500, '')}${tg('Sleep', 'sleep', 0.5, ' h')}${tg('Mobility', 'mobility', 5, ' min')}
      <div class="field"><label>My bottle</label>${stepper(p.bottle, 'bottle', '', ' oz')}</div>
      <div class="field"><label>Count steps in daily progress</label>${toggle(p.track.steps, 'track', 'data-k="steps" aria-label="Count steps"')}</div><div class="field"><label>Count sleep in daily progress</label>${toggle(p.track.sleep, 'track', 'data-k="sleep" aria-label="Count sleep"')}</div><div class="field"><label>Track calories (optional)</label>${toggle(p.track.calories, 'track', 'data-k="calories" aria-label="Track calories"')}</div></div>
    <div class="card"><h2>Equipment</h2>${equipFields()}</div>
    <div class="card"><h2>My goals</h2><div class="list">${['crosslegged', 'floorstand', 'toetouch', 'deepsquat', 'pushup', 'pull', 'run'].map(tid => `<div><span class="grow">${TRACKS[tid].goal}</span><span class="tag p">L${s.tracks[tid].lvl + 1}</span></div>`).join('')}${s.goals.map((g, i) => `<div><span class="grow">${h(g)}</span><button class="lav sm" data-a="goalDel" data-i="${i}">Remove</button></div>`).join('')}</div>
      <div class="row" style="margin-top:10px"><input class="inp" id="newgoal" placeholder="Add a goal of your own" aria-label="New goal"><button class="btn sm" style="width:auto" data-a="goalAdd">Add</button></div></div>
    <div class="card"><h2>My why</h2>${MOTIV_Q.map(q => `<p class="mut sm b" style="margin:10px 0 6px">${q.q}</p><div class="chips">${q.opts.map(x => `<button class="chip ${(s.motivation[q.id] || []).includes(x) ? 'on' : ''}" style="min-height:34px;font-size:13px" data-a="motiv" data-q="${q.id}" data-v="${h(x)}">${x}</button>`).join('')}</div>`).join('')}</div>
    <div class="card"><h2>Reminders</h2>
      <div class="list">${s.reminders.map((r, i) => `<div><input type="time" class="inp" style="width:112px;min-height:40px;padding:6px 8px" aria-label="Time for ${h(r.label)}" data-c="remTime" data-i="${i}" value="${r.time}"><span class="grow sm b">${h(r.label)}</span>${toggle(r.on, 'remTog', `data-i="${i}" aria-label="${h(r.label)}"`)}</div>`).join('')}</div>
      <div class="field"><label>Quiet hours</label><span class="row"><input type="time" class="inp" style="width:108px;padding:6px 8px" aria-label="Quiet from" data-c="quiet" data-k="from" value="${s.quiet.from}"><input type="time" class="inp" style="width:108px;padding:6px 8px" aria-label="Quiet until" data-c="quiet" data-k="to" value="${s.quiet.to}"></span></div>
      <div class="field"><label>Sounds and vibration</label>${toggle(s.settings.sound !== false, 'sound', 'aria-label="Sounds"')}</div>
      <div class="note" style="margin-top:12px">${np === 'granted' ? 'Notifications allowed.' : np === 'denied' ? 'Notifications are blocked in Settings.' : np === 'unsupported' ? (standalone() ? 'Notifications are not available here.' : 'On iPhone, add this app to your Home Screen first. Then notifications can be allowed.') : 'Notifications not allowed yet.'} While the app is open, reminders show here. A web app cannot schedule alerts when it is closed.</div>
      ${np === 'default' ? `<button class="btn sec sm" data-a="notifAsk">Allow notifications</button>` : ''}
      <button class="btn sm" style="margin-top:10px" data-a="ics">Send reminders to iPhone Calendar</button><p class="xs mut" style="margin-top:6px">Adds your enabled reminders as repeating calendar alerts. These work with the app closed and show on Apple Watch.</p></div>
    <div class="card"><h2>Apple Health</h2><div class="row sp"><b>Live sync</b><span class="tag w">Not available</span></div>
      <p class="mut sm" style="margin:6px 0 12px">Web apps cannot read Apple Health or talk to Apple Watch. That needs a native iOS app (HealthKit), which is the next build phase. Nothing here pretends to sync.</p>
      <div class="row sp"><b>Import an export file</b><span class="tag g">Works now</span></div><p class="mut sm" style="margin:6px 0 10px">Health app → your picture → Export All Health Data. Then choose the zip here. Steps, sleep, weight, water and workouts are brought in and marked “Imported”.</p>
      <label class="btn sec sm" style="cursor:pointer">Choose export.zip<input type="file" accept=".zip,.xml,application/zip,text/xml" data-c="health" hidden></label><p id="hstat" class="sm lav" style="margin-top:8px">${h(app.ui.hstat || '')}</p>${s.healthImport ? `<p class="xs mut">Last import ${niceDate(s.healthImport.d)}: ${num(s.healthImport.n.steps)} step days, ${num(s.healthImport.n.sleep)} sleep nights, ${num(s.healthImport.n.workouts)} workouts.</p>` : ''}</div>
    <div class="card"><h2>My data</h2><p class="mut sm" style="margin-bottom:10px">Stored only on this ${store.mode === 'memory' ? 'page (not saved — storage is blocked here)' : 'device'}. No account. Back up now and then.</p>
      <div class="field"><label>Include photos in backup</label>${toggle(app.ui.withPhotos, 'withPhotos', 'aria-label="Include photos"')}</div>
      <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px"><button class="btn sec sm" data-a="export">Export backup</button><label class="btn sec sm" style="cursor:pointer">Import backup<input type="file" accept=".json,application/json" data-c="importFile" hidden></label>
      <button class="btn sec sm" data-a="open" data-k="reset">Reset program</button><button class="btn danger sm" data-a="open" data-k="wipe">Delete all my data</button></div></div>
    <p class="xs mut ctr" style="padding:4px 12px 20px">Project Strong · exercise guidance, not medical advice. Demos are simplified illustrations. Stop with sharp pain and see a professional for anything persistent.</p>`;
}
A.target = (d) => { const t = S().profile.targets, by = +d.by; t[d.k] = Math.max(by, Math.round((t[d.k] + +d.n * by) * 10) / 10); app.save(); app.render(); };
A.bottle = (d) => { const p = S().profile; p.bottle = Math.max(4, p.bottle + +d.n * 4); app.save(); app.render(); };
A.track = (d) => { const t = S().profile.track; t[d.k] = !t[d.k]; app.save(); app.render(); };
A.sound = () => { S().settings.sound = S().settings.sound === false; app.save(); app.render(); };
A.withPhotos = () => { app.ui.withPhotos = !app.ui.withPhotos; app.render(); };
A.goalAdd = () => { const v = document.getElementById('newgoal').value.trim(); if (!v) return; S().goals.push(v); app.save(); app.render(); };
A.goalDel = (d) => { S().goals.splice(+d.i, 1); app.save(); app.render(); };
A.remTog = (d) => { const r = S().reminders[+d.i]; r.on = !r.on; app.save(); app.render(); };
A.notifAsk = async () => { try { await Notification.requestPermission(); } catch { /* */ } app.render(); };
A.ics = () => { const s = S(), on = s.reminders.filter(r => r.on); if (!on.length) return app.toast('Turn on at least one reminder.');
  const d0 = app.today().replace(/-/g, '');
  const ev = on.map(r => `BEGIN:VEVENT\r\nUID:${r.id}-${d0}@project-strong\r\nDTSTAMP:${d0}T000000Z\r\nDTSTART:${d0}T${r.time.replace(':', '')}00\r\nDURATION:PT5M\r\nRRULE:FREQ=DAILY${r.cat === 'workout' ? ';BYDAY=MO,TU,WE,TH,FR' : ''}\r\nSUMMARY:Strong: ${r.label}\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${r.label}\r\nTRIGGER:PT0M\r\nEND:VALARM\r\nEND:VEVENT`).join('\r\n');
  const ok = download('project-strong-reminders.ics', `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Project Strong//EN\r\n${ev}\r\nEND:VCALENDAR\r\n`, 'text/calendar');
  app.toast(ok ? 'Open the file to add the reminders to Calendar.' : 'Downloads are blocked here. Open the app from its own address.'); };
A.export = async () => { await store.flush(); const text = await store.exportAll(S(), app.ui.withPhotos); const ok = download(`project-strong-backup-${app.today()}.json`, text);
  if (!ok) { try { await navigator.clipboard.writeText(text); app.toast('Download blocked. Backup copied to clipboard.'); } catch { app.toast('Could not export here.'); } } else app.toast('Backup saved.', true); };
app.sheets.reset = () => `<h3>Reset program?</h3><p class="mut" style="margin-bottom:14px">Skill levels and the assessment start over. Your history, Coke tracker, nutrition and photos stay.</p><div style="display:flex;flex-direction:column;gap:10px"><button class="btn danger" data-a="resetGo">Reset levels</button><button class="btn sec" data-a="close">Cancel</button></div>`;
A.resetGo = () => { const s = S(), f = E.defaultState(); s.tracks = f.tracks; s.assess = f.assess; s.care = {}; s.week = {}; s.prs = {}; app.save(); app.close(); app.toast('Program reset. Retake the ability check when ready.'); };
app.sheets.wipe = () => `<h3>Delete everything?</h3><p class="mut" style="margin-bottom:14px">All data and photos on this device are erased. This cannot be undone. Export a backup first if you want one.</p><div style="display:flex;flex-direction:column;gap:10px"><button class="btn danger" data-a="wipeGo">Delete all my data</button><button class="btn sec" data-a="close">Cancel</button></div>`;
A.wipeGo = async () => { await store.wipe(); app.S = E.defaultState(); app.ui.sheet = null; app.ui.tab = 'today'; app.ui.mode = 'onboard'; app.ui.ob = { step: 0, q: 0 }; app.render(); };
export async function onFile(kind, file, el) {
  if (!file) return;
  if (kind === 'importFile') { try { app.S = await store.importAll(await file.text()); app.save(); app.toast('Backup restored.', true); } catch (e) { app.toast(e.message || 'Import failed.'); } app.render(); }
  if (kind === 'photo') { try { await store.addPhoto(file, app.today()); app.toast('Photo saved on this device.', true); } catch (e) { app.toast(e.message); } app.render(); }
  if (kind === 'health') { const st = (m) => { app.ui.hstat = m; const x = document.getElementById('hstat'); if (x) x.textContent = m; };
    try { st('Reading… this can take a minute.'); let last = 0; const since = E.addDays(S().profile.startDate, -30);
      const data = await parseHealthExport(file, (p) => { const now = Date.now(); if (now - last > 400) { last = now; st(`Reading… ${Math.round(p * 100)}%`); } }, since);
      const n = mergeHealth(S(), data, E.day); S().healthImport = { d: app.today(), n }; app.save(); st(`Imported ${num(n.steps)} step days, ${num(n.sleep)} sleep nights, ${num(n.weight)} weights, ${num(n.workouts)} workouts.`); app.render();
    } catch (e) { st('Import failed: ' + (e.message || 'unknown error')); } }
  if (el) el.value = '';
}

// ---------- smart reminders (while the app is open) ----------
const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
export function checkReminders() {
  const s = S(); if (!s?.onboarded || app.ui.mode) return;
  const now = app.now(), m = now.getHours() * 60 + now.getMinutes(), d = app.today(), q = s.quiet, qf = mins(q.from), qt = mins(q.to);
  if (qf > qt ? (m >= qf || m < qt) : (m >= qf && m < qt)) return;
  const shown = s.remShown?.d === d ? s.remShown : (s.remShown = { d, ids: [] }), plan = E.planFor(s, d), g = E.goalsFor(s, d), goal = (id) => g.goals.find(x => x.id === id), met = (id) => { const x = goal(id); return x && x.v >= x.of; };
  const fire = (id, text) => { if (shown.ids.includes(id)) return; shown.ids.push(id); app.save(); app.toast(text); try { if (notif() === 'granted') new Notification('Project Strong', { body: text }); } catch { /* */ } };
  for (const r of s.reminders) { if (!r.on) continue; const rm = mins(r.time); if (m < rm || m > rm + 90) continue;
    if (r.cat === 'workout') { if (plan.session || plan.optional || plan.pre) continue; fire(r.id, r.label + '. Your 30 minutes.'); }
    else if (r.cat === 'hydration') { if (met('water')) continue; const w = goal('water'); fire(r.id, `Water: ${num(w.of - w.v)} oz to go.`); }
    else if (r.cat === 'nutrition') { if (met('protein')) continue; const p = goal('protein'); fire(r.id, `Protein: ${num(p.of - p.v)} g to go.`); }
    else if (r.cat === 'coke') { const c = E.cokeTotals(s, d); fire(r.id, c.streak ? `${c.streak} Coke-free days. Craving? Water first, then decide.` : 'Craving a Coke? Water first, then decide.'); }
    else if (r.cat === 'mobility') { const top = E.mobilityOrder(s, d)[0]; fire(r.id, top.stiff ? `${TRACKS[top.tid].name}: two minutes helps.` : 'Two-minute mobility break?'); }
    else if (r.cat === 'movement') { if (!s.profile.equip.desk) continue; fire(r.id, 'Walking desk time?'); }
    else if (r.cat === 'checkin') fire(r.id, g.pct >= 100 ? 'Every goal done today.' : `${g.pct}% of today done. ${s.motivation.why?.[0] ? 'Remember: ' + s.motivation.why[0].toLowerCase() + '.' : ''}`);
    else if (r.cat === 'recovery') fire(r.id, 'Wind down. Recovery is progress too.');
  }
  const wm = mins(s.profile.window);
  if (!plan.session && !plan.optional && !plan.pre && m > wm + 180 && m < wm + 600 && s.reminders.some(r => r.cat === 'workout' && r.on)) fire('five', 'Missed this morning? Five minutes counts.');
}
