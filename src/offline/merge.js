// Three-way merge of a patient record. `base` is the last copy known to match the server,
// `mine` is what this phone holds now, `server` is the server's copy at sync time.
// The server merges only top-level keys, so the unit of comparison is the top-level key.

// Set by the server, never edited on the phone.
const META_KEYS = new Set(['ID', 'updatedDate', 'createdDate', 'createdAt', 'updatedAt']);

const isEmpty = v =>
  v === undefined ||
  v === null ||
  v === '' ||
  (Array.isArray(v) && v.every(isEmpty)) ||
  (typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(isEmpty));

// Same value, ignoring empties at any depth ('' / null / missing / [] / {} are all "nothing").
const canon = v => {
  if (isEmpty(v)) return null;
  if (Array.isArray(v)) return v.map(canon);
  if (typeof v === 'object') {
    const out = {};
    Object.keys(v)
      .sort()
      .forEach(k => {
        if (!isEmpty(v[k])) out[k] = canon(v[k]);
      });
    return out;
  }
  return v;
};
export const sameValue = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

// Monitoring readings are a list that only grows: two phones adding readings is not a clash.
const isReadingList = (key, a, b) =>
  key.startsWith('Monitor_') && Array.isArray(a) && Array.isArray(b);
const unionReadings = (a, b) => {
  const seen = new Set();
  const out = [];
  [...b, ...a].forEach(entry => {
    const id = JSON.stringify(entry);
    if (!seen.has(id)) {
      seen.add(id);
      out.push(entry);
    }
  });
  return out;
};

/**
 * Returns `{ send, local, conflicts }`.
 *  - `send`: the keys to write to the server (only what this phone changed, conflicts resolved).
 *  - `local`: the record to keep on the phone (mine plus whatever only the server changed).
 *  - `conflicts`: keys both sides changed to different values, with no choice made yet.
 * `choices` is `{ [key]: 'mine' | 'server' }` for the conflicts the doctor has decided.
 */
export function threeWay(base, mine, server, choices = {}) {
  const baseRec = base || {};
  const mineRec = mine || {};
  const serverRec = server || {};
  const keys = new Set([...Object.keys(mineRec), ...Object.keys(serverRec)]);
  const send = {};
  const local = { ...mineRec };
  const conflicts = [];
  keys.forEach(key => {
    if (META_KEYS.has(key)) return;
    const m = mineRec[key];
    const b = baseRec[key];
    const s = serverRec[key];
    const mineChanged = !sameValue(m, b);
    const serverChanged = !sameValue(s, b);
    if (!mineChanged && !serverChanged) return;
    if (mineChanged && !serverChanged) {
      send[key] = m;
    } else if (!mineChanged && serverChanged) {
      local[key] = s;
    } else if (sameValue(m, s)) {
      // Both made the same change: nothing to send.
    } else if (isReadingList(key, m, s)) {
      const merged = unionReadings(m, s);
      send[key] = merged;
      local[key] = merged;
    } else if (choices[key] === 'mine') {
      send[key] = m;
    } else if (choices[key] === 'server') {
      local[key] = s;
    } else {
      conflicts.push({ key, mine: m, server: s });
    }
  });
  return { send, local, conflicts };
}

// Friendly group names for the keys of a conflict (the Pre-Op prefixes, then the other stages).
const GROUPS = [
  [/^PP_/, 'Patient profile'],
  [/^PMH_|^PHO_|^PH_/, 'Medical history'],
  [/^GE_|^CVC_|^RS_|^AS_|^CNS_/, 'Examination'],
  [/^POA_/, 'Plan and consent'],
  [/^Monitor_/, 'Monitoring readings'],
  [/^PM_|^MS_|^IO_|^Induction|^Position|^Airway/, 'Intra-operative'],
  [/^Regional/, 'Regional anesthesia'],
  [/^Duration|^POA_OT|^POA_Surgery/, 'Duration'],
  [/^POPM_|^Drug$|^Parasetamol$|^OpiodsDrug$/, 'Post-op pain'],
  [/^PostOperative/, 'Post-op complications'],
  [/^recoverycriteria$/, 'Recovery'],
  [/^comment|^signature|^procedureCompleted$|^Name$|^dateTime$/, 'Comment and close'],
];
export const groupOfKey = key => {
  const hit = GROUPS.find(([re]) => re.test(key));
  return hit ? hit[1] : 'Other details';
};

/**
 * A readable name for a stored key: drops the stage prefix and spells out the words,
 * "PP_Weight" -> "Weight", "GE_PulseRate" -> "Pulse rate", "Monitor_N_Stimulare" -> "N stimulare".
 */
export const labelOfKey = key => {
  const words = String(key)
    .replace(/^[A-Za-z]{1,7}_(?=[A-Za-z0-9])/, '')
    .replace(/_+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .trim()
    .toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : String(key);
};

/** Groups conflicts by stage, for the "keep mine / use server's" screen. */
export const groupConflicts = conflicts => {
  const groups = {};
  conflicts.forEach(c => {
    const name = groupOfKey(c.key);
    (groups[name] = groups[name] || []).push(c);
  });
  return Object.keys(groups).map(name => ({ name, items: groups[name] }));
};
