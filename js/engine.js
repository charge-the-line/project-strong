// Project Strong — rule-based adaptive training engine. Pure logic, no DOM.
// Everything here works on a plain `state` object so it can be tested in Node.
import { EX, TRACKS, WEEK, TEST, UNIT, levelName, ACH, DEFAULT_REMINDERS, REGIONS } from './lib.js';

// ---------- dates ----------
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const dow = (s) => parse(s).getDay();
export const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const DAYNAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

// ---------- state ----------
export function defaultState() {
  const s = {
    v: 1,
    profile: {
      name: '', sex: 'Female', age: 39, heightIn: 65, startWeight: 156, goalWeight: 135, startDate: '2026-12-07', window: '07:00',
      equip: { weights: true, treadmill: true, desk: true, gym: true, bar: false, dbs: [5, 8, 10, 15, 20] },
      targets: { water: 80, protein: 110, steps: 5000, sleep: 7, mobility: 10 },
      track: { steps: true, sleep: true, calories: false },
      coke: { perDay: 3, spendPerDay: 5, calPerCan: 140 },
      runPref: 'outdoor', bottle: 24,
    },
    motivation: {}, onboarded: false,
    assess: { results: {}, history: [], last: null },
    tracks: {}, care: {}, week: {},
    log: {}, sessions: [], adjust: [], prs: {}, ach: {}, races: [],
    measures: [], labs: [], supps: [], questions: [], foods: [], goals: [],
    reminders: DEFAULT_REMINDERS.map(r => ({ ...r })), quiet: { from: '21:30', to: '06:30' },
    checkins: [], settings: { sound: true },
  };
  for (const id of Object.keys(TRACKS)) s.tracks[id] = newTrack(id, 0);
  return s;
}
function newTrack(id, lvl) {
  const lv = TRACKS[id].levels[lvl];
  return { lvl, tgt: lv.lo ?? 0, load: null, ok: 0, hard: 0, hold: null, base: null, hist: [], unlocked: {} };
}
export function day(state, d) {
  return state.log[d] || (state.log[d] = { water: 0, protein: 0, fiber: 0, produce: 0, cal: 0, meals: [], mobility: 0, desk: 0, breaks: 0, checks: {}, feel: {} });
}
const note = (state, d, text, tid) => { state.adjust.unshift({ d, text, tid }); if (state.adjust.length > 300) state.adjust.length = 300; return text; };

