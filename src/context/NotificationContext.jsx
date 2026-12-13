import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { notificationApi } from '../api/services';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);
const POLL_MS = 30000;

/** Keeps the unread badge in sync by polling and refreshing when the tab regains focus. */
export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);
  const timer = useRef();

  const refresh = useCallback(async () => {
    if (!user) return;
    try {
      const res = await notificationApi.unreadCount();
      setUnread(res.data.count);
    } catch {
      /* ignore network blips */
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setUnread(0);
      return undefined;
    }
    refresh();
    timer.current = setInterval(refresh, POLL_MS);
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer.current);
      window.removeEventListener('focus', onFocus);
    };
  }, [user, refresh]);

  const value = useMemo(() => ({ unread, setUnread, refresh }), [unread, refresh]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export const useNotifications = () => useContext(NotificationContext);
