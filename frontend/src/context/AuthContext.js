'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({ user: null, role: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await supabase.auth.getSession();
        if (res.error) throw res.error;
        const session = res.data?.session;

        if (session?.user) {
          const userRole = await fetchUserRole(session.user.id);
          setAuth({ user: session.user, role: userRole });
        } else {
          const mockUser = localStorage.getItem('mockUser');
          const mockRole = localStorage.getItem('mockRole');
          if (mockUser && mockRole) {
            setAuth({ user: JSON.parse(mockUser), role: mockRole });
          } else {
            setAuth({ user: null, role: null });
          }
        }
      } catch (error) {
        const mockUser = localStorage.getItem('mockUser');
        const mockRole = localStorage.getItem('mockRole');
        if (mockUser && mockRole) {
          setAuth({ user: JSON.parse(mockUser), role: mockRole });
        } else {
          setAuth({ user: null, role: null });
        }
      } finally {
        setLoading(false);
      }
    };

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const userRole = await fetchUserRole(session.user.id);
        setAuth({ user: session.user, role: userRole });
      } else if (!localStorage.getItem('mockUser')) {
        setAuth({ user: null, role: null });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserRole = async (userId) => {
    try {
      const { data } = await supabase.from('profiles').select('role').eq('id', userId).single();
      return data?.role || 'student';
    } catch {
      return 'student';
    }
  };

  const loginWithEmail = async (email, selectedRole) => {
    let mockRole = selectedRole || (email.toLowerCase().includes('teacher') ? 'teacher' : 'student');
    const mockUser = { id: `mock-${Date.now()}`, email };
    
    try {
      const { data } = await supabase.from('profiles').select('role').eq('email', email).single();
      if (data?.role && !selectedRole) mockRole = data.role;
    } catch(e) {}

    localStorage.setItem('mockUser', JSON.stringify(mockUser));
    localStorage.setItem('mockRole', mockRole);
    setAuth({ user: mockUser, role: mockRole });
    return { data: { user: mockUser }, error: null };
  };

  const signup = async (email, selectedRole, name) => {
    try {
      const mockUser = { id: `mock-${Date.now()}`, email, name };
      await supabase.from('profiles').insert([{ id: mockUser.id, email, name: name || email.split('@')[0], role: selectedRole }]);
      localStorage.setItem('mockUser', JSON.stringify(mockUser));
      localStorage.setItem('mockRole', selectedRole);
      setAuth({ user: mockUser, role: selectedRole });
      return { data: { user: mockUser }, error: null };
    } catch (err) {
      return { error: err.message };
    }
  };

  const logout = async () => {
    try { await supabase.auth.signOut(); } catch {}
    localStorage.removeItem('mockUser');
    localStorage.removeItem('mockRole');
    setAuth({ user: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ user: auth.user, role: auth.role, loading, loginWithEmail, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
