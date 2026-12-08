import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_TOKEN_KEY = 'medislot_token';
const STORAGE_USER_KEY = 'medislot_user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN_KEY) || null);
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });

  const role = user?.role || null;

  const login = (userData, authToken) => {
    // Support both login({ user, token }) and login(user, token)
    let resolvedUser = userData;
    let resolvedToken = authToken;
    if (userData && typeof userData === 'object' && 'token' in userData && !authToken) {
      resolvedUser = userData.user;
      resolvedToken = userData.token;
    }

    setUser(resolvedUser);
    setToken(resolvedToken);

    if (resolvedToken) {
      localStorage.setItem(STORAGE_TOKEN_KEY, resolvedToken);
    }
    if (resolvedUser) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(resolvedUser));
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export default AuthContext;
