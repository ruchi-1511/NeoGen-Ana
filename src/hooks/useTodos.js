import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getTodos } from '../api/endpoints';
import { mapTodo } from '../utils/apiMappers';
import {
  todoKey,
  loadTodos,
  saveTodos,
  mergeImported,
  addItem,
  toggleItem,
  removeItem,
} from '../utils/todos';

/** The signed-in doctor's To-Do list, kept on the phone. Add, tick and delete are saved at once. */
export default function useTodos() {
  const { user } = useAuth();
  const userName = (user && user.userName) || '';
  const key = todoKey(userName);
  const state = useRef({ items: [], imported: false });
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const commit = useCallback(
    next => {
      state.current = next;
      setItems(next.items);
      saveTodos(key, next);
    },
    [key],
  );

  useEffect(() => {
    if (!userName) return undefined;
    let alive = true;
    setLoaded(false);
    loadTodos(key).then(stored => {
      if (!alive) return;
      // Anything added while the stored list was being read stays on top of it.
      const before = state.current.items;
      state.current = { items: [...before, ...stored.items], imported: stored.imported };
      setItems(state.current.items);
      setLoaded(true);
      if (before.length) saveTodos(key, state.current);
      if (stored.imported) return;
      // Once only: bring over the to-dos this doctor saved on the server before the list moved here.
      // If that read fails (no network, no copy yet), it is tried again the next time the card opens.
      getTodos()
        .then(list => {
          if (!alive) return;
          const fromServer = list.map(mapTodo);
          commit({ items: mergeImported(state.current.items, fromServer), imported: true });
        })
        .catch(() => {});
    });
    return () => {
      alive = false;
      // Another doctor signing in on this phone must never see (or inherit) this list.
      state.current = { items: [], imported: false };
      setItems([]);
    };
  }, [key, userName, commit]);

  const add = text => commit({ ...state.current, items: addItem(state.current.items, text) });
  const toggle = id => commit({ ...state.current, items: toggleItem(state.current.items, id) });
  const remove = id => commit({ ...state.current, items: removeItem(state.current.items, id) });

  return { items, loaded, add, toggle, remove };
}
