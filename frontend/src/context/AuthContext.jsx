import { createContext, useContext, useState } from "react";
import { loginApi, registerApi } from "../api/auth.api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [employer, setEmployer] = useState(() => {
    const saved = localStorage.getItem("khaataai_employer");
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (phone, password) => {
    const { data } = await loginApi({ phone, password });
    localStorage.setItem("khaataai_employer", JSON.stringify(data));
    setEmployer(data);
    return data;
  };

  const register = async (businessName, phone, password) => {
    const { data } = await registerApi({ businessName, phone, password });
    localStorage.setItem("khaataai_employer", JSON.stringify(data));
    setEmployer(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("khaataai_employer");
    setEmployer(null);
  };

  return (
    <AuthContext.Provider value={{ employer, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
