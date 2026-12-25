import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const Ctx = createContext();
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const refresh = () =>
    localStorage.getItem('token')
      ? api('/me').then(setUser).catch(() => { localStorage.removeItem('token'); setUser(null); })
      : setUser(null);
  useEffect(() => { refresh(); }, []);
  const login = async (path, body) => {
    const d = await api(path, { method: 'POST', body });
    localStorage.setItem('token', d.token);
    setUser(d.user);
  };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  return <Ctx.Provider value={{ user, login, logout, refresh }}>{children}</Ctx.Provider>;
}
