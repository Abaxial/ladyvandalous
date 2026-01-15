'use client';

import { useState, useEffect } from 'react';
import { useProducts, PRODUCT_SORT_OPTIONS, ProductSortValue } from '@/components/products/ProductsProvider';
import { Category } from '@/lib/product-types';

interface ProductFiltersProps {
  onClose?: () => void;
}

export default function ProductFilters({ onClose }: ProductFiltersProps) {
  const { categories, filters, setFilters, clearFilters } = useProducts();
  const [isExpanded, setIsExpanded] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    categoryId: filters.categoryId ?? '',
    minPrice: filters.minPrice ?? '',
    maxPrice: filters.maxPrice ?? '',
    inStock: filters.inStock ?? false,
    sortBy: filters.sortBy ?? 'newest',
    search: filters.search ?? '',
  });

  const hasActiveFilters = 
    localFilters.categoryId ||
    localFilters.minPrice ||
    localFilters.maxPrice ||
    localFilters.inStock ||
    localFilters.search;

  const handleApply = () => {
    setFilters({
      categoryId: localFilters.categoryId ? Number(localFilters.categoryId) : undefined,
      minPrice: localFilters.minPrice ? Number(localFilters.minPrice) : undefined,
      maxPrice: localFilters.maxPrice ? Number(localFilters.maxPrice) : undefined,
      inStock: localFilters.inStock || undefined,
      sortBy: localFilters.sortBy as ProductSortValue,
      search: localFilters.search || undefined,
    });
    setIsExpanded(false);
    onClose?.();
  };

  const handleClear = () => {
    setLocalFilters({
      categoryId: '',
      minPrice: '',
      maxPrice: '',
      inStock: false,
      sortBy: 'newest',
      search: '',
    });
    clearFilters();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-lg text-brand-text">Filters</h2>
          {hasActiveFilters && (
            <button
              onClick={handleClear}
              className="text-sm text-brand-primary hover:text-brand-secondary transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
        <input
          type="text"
          placeholder="Search products..."
          value={localFilters.search}
          onChange={(e) => setLocalFilters({ ...localFilters, search: e.target.value })}
          className="w-full px-4 py-2.5 bg-brand-muted/20 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
        />
      </div>

      <div className="p-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-brand-text-muted mb-2">Category</label>
          <select
            value={localFilters.categoryId}
            onChange={(e) => setLocalFilters({ ...localFilters, categoryId: e.target.value })}
            className="w-full px-4 py-2.5 bg-brand-muted/20 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-brand-text-muted mb-2">Price Range</label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Min"
              value={localFilters.minPrice}
              onChange={(e) => setLocalFilters({ ...localFilters, minPrice: e.target.value })}
              className="w-full px-4 py-2.5 bg-brand-muted/20 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
            />
            <span className="text-brand-text-muted">to</span>
            <input
              type="number"
              placeholder="Max"
              value={localFilters.maxPrice}
              onChange={(e) => setLocalFilters({ ...localFilters, maxPrice: e.target.value })}
              className="w-full px-4 py-2.5 bg-brand-muted/20 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
            />
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={localFilters.inStock}
            onChange={(e) => setLocalFilters({ ...localFilters, inStock: e.target.checked })}
            className="w-5 h-5 rounded-lg border-2 border-gray-300 text-brand-primary focus:ring-brand-primary/20 transition-all"
          />
          <span className="text-brand-text group-hover:text-brand-primary transition-colors">In Stock Only</span>
        </label>

        <div>
          <label className="block text-sm font-medium text-brand-text-muted mb-2">Sort By</label>
          <select
            value={localFilters.sortBy}
            onChange={(e) => setLocalFilters({ ...localFilters, sortBy: e.target.value as ProductSortValue })}
            className="w-full px-4 py-2.5 bg-brand-muted/20 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all"
          >
            {PRODUCT_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleApply}
          className="w-full py-3 bg-brand-primary text-white font-medium rounded-xl hover:bg-brand-secondary transition-colors"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
}
