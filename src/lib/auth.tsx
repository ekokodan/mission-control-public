import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

type UserRole = "admin" | "viewer";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  role: UserRole;
  isAdmin: boolean;
  login: (password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_KEY = "mission_control_token";
const ROLE_KEY = "mission_control_role";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => 
    localStorage.getItem(TOKEN_KEY)
  );
  const [role, setRole] = useState<UserRole>(() =>
    (localStorage.getItem(ROLE_KEY) as UserRole) || "admin"
  );
  const [isLoading, setIsLoading] = useState(true);

  const loginMutation = useMutation(api.auth.login);
  const logoutMutation = useMutation(api.auth.logout);
  const isValid = useQuery(api.auth.validate, token ? { token } : "skip");
  const serverRole = useQuery(api.auth.getRole, token ? { token } : "skip");

  useEffect(() => {
    // If no token, we're not loading — show login
    if (!token) {
      setIsLoading(false);
      return;
    }
    // If we have a token and validation returned, update state
    if (isValid !== undefined) {
      setIsLoading(false);
      if (!isValid) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(ROLE_KEY);
        setToken(null);
      }
    }
  }, [isValid, token]);

  // Sync role from server
  useEffect(() => {
    if (serverRole) {
      setRole(serverRole as UserRole);
      localStorage.setItem(ROLE_KEY, serverRole as string);
    }
  }, [serverRole]);

  const login = async (password: string): Promise<boolean> => {
    try {
      const result = await loginMutation({ password });
      localStorage.setItem(TOKEN_KEY, result.token);
      const loginRole = (result as any).role || "admin";
      localStorage.setItem(ROLE_KEY, loginRole);
      setToken(result.token);
      setRole(loginRole);
      return true;
    } catch {
      return false;
    }
  };

  const logout = async () => {
    if (token) {
      await logoutMutation({ token });
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(ROLE_KEY);
      setToken(null);
      setRole("admin");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!token && isValid === true,
        isLoading,
        role,
        isAdmin: role === "admin",
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
