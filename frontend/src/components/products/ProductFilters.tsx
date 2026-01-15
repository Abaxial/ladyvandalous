'use client';

import { useState } from 'react';
import { Category } from '@/lib/product-types';

interface ProductFiltersProps {
  categories: Category[];
  selectedCategory: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  inStockOnly: boolean;
  onCategoryChange: (categoryId: number | null) => void;
  onPriceChange: (min: number | null, max: number | null) => void;
  onInStockChange: (inStock: boolean) => void;
  onClearFilters: () => void;
}

export default function ProductFilters({
  categories,
  selectedCategory,
  minPrice,
  maxPrice,
  inStockOnly,
  onCategoryChange,
  onPriceChange,
  onInStockChange,
  onClearFilters,
}: ProductFiltersProps) {
  const [priceInput, setPriceInput] = useState<{ min: string; max: string }>({ min: String(minPrice || ''), max: String(maxPrice || '') });

  const hasFilters = selectedCategory !== null || minPrice !== null || maxPrice !== null || inStockOnly;

  const handlePriceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const minValue = priceInput.min;
    const maxValue = priceInput.max;
    const min = minValue ? parseFloat(minValue.toString()) : null;
    const max = maxValue ? parseFloat(maxValue.toString()) : null;
    onPriceChange(min, max);
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-semibold text-brand-text">Filters</h3>
        {hasFilters && (
          <button
            onClick={onClearFilters}
            className="text-sm text-brand-primary hover:text-brand-secondary transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium text-brand-text mb-3">Categories</h4>
          <div className="space-y-2">
            <button
              onClick={() => onCategoryChange(null)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                selectedCategory === null
                  ? 'bg-brand-primary text-white'
                  : 'text-brand-text-muted hover:bg-brand-muted/30'
              }`}
            >
              All Categories
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => onCategoryChange(category.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-brand-primary text-white'
                    : 'text-brand-text-muted hover:bg-brand-muted/30'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-brand-text mb-3">Price Range</h4>
          <form onSubmit={handlePriceSubmit} className="space-y-3">
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="sr-only">Minimum price</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted text-sm">$</span>
                  <input
                    type="number"
                    placeholder="Min"
                    value={priceInput.min}
                    onChange={(e) => setPriceInput({ ...priceInput, min: e.target.value })}
                    className="w-full pl-7 pr-3 py-2 text-sm border border-brand-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="sr-only">Maximum price</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted text-sm">$</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={priceInput.max}
                    onChange={(e) => setPriceInput({ ...priceInput, max: e.target.value })}
                    className="w-full pl-7 pr-3 py-2 text-sm border border-brand-muted rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary"
                  />
                </div>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-brand-muted/30 text-brand-text text-sm font-medium rounded-lg hover:bg-brand-muted/50 transition-colors"
            >
              Apply
            </button>
          </form>
        </div>

        <div>
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => onInStockChange(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-5 h-5 border-2 border-brand-muted rounded peer-checked:bg-brand-primary peer-checked:border-brand-primary transition-colors" />
              <svg
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-sm text-brand-text-muted group-hover:text-brand-text transition-colors">
              In Stock Only
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
