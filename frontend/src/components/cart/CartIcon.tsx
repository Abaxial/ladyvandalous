'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '@/components/providers/CartProvider';

export function CartIcon() {
  const { totalItems, openCart, isLoading } = useCart();
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayCount, setDisplayCount] = useState(0);

  useEffect(() => {
    if (isLoading) return;
    
    if (totalItems > displayCount) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 500);
    }
    setDisplayCount(totalItems);
  }, [totalItems, displayCount, isLoading]);

  return (
    <button
      onClick={openCart}
      className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
      aria-label="Open cart"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className={`h-6 w-6 transition-transform duration-200 ${
          isAnimating ? 'scale-125' : ''
        }`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
        />
      </svg>
      
      {totalItems > 0 && (
        <span
          className={`absolute -top-1 -right-1 bg-rose-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center transition-transform duration-200 ${
            isAnimating ? 'scale-125' : ''
          }`}
        >
          {totalItems > 99 ? '99+' : totalItems}
        </span>
      )}
    </button>
  );
}
