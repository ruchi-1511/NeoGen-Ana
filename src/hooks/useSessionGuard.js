import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { getLiveSession } from '../api/endpoints';
import { isOnline } from '../offline/network';
import { hasOtherRole, isAccountInactive } from '../utils/accountStatus';

export const SESSION_CHECK_MS = 5000;

const isFilled = data => Boolean(data) && typeof data === 'object' && Object.keys(data).length > 0;

// The parts of the hospital record the app keeps up to date while signed in.
const hasNews = (saved, data) =>
  Boolean(data.hospital) &&
  (data.hospital.status !== saved.hospital?.status ||
    data.hospital.credits !== saved.hospital?.credits);

/**
 * While signed in, asks the server whether the account is still good: at once, when the app comes to
 * the front, and every 5 s while it stays there. Nothing is asked offline (or in "Work offline"),
 * so a lost connection never signs the doctor out. A rejected token is handled by `api/client`.
 */
export default function useSessionGuard({ user, updateUser, onEnded }) {
  const latest = useRef({});
  useEffect(() => {
    latest.current = { user, updateUser, onEnded };
  });
  const token = user ? user.token : null;

  useEffect(() => {
    if (!token) return undefined;
    // Only doctors use this app (a login saved before that rule ends here).
    if (hasOtherRole(latest.current.user)) {
      latest.current.onEnded('not_doctor');
      return undefined;
    }
    if (isAccountInactive(latest.current.user)) {
      latest.current.onEnded('inactive');
      return undefined;
    }
    let stopped = false;
    let checking = false;
    let timer = null;

    const verify = async () => {
      if (checking || !isOnline()) return;
      checking = true;
      try {
        const data = await getLiveSession();
        if (stopped) return;
        if (!isFilled(data) || isAccountInactive(data)) {
          latest.current.onEnded('inactive');
        } else if (hasOtherRole(data)) {
          latest.current.onEnded('not_doctor');
        } else if (hasNews(latest.current.user, data)) {
          latest.current.updateUser(data);
        }
      } catch (e) {
        // no answer, or a server without this route: keep the doctor signed in
      } finally {
        checking = false;
      }
    };

    const stop = () => {
      clearInterval(timer);
      timer = null;
    };
    const start = () => {
      stop();
      verify();
      timer = setInterval(verify, SESSION_CHECK_MS);
    };

    if (AppState.currentState !== 'background') start();
    const sub = AppState.addEventListener('change', state => (state === 'active' ? start() : stop()));
    return () => {
      stopped = true;
      stop();
      sub.remove();
    };
  }, [token]);
}
