'use client';

import React, { useState } from 'react';
import { useCart } from '@/components/providers/CartProvider';
import { CartItem } from '@/lib/cart-types';

export function CartDrawer() {
  const { 
    isOpen, 
    closeCart, 
    cart, 
    isLoading, 
    removeItem, 
    updateItem, 
    clearCart,
    optimisticItems 
  } = useCart();
  const [removingItems, setRemovingItems] = useState<Set<number>>(new Set());

  if (!isOpen) return null;

  const handleRemove = async (item: CartItem) => {
    setRemovingItems(prev => new Set(prev).add(item.id));
    try {
      await removeItem(item.id);
    } finally {
      setRemovingItems(prev => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  const handleQuantityChange = async (item: CartItem, newQuantity: number) => {
    if (newQuantity < 1) return;
    if (newQuantity > 99) newQuantity = 99;
    await updateItem(item.id, newQuantity);
  };

  const subtotal = cart?.items.reduce((sum, item) => {
    const optimistic = optimisticItems.get(item.product_id);
    const quantity = optimistic?.quantity ?? item.quantity;
    return sum + (item.product.price * quantity);
  }, 0) ?? 0;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
        onClick={closeCart}
      />
      
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">Your Cart</h2>
          <button
            onClick={closeCart}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
            </div>
          ) : cart?.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-gray-500 mb-2">Your cart is empty</p>
              <p className="text-sm text-gray-400">Add some delightful items!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart?.items.map(item => {
                const optimistic = optimisticItems.get(item.product_id);
                const isRemoving = removingItems.has(item.id);
                const displayQuantity = optimistic?.quantity ?? item.quantity;
                const isAdding = optimistic?.isAdding ?? false;

                return (
                  <div
                    key={item.id}
                    className={`flex gap-4 p-3 bg-gray-50 rounded-lg transition-all duration-300 ${
                      isRemoving ? 'opacity-50 scale-95' : ''
                    } ${isAdding ? 'ring-2 ring-rose-300' : ''}`}
                  >
                    <div className="w-20 h-20 bg-white rounded-md overflow-hidden flex-shrink-0">
                      {item.product.image_url ? (
                        <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">{item.product.name}</h3>
                      <p className="text-sm text-gray-500">{item.product.category_name}</p>
                      <p className="text-rose-600 font-semibold mt-1">${item.product.price.toFixed(2)}</p>
                      
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex items-center border rounded-md">
                          <button
                            onClick={() => handleQuantityChange(item, displayQuantity - 1)}
                            className="px-2 py-1 hover:bg-gray-100 transition-colors"
                            disabled={isRemoving}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                            </svg>
                          </button>
                          <span className="px-3 py-1 text-sm font-medium">{displayQuantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item, displayQuantity + 1)}
                            className="px-2 py-1 hover:bg-gray-100 transition-colors"
                            disabled={isRemoving}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                          </button>
                        </div>
                        
                        <button
                          onClick={() => handleRemove(item)}
                          className="p-1.5 text-gray-400 hover:text-rose-500 transition-colors"
                          disabled={isRemoving}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cart && cart.items.length > 0 && (
          <div className="border-t p-4 space-y-4">
            <div className="flex justify-between text-lg font-semibold">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            
            <button
              onClick={() => clearCart()}
              className="w-full py-2 text-sm text-gray-500 hover:text-rose-600 transition-colors"
            >
              Clear cart
            </button>
            
            <a
              href="/checkout"
              className="block w-full py-3 bg-rose-500 text-white text-center font-semibold rounded-lg hover:bg-rose-600 transition-colors"
            >
              Proceed to Checkout
            </a>
            
            <button
              onClick={closeCart}
              className="w-full py-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
