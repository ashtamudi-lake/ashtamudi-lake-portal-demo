import React, { createContext, useContext, useEffect, useState } from 'react';
import { grievanceStore } from '../services/grievanceStore';
import type { DemoUser } from '../types/portal';

const AUTH_STORAGE_KEY = 'ashtamudi_demo_user_v1';

interface AuthContextValue {
  user: DemoUser | null;
  loginAsUser: (user: DemoUser) => void;
  loginWithEmail: (email: string) => DemoUser | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as DemoUser;
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [user]);

  const loginAsUser = (nextUser: DemoUser) => {
    setUser(nextUser);
  };

  const loginWithEmail = (email: string): DemoUser | null => {
    const match = grievanceStore
      .getDemoUsers()
      .find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (match) {
      setUser(match);
      return match;
    }
    return null;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, loginAsUser, loginWithEmail, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
