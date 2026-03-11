import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authAPI.me()
        .then(res => { setUser(res.data.user); setCollege(res.data.college); })
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else { setLoading(false); }
  }, []);

  const login = async (data) => {
    const res = await authAPI.login(data);
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user); setCollege(res.data.college);
    return res.data;
  };

  const register = async (data) => {
    const res = await authAPI.register(data);
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user); setCollege(res.data.college);
    return res.data;
  };

  const googleLogin = async (data) => {
    const res = await authAPI.google(data);
    if (res.data.requiresCollegeCode) return res.data;
    localStorage.setItem('token', res.data.token);
    setUser(res.data.user); setCollege(res.data.college);
    return res.data;
  };

  const logout = () => { localStorage.removeItem('token'); setUser(null); setCollege(null); };

  return (
    <AuthContext.Provider value={{ user, college, loading, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