// ---------- assessment -> starting levels ----------
const R = { easy: 3, challenging: 2, partial: 1, cannot: 0, discomfort: 0, unsure: 0 };
export function levelsFromAssessment(res) {
  const g = (id) => res[id]?.v;
  const out = {};
  // push-ups: wall(0) counter(1) bench(2) low(3) floor(4) x5(5) x10(6)
  if (g('pu1') !== undefined) {
    let l = 0;
    if (g('pu1') === 'easy') { l = 1; if (g('pu2') === 'easy') { l = 2; const f = g('pu3'); if (f === 'easy') { const n = +g('pu4') || 2; l = n >= 10 ? 6 : n >= 6 ? 5 : 4; } else if (f === 'challenging') l = 4; else if (f === 'partial') l = 3; } }
    out.pushup = l;
  }
  if (g('sq1') !== undefined) {
    let l = 0;
    if (g('sq1') === 'easy') { l = 1; const s = g('sq2'); if (s === 'easy') l = 3; else if (s === 'challenging') l = 2; }
    out.squat = l; out.floorstand = Math.min(l, 1);
  }
  if (g('bridge') !== undefined) out.bridge = g('bridge') === 'easy' ? 1 : 0;
  if (g('hinge') !== undefined) out.hinge = g('hinge') === 'easy' ? 1 : 0;
  if (g('plank') !== undefined) { const p = +g('plank'); out.plank = p >= 60 ? 5 : p >= 50 ? 4 : p >= 35 ? 3 : p >= 20 ? 2 : p >= 10 ? 1 : 0; out.hollow = p >= 35 ? 1 : 0; out.sideplank = p >= 35 ? 1 : 0; out.corestab = p >= 50 ? 1 : 0; }
  if (g('cross') !== undefined) { const c = g('cross'); out.crosslegged = c === 'easy' ? 3 : c === 'challenging' ? 2 : c === 'partial' ? 1 : 0; out.hips = c === 'easy' ? 1 : 0; }
  if (g('dsq') !== undefined) { const c = g('dsq'); out.deepsquat = c === 'easy' ? 2 : c === 'challenging' ? 1 : 0; }
  if (g('fts') !== undefined) { const f = g('fts'); const l = { furn: 1, two: 3, one: 4, none: 5 }[f]; if (l !== undefined) out.floorstand = l; }
  if (g('toe') !== undefined) out.toetouch = { knee: 0, shin: 1, ankle: 2, toes: 3, palms: 3 }[g('toe')] ?? 0;
  if (g('oh') !== undefined) { const c = R[g('oh')]; out.overhead = c === 3 ? 2 : c === 2 ? 1 : 0; out.shoulders = c === 3 ? 1 : 0; }
  if (g('book') !== undefined) { const c = R[g('book')]; out.tspine = c === 3 ? 2 : c >= 1 ? 1 : 0; }
  if (g('ank') !== undefined) out.ankle = { no: 0, barely: 1, yes: 2 }[g('ank')] ?? 0;
  if (g('bal') !== undefined) { const b = +g('bal'); out.balance = b >= 30 ? 2 : b >= 10 ? 1 : 0; }
  if (g('jog') !== undefined) { const j = +g('jog'); out.run = j >= 15 ? 11 : j >= 10 ? 9 : j >= 5 ? 6 : j >= 3 ? 3 : j >= 1 ? 1 : 0; }
  return out;
}
// Order-of-ability score for comparing two assessment answers of the same test.
export function testScore(id, v) {
  const t = TEST[id]; if (!t || v === undefined) return null;
  if (t.opts) { const i = t.opts.findIndex(o => o[0] === v); return v === 'unsure' ? null : i; }
  return R[v] ?? null;
}
// Apply assessment results. First time sets baselines; later runs only raise levels (or hold on discomfort).
export function applyAssessment(state, date, final = true) {
  const res = state.assess.results, lv = levelsFromAssessment(res), notes = [];
  for (const [tid, l] of Object.entries(lv)) {
    const t = state.tracks[tid], max = TRACKS[tid].levels.length - 1, to = Math.min(l, max);
    if (!t.base) { Object.assign(t, newTrack(tid, to), { base: { lvl: to, d: date, src: 'assess' } }); }
    else if (t.base.src !== 'assess') { if (to > t.lvl) setLevel(state, tid, to, date); t.base = { lvl: t.lvl, d: date, src: 'assess' }; }
    else if (to > t.lvl && !isHeld(state, tid, date)) { setLevel(state, tid, to, date); notes.push(note(state, date, `${TRACKS[tid].name}: assessment moved you up to ${levelName(tid, to)}.`, tid)); }
  }
  for (const [id, r] of Object.entries(res)) {
    if (r.v === 'discomfort' && r.where && r.d === date && !r.applied) { r.applied = 1; reportFeel(state, date, r.where, 'Painful', 3); const tid = trackOfTest(id); if (tid) holdTrack(state, tid, date, 7); }
  }
  const k = res.knee;
  if (k && !k.applied && (k.v === 'often' || k.v === 'now')) { k.applied = 1; state.care.knee = { until: addDays(date, k.v === 'now' ? 14 : 7), why: 'assessment' }; notes.push(note(state, date, 'Knee care on. Knee-friendly versions for now.')); if (k.v === 'now') notes.push(note(state, date, 'Knee hurts now: a professional assessment is a good idea.')); }
  if (!final) return notes;
  for (const tid of Object.keys(TRACKS)) if (!state.tracks[tid].base) state.tracks[tid].base = { lvl: state.tracks[tid].lvl, d: date, src: 'default' };
  state.assess.history.push({ d: date, results: JSON.parse(JSON.stringify(res)), levels: Object.fromEntries(Object.keys(TRACKS).map(t => [t, state.tracks[t].lvl])) });
  state.assess.last = date;
  return notes;
}
const TEST_TRACK = { pu1: 'pushup', pu2: 'pushup', pu3: 'pushup', pu4: 'pushup', sq1: 'squat', sq2: 'squat', bridge: 'bridge', hinge: 'hinge', plank: 'plank', cross: 'crosslegged', dsq: 'deepsquat', fts: 'floorstand', toe: 'toetouch', oh: 'overhead', book: 'tspine', ank: 'ankle', bal: 'balance', jog: 'run' };
export const trackOfTest = (id) => TEST_TRACK[id];
export const testsOfTrack = (tid) => Object.keys(TEST_TRACK).filter(k => TEST_TRACK[k] === tid);
export function reassessDue(state, date) { return state.assess.last && diffDays(state.assess.last, date) >= 28; }

// ---------- care, holds, feel ----------
export const kneeCare = (state, date) => !!(state.care.knee && state.care.knee.until >= date);
export const isHeld = (state, tid, date) => !!(state.tracks[tid].hold && state.tracks[tid].hold >= date);
function holdTrack(state, tid, date, n) { state.tracks[tid].hold = addDays(date, n); state.tracks[tid].ok = 0; }
export function reportFeel(state, date, region, feel, sev) {
  day(state, date).feel[region] = { feel, sev };
  const out = [];
  if (region === 'knees' && feel !== 'Improved' && sev >= 3) {
    state.care.knee = { until: addDays(date, 7), why: 'reported' };
    out.push(note(state, date, 'Knee discomfort reported. Workout adjusted.'));
  } else if (feel !== 'Improved' && sev >= 3) out.push(note(state, date, `${REGIONS[region].name} ${feel.toLowerCase()}. Extra mobility added.`));
  const recent = Object.keys(state.log).filter(d => d <= date && diffDays(d, date) < 14 && state.log[d].feel?.[region]?.feel === 'Painful' && state.log[d].feel[region].sev >= 4).length;
  if (recent >= 3) out.push(note(state, date, `${REGIONS[region].name} pain keeps coming up. A professional assessment is a good idea.`));
  return out;
}
function stiffness(state, date, regions) {
  let sum = 0;
  for (let i = 0; i < 7; i++) { const f = state.log[addDays(date, -i)]?.feel; if (!f) continue; for (const r of regions) if (f[r] && f[r].feel !== 'Improved') sum += f[r].sev; }
  return sum;
}

