import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface AuthContextType {
  token: string | null;
  username: string | null;
  roles: string[];
  isAuthenticated: boolean;
  login: (token: string, username: string) => void;
  logout: () => void;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to decode JWT payload safely
export const decodeJwt = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  
  // Initialize from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('carebridge_token');
    const storedUsername = localStorage.getItem('carebridge_username');
    if (storedToken) {
      setToken(storedToken);
      const decoded = decodeJwt(storedToken);
      if (decoded && decoded.roles) {
        setRoles(decoded.roles);
      }
    }
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  const login = (newToken: string, newUsername: string) => {
    setToken(newToken);
    setUsername(newUsername);
    localStorage.setItem('carebridge_token', newToken);
    localStorage.setItem('carebridge_username', newUsername);
    const decoded = decodeJwt(newToken);
    if (decoded && decoded.roles) {
      setRoles(decoded.roles);
    }
  };

  const logout = () => {
    setToken(null);
    setUsername(null);
    setRoles([]);
    localStorage.removeItem('carebridge_token');
    localStorage.removeItem('carebridge_username');
  };

  const hasRole = (roleName: string) => {
    return roles.some(role => role.toUpperCase() === roleName.toUpperCase());
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        roles,
        isAuthenticated: !!token,
        login,
        logout,
        hasRole
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
