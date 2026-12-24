import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { startPush } from '../utils/push';

/** Listens for server alerts while a doctor is signed in (see `utils/push.js`). */
export default function usePush({ ready, open }) {
  const { user } = useAuth();
  const token = ready && user ? user.token : null;
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    if (!token) return undefined;
    return startPush(screen => openRef.current(screen));
  }, [token]);
}