// ---------- prescriptions ----------
const lower = new Set(['squat_goblet','squat_pause','rdl_db','rdl_1leg','bridge_db','lunge_db']);
function startLoad(state, exId) { const d = [...state.profile.equip.dbs].sort((a, b) => a - b); if (!d.length) return 0; return lower.has(exId) ? d[Math.min(1, d.length - 1)] : d[0]; }
const GYM_DBS = [5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50];
const dbsFor = (state, loc) => (loc === 'gym' ? [...new Set([...state.profile.equip.dbs, ...GYM_DBS])] : [...state.profile.equip.dbs]).sort((a, b) => a - b);
function stepLoad(state, cur, dir, loc) { const d = dbsFor(state, loc); if (dir > 0) return d.find(x => x > cur) ?? null; const lowerOnes = d.filter(x => x < cur); return lowerOnes.length ? lowerOnes[lowerOnes.length - 1] : null; }
const hasBar = (state, loc) => !!state.profile.equip.bar || loc === 'gym';
function kneeSafe(exId) { let e = EX[exId], n = 0; while (e.knee === 2 && e.kneeAlt && n++ < 4) e = EX[e.kneeAlt]; return e.id; }
const REST = { strength: 45, cali: 40, mobility: 15, flex: 15, balance: 15, cardio: 0 };

export function prescribe(state, tid, date, o = {}) {
  const T = TRACKS[tid], t = state.tracks[tid], lv = T.levels[t.lvl];
  let exId = lv.ex, alt = false;
  if (lv.need === 'bar' && !hasBar(state, o.loc)) { exId = 'row_1arm'; alt = true; }
  if (kneeCare(state, date) && EX[exId].knee === 2) { const k = kneeSafe(exId); if (k !== exId) { exId = k; alt = true; } }
  const e = EX[exId], unit = e.mode === 'hold' ? 'sec' : 'reps';
  let sets = lv.sets, target = t.tgt || lv.lo;
  if (alt) { target = unit === 'sec' ? 20 : 8; }
  if (o.easy) sets = Math.max(1, sets - 1);
  if (o.sets) sets = Math.min(sets, o.sets);
  let load = null;
  if (e.load) {
    load = alt ? startLoad(state, exId) : (t.load ?? (t.load = startLoad(state, exId)));
    const have = dbsFor(state, o.loc); // at home, never prescribe a dumbbell she does not own
    if (have.length && !have.includes(load)) load = have.filter(x => x <= load).pop() ?? have[0];
  }
  const rest = REST[e.cat] ?? 20, per = unit === 'sec' ? target : target * 3;
  const est = sets * (per * (e.side ? 2 : 1) + rest) + 15;
  return { tid, lvl: t.lvl, exId, alt, sets, target, unit, load, side: !!e.side, rest, est, cat: e.cat };
}
export function runItem(state, date, mins, long) {
  const t = state.tracks.run; let lv = TRACKS.run.levels[t.lvl], alt = false;
  if (kneeCare(state, date) && !lv.walk) { lv = { walk: 1, label: 'Brisk walk' }; alt = true; }
  const iv = []; let full = true; const m = Math.max(5, mins);
  if (lv.walk) iv.push({ k: 'walk', s: m * 60 });
  else {
    iv.push({ k: 'walk', s: 120 });
    if (lv.c) { const c = long ? lv.c : Math.min(lv.c, m - 3); full = c >= lv.c; iv.push({ k: 'run', s: c * 60 }); }
    else { const n = Math.max(1, Math.floor(((m - 3) * 60) / ((lv.r + lv.w) * 60))); for (let i = 0; i < n; i++) { iv.push({ k: 'run', s: lv.r * 60 }); iv.push({ k: 'walk', s: lv.w * 60 }); } iv.pop(); }
    iv.push({ k: 'walk', s: 60 });
  }
  const est = iv.reduce((a, b) => a + b.s, 0);
  return { tid: 'run', lvl: t.lvl, exId: lv.walk ? 'walk' : lv.c ? 'run' : 'runwalk', alt, iv, full, est, cat: 'cardio', label: lv.label, unit: 'min', sets: 1, target: Math.round(est / 60) };
}

