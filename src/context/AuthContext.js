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
import { fullNameOf } from '../utils/names';
import { setSession } from '../api/client';
import { isAccountInactive, isDoctor, SESSION_MESSAGES } from '../utils/accountStatus';
import { stopPush } from '../utils/push';
import { ownerOf, purgeOwnerCache, savedWorkOffline } from '../offline/cache';
import { setWorkOffline } from '../offline/network';
import { login, getUsers } from '../api/endpoints';

const KEY = 'userdata';

const AuthContext = createContext({
  user: null,
  ready: true,
  signIn: async () => {},
  signOut: async () => {},
  updateUser: async () => {},
  doctorName: '',
  displayName: '',
  profile: null,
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
  const [profile, setProfile] = useState(null); // this doctor's record from the hospital user list
  const [users, setUsers] = useState([]); // every user of the hospital (doctor names for appointments)

  useEffect(() => {
    read().then(async saved => {
      if (saved && saved.token) {
        setSession(saved);
        // Before any screen loads: with "Work offline" left on, nothing may be sent.
        setWorkOffline(await savedWorkOffline());
        setUser(saved);
      }
      setReady(true);
    });
  }, []);

  // Keyed on the name, not the whole record: a live session update must not reload the names.
  const signedInAs = user ? user.userName : null;

  // "Dr. First Last" of the signed-in doctor (from the hospital user list), "Dr. <userName>" until then.
  useEffect(() => {
    if (!signedInAs) {
      setDoctorName('');
      setProfile(null);
      setUsers([]);
      return undefined;
    }
    let alive = true;
    setDoctorName(`Dr. ${signedInAs}`);
    getUsers()
      .then(list => {
        const me = list.find(u => u.userName === signedInAs);
        const full = fullNameOf(me);
        if (alive) setUsers(list);
        if (alive && me) setProfile(me);
        if (alive && full) setDoctorName(`Dr. ${full}`);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [signedInAs]);

  const signIn = useCallback(async (credentials, remember = true) => {
    const data = await login(credentials);
    if (data && data.role === 'superadmin') {
      throw new Error('Superadmin account is not permitted on this portal.');
    }
    if (!isDoctor(data)) {
      throw new Error(SESSION_MESSAGES.not_doctor);
    }
    if (isAccountInactive(data)) {
      throw new Error(SESSION_MESSAGES.inactive);
    }
    setSession(data);
    // An expired session keeps the choice: apply it before the screens load.
    setWorkOffline(await savedWorkOffline());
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
    const owner = ownerOf();
    // Before the login token goes: the server is told to stop sending to this phone.
    stopPush();
    setSession(null);
    setUser(null);
    try {
      await AsyncStorage.removeItem(KEY);
    } catch (e) {
      // ignore
    }
    if (!keepDrafts) {
      await clearAllDrafts();
      // The saved copy of this doctor's data goes too, except cases (and outbox rows) that are not synced yet.
      try {
        await purgeOwnerCache(owner);
      } catch (e) {
        // ignore
      }
    }
  }, []);

  // Newer details from the live session check. It has no token or e-mail, so they are merged in.
  const updateUser = useCallback(
    async data => {
      if (!user) return;
      const next = { ...user, ...data, token: user.token, email: user.email };
      setSession(next);
      setUser(next);
      try {
        // Only a remembered login is kept on the phone.
        if (await AsyncStorage.getItem(KEY)) {
          await AsyncStorage.setItem(KEY, JSON.stringify(next));
        }
      } catch (e) {
        // storage is optional
      }
    },
    [user],
  );

  // The name shown in the app: the doctor's real name, the login name until the user list arrives.
  const displayName = fullNameOf(profile) || (user && user.userName) || '';

  const value = useMemo(
    () => ({ user, ready, signIn, signOut, updateUser, doctorName, displayName, profile, users }),
    [user, ready, signIn, signOut, updateUser, doctorName, displayName, profile, users],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
