'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await api.getMe();
          if (userData) {
            setUser(userData);
            setRole(userData.role);
          } else {
            localStorage.removeItem('token');
            setUser(null);
            setRole(null);
          }
        } catch (error) {
          console.error('Auth initialization failed:', error);
          localStorage.removeItem('token');
          setUser(null);
          setRole(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const loginWithEmail = async (email, selectedRole, password = 'password123') => {
    try {
      const data = await api.login(email, password);
      localStorage.setItem('token', data.token);
      setUser(data);
      setRole(data.role);
      return { data, error: null };
    } catch (err) {
      console.error('Login error:', err);
      return { error: err.message };
    }
  };

  const signup = async (userData) => {
    try {
      const data = await api.register(userData);
      localStorage.setItem('token', data.token);
      setUser(data);
      setRole(data.role);
      return { data, error: null };
    } catch (err) {
      console.error('Signup error:', err);
      return { error: err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail'); // Clear any stored email
    setUser(null);
    setRole(null);
    // Force a reload to clear all states if necessary
    // window.location.href = '/login';
  };

  const clearAuth = () => {
    localStorage.removeItem('token');
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, loginWithEmail, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