// ---------- schedule ----------
export function planFor(state, date) {
  if (date < state.profile.startDate) return { date, pre: true, name: 'Not started', blocks: [], optional: true };
  const w = WEEK[dow(date)];
  return { date, ...w, session: state.sessions.find(s => s.d === date && s.kind === 'workout' && s.items.some(i => i.done.length)) || null };
}
export function dayStatus(state, date, today) {
  const p = planFor(state, date); if (p.pre) return 'pre';
  if (p.session) return 'done';
  if (date > today) return p.recovery ? 'rest' : 'upcoming';
  if (p.recovery) return 'rest';
  const g = goalsFor(state, date);
  if (date === today) return g.pct > 0 ? 'partial' : 'today';
  return g.pct > 0 ? 'partial' : (p.optional ? 'open' : 'missed');
}
const MOB = { hips: 3, tspine: 3, toetouch: 3, crosslegged: 2.5, deepsquat: 2, shoulders: 2, ankle: 1.5, overhead: 1.5, neck: 1 };
function lastDone(state, tid, date) { const h = state.tracks[tid].hist; return h.length ? diffDays(h[h.length - 1].d, date) : 7; }
export function mobilityOrder(state, date) {
  return Object.keys(MOB).map(tid => {
    const stiff = Math.min(4, stiffness(state, date, TRACKS[tid].regions) * 0.5);
    return { tid, score: MOB[tid] + stiff + Math.min(7, lastDone(state, tid, date)) * 0.3, stiff };
  }).sort((a, b) => b.score - a.score);
}
const BLOCK = {
  strengthA: ['squat', 'pushup', 'hinge', 'plank', 'balance', 'sideplank'],
  strengthB: ['lunge', 'pull', 'press', 'bridge', 'hollow', 'corestab'],
  cali: ['pushup', 'floorstand', 'corestab', 'balance', 'sideplank', 'hollow', 'slsquat'],
};
function unlocked(state, tid) { const a = TRACKS[tid].after; return !a || state.tracks[a[0]].lvl >= a[1]; }
function fill(state, date, tids, secs, o, used) {
  const out = []; let left = secs;
  for (const tid of tids) {
    if (used.has(tid) || !unlocked(state, tid)) continue;
    let it = prescribe(state, tid, date, o);
    if (it.est > left && it.sets > 1) it = prescribe(state, tid, date, { ...o, sets: it.sets - 1 });
    if (it.est > left + 20) continue;
    out.push(it); used.add(tid); left -= it.est; if (left < 45) break;
  }
  return out;
}
// Build today's workout. dur: 30 | 15 | 5. Never stacks missed sessions.
export function buildWorkout(state, date, o = {}) {
  const dur = o.dur || state.week?.dur && state.week.until >= date && state.week.dur || 30, plan = planFor(state, date), notes = [], used = new Set();
  const loc = o.loc || 'home';
  const lastS = state.sessions.filter(s => s.kind === 'workout' && s.d < date).slice(-1)[0];
  const gap = lastS ? diffDays(lastS.d, date) : 0;
  const chk = state.log[date]?.ready;
  let easy = false;
  if (gap >= 4) { easy = true; notes.push('Welcome back. Easing in today.'); }
  if (chk && (chk.energy === 'low' || chk.sleep === 'rough')) { easy = true; notes.push('Recovery needed. Repeat current level.'); }
  if (state.week?.easy && state.week.until >= date) { easy = true; if (!notes.length) notes.push('Lighter week, from your check-in.'); }
  if (kneeCare(state, date)) notes.push('Knee care on. Knee-friendly versions today.');
  const po = { easy, loc };
  const scale = dur / 30;
  let items = [];
  const mob = mobilityOrder(state, date);
  const mobFill = (secs, o2 = po) => fill(state, date, mob.map(m => m.tid), secs, o2, used);
  if (plan.pre || dur === 5) {
    const key = { Strength: dow(date) === 4 ? 'pull' : 'squat', Flexibility: 'pushup', Endurance: 'bridge', Recovery: null }[plan.focus] ?? 'squat';
    items = [...mobFill(120, { ...po, sets: 1 }).map(i => ({ ...i, block: 'Warm-up' }))];
    if (key && !plan.recovery) items.push({ ...prescribe(state, key, date, { ...po, sets: 2 }), block: 'Main' });
    items.push(...mobFill(100, { ...po, sets: 1 }).map(i => ({ ...i, block: 'Cool-down' })));
  } else {
    for (const [b, mins] of plan.blocks) {
      const secs = mins * 60 * scale;
      if (b === 'run' || b === 'runLong') { const r = runItem(state, date, Math.round(mins * scale), b === 'runLong' && dur === 30); items.push({ ...r, block: 'Endurance', loc: loc === 'home' ? state.profile.runPref : loc }); }
      else if (b === 'mobility' || b === 'flex') {
        const got = mobFill(secs, plan.recovery ? { ...po, sets: 1 } : po);
        // dynamic drills first as the warm-up, holds last as the cool-down
        const dyn = got.filter(i => i.unit === 'reps'), hold = got.filter(i => i.unit === 'sec');
        const warm = b === 'mobility' && !plan.recovery ? dyn.splice(0, 2) : [];
        items.unshift(...warm.map(i => ({ ...i, block: 'Warm-up' })));
        items.push(...dyn.map(i => ({ ...i, block: b === 'flex' ? 'Flexibility' : 'Mobility' })), ...hold.map(i => ({ ...i, block: b === 'flex' ? 'Flexibility' : 'Cool-down' })));
      } else {
        const order = b === 'cali' ? [...BLOCK.cali].sort((x, y) => lastDone(state, y, date) - lastDone(state, x, date)) : BLOCK[b];
        items.push(...fill(state, date, order, secs, po, used).map(i => ({ ...i, block: b === 'cali' ? 'Calisthenics' : 'Strength' })));
      }
    }
    // Missed yesterday? Carry one key move into today instead of stacking a whole workout.
    const y = addDays(date, -1), yp = planFor(state, y);
    if (!yp.pre && !yp.optional && !yp.session && !plan.optional && yp.focus !== plan.focus) {
      const key = yp.focus === 'Strength' ? (dow(y) === 4 ? 'pull' : 'squat') : yp.focus === 'Flexibility' ? mob.find(m => !used.has(m.tid))?.tid : null;
      const idx = items.map(i => i.block).lastIndexOf('Cool-down');
      if (key && !used.has(key) && idx >= 0) {
        const it = prescribe(state, key, date, { ...po, sets: 2 });
        items.splice(idx, 1, { ...it, block: 'Carry-over' });
        notes.push(`Missed ${DAYNAMES[dow(y)]}. Added ${EX[it.exId].name} — still ${dur} min.`);
      }
    }
  }
  // warm-up items first
  items = [...items.filter(i => i.block === 'Warm-up'), ...items.filter(i => i.block !== 'Warm-up')];
  const est = Math.round(items.reduce((a, b) => a + b.est, 0) / 60);
  const equip = [...new Set(items.map(i => EX[i.exId].eq).filter(e => e && e !== 'none'))];
  return { d: date, name: plan.pre ? 'Quick session' : dur === 5 ? 'Minimum session' : plan.name, focus: plan.focus || 'Movement', dur, est, loc, easy, optional: !!plan.optional, recovery: !!plan.recovery, items, notes, equip };
}
// Swap one exercise for an easier neighbour on the same track.
export function replacement(state, item, date) {
  const e = EX[item.exId];
  if (e.kneeAlt) return { ...prescribe(state, item.tid, date), exId: e.kneeAlt, alt: true, load: EX[e.kneeAlt].load ? startLoad(state, e.kneeAlt) : null, unit: EX[e.kneeAlt].mode === 'hold' ? 'sec' : 'reps', side: !!EX[e.kneeAlt].side, target: EX[e.kneeAlt].mode === 'hold' ? 20 : 8, block: item.block };
  const lv = TRACKS[item.tid].levels, i = Math.max(0, item.lvl - 1);
  if (i === item.lvl || !lv[i].ex) return null;
  const x = lv[i].ex; return { ...item, exId: x, alt: true, target: lv[i].lo, load: EX[x].load ? startLoad(state, x) : null, unit: EX[x].mode === 'hold' ? 'sec' : 'reps', side: !!EX[x].side };
}

