// src/context/CartContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

const CART_STORAGE_KEY = "kofi_cart";

// Helper to load cart from localStorage
const loadCart = () => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // Corrupted cart data
  }
  return [];
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(loadCart);

  // Persist cart to localStorage whenever cart state changes
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  // Sync cart when logout clears localStorage or another tab changes cart
  useEffect(() => {
    const syncCartFromStorage = () => {
      setCart(loadCart());
    };

    window.addEventListener("storage", syncCartFromStorage);
    window.addEventListener("kofi-cart-clear", syncCartFromStorage);

    return () => {
      window.removeEventListener("storage", syncCartFromStorage);
      window.removeEventListener("kofi-cart-clear", syncCartFromStorage);
    };
  }, []);

  // Add item to cart
  // Functional state update fixes combo add: multiple addToCart calls now keep all items.
  const addToCart = (item) => {
    const newItem = {
      ...item,
      qty: Number(item.qty || 1),
      price: Number(item.price || 0),
    };

    setCart((prevCart) => {
      const existing = prevCart.find((i) => String(i.id) === String(newItem.id));

      if (existing) {
        return prevCart.map((i) =>
          String(i.id) === String(newItem.id)
            ? { ...i, qty: Number(i.qty || 0) + newItem.qty }
            : i
        );
      }

      return [...prevCart, newItem];
    });
  };

  // Update quantity of an item
  const updateQty = (id, qty) => {
    const nextQty = Number(qty);

    setCart((prevCart) => {
      if (nextQty <= 0) {
        return prevCart.filter((i) => String(i.id) !== String(id));
      }

      return prevCart.map((i) =>
        String(i.id) === String(id) ? { ...i, qty: nextQty } : i
      );
    });
  };

  // Remove item
  const removeFromCart = (id) => {
    setCart((prevCart) => prevCart.filter((i) => String(i.id) !== String(id)));
  };

  // Clear all
  const clearCart = () => {
    localStorage.removeItem(CART_STORAGE_KEY);
    setCart([]);
    window.dispatchEvent(new Event("kofi-cart-clear"));
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{ cart, addToCart, updateQty, removeFromCart, clearCart, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
