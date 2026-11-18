import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  clearAllDrafts,
  clearDraft,
  draftKey,
  isDirty,
  loadDraft,
  saveDraft,
} from '../src/utils/drafts';

describe('draft store', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('saves and loads a draft per doctor, patient and stage', async () => {
    const key = draftKey('doc', '12', 'GeneralAnesthesia');
    await saveDraft(key, { Ventilation: 'Spontaneous' });
    expect(await loadDraft(key)).toEqual({ Ventilation: 'Spontaneous' });
    expect(await loadDraft(draftKey('other', '12', 'GeneralAnesthesia'))).toBeNull();
    expect(await loadDraft(draftKey('doc', '13', 'GeneralAnesthesia'))).toBeNull();
  });

  test('clearDraft removes one draft', async () => {
    const key = draftKey('doc', '12', 'Duration');
    await saveDraft(key, { a: 1 });
    await clearDraft(key);
    expect(await loadDraft(key)).toBeNull();
  });

  test('a draft older than 30 days is dropped', async () => {
    const key = draftKey('doc', '12', 'Duration');
    const old = Date.now() - 31 * 24 * 60 * 60 * 1000;
    await AsyncStorage.setItem(key, JSON.stringify({ savedAt: old, value: { a: 1 } }));
    expect(await loadDraft(key)).toBeNull();
    expect(await AsyncStorage.getItem(key)).toBeNull();
  });

  test('an unreadable draft is ignored', async () => {
    const key = draftKey('doc', '12', 'Duration');
    await AsyncStorage.setItem(key, '{not json');
    expect(await loadDraft(key)).toBeNull();
  });

  test('clearAllDrafts removes drafts only', async () => {
    await saveDraft(draftKey('doc', '1', 'A'), { a: 1 });
    await saveDraft(draftKey('doc', '2', 'B'), { b: 1 });
    await AsyncStorage.setItem('userdata', '{}');
    await clearAllDrafts();
    expect(await loadDraft(draftKey('doc', '1', 'A'))).toBeNull();
    expect(await loadDraft(draftKey('doc', '2', 'B'))).toBeNull();
    expect(await AsyncStorage.getItem('userdata')).toBe('{}');
  });
});

describe('isDirty', () => {
  test('equal values are not dirty, whatever "empty" looks like', () => {
    expect(isDirty({ a: 'x', b: '' }, { a: 'x' })).toBe(false);
    expect(isDirty({ a: false, l: [] }, {})).toBe(false);
    expect(isDirty({ a: [{ n: 1 }] }, { a: [{ n: 1 }] })).toBe(false);
    // empty values inside nested objects and lists are nothing too
    expect(isDirty({ d: { x: '1', y: '' } }, { d: { x: '1' } })).toBe(false);
    expect(isDirty({ l: [{ n: '', m: '' }] }, { l: [] })).toBe(false);
    expect(isDirty({ d: { x: '1', y: '2' } }, { d: { y: '2', x: '1' } })).toBe(false);
  });

  test('a changed, added or cleared value is dirty', () => {
    expect(isDirty({ a: 'y' }, { a: 'x' })).toBe(true);
    expect(isDirty({ a: 'x', b: 'new' }, { a: 'x' })).toBe(true);
    expect(isDirty({}, { a: 'x' })).toBe(true);
    expect(isDirty({ a: [{ n: 2 }] }, { a: [{ n: 1 }] })).toBe(true);
    expect(isDirty({ d: { x: '1', y: 'new' } }, { d: { x: '1' } })).toBe(true);
  });
});