// ---------- feedback -> progression ----------
function setLevel(state, tid, to, date) {
  const t = state.tracks[tid], lv = TRACKS[tid].levels[to];
  t.lvl = to; t.tgt = lv.lo ?? 0; t.ok = 0; t.hard = 0; t.load = null; t.unlocked[to] = date;
}
function canAdvance(state, tid, date, loc) {
  const t = state.tracks[tid], next = TRACKS[tid].levels[t.lvl + 1];
  if (!next) return false;
  if (next.need === 'bar' && !hasBar(state, loc)) return false;
  return !isHeld(state, tid, date);
}
// item: prescribed item; done: array of achieved reps/secs per set; fb: easy | right | hard | discomfort
// ans: { all, more, form, where }. Returns short explanation strings. This is what changes future workouts.
export function feedback(state, item, done, fb, ans = {}, date, ctx = {}) {
  const tid = item.tid, T = TRACKS[tid], t = state.tracks[tid], out = [], say = (x) => out.push(note(state, date, x, tid));
  const best = done.length ? Math.max(...done) : 0;
  t.hist.push({ d: date, lvl: item.lvl, ex: item.exId, v: best, load: item.load ?? null, fb, alt: item.alt || undefined });
  if (t.hist.length > 400) t.hist.shift();
  // personal records (only when beating an earlier recorded result)
  if (best > 0 && fb !== 'discomfort') {
    const key = item.exId + (item.load ? '@' + item.load : ''), old = state.prs[key];
    if (old && best > old.v) { state.prs[key] = { v: best, d: date, unit: item.unit, prev: old.v }; say(`New personal best! ${EX[item.exId].name}: ${best} ${item.unit}${item.load ? ' at ' + item.load + ' lb' : ''}.`); }
    else if (!old) state.prs[key] = { v: best, d: date, unit: item.unit };
  }
  if (fb === 'discomfort') {
    const where = ans.where || (EX[item.exId].knee ? 'knees' : null);
    t.ok = 0; holdTrack(state, tid, date, 7);
    if (where) out.push(...reportFeel(state, date, where, 'Painful', 3));
    if (where !== 'knees') say(`${EX[item.exId].name} paused. Easier version for a week.`);
    const n = t.hist.filter(h => h.fb === 'discomfort' && diffDays(h.d, date) < 14).length;
    if (n >= 2) { if (t.lvl > 0 && !item.alt) setLevel(state, tid, t.lvl - 1, date); say(`${T.name}: discomfort twice in two weeks. Stepped back. Consider a professional assessment if it continues.`); }
    return out;
  }
  if (item.alt) return out; // substitute exercise: logged, but the track itself does not move
  if (tid === 'run') return runFeedback(state, item, fb, ans, date, ctx, out, say);
  const lv = T.levels[item.lvl]; if (item.lvl !== t.lvl) return out;
  const sec = item.unit === 'sec', step = sec ? 5 : 1, big = sec ? 10 : 2;
  const all = ans.all !== false && done.length >= item.sets && done.every(v => v >= item.target);
  const top = all && item.target >= lv.hi, held = isHeld(state, tid, date) || ctx.easy;
  const need = state.week?.boost && state.week.until >= date ? 1 : 2;
  if (fb === 'hard') {
    t.ok = 0; t.hard++;
    if (!all || t.hard >= 2) {
      if (t.tgt > lv.lo) { t.tgt = Math.max(lv.lo, t.tgt - big); say(`${EX[item.exId].name}: fewer ${sec ? 'seconds' : 'reps'} next time.`); }
      else if (lv.w && stepLoad(state, t.load, -1, ctx.loc) !== null) { t.load = stepLoad(state, t.load, -1, ctx.loc); say(`${EX[item.exId].name}: lighter weight next time.`); }
      else if (t.lvl > 0) { setLevel(state, tid, t.lvl - 1, date); t.tgt = Math.round((T.levels[t.lvl].lo + T.levels[t.lvl].hi) / 2); say(`${T.name}: stepping back one level to build up.`); }
      else say(`${EX[item.exId].name}: staying here until it feels better.`);
      t.hard = 0;
    } else say(`${EX[item.exId].name}: same again next time.`);
    return out;
  }
  t.hard = 0;
  if (held) { say(ctx.easy ? 'Recovery day. Level held.' : `${T.name}: holding level while things settle.`); return out; }
  if (ans.form === false) { say(`${EX[item.exId].name}: form first. Same target.`); return out; }
  if (!all) { say(`${EX[item.exId].name}: same target next time.`); return out; }
  if (top) {
    t.ok += fb === 'easy' && ans.more !== false ? 2 : 1;
    if (t.ok >= need) {
      const up = lv.w ? stepLoad(state, t.load, +1, ctx.loc) : null;
      if (lv.w && up !== null && (!lv.adv || t.load < lv.adv)) { t.load = up; t.tgt = lv.lo; t.ok = 0; say(`${EX[item.exId].name}: ready for ${up} lb.`); }
      else if (canAdvance(state, tid, date, ctx.loc)) { setLevel(state, tid, t.lvl + 1, date); say(`${T.name} improved. Next level unlocked: ${levelName(tid, t.lvl)}.`); }
      else if (T.levels[t.lvl + 1]?.need === 'bar' && !hasBar(state, ctx.loc)) { t.ok = 0; say(`${T.name}: next level needs a pull-up bar. Train at the gym or turn it on in Profile.`); }
      else { t.ok = 0; say(`${EX[item.exId].name}: top of this skill. Holding strong.`); }
    } else say(`${EX[item.exId].name}: one more solid session to level up.`);
  } else {
    t.tgt = Math.min(lv.hi, t.tgt + (fb === 'easy' ? big : step)); t.ok = 0;
    say(fb === 'easy' ? `Ready for more ${sec ? 'time' : 'reps'}: ${EX[item.exId].name} → ${t.tgt}.` : `${EX[item.exId].name}: +${step} next time (${t.tgt}).`);
  }
  return out;
}
function runFeedback(state, item, fb, ans, date, ctx, out, say) {
  const t = state.tracks.run, L = TRACKS.run.levels;
  if (item.lvl !== t.lvl) return out;
  if (fb === 'hard') { t.ok = 0; t.hard++; if (t.hard >= 2 && t.lvl > 0) { setLevel(state, 'run', t.lvl - 1, date); say('Running: stepping back one level. Duration before speed.'); } else say('Running: repeat this level.'); return out; }
  t.hard = 0;
  if (ctx.easy || isHeld(state, 'run', date)) { say('Recovery day. Run level held.'); return out; }
  if (ans.all === false) { say('Running: repeat this level.'); return out; }
  if (!item.full) { say('Good run. The full distance for this level happens on the long day.'); return out; }
  t.ok += fb === 'easy' ? 2 : 1;
  if (t.ok >= 2 && L[t.lvl + 1]) { setLevel(state, 'run', t.lvl + 1, date); say(`Running improved. Next level unlocked: ${L[t.lvl].label}.`); }
  else say('Running: one more easy session to level up.');
  return out;
}

