// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedCustomer = localStorage.getItem("customer");

    if (savedToken && savedCustomer) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedCustomer));
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("customer");
        localStorage.removeItem("user_name");
        localStorage.removeItem("user_email");
        localStorage.removeItem("kofi_cart");
      }
    }
  }, []);

  const login = (customer, authToken) => {
    setUser(customer);
    setToken(authToken);

    localStorage.setItem("token", authToken);
    localStorage.setItem("customer", JSON.stringify(customer));
    localStorage.setItem("user_name", customer.name || "");
    localStorage.setItem("user_email", customer.email || "");
  };

  const updateUser = (updatedCustomer) => {
    setUser(updatedCustomer);

    localStorage.setItem("customer", JSON.stringify(updatedCustomer));
    localStorage.setItem("user_name", updatedCustomer.name || "");
    localStorage.setItem("user_email", updatedCustomer.email || "");
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("token");
    localStorage.removeItem("customer");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_email");

    // Clear cart on logout
    localStorage.removeItem("kofi_cart");
  window.dispatchEvent(new Event("kofi-cart-clear"));

    window.dispatchEvent(new Event("storage"));
  };

  const isLoggedIn = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{ user, token, isLoggedIn, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);