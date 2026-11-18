import AsyncStorage from '@react-native-async-storage/async-storage';
import { getItemWithRetry } from './storage';

const KEY = 'tutorialSeen';

/** True once the tutorial has been finished or skipped on this device. */
export const getTutorialSeen = async () => {
  try {
    return (await getItemWithRetry(KEY)) === '1';
  } catch {
    return false;
  }
};

export const setTutorialSeen = async () => {
  try {
    await AsyncStorage.setItem(KEY, '1');
  } catch {
    // Storage unavailable: the tutorial simply shows again next launch.
  }
};
