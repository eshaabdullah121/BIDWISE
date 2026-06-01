import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await authAPI.me();
      const u = data?.user || data;
      setUser(u);
      setIsAuthenticated(true);
      connectSocket();
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshUser(); }, [refreshUser]);

  const login = async (email, password) => {
    const data = await authAPI.login({ email, password });
    const u = data?.user || data;
    setUser(u);
    setIsAuthenticated(true);
    connectSocket();
    return u;
  };

  const register = async (name, email, password) => {
    const data = await authAPI.register({ name, email, password });
    const u = data?.user || data;
    setUser(u);
    setIsAuthenticated(true);
    connectSocket();
    return u;
  };

  const logout = async () => {
    await authAPI.logout().catch(() => {});
    setUser(null);
    setIsAuthenticated(false);
    disconnectSocket();
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout, refreshUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
