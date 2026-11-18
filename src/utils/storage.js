import AsyncStorage from '@react-native-async-storage/async-storage';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Reads a stored value; null only when nothing is stored. A read that throws (storage not ready for a
 * moment, e.g. right after a reload) is tried again a few times before giving up, so a hiccup does not
 * look like "signed out" or "tutorial not seen yet". Still throws if every try fails.
 */
export async function getItemWithRetry(key, tries = 4, delay = 250) {
  let last;
  for (let attempt = 0; attempt < tries; attempt += 1) {
    try {
      return await AsyncStorage.getItem(key);
    } catch (e) {
      last = e;
      if (attempt < tries - 1) await wait(delay);
    }
  }
  throw last;
}
