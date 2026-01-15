'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { api } from '@/lib/api';
import { Cart, CartItem, AddToCartResponse } from '@/lib/cart-types';

interface CartContextType {
  cart: Cart | null;
  isLoading: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItem: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  optimisticItems: Map<number, { quantity: number; isAdding: boolean }>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [optimisticItems, setOptimisticItems] = useState<Map<number, { quantity: number; isAdding: boolean }>>(new Map());

  const loadCart = useCallback(async () => {
    try {
      const data = await api.getCart();
      setCart(data as Cart);
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);
  const toggleCart = () => setIsOpen(prev => !prev);

  const addItem = async (productId: number, quantity = 1) => {
    setOptimisticItems(prev => {
      const next = new Map(prev);
      next.set(productId, { quantity, isAdding: true });
      return next;
    });

    try {
      const response = await api.addToCart(productId, quantity) as AddToCartResponse;
      setCart(prev => {
        if (!prev) return prev;
        const existingIndex = prev.items.findIndex(item => item.product_id === productId);
        const newItems = [...prev.items];
        
        if (existingIndex >= 0) {
          newItems[existingIndex] = response.cart_item;
        } else {
          newItems.push(response.cart_item);
        }
        
        return {
          ...prev,
          items: newItems,
          total_items: newItems.reduce((sum, item) => sum + item.quantity, 0),
        };
      });
      setIsOpen(true);
    } catch (error) {
      console.error('Failed to add item:', error);
      throw error;
    } finally {
      setOptimisticItems(prev => {
        const next = new Map(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  const updateItem = async (itemId: number, quantity: number) => {
    const item = cart?.items.find(i => i.id === itemId);
    if (item) {
      setOptimisticItems(prev => {
        const next = new Map(prev);
        next.set(item.product_id, { quantity, isAdding: false });
        return next;
      });
    }

    try {
      await api.updateCartItem(itemId, quantity);
      setCart(prev => {
        if (!prev) return prev;
        const newItems = prev.items.map(item => 
          item.id === itemId ? { ...item, quantity } : item
        );
        return {
          ...prev,
          items: newItems,
          total_items: newItems.reduce((sum, item) => sum + item.quantity, 0),
        };
      });
    } catch (error) {
      console.error('Failed to update item:', error);
      throw error;
    } finally {
      if (item) {
        setOptimisticItems(prev => {
          const next = new Map(prev);
          next.delete(item.product_id);
          return next;
        });
      }
    }
  };

  const removeItem = async (itemId: number) => {
    const item = cart?.items.find(i => i.id === itemId);
    if (item) {
      setOptimisticItems(prev => {
        const next = new Map(prev);
        next.set(item.product_id, { quantity: 0, isAdding: false });
        return next;
      });
    }

    try {
      await api.removeFromCart(itemId);
      setCart(prev => {
        if (!prev) return prev;
        const newItems = prev.items.filter(i => i.id !== itemId);
        return {
          ...prev,
          items: newItems,
          total_items: newItems.reduce((sum, item) => sum + item.quantity, 0),
        };
      });
    } catch (error) {
      console.error('Failed to remove item:', error);
      throw error;
    } finally {
      if (item) {
        setOptimisticItems(prev => {
          const next = new Map(prev);
          next.delete(item.product_id);
          return next;
        });
      }
    }
  };

  const clearCart = async () => {
    try {
      await api.clearCart();
      setCart(prev => prev ? { ...prev, items: [], total_items: 0 } : null);
    } catch (error) {
      console.error('Failed to clear cart:', error);
      throw error;
    }
  };

  const totalItems = cart?.total_items ?? 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isOpen,
        openCart,
        closeCart,
        toggleCart,
        addItem,
        updateItem,
        removeItem,
        clearCart,
        totalItems,
        optimisticItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
