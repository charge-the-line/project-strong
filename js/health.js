// Project Strong — Apple Health export-file import (Phase 1).
// A web app cannot read HealthKit. This reads the export.zip (or export.xml) the Health app
// produces under Profile > Export All Health Data, entirely on the device.
const u16 = (v, o) => v.getUint16(o, true), u32 = (v, o) => v.getUint32(o, true), u64 = (v, o) => Number(v.getBigUint64(o, true));
async function view(file, start, len) { return new DataView(await file.slice(start, start + len).arrayBuffer()); }
async function findXml(file) {
  const tailLen = Math.min(file.size, 70000), tail = await view(file, file.size - tailLen, tailLen);
  let e = -1; for (let i = tailLen - 22; i >= 0; i--) if (u32(tail, i) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('This does not look like a zip file.');
  let cdSize = u32(tail, e + 12), cdOff = u32(tail, e + 16);
  if (cdOff === 0xffffffff || cdSize === 0xffffffff) { // zip64
    let l = -1; for (let i = e - 20; i >= 0; i--) if (u32(tail, i) === 0x07064b50) { l = i; break; }
    if (l < 0) throw new Error('Unsupported zip format.');
    const z = await view(file, u64(tail, l + 8), 56); cdSize = u64(z, 40); cdOff = u64(z, 48);
  }
  const cd = await view(file, cdOff, cdSize), td = new TextDecoder();
  for (let p = 0; p + 46 <= cd.byteLength && u32(cd, p) === 0x02014b50;) {
    const method = u16(cd, p + 10), n = u16(cd, p + 28), x = u16(cd, p + 30), c = u16(cd, p + 32);
    let comp = u32(cd, p + 20), unc = u32(cd, p + 24), off = u32(cd, p + 42);
    const name = td.decode(new Uint8Array(cd.buffer, cd.byteOffset + p + 46, n));
    for (let q = p + 46 + n; q < p + 46 + n + x;) { const id = u16(cd, q), sz = u16(cd, q + 2); if (id === 1) { let r = q + 4; if (unc === 0xffffffff) { unc = u64(cd, r); r += 8; } if (comp === 0xffffffff) { comp = u64(cd, r); r += 8; } if (off === 0xffffffff) off = u64(cd, r); } q += 4 + sz; }
    if (/(^|\/)export\.xml$/i.test(name)) { const lh = await view(file, off, 30), start = off + 30 + u16(lh, 26) + u16(lh, 28); return { blob: file.slice(start, start + comp), method, size: comp }; }
    p += 46 + n + x + c;
  }
  throw new Error('No export.xml inside this zip.');
}
const attr = (tag, k) => { const m = tag.match(new RegExp(`\\b${k}="([^"]*)"`)); return m ? m[1] : null; };
// Returns per-day aggregates. Phone and Watch both record steps, so each day uses the single
// source with the most steps rather than adding sources together (an estimate, labelled as such).
export async function parseHealthExport(file, onProgress = () => {}, since = '0000-00-00') {
  let stream, total, zipped = false;
  if (/\.xml$/i.test(file.name)) { stream = file.stream(); total = file.size; }
  else { const x = await findXml(file); total = x.size; if (x.method === 0) stream = x.blob.stream(); else if (x.method === 8) { zipped = true; if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot unzip the file. Unzip it first and choose export.xml.'); stream = x.blob.stream().pipeThrough(new DecompressionStream('deflate-raw')); } else throw new Error('Unsupported zip compression.'); }
  const steps = {}, sleep = {}, weight = {}, water = {}, workouts = [];
  const add = (o, d, src, v) => { ((o[d] ||= {})[src] = (o[d][src] || 0) + v); };
  const handle = (tag) => {
    const sd = attr(tag, 'startDate'); if (!sd) return; const d = sd.slice(0, 10); if (d < since) return;
    if (tag.startsWith('<Workout')) { const t = (attr(tag, 'workoutActivityType') || '').replace('HKWorkoutActivityType', ''), dur = parseFloat(attr(tag, 'duration')) || 0, u = attr(tag, 'durationUnit') || 'min'; workouts.push({ d, start: sd, type: t, mins: Math.round(u === 'min' ? dur : u === 's' ? dur / 60 : dur * 60) }); return; }
    const type = attr(tag, 'type'), val = attr(tag, 'value'), src = attr(tag, 'sourceName') || '?';
    if (type === 'HKQuantityTypeIdentifierStepCount') add(steps, d, src, parseFloat(val) || 0);
    else if (type === 'HKQuantityTypeIdentifierBodyMass') { const u = attr(tag, 'unit'), v = parseFloat(val); if (v) weight[d] = u === 'kg' ? v * 2.20462 : v; }
    else if (type === 'HKQuantityTypeIdentifierDietaryWater') { const u = attr(tag, 'unit'), v = parseFloat(val) || 0; (water[d] = (water[d] || 0) + (u === 'mL' ? v / 29.5735 : u === 'L' ? v * 33.814 : v)); }
    else if (type === 'HKCategoryTypeIdentifierSleepAnalysis' && /Asleep/.test(val || '')) { const ed = attr(tag, 'endDate'); const a = Date.parse(sd.replace(' ', 'T').replace(/ ([+-]\d\d)(\d\d)$/, '$1:$2')), b = Date.parse(ed.replace(' ', 'T').replace(/ ([+-]\d\d)(\d\d)$/, '$1:$2')); if (b > a) add(sleep, ed.slice(0, 10), src, (b - a) / 3.6e6); }
  };
  const reader = stream.getReader(), td = new TextDecoder(); let buf = '', seen = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; seen += value.byteLength; buf += td.decode(value, { stream: true });
    let i = 0; for (;;) { const a = buf.indexOf('<Record ', i), b = buf.indexOf('<Workout ', i), s = a < 0 ? b : b < 0 ? a : Math.min(a, b); if (s < 0) { buf = buf.slice(-12); break; } const e = buf.indexOf('>', s); if (e < 0) { buf = buf.slice(s); break; } handle(buf.slice(s, e + 1)); i = e + 1; }
    onProgress(Math.min(0.99, seen / (total * (zipped ? 14 : 1))));
  }
  const best = (o) => Object.fromEntries(Object.entries(o).map(([d, by]) => [d, Math.max(...Object.values(by))]));
  return { steps: best(steps), sleep: best(sleep), weight, water, workouts };
}
// Merge into state. Manual entries are never overwritten; imported workouts are skipped when the app already has one that day.
export function mergeHealth(state, h, dayFn) {
  const n = { steps: 0, sleep: 0, weight: 0, water: 0, workouts: 0 };
  for (const [d, v] of Object.entries(h.steps)) { const l = dayFn(state, d); if (!l.steps || l.steps.src === 'health') { l.steps = { v: Math.round(v), src: 'health' }; n.steps++; } }
  for (const [d, v] of Object.entries(h.sleep)) { const l = dayFn(state, d); if (!l.sleep || l.sleep.src === 'health') { l.sleep = { v: Math.round(v * 10) / 10, src: 'health' }; n.sleep++; } }
  for (const [d, v] of Object.entries(h.water)) { const l = dayFn(state, d); if (!l.water || l.waterSrc === 'health') { l.water = Math.round(v); l.waterSrc = 'health'; n.water++; } }
  for (const [d, v] of Object.entries(h.weight)) { const m = state.measures.find(x => x.d === d); if (!m) { state.measures.push({ d, weight: Math.round(v * 10) / 10, src: 'health' }); n.weight++; } }
  for (const w of h.workouts) { const id = 'h' + w.start; if (state.sessions.some(s => s.id === id || (s.d === w.d && s.src === 'app' && s.kind !== 'break'))) continue;
    state.sessions.push({ id, d: w.d, kind: 'import', name: w.type.replace(/([a-z])([A-Z])/g, '$1 $2') || 'Workout', focus: 'Imported', mins: w.mins, mob: 0, items: [], src: 'health' }); n.workouts++; }
  state.sessions.sort((a, b) => a.d.localeCompare(b.d));
  return n;
}
