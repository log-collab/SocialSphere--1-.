import React, { createContext, useContext, useState, useEffect } from 'react';
import * as api from '../api';

const AuthContext = createContext<any>(null);

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider: React.FC = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
        localStorage.setItem('token', token);
        // ToDo: verify token and get user
    } else {
        localStorage.removeItem('token');
    }
    setLoading(false);
  }, [token]);

  const login = async (email, password) => {
    try {
      const { data } = await api.login({ email, password });
      setToken(data.token);
      setUser(data.user);
    } catch (error) {
      console.error("Failed to login", error);
    }
  };

  const register = async (email, password, username) => {
    try {
      await api.register({ email, password, username });
      await login(email, password);
    } catch (error) {
      console.error("Failed to register", error);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};