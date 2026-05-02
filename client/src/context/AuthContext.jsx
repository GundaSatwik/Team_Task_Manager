import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

const normalizeUser = (u) => {
  if (!u || typeof u !== "object") return null;
  return {
    ...u,
    id: u.id || u._id,
    role: u.role || "member",
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    try {
      return normalizeUser(JSON.parse(raw));
    } catch {
      return null;
    }
  });

  const login = ({ token, user: userData }) => {
    localStorage.setItem("token", token);
    const normalized = normalizeUser(userData);
    localStorage.setItem("user", JSON.stringify(normalized));
    setUser(normalized);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, login, logout, isAuthenticated: !!user }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
