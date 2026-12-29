import React, { createContext, useState, useCallback } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(
    () => {
      try {
        const saved = JSON.parse(localStorage.getItem('userInfo'));
        if (saved?.verified && saved?.token) return saved;
      } catch { /* ignore invalid or legacy session */ }
      localStorage.removeItem('userInfo');
      return null;
    }
  );

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('userInfo', JSON.stringify(userData));
  };

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('userInfo');
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};