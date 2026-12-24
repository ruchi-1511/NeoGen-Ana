import AsyncStorage from '@react-native-async-storage/async-storage';
import { getItemWithRetry } from './storage';

// The Dashboard To-Do list lives on the phone only (decided: the server has no calls to tick or delete a
// to-do). One list per doctor, kept when signing out. `imported` is set once the to-dos the doctor had
// on the server before this change were copied in, so they are copied only once.
const PREFIX = 'todos:';
const EMPTY = { items: [], imported: false };

export const todoKey = userName => `${PREFIX}${userName}`;

/** The stored list, or an empty one when nothing (or nothing readable) is stored. */
export async function loadTodos(key) {
  try {
    const raw = await getItemWithRetry(key);
    if (!raw) return EMPTY;
    const saved = JSON.parse(raw);
    return {
      items: Array.isArray(saved && saved.items) ? saved.items : [],
      imported: Boolean(saved && saved.imported),
    };
  } catch (e) {
    return EMPTY;
  }
}

export async function saveTodos(key, state) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(state));
  } catch (e) {
    // Storage unavailable: the list still stays on the screen until the app closes.
  }
}

let counter = 0;
/** A new, not-done to-do with an ID made on the phone. */
export function newTodo(text, now = Date.now()) {
  counter += 1;
  return { id: `t-${now}-${counter}`, text, done: false, createdAt: now };
}

const sameText = text => String(text || '').trim().toLowerCase();

/** Adds the server's old to-dos after the phone's own, skipping empty ones and ones already listed. */
export function mergeImported(items, fromServer) {
  const seen = new Set(items.map(t => sameText(t.text)));
  const extra = [];
  fromServer.forEach(t => {
    const key = sameText(t.text);
    if (!key || seen.has(key)) return;
    seen.add(key);
    extra.push({ id: `s-${t.id}`, text: String(t.text).trim(), done: Boolean(t.done), createdAt: 0 });
  });
  return [...items, ...extra];
}

export const addItem = (items, text, now) => [newTodo(text, now), ...items];
export const toggleItem = (items, id) =>
  items.map(t => (t.id === id ? { ...t, done: !t.done } : t));
export const removeItem = (items, id) => items.filter(t => t.id !== id);
