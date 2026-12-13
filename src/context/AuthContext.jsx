import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/services';
import { TOKEN_KEY } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setBooting(false);
      return;
    }
    authApi
      .me()
      .then((res) => setUser(res.data))
      .catch(() => logout())
      .finally(() => setBooting(false));
  }, [logout]);

  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('eventra:logout', onLogout);
    return () => window.removeEventListener('eventra:logout', onLogout);
  }, []);

  const acceptSession = useCallback(({ token, user: u }) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(u);
    return u;
  }, []);

  const login = useCallback(async (values) => acceptSession((await authApi.login(values)).data), [acceptSession]);
  const register = useCallback(async (values) => acceptSession((await authApi.register(values)).data), [acceptSession]);

  const value = useMemo(
    () => ({
      user,
      booting,
      login,
      register,
      logout,
      setUser,
      hasRole: (...roles) => Boolean(user && roles.includes(user.role)),
    }),
    [user, booting, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
