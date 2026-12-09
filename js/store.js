// Project Strong — local persistence. IndexedDB holds the state and progress photos;
// localStorage keeps a small backup copy. Nothing leaves the device.
const DB = 'project-strong', LS = 'project-strong.state';
let db = null, timer = 0, pending = null;
function open() {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('photos', { keyPath: 'id' }); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  });
}
const tx = (store, mode, fn) => new Promise((res, rej) => { const t = db.transaction(store, mode), rq = fn(t.objectStore(store)); t.oncomplete = () => res(rq?.result); t.onerror = () => rej(t.error); });
export let mode = 'memory';
export async function load() {
  try { db = await open(); const s = await tx('kv', 'readonly', o => o.get('state')); mode = 'device'; if (s) return s; } catch { db = null; }
  try { const s = localStorage.getItem(LS); if (!db) mode = 'browser'; if (s) return JSON.parse(s); } catch { if (!db) mode = 'memory'; }
  return null;
}
export function save(state) {
  pending = state; clearTimeout(timer);
  timer = setTimeout(flush, 250);
}
export async function flush() {
  if (!pending) return; const s = pending; pending = null;
  try { if (db) await tx('kv', 'readwrite', o => o.put(JSON.parse(JSON.stringify(s)), 'state')); } catch { /* keep going */ }
  try { localStorage.setItem(LS, JSON.stringify(s)); } catch { /* storage full or blocked */ }
}
export async function wipe() {
  clearTimeout(timer); pending = null;
  try { if (db) { await tx('kv', 'readwrite', o => o.clear()); await tx('photos', 'readwrite', o => o.clear()); } } catch { /* */ }
  try { localStorage.removeItem(LS); } catch { /* */ }
}
export async function addPhoto(blob, d) { if (!db) throw new Error('Photo storage is not available in this browser.'); const id = 'p' + Date.now(); await tx('photos', 'readwrite', o => o.put({ id, d, blob })); return id; }
export async function photos() { if (!db) return []; try { return (await tx('photos', 'readonly', o => o.getAll())).sort((a, b) => a.d.localeCompare(b.d)); } catch { return []; } }
export async function delPhoto(id) { if (db) await tx('photos', 'readwrite', o => o.delete(id)); }
export async function persist() { try { return !!(await navigator.storage?.persist?.()); } catch { return false; } }
const toData = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
export async function exportAll(state, withPhotos) {
  const out = { app: 'project-strong', exported: new Date().toISOString(), state };
  if (withPhotos) out.photos = await Promise.all((await photos()).map(async p => ({ id: p.id, d: p.d, data: await toData(p.blob) })));
  return JSON.stringify(out);
}
export async function importAll(text) {
  const o = JSON.parse(text);
  if (o.app !== 'project-strong' || !o.state?.profile || !o.state?.tracks) throw new Error('Not a Project Strong backup file.');
  if (db && o.photos) for (const p of o.photos) { const blob = await (await fetch(p.data)).blob(); await tx('photos', 'readwrite', s => s.put({ id: p.id, d: p.d, blob })); }
  return o.state;
}
