// Run with:  node tests/engine.test.mjs
// Covers the build-and-test scenarios from the spec that live in the engine.
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { TRACKS, EX } from '../js/lib.js';

let n = 0; const t = (name, f) => { f(); n++; console.log('ok  ' + name); };
const answer = (s, o, d = '2026-12-07') => { for (const [k, v] of Object.entries(o)) s.assess.results[k] = { v, d }; };
const fresh = () => { const s = E.defaultState(); s.onboarded = true; return s; };
const beginner = () => { const s = fresh(); answer(s, { exp: 'onoff', knee: 'sometimes', pu1: 'easy', pu2: 'challenging', sq1: 'easy', sq2: 'challenging', bridge: 'easy', hinge: 'challenging', plank: '20', cross: 'partial', dsq: 'challenging', fts: 'two', toe: 'shin', oh: 'challenging', book: 'challenging', ank: 'barely', bal: '10', jog: '1' }); E.applyAssessment(s, '2026-12-07'); return s; };
const item = (w, tid) => w.items.find(i => i.tid === tid);
const doIt = (s, it, fb, d, ans = {}, ctx = {}) => E.feedback(s, it, Array(it.sets).fill(it.target), fb, ans, d, ctx);
const MON = '2026-12-07', TUE = '2026-12-08', WED = '2026-12-09', THU = '2026-12-10', SUN = '2026-12-13', MON2 = '2026-12-14';