// Record a finished (or partly finished) workout.
export function completeSession(state, w, results, startedAt, endedAt, kind = 'workout') {
  const secs = Math.max(0, Math.round((endedAt - startedAt) / 1000));
  const items = results.filter(r => r.done.length || r.fb).map(r => ({ ex: r.item.exId, tid: r.item.tid, lvl: r.item.lvl, cat: r.item.cat, done: r.done, load: r.item.load ?? null, unit: r.item.unit, fb: r.fb || null, secs: r.secs || 0, alt: r.item.alt || undefined }));
  if (!items.length) return null;
  const mob = Math.round(items.filter(i => ['mobility', 'flex'].includes(i.cat)).reduce((a, i) => a + i.secs, 0) / 60);
  const s = { id: 's' + endedAt, d: w.d, kind, name: w.name, focus: w.focus, dur: w.dur, mins: Math.max(1, Math.round(secs / 60)), mob, items, src: 'app', full: results.every(r => r.done.length || r.fb === 'discomfort') };
  state.sessions.push(s);
  const dd = day(state, w.d); dd.mobility += mob;
  return s;
}
export function deleteSession(state, id) { const i = state.sessions.findIndex(s => s.id === id); if (i >= 0) { const s = state.sessions[i]; const dd = state.log[s.d]; if (dd) dd.mobility = Math.max(0, dd.mobility - (s.mob || 0)); state.sessions.splice(i, 1); } }

