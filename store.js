/* Stockage : tout reste sur l'appareil, dans le dossier privé de l'application.
   Les données alternent entre deux fichiers : si une écriture est coupée, l'autre reste lisible. */
import {Filesystem, Directory, Encoding} from '@capacitor/filesystem';

const directory = Directory.Library, FILES = ['eclore-a.json', 'eclore-b.json'];
const COL = ['meta', 'goals', 'tasks', 'habits', 'days', 'vision', 'letters'];
const photos = {};
let rev = 0, waiting = null, timer, chain = Promise.resolve(), fail = () => {};

export const onError = f => { fail = f; };

const read = async path => {
  try { return JSON.parse((await Filesystem.readFile({path, directory, encoding: Encoding.UTF8})).data); }
  catch { return null; }
};

export async function load() {
  const best = (await Promise.all(FILES.map(read))).filter(d => d?.S).sort((a, b) => b.rev - a.rev)[0];
  rev = best?.rev || 0;
  return best?.S || {};
}

export function save(S) { waiting = S; clearTimeout(timer); timer = setTimeout(flush, 250); }

export function flush() {
  clearTimeout(timer);
  if (!waiting) return chain;
  const n = rev + 1, data = JSON.stringify({rev: n, S: waiting});
  waiting = null; rev = n;
  return chain = chain
    .then(() => Filesystem.writeFile({path: FILES[n % 2], directory, encoding: Encoding.UTF8, data}))
    .catch(() => fail());
}

const ok = id => typeof id === 'string' && /^[\w-]{1,40}$/.test(id), file = id => `photos/${id}.jpg`;
export const photo = id => photos[id] || '';

export async function addPhoto(id, dataUrl) {
  await Filesystem.writeFile({path: file(id), directory, data: dataUrl.split(',')[1], recursive: true});
  photos[id] = dataUrl;
  return id;
}

/* Charge les photos utilisées et supprime celles qui ne servent plus. */
export async function loadPhotos(ids) {
  await Promise.all(ids.filter(ok).map(async id => {
    try { photos[id] = 'data:image/jpeg;base64,' + (await Filesystem.readFile({path: file(id), directory})).data; } catch {}
  }));
  try {
    const {files} = await Filesystem.readdir({path: 'photos', directory});
    for (const f of files) if (!ids.includes(f.name.replace('.jpg', ''))) await Filesystem.deleteFile({path: 'photos/' + f.name, directory});
  } catch {}
}

export async function wipe() {
  clearTimeout(timer); waiting = null; await chain;
  for (const path of FILES) try { await Filesystem.deleteFile({path, directory}); } catch {}
  try { await Filesystem.rmdir({path: 'photos', directory, recursive: true}); } catch {}
  for (const k in photos) delete photos[k];
  rev = 0;
}

/* Sauvegarde : un seul fichier lisible, photos comprises. */
export async function backup(S) {
  const used = Object.values(S.vision).map(v => v.img).filter(id => photos[id]);
  const data = JSON.stringify({app: 'eclore', version: 1, date: new Date().toISOString(), S, photos: Object.fromEntries(used.map(id => [id, photos[id]]))});
  const path = `Eclore-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
  const {uri} = await Filesystem.writeFile({path, directory: Directory.Cache, encoding: Encoding.UTF8, data});
  return {uri, path, data};
}

const obj = x => x && typeof x === 'object' && !Array.isArray(x);
const DAY = /^\d{4}-\d\d-\d\d$/;
export function parse(text) {
  const b = JSON.parse(text);
  if (b?.app !== 'eclore' || b.version !== 1 || !obj(b.S)) throw Error('format');
  const S = {};
  for (const c of COL) {
    S[c] = {};
    for (const [id, v] of Object.entries(obj(b.S[c]) ? b.S[c] : {})) if (/^[\w-]{1,40}$/.test(id) && obj(v) && (c !== 'days' && c !== 'letters' || DAY.test(id))) S[c][id] = v;
  }
  for (const v of [...Object.values(S.goals), ...Object.values(S.tasks), ...Object.values(S.habits), ...Object.values(S.letters)]) if (typeof v.t !== 'string') throw Error('format');
  for (const g of Object.values(S.goals)) g.steps = (Array.isArray(g.steps) ? g.steps : []).filter(s => obj(s) && typeof s.t === 'string' && ok(s.id));
  for (const t of Object.values(S.tasks)) if (t.date && !DAY.test(t.date)) t.date = null;
  for (const h of Object.values(S.habits)) if (!Array.isArray(h.days)) h.days = [1, 2, 3, 4, 5, 6, 0];
  return {S, photos: obj(b.photos) ? b.photos : {}};
}

export async function restore(b) {
  for (const [id, d] of Object.entries(b.photos)) if (ok(id) && /^data:image\/jpeg;base64,[\w+/=]+$/.test(d)) await addPhoto(id, d);
}