t('1  assessment sets a separate level per skill and personalizes the workout', () => {
  const s = beginner(), a = fresh();
  assert.equal(s.tracks.pushup.lvl, 1); assert.equal(s.tracks.squat.lvl, 2); assert.equal(s.tracks.plank.lvl, 2); assert.equal(s.tracks.floorstand.lvl, 3); assert.equal(s.tracks.run.lvl, 1);
  assert.notEqual(s.tracks.pushup.lvl, s.tracks.squat.lvl);
  const w = E.buildWorkout(s, MON), w0 = E.buildWorkout(a, MON);
  assert.equal(item(w, 'pushup').exId, 'pu_counter'); assert.equal(item(w0, 'pushup').exId, 'pu_wall');
  assert.ok(w.est <= 33, 'fits the 30 minute window, got ' + w.est);
  assert.ok(w.items[0].block === 'Warm-up');
});
t('2  "too easy" changes the next workout', () => {
  const s = beginner(), it = item(E.buildWorkout(s, MON), 'pushup'), before = it.target;
  const notes = doIt(s, it, 'easy', MON, { more: true });
  const next = item(E.buildWorkout(s, MON2), 'pushup');
  assert.ok(next.target > before, `${next.target} > ${before}`); assert.ok(notes.length);
});
t('2b two solid sessions at the top of the range unlock the next level', () => {
  const s = beginner(); s.tracks.pushup.tgt = TRACKS.pushup.levels[1].hi;
  doIt(s, E.prescribe(s, 'pushup', MON), 'right', MON); assert.equal(s.tracks.pushup.lvl, 1, 'one session is not enough');
  doIt(s, E.prescribe(s, 'pushup', THU), 'right', THU); assert.equal(s.tracks.pushup.lvl, 2);
  assert.equal(E.prescribe(s, 'pushup', MON2).exId, 'pu_bench');
});
t('2c weighted moves add reps first, then weight', () => {
  const s = fresh(); s.tracks.pull.tgt = 12; const l0 = E.prescribe(s, 'pull', MON).load;
  doIt(s, E.prescribe(s, 'pull', MON), 'right', MON); doIt(s, E.prescribe(s, 'pull', THU), 'right', THU);
  const p = E.prescribe(s, 'pull', MON2); assert.ok(p.load > l0); assert.equal(p.target, 8);
});
t('3  "too hard" lowers or holds, never raises', () => {
  const s = beginner(); s.tracks.squat.tgt = 12; const it = E.prescribe(s, 'squat', MON);
  E.feedback(s, it, [12, 9, 7], 'hard', { all: false, form: false }, MON);
  const nx = E.prescribe(s, 'squat', THU); assert.ok(nx.target < 12 && nx.lvl === it.lvl);
  const s2 = beginner(); const i2 = E.prescribe(s2, 'squat', MON); doIt(s2, i2, 'hard', MON, { all: true }); assert.equal(E.prescribe(s2, 'squat', THU).target, i2.target);
});
t('4  knee discomfort blocks progression and swaps to knee-friendly moves', () => {
  const s = beginner(); s.tracks.squat.tgt = 15; const it = E.prescribe(s, 'squat', MON); assert.equal(it.exId, 'squat_bw');
  const notes = E.feedback(s, it, [15], 'discomfort', { where: 'knees' }, MON);
  assert.ok(notes.some(x => /Knee discomfort reported/.test(x))); assert.ok(E.kneeCare(s, THU));
  const nx = E.prescribe(s, 'squat', THU); assert.equal(nx.exId, 'sit_stand'); assert.ok(nx.alt);
  const lvl = s.tracks.squat.lvl; doIt(s, nx, 'easy', THU, { more: true }); assert.equal(s.tracks.squat.lvl, lvl);
  assert.equal(E.runItem(s, TUE, 15).exId, 'walk');
  assert.ok(E.buildWorkout(s, THU).items.every(i => EX[i.exId].knee < 2));
});
t('5  reported upper-back stiffness moves upper-back mobility to the front', () => {
  const s = beginner(); for (const tid of ['hips', 'toetouch']) s.tracks[tid].hist.push({ d: MON });
  const before = E.mobilityOrder(s, TUE).findIndex(m => m.tid === 'shoulders');
  E.reportFeel(s, TUE, 'upperback', 'Stiff', 4);
  const o = E.mobilityOrder(s, TUE); assert.equal(o[0].tid, 'tspine'); assert.ok(o.findIndex(m => m.tid === 'shoulders') < before);
  assert.ok(E.buildWorkout(s, TUE).items.some(i => i.tid === 'tspine'));
});
t('6  a missed workout carries one key move forward without stacking', () => {
  const s = beginner(); const w = E.buildWorkout(s, TUE); // Monday strength was missed
  assert.ok(w.notes.some(x => /Missed Monday/.test(x))); assert.ok(w.items.some(i => i.tid === 'squat' && i.block === 'Carry-over'));
  assert.ok(w.est <= 33); assert.equal(w.items.filter(i => i.cat === 'strength').length, 1);
  assert.equal(E.dayStatus(s, MON, TUE), 'missed');
});
t('7  finishing a workout updates history and the dashboard goals', () => {
  const s = beginner(), w = E.buildWorkout(s, MON), res = w.items.map(i => ({ item: i, done: Array(i.sets).fill(i.target), fb: 'right', secs: i.est }));
  assert.equal(E.goalsFor(s, MON).goals.find(g => g.id === 'workout').v, 0);
  const ses = E.completeSession(s, w, res, 0, 28 * 60000); assert.equal(ses.mins, 28);
  assert.equal(E.goalsFor(s, MON).goals.find(g => g.id === 'workout').v, 1); assert.equal(E.dayStatus(s, MON, MON), 'done'); assert.ok(s.log[MON].mobility > 0);
  assert.ok(E.checkAchievements(s, MON).some(a => a.id === 'first'));
});
t('8  completed exercises show up in muscle coverage', () => {
  const s = beginner(); assert.deepEqual(E.coverage(s, MON, MON), {});
  const w = E.buildWorkout(s, MON); E.completeSession(s, w, [{ item: item(w, 'squat'), done: [8], fb: 'right', secs: 60 }], 0, 60000);
  const c = E.coverage(s, MON, MON); assert.ok(c.quads.p >= 1 && c.glutes.p >= 1); assert.equal(c.chest, undefined);
});
t('9  reassessment raises the skill level and records the comparison', () => {
  const s = beginner(); assert.equal(s.tracks.toetouch.lvl, 1);
  answer(s, { toe: 'toes', bal: '30' }, '2027-01-04'); E.applyAssessment(s, '2027-01-04');
  assert.equal(s.tracks.toetouch.lvl, 3); assert.equal(s.tracks.toetouch.base.lvl, 1); assert.equal(s.assess.history.length, 2);
  const got = E.checkAchievements(s, '2027-01-04').map(a => a.id); assert.ok(got.includes('flex') && got.includes('balance') && got.includes('toes'));
  assert.ok(E.reassessDue(s, '2027-02-01') && !E.reassessDue(s, '2027-01-20'));
});
t('11 one Coke changes daily savings from $5.00 to $3.33 (table from the spec)', () => {
  const cfg = fresh().profile.coke, f = (n) => E.cokeDay(cfg, { n, ok: true }).saved.toFixed(2);
  assert.deepEqual([0, 1, 2, 3, 4].map(f), ['5.00', '3.33', '1.67', '0.00', '0.00']);
  assert.deepEqual([0, 1, 2, 3, 4].map(n => E.cokeDay(cfg, { n, ok: true }).avoided), [3, 2, 1, 0, 0]);
});
t('12 editing a past Coke day recalculates totals and streaks', () => {
  const s = fresh(); for (const d of [MON, TUE, WED]) E.day(s, d).coke = { n: 0, ok: true };
  let c = E.cokeTotals(s, WED); assert.equal(c.streak, 3); assert.equal(c.saved.toFixed(2), '15.00');
  s.log[TUE].coke.n = 2; c = E.cokeTotals(s, WED);
  assert.equal(c.streak, 1); assert.equal(c.longest, 1); assert.equal(c.avoided, 7); assert.equal(c.saved.toFixed(2), '11.67'); assert.equal(c.free, 2);
});
t('13 unconfirmed days are not counted', () => {
  const s = fresh(); E.day(s, MON).coke = { n: 0, ok: true }; E.day(s, TUE); E.day(s, WED).coke = { n: 0 };
  const c = E.cokeTotals(s, WED); assert.equal(c.free, 1); assert.equal(c.saved.toFixed(2), '5.00'); assert.equal(c.streak, 1); assert.equal(c.unconfirmed, 1);
  assert.equal(E.goalsFor(s, WED).extra.find(x => x.id === 'coke').v, 0);
  assert.equal(E.checkAchievements(s, WED).filter(a => a.id === 'coke3').length, 0);
});
t('14 recovery days are never failures', () => {
  const s = beginner(); assert.equal(E.dayStatus(s, SUN, MON2), 'rest');
  assert.ok(!E.goalsFor(s, SUN).goals.some(g => g.id === 'workout')); const w = E.buildWorkout(s, SUN); assert.ok(w.recovery && w.optional);
  E.day(s, SUN).water = 80; E.day(s, SUN).protein = 110; s.profile.track.steps = s.profile.track.sleep = false; assert.equal(E.goalsFor(s, SUN).pct, 100);
});
t('15 low energy or a long gap holds levels instead of pushing', () => {
  const s = beginner(); E.day(s, MON).ready = { energy: 'low' }; const w = E.buildWorkout(s, MON); assert.ok(w.easy);
  s.tracks.pushup.tgt = 12; const it = item(w, 'pushup'), lvl = s.tracks.pushup.lvl; doIt(s, it, 'easy', MON, { more: true }, { easy: true }); assert.equal(s.tracks.pushup.lvl, lvl); assert.equal(s.tracks.pushup.tgt, 12);
});
t('16 short and minimum sessions fit their time', () => {
  const s = beginner(); const a = E.buildWorkout(s, MON, { dur: 15 }), b = E.buildWorkout(s, MON, { dur: 5 });
  assert.ok(a.est <= 17, 'short ' + a.est); assert.ok(b.est <= 7, 'min ' + b.est); assert.ok(b.items.length >= 2);
});
t('17 running adds duration only after two easy sessions, steps back when too hard', () => {
  const s = beginner(), r = () => E.runItem(s, TUE, 15); assert.equal(r().exId, 'runwalk');
  E.feedback(s, r(), [4], 'right', {}, TUE); assert.equal(s.tracks.run.lvl, 1); E.feedback(s, r(), [4], 'right', {}, '2026-12-11'); assert.equal(s.tracks.run.lvl, 2);
  E.feedback(s, r(), [4], 'hard', { all: false }, MON2); E.feedback(s, r(), [4], 'hard', { all: false }, '2026-12-15'); assert.equal(s.tracks.run.lvl, 1);
});
t('18 pull-up levels wait for a bar; the gym counts as one', () => {
  const s = fresh(); s.tracks.pull.lvl = 2; assert.equal(E.prescribe(s, 'pull', MON).exId, 'row_1arm'); assert.equal(E.prescribe(s, 'pull', MON, { loc: 'gym' }).exId, 'hang');
});
t('19 state survives a JSON round trip (export / import, close / reopen)', () => {
  const s = beginner(); E.day(s, MON).water = 40; const c = JSON.parse(JSON.stringify(s)); assert.deepEqual(c, s);
  assert.deepEqual(E.buildWorkout(c, MON).items.map(i => i.exId), E.buildWorkout(s, MON).items.map(i => i.exId));
});
t('20 every exercise and track is well formed', () => {
  for (const [id, T] of Object.entries(TRACKS)) for (const l of T.levels) if (l.ex) { assert.ok(EX[l.ex], `${id}: ${l.ex}`); assert.ok(l.lo <= l.hi); }
  for (const e of Object.values(EX)) { assert.ok(e.cues.length >= 2, e.id); assert.ok(e.p.length + e.m.length > 0, e.id + ' has no targets'); if (e.kneeAlt) assert.ok(EX[e.kneeAlt], e.id); assert.ok(e.pose || e.seq, e.id); }
});
console.log(`\n${n} passed`);