// ---------- daily goals ----------
export function goalsFor(state, date) {
  const p = planFor(state, date), d = state.log[date] || {}, t = state.profile.targets, g = [];
  const workoutDay = !p.pre && !p.optional;
  if (workoutDay) { g.push({ id: 'workout', label: 'Morning workout', v: p.session ? 1 : 0, of: 1, auto: true });
    g.push({ id: 'mobility', label: 'Mobility', v: d.mobility || 0, of: t.mobility, unit: 'min', auto: true }); }
  g.push({ id: 'water', label: 'Hydration', v: d.water || 0, of: t.water, unit: 'oz' });
  g.push({ id: 'protein', label: 'Protein', v: d.protein || 0, of: t.protein, unit: 'g' });
  if (state.profile.track.steps) g.push({ id: 'steps', label: 'Steps', v: d.steps?.v || 0, of: t.steps, src: d.steps?.src });
  if (state.profile.track.sleep) g.push({ id: 'sleep', label: 'Sleep', v: d.sleep?.v || 0, of: t.sleep, unit: 'h', src: d.sleep?.src });
  const pct = g.length ? Math.round(100 * g.reduce((a, x) => a + Math.min(1, x.v / x.of), 0) / g.length) : 0;
  // optional extras: shown on the checklist, never counted against the day
  const extra = [];
  if (p.optional && !p.pre) extra.push({ id: 'workout', label: p.recovery ? 'Recovery activity' : p.name, v: p.session || d.checks?.recovery ? 1 : 0, of: 1, optional: true });
  if (state.profile.equip.desk) extra.push({ id: 'desk', label: 'Walking desk session', v: d.desk ? 1 : 0, of: 1, optional: true });
  extra.push({ id: 'coke', label: 'Coke-free day', v: d.coke?.ok && d.coke.n === 0 ? 1 : 0, of: 1, optional: true });
  return { goals: g, extra, pct };
}

// ---------- Coke ----------
export function cokeDay(cfg, entry) {
  const n = entry?.n || 0, avoided = Math.max(0, cfg.perDay - n);
  const per = cfg.perDay > 0 ? cfg.spendPerDay / cfg.perDay : 0;
  return { n, avoided, saved: avoided * per, confirmed: !!entry?.ok, cal: avoided * cfg.calPerCan };
}
export function cokeTotals(state, today) {
  const cfg = state.profile.coke, days = Object.keys(state.log).filter(d => d <= today && state.log[d].coke?.ok).sort();
  let avoided = 0, saved = 0, free = 0, drunk = 0, longest = 0, run = 0, cal = 0;
  const series = [];
  for (const d of days) { const c = cokeDay(cfg, state.log[d].coke); avoided += c.avoided; saved += c.saved; cal += c.cal; drunk += c.n; if (c.n === 0) { free++; run++; longest = Math.max(longest, run); } else run = 0; series.push({ d, n: c.n }); }
  // current streak: confirmed Coke-free days counted back from today; unconfirmed days neither count nor break
  let streak = 0; for (let i = days.length - 1; i >= 0; i--) { if (state.log[days[i]].coke.n === 0) streak++; else break; }
  const within = (n) => days.filter(d => diffDays(d, today) < n).reduce((a, d) => a + state.log[d].coke.n, 0);
  let unconfirmed = 0; if (days.length) for (let d = days[0]; d < today; d = addDays(d, 1)) if (!state.log[d]?.coke?.ok) unconfirmed++;
  return { avoided, saved, free, streak, longest, cal, avg: days.length ? drunk / days.length : null, week: within(7), month: within(30), confirmedDays: days.length, unconfirmed, series };
}

// ---------- coverage ----------
export function coverage(state, from, to, extra = []) {
  const c = {}; const add = (r, k) => { (c[r] ||= { p: 0, s: 0, m: 0 })[k]++; };
  const items = [...state.sessions.filter(s => s.d >= from && s.d <= to).flatMap(s => s.items), ...extra];
  for (const i of items) { const e = EX[i.ex || i.exId]; if (!e) continue; e.p.forEach(r => add(r, 'p')); e.s.forEach(r => add(r, 's')); e.m.forEach(r => add(r, 'm')); }
  return c;
}

