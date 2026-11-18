import AsyncStorage from '@react-native-async-storage/async-storage';
import { getItemWithRetry } from '../src/utils/storage';

describe('getItemWithRetry', () => {
  afterEach(() => jest.restoreAllMocks());

  it('returns the stored value and null when nothing is stored', async () => {
    await AsyncStorage.setItem('k', 'v');
    expect(await getItemWithRetry('k')).toBe('v');
    expect(await getItemWithRetry('missing')).toBeNull();
  });

  it('tries again after a failed read instead of giving up', async () => {
    await AsyncStorage.setItem('k', 'v');
    const real = AsyncStorage.getItem;
    let calls = 0;
    jest.spyOn(AsyncStorage, 'getItem').mockImplementation(key => {
      calls += 1;
      return calls < 3 ? Promise.reject(new Error('not ready')) : real(key);
    });
    expect(await getItemWithRetry('k', 4, 1)).toBe('v');
    expect(calls).toBe(3);
  });

  it('still throws when every try fails', async () => {
    jest
      .spyOn(AsyncStorage, 'getItem')
      .mockImplementation(() => Promise.reject(new Error('broken')));
    await expect(getItemWithRetry('k', 2, 1)).rejects.toThrow('broken');
  });
});
