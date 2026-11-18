import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getItemWithRetry } from '../utils/storage';
import { clearAllDrafts } from '../utils/drafts';
import { setSession } from '../api/client';
import { login, getUsers } from '../api/endpoints';

const KEY = 'userdata';

const AuthContext = createContext({
  user: null,
  ready: true,
  signIn: async () => {},
  signOut: async () => {},
  doctorName: '',
});

const read = async () => {
  try {
    const raw = await getItemWithRetry(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
};

/** Holds the logged-in user (the `userdata` object from /auth/login) and keeps it on the device. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [doctorName, setDoctorName] = useState('');

  useEffect(() => {
    read().then(saved => {
      if (saved && saved.token) {
        setSession(saved);
        setUser(saved);
      }
      setReady(true);
    });
  }, []);

  // "Dr. First Last" of the signed-in doctor (from the hospital user list), "Dr. <userName>" until then.
  useEffect(() => {
    if (!user) {
      setDoctorName('');
      return undefined;
    }
    let alive = true;
    setDoctorName(`Dr. ${user.userName}`);
    getUsers()
      .then(users => {
        const me = users.find(u => u.userName === user.userName);
        const full = me ? `${me.firstName || ''} ${me.lastName || ''}`.trim() : '';
        if (alive && full) setDoctorName(`Dr. ${full}`);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user]);

  const signIn = useCallback(async (credentials, remember = true) => {
    const data = await login(credentials);
    if (data && data.role === 'superadmin') {
      throw new Error('This account cannot sign in to the app.');
    }
    setSession(data);
    setUser(data);
    try {
      if (remember) {
        await AsyncStorage.setItem(KEY, JSON.stringify(data));
      } else {
        await AsyncStorage.removeItem(KEY);
      }
    } catch (e) {
      // storage is optional: stay signed in for this run
    }
    return data;
  }, []);

  // Signing out on purpose also removes the unsaved-entry drafts; a session that expired keeps them
  // (`keepDrafts`) so the doctor finds them after signing in again.
  const signOut = useCallback(async ({ keepDrafts = false } = {}) => {
    setSession(null);
    setUser(null);
    try {
      await AsyncStorage.removeItem(KEY);
    } catch (e) {
      // ignore
    }
    if (!keepDrafts) await clearAllDrafts();
  }, []);

  const value = useMemo(
    () => ({ user, ready, signIn, signOut, doctorName }),
    [user, ready, signIn, signOut, doctorName],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
