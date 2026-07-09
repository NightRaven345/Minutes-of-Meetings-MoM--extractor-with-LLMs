import { createContext, useContext, useState, type ReactNode } from 'react';

interface User {
  username: string;
  name: string;
  role: string;
  initials: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Dummy credentials for PoC
const DUMMY_USERS: Record<string, { password: string; user: User }> = {
  admin: {
    password: 'password',
    user: { username: 'admin', name: 'Alex Johnson', role: 'Project Manager', initials: 'AJ' },
  },
  demo: {
    password: 'demo123',
    user: { username: 'demo', name: 'Demo User', role: 'Analyst', initials: 'DU' },
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const stored = localStorage.getItem('mom_user');
  const [user, setUser] = useState<User | null>(stored ? JSON.parse(stored) : null);

  const login = (username: string, password: string): boolean => {
    const entry = DUMMY_USERS[username.toLowerCase()];
    if (entry && entry.password === password) {
      setUser(entry.user);
      localStorage.setItem('mom_user', JSON.stringify(entry.user));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('mom_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
