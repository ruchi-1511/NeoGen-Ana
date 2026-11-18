import AsyncStorage from '@react-native-async-storage/async-storage';
import { getItemWithRetry } from './storage';

// Unsaved entries of a procedure step, kept on the phone until a save succeeds (so closing the app or a
// crash before Next does not lose them). One entry per doctor + patient + stage.
const PREFIX = 'draft:';
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export const draftKey = (userName, patientId, stage) =>
  `${PREFIX}${userName}:${patientId}:${stage}`;

// "Nothing entered" looks the same whatever its type or depth: undefined, null, '', false, [] and {}
// (also inside nested objects and lists, and as list entries), so only real entries make a draft.
const clean = value => {
  if (value == null || value === false || value === '') return '';
  if (Array.isArray(value)) {
    const items = value.map(clean).filter(item => item !== '');
    return items.length ? items : '';
  }
  if (typeof value === 'object') {
    const out = {};
    Object.keys(value)
      .sort()
      .forEach(key => {
        const item = clean(value[key]);
        if (item !== '') out[key] = item;
      });
    return Object.keys(out).length ? out : '';
  }
  return value;
};
const normal = value => JSON.stringify(clean(value));

/** True when `value` holds something that `base` (what the saved record gives) does not. */
export function isDirty(value = {}, base = {}) {
  const keys = new Set([...Object.keys(value), ...Object.keys(base)]);
  for (const key of keys) {
    if (normal(value[key]) !== normal(base[key])) return true;
  }
  return false;
}

export async function saveDraft(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), value }));
  } catch (e) {
    // Storage unavailable: the entries still stay on the screen.
  }
}

/** The saved value, or null (none, unreadable, or older than 30 days). */
export async function loadDraft(key) {
  try {
    const raw = await getItemWithRetry(key);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved || !saved.value || Date.now() - saved.savedAt > MAX_AGE_MS) {
      await AsyncStorage.removeItem(key);
      return null;
    }
    return saved.value;
  } catch (e) {
    return null;
  }
}

export async function clearDraft(key) {
  try {
    await AsyncStorage.removeItem(key);
  } catch (e) {
    // ignore
  }
}

/** Removes every draft (signing out on purpose: patient data should not stay on the phone). */
export async function clearAllDrafts() {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter(k => k.startsWith(PREFIX));
    if (keys.length) await AsyncStorage.removeMany(keys);
  } catch (e) {
    // ignore
  }
}
