import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getUnreadCount } from '../api/endpoints';

export const NOTIFICATION_CHECK_MS = 60 * 1000;

/**
 * Unread notifications for the header bell: asked while the screen is shown, every minute and on
 * return to the app. `null` until the server answers, and on a server without notifications (404),
 * so the bell stays hidden there. A lost connection keeps the last number.
 */
export default function useNotificationCount() {
  const [count, setCount] = useState(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      const ask = async () => {
        try {
          const data = await getUnreadCount();
          if (alive) setCount(Number(data && data.unreadCount) || 0);
        } catch (e) {
          if (alive && e.status === 404) setCount(null);
        }
      };
      ask();
      const timer = setInterval(ask, NOTIFICATION_CHECK_MS);
      const sub = AppState.addEventListener('change', state => state === 'active' && ask());
      return () => {
        alive = false;
        clearInterval(timer);
        sub.remove();
      };
    }, []),
  );

  return count;
}