// ---------- weekly check-in ----------
export function applyCheckin(state, a, date) {
  const out = [], say = (x) => out.push(note(state, date, x));
  state.checkins.push({ d: date, ...a });
  const wk = { until: addDays(date, 7) };
  if (a.difficulty === 'hard' || a.recovery === 'poor' || a.soreness === 'high') { wk.easy = true; say('Lighter week ahead. Same moves, one less set.'); }
  else if (a.difficulty === 'easy' && a.recovery !== 'poor') { wk.boost = true; say('Feeling easy. Levels can move up faster this week.'); }
  if (a.schedule === 'short') { wk.dur = 15; say('Busy week. 15-minute sessions by default.'); }
  state.week = wk;
  for (const r of a.stiff || []) { reportFeel(state, date, r, 'Stiff', 3); }
  if ((a.stiff || []).length) say(`More mobility for ${a.stiff.map(r => REGIONS[r].name.toLowerCase()).join(', ')}.`);
  if (a.joint === 'knee') { state.care.knee = { until: addDays(date, 7), why: 'check-in' }; say('Knee care on for the week.'); }
  // steps target grows only when the current one is being met
  if (state.profile.track.steps) {
    let hit = 0; for (let i = 1; i <= 7; i++) { const v = state.log[addDays(date, -i)]?.steps?.v || 0; if (v >= state.profile.targets.steps) hit++; }
    if (hit >= 5 && state.profile.targets.steps < 10000) { state.profile.targets.steps += 500; say(`Step goal met ${hit} of 7 days. New goal: ${state.profile.targets.steps.toLocaleString()}.`); }
  }
  return out;
}
export function checkinDue(state, date) {
  const l = state.checkins.slice(-1)[0], first = state.sessions[0];
  if (l) return diffDays(l.d, date) >= 7;
  return !!first && diffDays(first.d, date) >= 6;
}

// ---------- achievements (from recorded data only) ----------
export function checkAchievements(state, date) {
  const got = [], has = (id) => state.ach[id], give = (id) => { if (!has(id)) { state.ach[id] = date; got.push(ACH.find(a => a.id === id)); } };
  const ws = state.sessions.filter(s => s.kind === 'workout'), items = state.sessions.flatMap(s => s.items);
  const did = (ex, min = 1) => items.some(i => i.ex === ex && !i.alt && i.fb !== 'discomfort' && Math.max(0, ...i.done) >= min);
  const r = state.assess.results, h = state.assess.history;
  if (ws.length >= 1) give('first'); if (ws.length >= 10) give('w10'); if (ws.length >= 50) give('w50');
  if (h.length >= 2) {
    const a = h[0].results, b = h[h.length - 1].results, up = (id) => testScore(id, b[id]?.v) !== null && testScore(id, a[id]?.v) !== null && testScore(id, b[id].v) > testScore(id, a[id].v);
    if (['toe', 'cross', 'book', 'oh', 'dsq', 'ank'].some(up)) give('flex');
    if (up('bal')) give('balance');
  }
  if (did('cl_free', 30) || r.cross?.v === 'easy') give('floor');
  if (did('fts_0') || r.fts?.v === 'none') give('nohands');
  if (did('pu_floor') || ['easy', 'challenging'].includes(r.pu3?.v)) give('pushup');
  if (did('plank', 60) || r.plank?.v === '60') give('plank60');
  if (did('toe_reach') || ['toes', 'palms'].includes(r.toe?.v)) give('toes');
  if (state.tracks.hips.base && state.tracks.hips.lvl > state.tracks.hips.base.lvl) give('hip');
  if (state.sessions.some(s => s.items.some(i => i.tid === 'run' && i.lvl >= 10 && i.fb && i.fb !== 'hard' && i.fb !== 'discomfort' && !i.alt))) give('mile');
  if (state.races.length) give('5k'); if (state.races.some(x => x.secs < 1800)) give('sub30');
  const c = cokeTotals(state, date);
  if (c.free >= 1) give('coke1'); if (c.longest >= 3) give('coke3'); if (c.longest >= 7) give('coke7'); if (c.free >= 30) give('coke30'); if (c.avoided >= 100) give('c100');
  for (const [id, amt] of [['s25', 25], ['s50', 50], ['s100', 100], ['s500', 500], ['s1000', 1000]]) if (c.saved >= amt - 1e-9) give(id);
  return got;
}

// ---------- milestones ----------
export function nextMilestones(state, n = 2) {
  const pri = ['crosslegged', 'floorstand', 'pushup', 'plank', 'run', 'toetouch', 'deepsquat', 'balance', 'squat', 'hips', 'tspine', 'pull'];
  const out = [];
  for (const tid of pri) {
    const t = state.tracks[tid], T = TRACKS[tid], next = T.levels[t.lvl + 1]; if (!next) continue;
    const cur = T.levels[t.lvl], span = (cur.hi ?? 1) - (cur.lo ?? 0);
    const prog = tid === 'run' ? t.ok / 2 : span > 0 ? Math.min(1, Math.max(0, (t.tgt - cur.lo) / span) * 0.8 + t.ok * 0.1) : t.ok / 2;
    out.push({ tid, name: levelName(tid, t.lvl + 1), track: T.name, prog });
  }
  return out.sort((a, b) => b.prog - a.prog).slice(0, n);
}
